import { BaseExecutor } from "./base.js";
import { PROVIDERS } from "../config/providers.js";
import {
  refreshProviderCredentials,
  shouldRefreshCredentials,
} from "../services/oauthCredentialManager.js";
import { normalizeResponsesInput } from "../translator/formats/responsesApi.js";
import { fetchImageAsBase64 } from "../translator/concerns/image.js";
import { getModelUpstreamId } from "../config/providerModels.js";
import { getThinkingLevels } from "../providers/thinkingLevels.js";
import { DEFAULT_RETRY_CONFIG, HTTP_STATUS, resolveRetryEntry } from "../config/runtimeConfig.js";
import { resolveAttemptBudget, cancellableDelay } from "../config/attemptBudget.js";
import { dbg } from "../utils/debugLog.js";
import { resolveSessionId } from "../utils/sessionManager.js";
import { stripCodexUnsupportedPatterns } from "../utils/codexToolSchema.js";
import { readResponsesJsonChunk, ResponsesJsonIdleTimeoutError } from "../utils/responsesJsonIdleTimeout.js";
import { errorResponse } from "../utils/error.js";
import { isChatGPTSharingConnection } from "../shared/chatgptSharing.js";
import { CODEX_ORIGINATOR, getCodexUserAgent } from "../config/appConstants.js";

const SSE_RETRY_PATTERNS = ["server_is_overloaded", "service_unavailable_error"];
const SSE_ACCOUNT_FALLBACK_PATTERNS = ["selected model is at capacity", "model_at_capacity"];
// Handshake events carry no generated output. Holding them keeps the downstream response
// uncommitted so an overload rejection inside the 200 stream can fail over to another account.
const SSE_HANDSHAKE_EVENT_TYPES = new Set([
  "response.created", "response.in_progress", "response.metadata", "codex.rate_limits", "codex.response.metadata",
]);
const SSE_BOOTSTRAP_MAX_EVENTS = 16;
const SSE_USER_OUTPUT_PATTERNS = [
  "event: response.output_text.delta",
  "event: response.function_call_arguments.delta",
  '"type":"response.output_text.delta"',
  '"type":"response.function_call_arguments.delta"',
];
const SSE_PEEK_BYTES = 256 * 1024;

const SERVER_ID_PATTERN = /^(rs|fc|resp|msg)_/;

const HOSTED_TOOL_TYPES = new Set([
  "image_generation", "web_search", "web_search_preview", "file_search",
  "computer", "computer_use_preview", "code_interpreter", "mcp", "local_shell",
  "tool_search"
]);

const PASSTHROUGH_TOOL_TYPES = new Set(["custom"]);

const RESPONSES_API_ALLOWLIST = new Set([
  "model", "input", "instructions", "tools", "tool_choice", "stream", "store",
  "reasoning", "service_tier", "include", "prompt_cache_key", "client_metadata",
  "text", "parallel_tool_calls"
]);

function convertSystemToDeveloperRole(body) {
  if (!Array.isArray(body.input)) return;
  for (const item of body.input) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const isSystemMsg = item.role === "system" && (!item.type || item.type === "message");
    if (isSystemMsg) item.role = "developer";
  }
}

function stripStoredItemReferences(body) {
  if (!Array.isArray(body.input)) return;
  body.input = body.input.filter((item) => {
    if (typeof item === "string" && SERVER_ID_PATTERN.test(item)) return false;
    if (item && typeof item === "object" && !Array.isArray(item)) {
      if (item.type === "item_reference") return false;
      if (typeof item.id === "string" && SERVER_ID_PATTERN.test(item.id)) delete item.id;
    }
    return true;
  });
}

function normalizeResponsesTools(body, tag) {
  if (!Array.isArray(body.tools)) return;
  const validNames = new Set();
  const patternStats = { removed: 0 };
  body.tools = body.tools.filter((tool) => {
    if (!tool || typeof tool !== "object" || Array.isArray(tool)) return false;
    const type = typeof tool.type === "string" ? tool.type : "";
    if (type === "namespace") {
      if (Array.isArray(tool.tools)) {
        for (const st of tool.tools) {
          const n = typeof st?.name === "string" ? st.name.trim().slice(0, 128) : "";
          if (n) validNames.add(n);
          if (st?.parameters && typeof st.parameters === "object") {
            st.parameters = stripCodexUnsupportedPatterns(st.parameters, patternStats);
          }
        }
      }
      return true;
    }
    if (type !== "function") {
      if (PASSTHROUGH_TOOL_TYPES.has(type)) return true;
      if (!type || tool.function || typeof tool.name === "string") return false;
      return HOSTED_TOOL_TYPES.has(type);
    }
    const fn = tool.function && typeof tool.function === "object" && !Array.isArray(tool.function) ? tool.function : null;
    const rawName = typeof tool.name === "string" ? tool.name : (typeof fn?.name === "string" ? fn.name : "");
    const name = rawName.trim();
    if (!name) return false;
    const description = typeof tool.description === "string" ? tool.description : (typeof fn?.description === "string" ? fn.description : "");
    const parameters = (tool.parameters && typeof tool.parameters === "object" && !Array.isArray(tool.parameters))
      ? tool.parameters
      : (fn?.parameters && typeof fn.parameters === "object" && !Array.isArray(fn.parameters) ? fn.parameters : { type: "object", properties: {} });
    const strict = typeof tool.strict === "boolean" ? tool.strict : fn?.strict;
    for (const k of Object.keys(tool)) delete tool[k];
    tool.type = "function";
    tool.name = name.slice(0, 128);
    if (description) tool.description = description;
    tool.parameters = stripCodexUnsupportedPatterns(parameters, patternStats);
    if (typeof strict === "boolean") tool.strict = strict;
    validNames.add(name);
    return true;
  });
  if (patternStats.removed > 0) {
    dbg(tag, `stripped ${patternStats.removed} unsupported tool schema constraint(s)`);
  }
  if (body.tool_choice && typeof body.tool_choice === "object" && !Array.isArray(body.tool_choice)) {
    if (body.tool_choice.type === "function") {
      const n = typeof body.tool_choice.name === "string" ? body.tool_choice.name.trim() : "";
      if (!n || !validNames.has(n)) delete body.tool_choice;
    }
  }
}

function findNestedMessage(value, depth = 0) {
  if (!value || depth > 6 || typeof value === "string") return null;
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findNestedMessage(item, depth + 1);
      if (found) return found;
    }
    return null;
  }
  if (typeof value !== "object") return null;
  if (typeof value.message === "string" && value.message.trim()) return value.message;
  if (typeof value.error?.message === "string" && value.error.message.trim()) return value.error.message;
  if (typeof value.response?.error?.message === "string" && value.response.error.message.trim()) return value.response.error.message;
  for (const child of Object.values(value)) {
    const found = findNestedMessage(child, depth + 1);
    if (found) return found;
  }
  return null;
}

function extractSseErrorMessage(text, fallback, capacityMessage) {
  const exact = text?.match(/Selected model is at capacity\. Please try a different model\./i)?.[0];
  if (exact) return exact;

  for (const line of String(text || "").split(/\r?\n/)) {
    if (!line.startsWith("data:")) continue;
    const data = line.slice(5).trim();
    if (!data || data === "[DONE]") continue;
    try {
      const message = findNestedMessage(JSON.parse(data));
      if (message) return message;
    } catch {
    }
  }

  return fallback || capacityMessage;
}

function splitSseFrames(state, decoded) {
  state.pending += decoded;
  const tailCr = state.pending.endsWith("\r") ? "\r" : "";
  const body = tailCr ? state.pending.slice(0, -1) : state.pending;
  const parts = body.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n\n");
  state.pending = parts.pop() + tailCr;
  return parts;
}

function extractBootstrapErrorBody(payload, eventType) {
  if (!payload || typeof payload !== "object") return null;
  if (eventType === "response.failed") return payload.response?.error || payload.error || null;
  return payload.error || (payload.type === "error" ? payload : null);
}

function overloadPattern(errorBody) {
  const values = typeof errorBody === "string"
    ? [errorBody]
    : [errorBody?.type, errorBody?.code, errorBody?.message];
  const text = values.filter(Boolean).join(" ").toLowerCase();
  if (!text) return null;
  const type = String(errorBody?.type || "").toLowerCase();
  const code = String(errorBody?.code || "").toLowerCase();
  if (type === "service_unavailable_error" || code === "server_is_overloaded") return code || type;
  if (type === "rate_limit_error" || code === "rate_limit_exceeded") return code || type;
  return SSE_ACCOUNT_FALLBACK_PATTERNS.find((pattern) => text.includes(pattern))
    || SSE_RETRY_PATTERNS.find((pattern) => text.includes(pattern))
    || null;
}

export class ResponsesExecutor extends BaseExecutor {
  constructor(providerId, config) {
    super(providerId, PROVIDERS[providerId]);
    this.responsesConfig = config;
  }

  get scope() { return this.responsesConfig.scope; }
  get tag() { return this.scope.toUpperCase(); }
  get capacityMessage() { return this.responsesConfig.capacityMessage; }

  resolveCacheSessionId(body, credentials) {
    if (credentials?.providerSessionId) return credentials.providerSessionId;
    return resolveSessionId({
      headers: credentials?.rawHeaders,
      body,
      connectionId: credentials?.connectionId,
      scope: this.scope
    });
  }

  normalizeReasoningEffort(model, value) {
    const supportedLevels = getThinkingLevels(this.scope, model);
    if (supportedLevels?.includes(value)) return value;
    if (value === "ultra" && supportedLevels?.includes("max")) return "max";
    if (value === "max" || value === "ultra") return "xhigh";
    return value;
  }

  // Classify a buffered frame: comment (no data yet), handshake (no generated output),
  // overload (rotate account), terminal (non-overload failure, forwarded in-stream),
  // or output (commit the stream).
  classifyBootstrapFrame(frame) {
    const lines = frame.split("\n");
    const dataLines = lines.filter((line) => line.startsWith("data:"));
    if (dataLines.length === 0) return { kind: "comment" };
    const data = dataLines.map((line) => line.slice(5).trimStart()).join("\n");
    if (!data.trim()) return { kind: "comment" };
    let payload;
    try {
      payload = JSON.parse(data);
    } catch {
      return { kind: "output" };
    }
    const eventType = lines.find((line) => line.startsWith("event:"))?.slice(6).trim() || payload?.type || "";
    const errorBody = extractBootstrapErrorBody(payload, eventType);
    if (errorBody || eventType === "error" || eventType === "response.failed") {
      const onSharingLimit = this.responsesConfig.onSharingLimit;
      if (onSharingLimit) {
        const handled = onSharingLimit(frame, (text, fallback) => extractSseErrorMessage(text, fallback, this.capacityMessage));
        if (handled) return handled;
      }
      const matched = overloadPattern(errorBody);
      if (matched) return { kind: "overload", matched, message: extractSseErrorMessage(frame, matched, this.capacityMessage) };
      return { kind: "terminal" };
    }
    if (SSE_HANDSHAKE_EVENT_TYPES.has(eventType)) return { kind: "handshake" };
    return { kind: "output" };
  }

  sseErrorResponse(status, message, opts = null) {
    const code = opts?.code;
    const type = opts?.type;
    return new Response(JSON.stringify({
      error: {
        message: message || code,
        type: type || (status >= 500 ? "server_error" : "invalid_request_error"),
        code: code || (status === HTTP_STATUS.SERVICE_UNAVAILABLE ? "service_unavailable" : "upstream_error"),
      }
    }), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  }

  buildHeaders(credentials, stream = true, _url = null, model = null, body = null) {
    if (this.responsesConfig.headersMode === "codex") {
      if (isChatGPTSharingConnection(credentials)) {
        throw new Error("Codex connection requires re-authentication");
      }
      const headers = super.buildHeaders(credentials, stream);
      const legacySessionId = credentials?.providerSessionId || body?.prompt_cache_key || this.resolveCacheSessionId(body || {}, credentials) || credentials?.connectionId || "default";
      const ordered = {};
      ordered["originator"] = headers["originator"] || headers["Originator"] || CODEX_ORIGINATOR;
      if (this.config?.cliVersion) ordered["User-Agent"] = getCodexUserAgent(this.config.cliVersion);
      for (const key of Object.keys(headers)) {
        if (key === "originator" || key === "Originator" || key === "User-Agent" || key === "user-agent") continue;
        ordered[key] = headers[key];
      }
      ordered["session-id"] = legacySessionId;
      ordered["thread-id"] = legacySessionId;
      ordered["x-client-request-id"] = legacySessionId;
      ordered["x-codex-window-id"] = legacySessionId + ":0";
      ordered["x-codex-exclude"] = "tools,usage.attribution";
      const legacyAccountId = credentials?.providerSpecificData?.workspaceId || credentials?.providerSpecificData?.chatgptAccountId || credentials?.providerSpecificData?.accountId;
      if (typeof legacyAccountId === "string" && legacyAccountId) {
        ordered["ChatGPT-Account-ID"] = legacyAccountId;
      }
      return ordered;
    }
    const headers = super.buildHeaders(credentials, stream);
    delete headers["originator"];
    delete headers["Originator"];
    delete headers["version"];
    delete headers["Version"];
    delete headers["User-Agent"];
    delete headers["user-agent"];
    delete headers["ChatGPT-Account-ID"];
    delete headers["ChatGPT-Account-Id"];
    delete headers["chatgpt-account-id"];
    delete headers["session_id"];
    delete headers["x-openai-internal-codex-responses-lite"];
    const sessionId = credentials?.providerSessionId || body?.prompt_cache_key || this.resolveCacheSessionId(body || {}, credentials) || credentials?.connectionId || "default";
    headers["session-id"] = sessionId;
    headers["thread-id"] = sessionId;
    headers["x-client-request-id"] = sessionId;
    return headers;
  }

  buildUrl(model, stream, urlIndex = 0, credentials = null) {
    const urlSource = this.responsesConfig.buildUrlSource;
    if (typeof urlSource === "function") {
      const url = urlSource(model, stream, urlIndex, credentials, this);
      if (url) return url;
    }
    return BaseExecutor.prototype.buildUrl.call(this, model, stream, urlIndex, credentials);
  }

  async beforeUpstreamRetry(response) {
    if (!this.responsesConfig.beforeUpstreamRetry) return true;
    return this.responsesConfig.beforeUpstreamRetry(response);
  }

  async refreshCredentials(credentials, log) {
    if (!credentials?.refreshToken) return null;
    return refreshProviderCredentials(this.scope, credentials, log);
  }

  needsRefresh(credentials) {
    return shouldRefreshCredentials(this.scope, credentials);
  }

  async prefetchImages(body) {
    if (!Array.isArray(body?.input)) return;
    for (const item of body.input) {
      if (!Array.isArray(item.content)) continue;
      const pending = item.content.map(async (c) => {
        if (c.type !== "image_url") return c;
        const url = typeof c.image_url === "string" ? c.image_url : c.image_url?.url;
        const detail = c.image_url?.detail || "auto";
        if (!url) return c;
        if (url.startsWith("data:")) return { type: "input_image", image_url: url, detail };
        const fetched = await fetchImageAsBase64(url, { timeoutMs: 15000 });
        return { type: "input_image", image_url: fetched?.url || url, detail };
      });
      item.content = await Promise.all(pending);
    }
  }

  assertExecutable(args) {
    const psd = args.credentials?.providerSpecificData;
    if (this.scope === "chatgpt") {
      if (args.credentials && (args.credentials.reauthRequired === true || psd?.reauthRequired === true || !isChatGPTSharingConnection(args.credentials))) {
        throw new Error("ChatGPT connection requires re-authentication");
      }
      if (args.body?._compact || args.body?._isCompact || args.body?.compact === true) {
        throw new Error("Compact requests are not supported for ChatGPT sign-in");
      }
      return;
    }
    if (args.credentials && (args.credentials.reauthRequired === true || psd?.reauthRequired === true || isChatGPTSharingConnection(args.credentials))) {
      throw new Error("Codex connection requires re-authentication");
    }
    if (args.body?._compact || args.body?._isCompact || args.body?.compact === true) {
      throw new Error("Compact requests are not supported for Codex");
    }
  }

  async execute(args) {
    this.assertExecutable(args);
    if (args.providerSessionId && args.credentials) args.credentials.providerSessionId = args.providerSessionId;
    const imgCount = Array.isArray(args.body?.input) ? args.body.input.reduce((n, it) => n + (Array.isArray(it.content) ? it.content.filter(c => c.type === "image_url").length : 0), 0) : 0;
    const inputLen = Array.isArray(args.body?.input) ? args.body.input.length : 0;
    dbg(this.tag, `execute start | inputItems=${inputLen} | images=${imgCount} | sessionId=${args.providerSessionId || "pending"}`);
    if (imgCount > 0) {
      const t0 = Date.now();
      await this.prefetchImages(args.body);
      dbg(this.tag, `prefetchImages done | ${Date.now() - t0}ms`);
    } else {
      await this.prefetchImages(args.body);
    }

    const budget = resolveAttemptBudget(args.attemptBudget || args.proxyOptions?.attemptBudget, { logicalRequestId: args.logicalRequestId });
    const retryConfig = { ...DEFAULT_RETRY_CONFIG, ...this.config.retry };
    const { attempts, delayMs } = resolveRetryEntry(retryConfig[503]);
    const accountCount = args.credentials?.availableAccountCount;
    const singleAccount = accountCount != null && Number(accountCount) <= 1;
    let attempt = 0;
    while (true) {
      const result = await super.execute({ ...args, attemptBudget: budget });
      const peek = await this._peekSseTransientError(result.response, args.clientRequestedStreaming === false);
      if (peek.timeoutError) {
        result.response = errorResponse(HTTP_STATUS.GATEWAY_TIMEOUT, peek.timeoutError.message);
        return result;
      }
      if (peek.sharingLimit) {
        args.log?.warn?.("RETRY", `${this.tag} | SSE sharing limit "${peek.sharingLimitCode}" → account failover`);
        result.response = this.sseErrorResponse(HTTP_STATUS.RATE_LIMITED, peek.message, { code: peek.sharingLimitCode, type: "rate_limit_error" });
        return result;
      }
      if (!peek.matched) {
        if (peek.replacementBody) {
          result.response = new Response(peek.replacementBody, {
            status: result.response.status,
            statusText: result.response.statusText,
            headers: result.response.headers,
          });
        }
        return result;
      }
      if (peek.startupOverload && !singleAccount) {
        args.log?.warn?.("RETRY", `${this.tag} | SSE startup overload "${peek.message}" → account failover`);
        result.response = this.sseErrorResponse(HTTP_STATUS.SERVICE_UNAVAILABLE, peek.message || this.capacityMessage);
        return result;
      }
      if (peek.accountFallback) {
        args.log?.warn?.("RETRY", `${this.tag} | SSE account fallback "${peek.message}"`);
        result.response = this.sseErrorResponse(HTTP_STATUS.SERVICE_UNAVAILABLE, peek.message || this.capacityMessage);
        return result;
      }
      if (attempt >= attempts) {
        args.log?.warn?.("RETRY", `${this.tag} | SSE overloaded "${peek.matched}" — retries exhausted (${attempt}/${attempts})`);
        result.response = this.sseErrorResponse(HTTP_STATUS.SERVICE_UNAVAILABLE, peek.message || peek.matched);
        return result;
      }
      if (!budget.reserve("dispatch")) {
        args.log?.warn?.("RETRY", `${this.tag} | SSE overloaded "${peek.matched}" — attempt budget exhausted`);
        result.response = this.sseErrorResponse(HTTP_STATUS.SERVICE_UNAVAILABLE, peek.message || peek.matched);
        return result;
      }
      attempt++;
      args.log?.debug?.("RETRY", `${this.tag} | SSE "${peek.matched}" retry ${attempt}/${attempts} after ${delayMs / 1000}s`);
      dbg(this.tag, `SSE overloaded "${peek.matched}" → retry ${attempt}/${attempts} in ${delayMs}ms`);
      await cancellableDelay(delayMs, args.signal);
    }
  }

  async _peekSseTransientError(response, buffersJson = false) {
    if (!response || !response.ok || !response.body) return { matched: null, message: null, accountFallback: false, startupOverload: false, sharingLimit: false, sharingLimitCode: null, replacementBody: null };
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    const chunks = [];
    const contentType = response.headers?.get?.("content-type") || "";
    const isSse = !contentType || contentType.includes("text/event-stream");
    const bootstrapState = { pending: "" };
    let text = "";
    let bufferedHandshakes = 0;
    let matched = null;
    let message = null;
    let accountFallback = false;
    let startupOverload = false;
    let sharingLimit = false;
    let sharingLimitCode = null;
    try {
      while (text.length < SSE_PEEK_BYTES) {
        const { done, value } = await (isSse && buffersJson ? readResponsesJsonChunk(reader) : reader.read());
        if (done) {
          if (isSse) {
            const tail = bootstrapState.pending + decoder.decode();
            const classified = tail.trim() ? this.classifyBootstrapFrame(tail) : null;
            if (classified?.kind === "overload") {
              matched = classified.matched;
              message = classified.message;
              startupOverload = true;
              accountFallback = SSE_ACCOUNT_FALLBACK_PATTERNS.includes(matched);
            } else if (classified?.kind === "sharingLimit") {
              sharingLimit = true;
              sharingLimitCode = classified.code;
              message = classified.message;
            }
          }
          break;
        }
        chunks.push(value);
        const decoded = decoder.decode(value, { stream: true });
        text += decoded;
        if (isSse) {
          let release = false;
          for (const frame of splitSseFrames(bootstrapState, decoded)) {
            if (!frame.trim()) continue;
            const classified = this.classifyBootstrapFrame(frame);
            if (classified.kind === "overload") {
              matched = classified.matched;
              message = classified.message;
              startupOverload = true;
              accountFallback = SSE_ACCOUNT_FALLBACK_PATTERNS.includes(matched);
              release = true;
              break;
            }
            if (classified.kind === "sharingLimit") {
              sharingLimit = true;
              sharingLimitCode = classified.code;
              message = classified.message;
              release = true;
              break;
            }
            if (classified.kind === "comment" || classified.kind === "handshake") {
              if (++bufferedHandshakes > SSE_BOOTSTRAP_MAX_EVENTS) {
                release = true;
                break;
              }
              continue;
            }
            release = true;
            break;
          }
          if (release) break;
          continue;
        }
        const lowerText = text.toLowerCase();
        const accountHit = SSE_ACCOUNT_FALLBACK_PATTERNS.find(p => lowerText.includes(p));
        if (accountHit) { matched = accountHit; accountFallback = true; break; }
        const retryHit = SSE_RETRY_PATTERNS.find(p => lowerText.includes(p));
        if (retryHit) { matched = retryHit; break; }
        if (SSE_USER_OUTPUT_PATTERNS.some(p => lowerText.includes(p))) break;
      }
    } catch (e) {
      if (e instanceof ResponsesJsonIdleTimeoutError) {
        reader.releaseLock();
        return { timeoutError: e };
      }
      dbg(this.tag, `peek read error: ${e.message}`);
    }

    if (matched || sharingLimit) {
      try { await reader.cancel(); } catch { }
      try { reader.releaseLock(); } catch { }
      return { matched, message: message || extractSseErrorMessage(text, matched || sharingLimitCode, this.capacityMessage), accountFallback, startupOverload, sharingLimit, sharingLimitCode, replacementBody: null };
    }

    reader.releaseLock();

    const upstream = response.body;
    let upstreamReader = null;
    const replacementBody = new ReadableStream({
      start(controller) {
        for (const c of chunks) controller.enqueue(c);
        upstreamReader = upstream.getReader();
      },
      async pull(controller) {
        try {
          const { done, value } = await upstreamReader.read();
          if (done) { controller.close(); return; }
          controller.enqueue(value);
        } catch (e) { controller.error(e); }
      },
      cancel(reason) {
        return upstreamReader?.cancel(reason);
      },
    });
    return { matched: null, message: null, accountFallback: false, startupOverload: false, sharingLimit: false, sharingLimitCode: null, replacementBody };
  }

  parseError(response, bodyText) {
    if (response.status === 429 && bodyText) {
      try {
        const json = JSON.parse(bodyText);
        const err = json?.error;
        if (err?.type === "usage_limit_reached") {
          const now = Date.now();
          let resetsAtMs = null;
          if (typeof err.resets_at === "number" && err.resets_at > 0) {
            const ms = err.resets_at * 1000;
            if (ms > now) resetsAtMs = ms;
          }
          if (!resetsAtMs && typeof err.resets_in_seconds === "number" && err.resets_in_seconds > 0) {
            resetsAtMs = now + err.resets_in_seconds * 1000;
          }
          if (resetsAtMs) {
            return { status: 429, message: err.message || bodyText, resetsAtMs };
          }
        }
      } catch { }
    }
    return super.parseError(response, bodyText);
  }

  transformRequest(model, body, stream, credentials) {
    if (body._compact || body._isCompact || body.compact === true) {
      throw new Error(this.scope === "chatgpt" ? "Compact requests are not supported for ChatGPT sign-in" : "Compact requests are not supported for Codex");
    }
    delete body._compact;
    delete body._isCompact;
    delete body.compact;
    delete body._autoCodexWebSearch;
    const sessionId = this.resolveCacheSessionId(body, credentials);
    const normalized = normalizeResponsesInput(body.input);
    if (normalized) body.input = normalized;
    const requestedModel = body.model || model;
    let variantTier = null;
    if (typeof requestedModel === "string" && requestedModel.endsWith("-ultrafast")) variantTier = "ultrafast";
    else if (typeof requestedModel === "string" && requestedModel.endsWith("-fast")) variantTier = "priority";
    let upstreamModel = getModelUpstreamId(this.responsesConfig.modelAlias, requestedModel);
    if (typeof upstreamModel === "string" && upstreamModel.endsWith("-ultrafast")) {
      variantTier = "ultrafast";
      upstreamModel = upstreamModel.slice(0, -"-ultrafast".length);
    } else if (typeof upstreamModel === "string" && upstreamModel.endsWith("-fast")) {
      variantTier = "priority";
      upstreamModel = upstreamModel.slice(0, -"-fast".length);
    }
    if (!body.input || (Array.isArray(body.input) && body.input.length === 0)) {
      body.input = [{ type: "message", role: "user", content: [{ type: "input_text", text: "..." }] }];
    }
    convertSystemToDeveloperRole(body);
    stripStoredItemReferences(body);
    normalizeResponsesTools(body, this.tag);
    body.stream = true;
    body.store = false;
    if (!body.prompt_cache_key && sessionId) body.prompt_cache_key = sessionId;
    body.model = upstreamModel;
    if (variantTier) body.service_tier = variantTier;
    delete body.parallel_tool_calls;
    const effortLevels = ["none", "minimal", "low", "medium", "high", "xhigh"];
    let modelEffort = null;
    for (const level of effortLevels) {
      if (typeof body.model === "string" && body.model.endsWith("-" + level)) {
        modelEffort = level;
        body.model = body.model.slice(0, -("-" + level).length);
        break;
      }
    }
    if (!body.reasoning) {
      const effort = this.normalizeReasoningEffort(body.model, body.reasoning_effort || modelEffort || "low");
      body.reasoning = { effort, summary: "auto" };
    } else {
      body.reasoning.effort = this.normalizeReasoningEffort(body.model, body.reasoning.effort);
      if (!body.reasoning.summary) body.reasoning.summary = "auto";
    }
    delete body.reasoning_effort;
    if (body.reasoning && body.reasoning.effort && body.reasoning.effort !== "none") {
      const include = Array.isArray(body.include) ? body.include : [];
      if (!include.includes("reasoning.encrypted_content")) include.push("reasoning.encrypted_content");
      body.include = include;
    }
    delete body.temperature;
    delete body.top_p;
    delete body.frequency_penalty;
    delete body.presence_penalty;
    delete body.logprobs;
    delete body.top_logprobs;
    delete body.n;
    delete body.seed;
    delete body.max_tokens;
    delete body.max_completion_tokens;
    delete body.max_output_tokens;
    delete body.user;
    delete body.prompt_cache_retention;
    delete body.metadata;
    delete body.stream_options;
    delete body.safety_identifier;
    delete body.previous_response_id;
    if (body.service_tier === "fast") body.service_tier = "priority";
    if (body.service_tier && body.service_tier !== "priority" && body.service_tier !== "ultrafast") delete body.service_tier;
    for (const k of Object.keys(body)) {
      if (!RESPONSES_API_ALLOWLIST.has(k)) delete body[k];
    }
    return body;
  }
}

export default ResponsesExecutor;

import {
  RIVER_PILOT_EFFORTS,
  RIVER_PILOT_META_CACHE_KEY,
  RIVER_PILOT_META_EFFORTS,
  RIVER_PILOT_RIVER_EFFORTS,
  RIVER_PILOT_USER_AGENT,
} from "../config/riverPilot.js";
import { resolveSessionId } from "../utils/sessionManager.js";

const LATE_ARGUMENT_CHARS = 160;

export function buildRiverPilotHeaders({ accessToken, apiKey, contentType = true, accept = "*/*" } = {}) {
  const token = accessToken || apiKey || "";
  const headers = {};
  if (contentType) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  if (accept) headers.Accept = accept;
  headers["User-Agent"] = RIVER_PILOT_USER_AGENT;
  return headers;
}

const modelOwners = new Map([
  ["moonshotai/Kimi-K3.1-Pro", "river"],
]);

export function rememberRiverPilotModelOwners(models) {
  for (const model of Array.isArray(models) ? models : []) {
    if (typeof model?.id === "string" && typeof model?.owner === "string") {
      modelOwners.set(model.id, model.owner);
    }
  }
}

function riverPilotOwnerFor(model, owner) {
  if (owner) return String(owner);
  const id = String(model || "");
  if (modelOwners.has(id)) return modelOwners.get(id);
  const lower = id.toLowerCase();
  const bare = lower.includes("/") ? lower.slice(lower.lastIndexOf("/") + 1) : lower;
  if (bare.startsWith("kimi")) return "river";
  if (bare.startsWith("muse-")) return "meta";
  return "";
}

export function riverPilotDialectFor(model, owner) {
  const resolved = riverPilotOwnerFor(model, owner);
  if (resolved === "river") {
    return {
      owner: "river",
      efforts: RIVER_PILOT_RIVER_EFFORTS,
      reasoningScope: "river:river",
      reasoningText: true,
      lateToolOutputs: "tool",
      cacheKey: null,
      messagePhases: false,
      cacheBreakpoints: false,
      annotations: false,
      hostedSearch: false,
      preserveToolChoiceOnCompaction: true,
      inlineDeveloperAsUser: true,
    };
  }
  if (resolved === "meta") {
    return {
      owner: "meta",
      efforts: RIVER_PILOT_META_EFFORTS,
      reasoningScope: "river:meta",
      reasoningText: false,
      lateToolOutputs: "user",
      cacheKey: RIVER_PILOT_META_CACHE_KEY,
      messagePhases: true,
      cacheBreakpoints: false,
      annotations: false,
      hostedSearch: false,
      preserveToolChoiceOnCompaction: false,
      inlineDeveloperAsUser: false,
    };
  }
  return {
    owner: resolved || null,
    efforts: RIVER_PILOT_EFFORTS,
    reasoningScope: "river",
    reasoningText: false,
    lateToolOutputs: "user",
    cacheKey: null,
    messagePhases: false,
    cacheBreakpoints: true,
    annotations: true,
    hostedSearch: true,
    preserveToolChoiceOnCompaction: false,
    inlineDeveloperAsUser: false,
  };
}

function cachesInstructions(model) {
  const raw = String(model ?? "");
  if (!raw.startsWith("gpt-")) return true;
  const version = raw.slice(4).split("-")[0];
  const parts = version.split(".");
  if (!/^\d+$/.test(parts[0])) return true;
  const major = Number(parts[0]);
  let minor = 0;
  if (parts.length > 1) {
    if (!/^\d+$/.test(parts[1])) return true;
    minor = Number(parts[1]);
  }
  return major < 6 || (major === 6 && minor < 2);
}

export function normalizeRiverPilotEffort(value, model, owner) {
  const effort = String(value ?? "");
  if (!effort) return null;
  const { efforts } = riverPilotDialectFor(model, owner);
  if (efforts.length === 0) return null;
  if (efforts.includes(effort)) return effort;
  return efforts.includes("high") ? "high" : efforts[efforts.length - 1];
}

function userText(text) {
  return {
    type: "message",
    role: "user",
    content: [{ type: "input_text", text }],
  };
}

function lateToolText(output, call) {
  let label;
  if (call) {
    const chars = [...call.arguments];
    let argumentsText = chars.slice(0, LATE_ARGUMENT_CHARS).join("");
    if (chars.length > LATE_ARGUMENT_CHARS) argumentsText += "…";
    label = `\`${call.name}\` call ${call.call_id} ${argumentsText}`;
  } else {
    label = `call ${output.call_id}`;
  }
  return `Result of ${label}:\n${output.output}`;
}

function isU64(value) {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function serializeContentPart(part, dialect) {
  if (!part || typeof part !== "object" || Array.isArray(part) || typeof part.type !== "string") return null;
  if (part.type === "input_text") {
    if (typeof part.text !== "string") return null;
    if (part.attached_video !== undefined && part.attached_video !== null && typeof part.attached_video !== "string") return null;
    const out = { type: "input_text", text: part.text };
    if (dialect.cacheBreakpoints && part.prompt_cache_breakpoint !== undefined && part.prompt_cache_breakpoint !== null) {
      out.prompt_cache_breakpoint = part.prompt_cache_breakpoint;
    }
    return out;
  }
  if (part.type === "input_image") {
    if (typeof part.image_url !== "string") return null;
    return { type: "input_image", image_url: part.image_url };
  }
  if (part.type === "output_text") {
    if (typeof part.text !== "string") return null;
    if (part.annotations !== undefined && !Array.isArray(part.annotations)) return null;
    const annotations = part.annotations ?? [];
    const kept = dialect.annotations
      ? annotations.filter((annotation) => (
        annotation && typeof annotation === "object" && !Array.isArray(annotation)
        && isU64(annotation.start_index) && isU64(annotation.end_index)
      ))
      : [];
    const out = { type: "output_text", text: part.text };
    if (kept.length) out.annotations = kept;
    return out;
  }
  return { type: part.type };
}

function parseMessage(raw, dialect) {
  if (raw.type !== "message") return null;
  if (raw.role !== "user" && raw.role !== "assistant" && raw.role !== "developer" && raw.role !== "system") return null;
  if (!Array.isArray(raw.content)) return null;
  if (raw.phase !== undefined && raw.phase !== null && typeof raw.phase !== "string") return null;
  if (raw.id !== undefined && raw.id !== null && typeof raw.id !== "string") return null;
  const content = [];
  for (const part of raw.content) {
    const parsed = serializeContentPart(part, dialect);
    if (!parsed) return null;
    content.push(parsed);
  }
  let role = raw.role;
  if (dialect.inlineDeveloperAsUser && (role === "developer" || role === "system")) role = "user";
  const out = { type: "message", role, content };
  if (typeof raw.phase === "string") out.phase = raw.phase;
  return out;
}

function parseReasoning(raw, dialect) {
  if (raw.type !== "reasoning") return { matched: false };
  if (typeof raw.id !== "string") return { matched: false };
  if (raw.summary !== undefined && !Array.isArray(raw.summary)) return { matched: false };
  if (raw.content !== undefined && !Array.isArray(raw.content)) return { matched: false };
  if (raw.encrypted_content !== undefined && raw.encrypted_content !== null && typeof raw.encrypted_content !== "string") {
    return { matched: false };
  }
  if (raw.source !== undefined && raw.source !== null && typeof raw.source !== "string") {
    return { matched: false };
  }
  const source = typeof raw.source === "string"
    ? raw.source
    : raw.id.startsWith("gemini/")
      ? "gemini"
      : raw.id.includes(":")
        ? "anthropic"
        : "openai";
  if (source !== dialect.reasoningScope) return { matched: true, filtered: true };
  const summary = raw.summary ?? [];
  const content = raw.content ?? [];
  const out = { type: "reasoning", id: raw.id, summary };
  if (dialect.reasoningText && content.length) out.content = content;
  if (typeof raw.encrypted_content === "string") out.encrypted_content = raw.encrypted_content;
  return { matched: true, value: out };
}

function parseFunctionCall(raw) {
  if (raw.type !== "function_call") return null;
  if (typeof raw.call_id !== "string" || typeof raw.name !== "string" || typeof raw.arguments !== "string") return null;
  if (raw.id !== undefined && raw.id !== null && typeof raw.id !== "string") return null;
  return { type: "function_call", call_id: raw.call_id, name: raw.name, arguments: raw.arguments };
}

function parseFunctionCallOutput(raw) {
  if (raw.type !== "function_call_output") return null;
  if (typeof raw.call_id !== "string" || typeof raw.output !== "string") return null;
  if (raw.is_error !== undefined && typeof raw.is_error !== "boolean") return null;
  if (raw.capture !== undefined && raw.capture !== null && typeof raw.capture !== "string") return null;
  if (raw.exit_code !== undefined && raw.exit_code !== null) {
    if (typeof raw.exit_code !== "number" || !Number.isInteger(raw.exit_code)
      || raw.exit_code < -2147483648 || raw.exit_code > 2147483647) {
      return null;
    }
  }
  return { type: "function_call_output", call_id: raw.call_id, output: raw.output };
}

function stripBreakpointFromItem(item) {
  if (!item || typeof item !== "object" || Array.isArray(item) || !Array.isArray(item.content)) return item;
  let changed = false;
  const content = item.content.map((part) => {
    if (!part || typeof part !== "object" || Array.isArray(part)) return part;
    if (!Object.prototype.hasOwnProperty.call(part, "prompt_cache_breakpoint")) return part;
    changed = true;
    const { prompt_cache_breakpoint: _breakpoint, ...rest } = part;
    return rest;
  });
  return changed ? { ...item, content } : item;
}

const HOSTED_RECORD_TYPES = new Set(["web_search_call", "anthropic_block", "anthropic_pause"]);
const CONTEXT_SIZES = new Set(["low", "medium", "high"]);

function hostedSearchFilters(tool) {
  const filters = tool?.filters;
  if (!filters || typeof filters !== "object" || Array.isArray(filters)) return null;
  for (const key of ["allowed_domains", "blocked_domains"]) {
    const domains = filters[key];
    if (!Array.isArray(domains) || domains.length === 0 || domains.length > 100) continue;
    const valid = domains.every((domain) => (
      typeof domain === "string" && domain.trim().length > 0 && !domain.includes("://") && !domain.includes("/")
    ));
    if (valid) return { [key]: domains };
  }
  return null;
}

function requestedHostedSearch(tools) {
  if (!Array.isArray(tools)) return null;
  const hostedTool = tools.find((tool) => (
    tool && typeof tool === "object" && !Array.isArray(tool)
    && typeof tool.type === "string" && tool.type.startsWith("web_search")
  ));
  const tool = hostedTool || tools.find((candidate) => (
    candidate && typeof candidate === "object" && !Array.isArray(candidate)
    && candidate.name === "web_search"
  ));
  if (!tool) return null;
  const context = typeof tool.search_context_size === "string"
    ? tool.search_context_size.toLowerCase()
    : "";
  return {
    contextSize: CONTEXT_SIZES.has(context) ? context : "medium",
    filters: hostedTool ? hostedSearchFilters(hostedTool) : null,
  };
}

function hostedSearchTool(search) {
  const tool = { type: "web_search", search_context_size: search.contextSize };
  if (search.filters) tool.filters = search.filters;
  return tool;
}

function normalizeTools(tools, dialect, search) {
  const list = Array.isArray(tools) ? tools : [];
  if (!search || !dialect.hostedSearch) return list;
  const kept = list.filter((tool) => {
    if (!tool || typeof tool !== "object" || Array.isArray(tool)) return true;
    if (tool.name === "web_search") return false;
    if (typeof tool.type === "string" && tool.type.startsWith("web_search")) return false;
    return true;
  });
  return [...kept, hostedSearchTool(search)];
}

function normalizeInputItem(raw, dialect, calls, answered, webSearch) {
  if (typeof raw === "string") return userText(raw);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return raw;

  if (raw.type === "message") {
    const value = parseMessage(raw, dialect);
    if (value) return value;
  }
  if (raw.type === "reasoning") {
    const parsed = parseReasoning(raw, dialect);
    if (parsed.matched) return parsed.filtered ? null : parsed.value;
  }
  if (raw.type === "function_call") {
    const value = parseFunctionCall(raw);
    if (value) return value;
  }
  if (raw.type === "function_call_output") {
    const value = parseFunctionCallOutput(raw);
    if (value) {
      const duplicate = answered.has(value.call_id);
      answered.add(value.call_id);
      if (duplicate && dialect.lateToolOutputs === "user") {
        return userText(lateToolText(value, calls.get(value.call_id)));
      }
      return value;
    }
  }
  if (HOSTED_RECORD_TYPES.has(raw.type)) {
    if (!(webSearch && raw.type === "web_search_call")) return null;
    return raw;
  }
  return dialect.cacheBreakpoints ? raw : stripBreakpointFromItem(raw);
}

function applyMessagePhases(items) {
  const out = [...items];
  let pendingReasoning = false;
  let index = 0;
  while (index < out.length) {
    const type = out[index]?.type;
    if (type === "reasoning") {
      pendingReasoning = true;
    } else if (type === "function_call") {
      pendingReasoning = false;
    } else if (type === "message" && out[index].role === "assistant") {
      pendingReasoning = false;
      const next = out.slice(index + 1).find((item) => item?.type !== "reasoning");
      if (next?.type === "function_call") out[index] = { ...out[index], phase: "commentary" };
    } else if (type === "message" && pendingReasoning) {
      out.splice(index, 0, {
        type: "message",
        role: "assistant",
        content: [{ type: "output_text", text: "(no visible output)" }],
      });
      pendingReasoning = false;
      index += 1;
    }
    index += 1;
  }
  return out;
}

export function riverPilotToolChoice(dialect, { toolsReadOnly = false, forceToolsNone = false } = {}) {
  if (toolsReadOnly && (forceToolsNone || !dialect.preserveToolChoiceOnCompaction)) return "none";
  return "auto";
}

export function shapeRiverPilotResponsesBody(body, {
  credentials,
  connectionId,
  model,
  owner,
  toolsReadOnly = false,
  forceToolsNone = false,
} = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return body;

  const resolvedModel = model || body.model;
  const dialect = riverPilotDialectFor(resolvedModel, owner);
  const requestedSearch = requestedHostedSearch(body.tools);
  const webSearch = Boolean(requestedSearch && dialect.hostedSearch);
  const tools = normalizeTools(body.tools, dialect, requestedSearch);

  let input = body.input;
  if (typeof input === "string") input = [userText(input)];

  if (Array.isArray(input)) {
    const calls = new Map();
    for (const item of input) {
      if (!item || typeof item !== "object" || Array.isArray(item) || item.type !== "function_call") continue;
      const call = parseFunctionCall(item);
      if (call) calls.set(call.call_id, call);
    }
    const answered = new Set();
    input = input
      .map((item) => normalizeInputItem(item, dialect, calls, answered, webSearch))
      .filter((item) => item !== null && item !== undefined);
    if (dialect.messagePhases) input = applyMessagePhases(input);
  }

  const instructions = typeof body.instructions === "string"
    ? body.instructions
    : body.instructions == null ? "" : String(body.instructions);
  const instructionsLeadInput = !cachesInstructions(resolvedModel) && instructions.length > 0;
  if (instructionsLeadInput) {
    input = [
      { type: "message", role: "developer", content: [{ type: "input_text", text: instructions }] },
      ...(Array.isArray(input) ? input : []),
    ];
  }

  const requestedEffort = body.reasoning?.effort ?? body.reasoning_effort;
  const effort = normalizeRiverPilotEffort(requestedEffort, resolvedModel, owner);

  let promptCacheKey = dialect.cacheKey;
  if (!promptCacheKey) {
    const supplied = typeof body.prompt_cache_key === "string" && body.prompt_cache_key
      ? body.prompt_cache_key
      : null;
    const sessionId = supplied || resolveSessionId({
      headers: credentials?.rawHeaders,
      body,
      connectionId: connectionId || credentials?.connectionId || credentials?.id,
      scope: "river-pilot",
    });
    if (sessionId) promptCacheKey = sessionId;
  }

  const include = ["reasoning.encrypted_content"];
  if (webSearch) include.push("web_search_call.action.sources");

  const shaped = {
    model: resolvedModel,
    input,
    tools,
    tool_choice: riverPilotToolChoice(dialect, { toolsReadOnly, forceToolsNone }),
    parallel_tool_calls: true,
    stream: true,
    store: false,
    include,
  };
  if (!instructionsLeadInput) shaped.instructions = instructions;
  if (effort) shaped.reasoning = { effort, summary: "auto" };
  if (promptCacheKey) shaped.prompt_cache_key = promptCacheKey;
  return shaped;
}

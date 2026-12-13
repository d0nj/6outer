import { ERROR_TYPES, DEFAULT_ERROR_MESSAGES, ERROR_SCOPE, REQUEST_SCOPED_CODES } from "../config/errorConfig.js";
import { REQUEST_ATTEMPT_BUDGET } from "../config/runtimeConfig.js";
import { FORMATS } from "../translator/formats.js";

export const ERROR_SCOPE_VALUES = ERROR_SCOPE;

const CONTEXT_PATTERNS = [
  "maximum context length",
  "context length",
  "context window",
  "too many tokens",
  "exceeds the maximum number of tokens",
  "prompt is too long",
  "too long for the context"
];
const CONTENT_POLICY_PATTERNS = [
  "content policy",
  "content_filter",
  "content filter",
  "prohibited content",
  "blocked by safety",
  "safety policy",
  "violat"
];

function matchesAny(text, patterns) {
  const lower = String(text || "").toLowerCase();
  return patterns.some((p) => lower.includes(p));
}

export function classifyRequestScopedError(text) {
  const value = String(text || "");
  if (matchesAny(value, CONTEXT_PATTERNS)) return REQUEST_SCOPED_CODES.CONTEXT_LENGTH;
  if (matchesAny(value, CONTENT_POLICY_PATTERNS)) return REQUEST_SCOPED_CODES.CONTENT_POLICY;
  return null;
}

export function classifyErrorScope(status, text) {
  const scoped = classifyRequestScopedError(text);
  if (scoped) return { scope: ERROR_SCOPE.REQUEST, requestScoped: true, code: scoped };
  if (status >= 400 && status < 500 && status !== 401 && status !== 402 && status !== 403 && status !== 404 && status !== 429) {
    return { scope: ERROR_SCOPE.REQUEST, requestScoped: true, code: REQUEST_SCOPED_CODES.INVALID_REQUEST };
  }
  if ([401, 402, 403, 404, 429].includes(status)) {
    return { scope: ERROR_SCOPE.CREDENTIAL, requestScoped: false, code: null };
  }
  if (status >= 500) return { scope: ERROR_SCOPE.TRANSPORT, requestScoped: false, code: null };
  return { scope: ERROR_SCOPE.UNKNOWN, requestScoped: false, code: null };
}

export function sanitizeClientMessage(statusCode, message) {
  const raw = String(message || "").trim();
  const fallback = DEFAULT_ERROR_MESSAGES[statusCode] || "An error occurred";
  if (!raw) return fallback;
  if (/^\[\d+\]:/.test(raw)) return fallback;
  if (/^\s*fetch failed\s*$/i.test(raw)) return fallback;
  if (/\b(UND_ERR_|ECONNRESET|EPIPE|ETIMEDOUT|ENOTFOUND|CERT_|cause:|\[cause\])/i.test(raw)) return fallback;
  if (raw.length > 280) return `${raw.slice(0, 277).trim()}...`;
  return raw;
}

export function buildErrorBodyForFormat(format, statusCode, message, codeOverride = null) {
  const safeMessage = sanitizeClientMessage(statusCode, message);
  const errorInfo = ERROR_TYPES[statusCode] || (statusCode >= 500
    ? { type: "server_error", code: "internal_server_error" }
    : { type: "invalid_request_error", code: "" });
  const code = codeOverride || errorInfo.code;
  const type = errorInfo.type;

  if (format === FORMATS.CLAUDE) {
    return { type: "error", error: { type, message: safeMessage, code } };
  }
  if (format === FORMATS.GEMINI || format === FORMATS.GEMINI_CLI || format === FORMATS.ANTIGRAVITY || format === FORMATS.VERTEX) {
    return { error: { code: statusCode, message: safeMessage, status: type.toUpperCase() } };
  }
  return { error: { message: safeMessage, type, code } };
}

export function parseRetryAfterMs(headers) {
  if (!headers) return null;
  const raw = typeof headers.get === "function" ? headers.get("retry-after") : headers["retry-after"] || headers["Retry-After"];
  if (!raw) return null;
  const trimmed = String(raw).trim();
  if (/^\d+(\.\d+)?$/.test(trimmed)) return Math.round(Number(trimmed) * 1000);
  const when = Date.parse(trimmed);
  return Number.isFinite(when) ? Math.max(when - Date.now(), 0) : null;
}

export function getSameAccountRetryDelayMs(status, headers, classification = null) {
  const text = classification?.text || "";
  const scoped = classification?.scope === ERROR_SCOPE.REQUEST || classification?.requestScoped === true;
  if (scoped) return null;
  if (status !== 429) return null;
  const retryAfterMs = parseRetryAfterMs(headers);
  if (retryAfterMs == null) return null;
  if (retryAfterMs > REQUEST_ATTEMPT_BUDGET.retryAfterMaxMs) return null;
  return retryAfterMs;
}

/**
 * Build OpenAI-compatible error response body
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Error message
 * @returns {object} Error response object
 */
export function buildErrorBody(statusCode, message, codeOverride = null) {
  return buildErrorBodyForFormat(FORMATS.OPENAI, statusCode, message, codeOverride);
}

/**
 * Create error Response object (for non-streaming)
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Error message
 * @returns {Response} HTTP Response object
 */
export function errorResponse(statusCode, message, extraHeaders = null, format = null, codeOverride = null) {
  const body = format
    ? buildErrorBodyForFormat(format, statusCode, message, codeOverride)
    : buildErrorBody(statusCode, message, codeOverride);
  return new Response(JSON.stringify(body), {
    status: statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      ...extraHeaders
    }
  });
}

/**
 * Write error to SSE stream (for streaming)
 * @param {WritableStreamDefaultWriter} writer - Stream writer
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Error message
 */
export async function writeStreamError(writer, statusCode, message, format = null) {
  const errorBody = format ? buildErrorBodyForFormat(format, statusCode, message) : buildErrorBody(statusCode, message);
  const encoder = new TextEncoder();
  await writer.write(encoder.encode(`data: ${JSON.stringify(errorBody)}\n\n`));
}

/**
 * Parse upstream provider error response
 * @param {Response} response - Fetch response from provider
 * @param {object} [executor] - Optional executor with parseError() override for provider-specific parsing
 * @returns {Promise<{statusCode: number, message: string, resetsAtMs?: number}>}
 */
export async function parseUpstreamError(response, executor = null) {
  let bodyText = "";
  try {
    bodyText = await response.text();
  } catch {
    bodyText = "";
  }

  let classification;
  let resetsAtMs;
  let upstreamMessage;
  let upstreamStatus = response.status;
  let upstreamCode = null;

  if (executor && typeof executor.parseError === "function") {
    try {
      const parsed = executor.parseError(response, bodyText);
      if (parsed && typeof parsed === "object") {
        upstreamStatus = parsed.status || response.status;
        upstreamMessage = parsed.message || "";
        resetsAtMs = parsed.resetsAtMs;
        upstreamCode = parsed.code || null;
      }
    } catch { }
  }

  if (!upstreamMessage) {
    try {
      const json = JSON.parse(bodyText);
      upstreamMessage = json.error?.message || json.message || json.error || bodyText;
      upstreamCode = json.error?.code || json.code || upstreamCode;
      if (json.error?.status && typeof json.error.status === "string") upstreamCode = upstreamCode || json.error.status;
    } catch {
      upstreamMessage = bodyText;
    }
  }

  const messageStr = typeof upstreamMessage === "string" ? upstreamMessage : JSON.stringify(upstreamMessage || "");
  classification = classifyErrorScope(upstreamStatus, messageStr);
  if (!classification.requestScoped && upstreamCode === REQUEST_SCOPED_CODES.CONTEXT_LENGTH) {
    classification = { scope: ERROR_SCOPE.REQUEST, requestScoped: true, code: REQUEST_SCOPED_CODES.CONTEXT_LENGTH };
  }
  if (!classification.requestScoped && upstreamCode === REQUEST_SCOPED_CODES.CONTENT_POLICY) {
    classification = { scope: ERROR_SCOPE.REQUEST, requestScoped: true, code: REQUEST_SCOPED_CODES.CONTENT_POLICY };
  }

  return {
    statusCode: upstreamStatus,
    message: messageStr,
    clientMessage: sanitizeClientMessage(upstreamStatus, messageStr),
    rawMessage: messageStr,
    upstreamCode,
    resetsAtMs,
    scope: classification.scope,
    requestScoped: classification.requestScoped,
    code: classification.code || upstreamCode || null
  };
}

/**
 * Create error result for chatCore handler
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Error message
 * @param {number} [resetsAtMs] - Optional precise cooldown expiry (ms epoch) for provider-specific quota errors
 * @returns {{ success: false, status: number, error: string, response: Response, resetsAtMs?: number }}
 */
export function createErrorResult(statusCode, message, resetsAtMs, extraHeaders = null, meta = {}) {
  const format = meta.format || null;
  const codeOverride = meta.code || null;
  const clientMessage = sanitizeClientMessage(statusCode, message);
  return {
    success: false,
    status: statusCode,
    error: clientMessage,
    rawError: message,
    resetsAtMs,
    scope: meta.scope || null,
    requestScoped: meta.requestScoped === true,
    code: codeOverride,
    response: errorResponse(statusCode, clientMessage, extraHeaders, format, codeOverride)
  };
}

/**
 * Create unavailable response when all accounts are rate limited
 * @param {number} statusCode - Original error status code
 * @param {string} message - Error message (without retry info)
 * @param {string} retryAfter - ISO timestamp when earliest account becomes available
 * @param {string} retryAfterHuman - Human-readable retry info e.g. "reset after 30s"
 * @returns {Response}
 */
export function unavailableResponse(statusCode, message, retryAfter, retryAfterHuman, extraHeaders = null, format = null) {
  const retryAfterSec = retryAfter
    ? Math.max(Math.ceil((new Date(retryAfter).getTime() - Date.now()) / 1000), 1)
    : null;
  const safeMessage = sanitizeClientMessage(statusCode, message);
  const msg = retryAfterHuman ? `${safeMessage} (${retryAfterHuman})` : safeMessage;
  const body = format
    ? buildErrorBodyForFormat(format, statusCode, msg)
    : buildErrorBody(statusCode, msg);
  const headers = {
    ...(extraHeaders || {}),
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*"
  };
  if (retryAfterSec) {
    const existingKey = Object.keys(headers).find((k) => k.toLowerCase() === "retry-after");
    const existing = existingKey ? Number(headers[existingKey]) : NaN;
    if (!existingKey || !Number.isFinite(existing) || retryAfterSec > existing) {
      if (existingKey && existingKey !== "retry-after") delete headers[existingKey];
      headers["retry-after"] = String(retryAfterSec);
    }
  }
  return new Response(JSON.stringify(body), { status: statusCode, headers });
}

/**
 * Format provider error with context
 * @param {Error} error - Original error
 * @param {string} provider - Provider name
 * @param {string} model - Model name
 * @param {number|string} statusCode - HTTP status code or error code
 * @returns {string} Formatted error message
 */
export function formatProviderError(error, provider, model, statusCode) {
  const code = statusCode || error.code || "FETCH_FAILED";
  const statusNum = Number(code);
  const message = error.message || "Unknown error";
  if (Number.isFinite(statusNum) && statusNum >= 400) {
    return sanitizeClientMessage(statusNum, message);
  }
  return sanitizeClientMessage(502, message);
}

export function sanitizeProviderErrorForLog(error) {
  const code = error?.cause?.code || error?.code || "";
  const message = error?.message || String(error || "");
  return `${message}${code ? ` [${code}]` : ""}`.trim();
}

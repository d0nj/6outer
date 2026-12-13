import { OPENAI_BLOCK } from "../schema/index.js";

// Client billing metadata must not become cached system instructions.
export function stripAnthropicBillingHeader(text) {
  if (typeof text !== "string") return "";
  return text.replace(/^x-anthropic-billing-header:[^\n]*(?:\r?\n)?/i, "");
}

// Collapse an OpenAI content-part array: a lone text part becomes a plain string,
// otherwise the array is returned as-is. Cache-aware targets retain marked blocks.
export function collapseTextParts(parts, opts = {}) {
  return parts.length === 1 && parts[0].type === OPENAI_BLOCK.TEXT
    && !(opts.preserveCacheControl && parts[0].cache_control) ? parts[0].text : parts;
}

export function flattenTextParts(parts, opts = {}) {
  if (!parts.length || !parts.every((part) => part.type === OPENAI_BLOCK.TEXT)) return parts;
  if (opts.preserveCacheControl && parts.some((part) => part.cache_control)) return parts;
  return parts.map((part) => part.text || "").join("\n");
}

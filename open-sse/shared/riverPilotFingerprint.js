import { RIVER_PILOT_EFFORTS, RIVER_PILOT_USER_AGENT } from "../config/riverPilot.js";
import { resolveSessionId } from "../utils/sessionManager.js";

const RESPONSES_FIELDS = new Set([
  "model",
  "input",
  "instructions",
  "tools",
  "tool_choice",
  "parallel_tool_calls",
  "stream",
  "store",
  "include",
  "reasoning",
  "prompt_cache_key",
]);

const REASONING_SCOPE = "river";

export function buildRiverPilotHeaders({ accessToken, apiKey } = {}) {
  const token = accessToken || apiKey || "";
  const headers = {
    "Content-Type": "application/json",
    "Accept": "*/*",
    "User-Agent": RIVER_PILOT_USER_AGENT,
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export function normalizeRiverPilotEffort(value) {
  const effort = String(value ?? "").trim().toLowerCase();
  if (!effort || effort === "auto" || effort === "none") return null;
  if (effort === "low" || effort === "minimal") return "low";
  if (effort === "max" || effort === "ultra") return "max";
  if (effort === "high" || effort === "medium" || effort === "xhigh") return "high";
  return RIVER_PILOT_EFFORTS.includes(effort) ? effort : "high";
}

function normalizeInputItem(item) {
  if (typeof item === "string") {
    return {
      type: "message",
      role: "user",
      content: [{ type: "input_text", text: item }],
    };
  }
  if (!item || typeof item !== "object" || Array.isArray(item)) return item;
  const out = { ...item };

  if (out.type === "reasoning") {
    if (out.source && out.source !== REASONING_SCOPE) return null;
    delete out.source;
    delete out.native_step;
    return out;
  }

  if (out.type === "message" || out.type === "function_call" || (!out.type && out.role)) {
    delete out.id;
    delete out.native_step;
  }

  if (out.type === "message" || (!out.type && out.role)) {
    if (Array.isArray(out.content)) {
      out.content = out.content.map((part) => {
        if (!part || typeof part !== "object" || Array.isArray(part)) return part;
        const clean = { ...part };
        delete clean.attached_video;
        if (Array.isArray(clean.annotations)) {
          const kept = clean.annotations.filter(
            (a) => a && typeof a === "object" && a.type === "url_citation"
              && Number.isInteger(a.start_index) && Number.isInteger(a.end_index)
          );
          if (kept.length) clean.annotations = kept;
          else delete clean.annotations;
        }
        return clean;
      });
    }
    if (out.role === "developer" || out.role === "system") out.role = "user";
  }

  if (out.type === "function_call_output") {
    delete out.is_error;
    delete out.capture;
    delete out.exit_code;
  }

  return out;
}

export function shapeRiverPilotResponsesBody(body, { credentials, connectionId, model } = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return body;

  if (Array.isArray(body.input)) {
    body.input = body.input.map(normalizeInputItem).filter(Boolean);
  }

  if (model && !body.model) body.model = model;

  const requestedEffort = body.reasoning?.effort ?? body.reasoning_effort;
  if (requestedEffort !== undefined) {
    const effort = normalizeRiverPilotEffort(requestedEffort);
    if (effort) {
      const current = body.reasoning && typeof body.reasoning === "object" && !Array.isArray(body.reasoning)
        ? body.reasoning
        : {};
      body.reasoning = { ...current, effort, summary: "auto" };
    } else {
      delete body.reasoning;
    }
    delete body.reasoning_effort;
  } else if (body.reasoning && typeof body.reasoning === "object" && !Array.isArray(body.reasoning)) {
    body.reasoning = { ...body.reasoning, summary: body.reasoning.summary || "auto" };
  }

  if (!body.prompt_cache_key) {
    const sessionId = resolveSessionId({
      headers: credentials?.rawHeaders,
      body,
      connectionId: connectionId || credentials?.connectionId || credentials?.id,
      scope: "river-pilot",
    });
    if (sessionId) body.prompt_cache_key = sessionId;
  }

  if (typeof body.instructions !== "string") {
    body.instructions = body.instructions == null ? "" : String(body.instructions);
  }
  body.tools = Array.isArray(body.tools) ? body.tools : [];
  body.tool_choice = body.tool_choice || "auto";
  body.parallel_tool_calls = true;
  body.stream = true;
  body.store = false;
  const include = Array.isArray(body.include) ? [...body.include] : [];
  if (!include.includes("reasoning.encrypted_content")) include.unshift("reasoning.encrypted_content");
  body.include = include;

  for (const key of Object.keys(body)) {
    if (!RESPONSES_FIELDS.has(key)) delete body[key];
  }
  return body;
}

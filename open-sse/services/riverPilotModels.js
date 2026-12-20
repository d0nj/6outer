import { RIVER_PILOT_MODELS_URL } from "../config/riverPilot.js";
import { buildRiverPilotHeaders, rememberRiverPilotModelOwners } from "../shared/riverPilotFingerprint.js";
import { riverPilotWireFetch } from "../utils/riverPilotWire.js";
import { refreshProviderCredentials } from "./oauthCredentialManager.js";

const EXCLUDED_OWNERS = new Set(["anthropic", "gemini"]);

function hasValue(list, value) {
  return Array.isArray(list) && list.includes(value);
}

export function normalizeRiverPilotModels(payload) {
  const raw = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload?.models)
      ? payload.models
      : Array.isArray(payload)
        ? payload
        : [];
  const out = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const id = typeof entry.id === "string" ? entry.id.trim() : "";
    if (!id) continue;
    const owner = typeof entry.owned_by === "string"
      ? entry.owned_by
      : typeof entry.owner === "string"
        ? entry.owner
        : "";
    if (EXCLUDED_OWNERS.has(owner)) continue;
    const reasoning = entry.reasoning;
    const contextLength = entry.context_length || entry.contextLength
      || entry.top_provider?.context_length || entry.limit?.context || undefined;
    const maxOutputTokens = entry.max_output_tokens || entry.maxOutputTokens
      || entry.top_provider?.max_output_tokens || entry.limit?.output || undefined;
    const isVL = hasValue(entry.architecture?.input_modalities, "image")
      || hasValue(entry.modalities?.input, "image")
      || entry.vision === true;
    const isReasoning = Boolean(reasoning)
      || hasValue(entry.supported_parameters, "reasoning")
      || hasValue(entry.supported_parameters, "include_reasoning")
      || entry.isReasoning === true;
    out.push({
      id,
      name: entry.display_name || entry.name || id,
      ...(owner ? { owner } : {}),
      ...(contextLength ? { contextLength } : {}),
      ...(maxOutputTokens ? { maxOutputTokens } : {}),
      ...(isVL ? { isVL: true } : {}),
      ...(isReasoning ? { isReasoning: true } : {}),
      ...(Array.isArray(reasoning?.supported_efforts) ? { supportedEfforts: [...reasoning.supported_efforts].reverse() } : {}),
    });
  }
  return out;
}

export async function fetchRiverPilotModels(credentials, { log, onCredentialsRefreshed, fetchImpl = riverPilotWireFetch } = {}) {
  const request = async (token) => fetchImpl(RIVER_PILOT_MODELS_URL, {
    method: "GET",
    headers: buildRiverPilotHeaders({ accessToken: token, contentType: false }),
  });
  let token = credentials?.accessToken || credentials?.apiKey;
  if (!token) return { models: [], warning: "No valid River Pilot token found" };
  let response = await request(token);
  if ((response.status === 401 || response.status === 403) && credentials?.refreshToken) {
    const refreshed = await refreshProviderCredentials("river-pilot", credentials, log);
    if (refreshed?.accessToken) {
      await onCredentialsRefreshed?.(refreshed);
      token = refreshed.accessToken;
      response = await request(token);
    }
  }
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    return { models: [], warning: `River Pilot models request failed: ${response.status} ${text.slice(0, 200)}` };
  }
  const payload = await response.json();
  const models = normalizeRiverPilotModels(payload);
  rememberRiverPilotModelOwners(models);
  return { models };
}

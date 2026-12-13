import {
  getProviderCredentials, clearAccountError,
} from "../services/auth.js";
import { getModelInfo, getComboModels } from "../services/model.js";
import { getKeyAccessContext, enforceKeyAccess } from "../services/keyAccess.js";
import { handleTtsCore } from "open-sse/handlers/ttsCore.js";
import { errorResponse } from "open-sse/utils/error.js";
import { HTTP_STATUS } from "open-sse/config/runtimeConfig.js";
import { AI_PROVIDERS } from "@/shared/constants/providers";
import * as log from "../utils/logger.js";
import { enforceApiKey, expandCombo, runCredentialLoop } from "./runHosted.js";

// Derived from providers.js: any TTS provider not noAuth requires stored credentials
const CREDENTIALED_PROVIDERS = new Set(
  Object.entries(AI_PROVIDERS)
    .filter(([, p]) => p.serviceKinds?.includes("tts") && !p.noAuth && p.ttsConfig?.authType !== "none")
    .map(([id]) => id)
);

export async function handleTts(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return errorResponse(HTTP_STATUS.BAD_REQUEST, "Invalid JSON body");
  }

  const url = new URL(request.url);
  const modelStr = body.model;
  const responseFormat = url.searchParams.get("response_format") || body.response_format || "mp3"; // mp3 (default) | json
  const language = body.language || ""; // Optional language hint (currently used by Gemini)
  const style = body.style || ""; // Optional style/voice instructions (e.g. Xiaomi MiMo)
  log.request("POST", `${url.pathname} | ${modelStr} | format=${responseFormat}${language ? ` | lang=${language}` : ""}`);

  const { denied, settings } = await enforceApiKey(request);
  if (denied) return denied;

  if (!modelStr) return errorResponse(HTTP_STATUS.BAD_REQUEST, "Missing model");
  if (!body.input) return errorResponse(HTTP_STATUS.BAD_REQUEST, "Missing required field: input");

  // Per-key access control: requested target, before combo expansion.
  const keyAccessDenied = await enforceKeyAccess(await getKeyAccessContext(request), modelStr);
  if (keyAccessDenied) return keyAccessDenied;

  // Combo expansion: model may be a combo name → run fallback/round-robin across models
  const comboModels = await getComboModels(modelStr);
  if (comboModels) {
    return expandCombo({
      settings,
      modelStr,
      comboModels,
      body,
      tag: "TTS",
      handleSingleModel: (b, m) => handleSingleModelTts(b, m, responseFormat, language, style),
    });
  }

  return handleSingleModelTts(body, modelStr, responseFormat, language, style);
}

async function handleSingleModelTts(body, modelStr, responseFormat, language, style) {
  const modelInfo = await getModelInfo(modelStr);
  if (!modelInfo.provider) return errorResponse(HTTP_STATUS.BAD_REQUEST, "Invalid model format");

  const { provider, model } = modelInfo;
  log.info("ROUTING", `Provider: ${provider}, Voice: ${model}`);

  if (!CREDENTIALED_PROVIDERS.has(provider)) {
    const result = await handleTtsCore({ provider, model, input: body.input, responseFormat, language, style });
    if (result.success) return result.response;
    return errorResponse(result.status || HTTP_STATUS.BAD_GATEWAY, result.error || "TTS failed");
  }

  return runCredentialLoop({
    provider,
    model,
    fetchCredentials: (excludeConnectionIds) => provider === "xai"
      ? getProviderCredentials(provider, excludeConnectionIds, model, { authType: "apikey" })
      : getProviderCredentials(provider, excludeConnectionIds, model),
    invoke: (credentials) => handleTtsCore({ provider, model, input: body.input, credentials, responseFormat, language, style, options: body }),
    onSuccess: async ({ credentials }) => {
      await clearAccountError(credentials.connectionId, credentials, model);
    },
    onCredentialsMissing: provider === "ollama-local" ? async () => {
      const result = await handleTtsCore({ provider, model, input: body.input, credentials: null, responseFormat, language, style });
      if (result.success) return result.response;
      return errorResponse(result.status || HTTP_STATUS.BAD_GATEWAY, result.error || "TTS failed");
    } : undefined,
  });
}

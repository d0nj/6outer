import {
  getProviderCredentials, clearAccountError,
} from "../services/auth.js";
import { getCustomModels } from "@/lib/localDb";
import { getModelInfo } from "../services/model.js";
import { getKeyAccessContext, enforceKeyAccessResolved } from "../services/keyAccess.js";
import { handleSttCore } from "open-sse/handlers/sttCore.js";
import { errorResponse } from "open-sse/utils/error.js";
import { HTTP_STATUS } from "open-sse/config/runtimeConfig.js";
import { AI_PROVIDERS } from "@/shared/constants/providers";
import * as log from "../utils/logger.js";
import { checkAndRefreshToken } from "../services/tokenRefresh.js";
import { resolveConnectionProxyConfig } from "@/lib/network/connectionProxy.js";
import { isChatGPTSharingConnection } from "open-sse/shared/chatgptSharing.js";
import { enforceApiKey, runCredentialLoop } from "./runHosted.js";

// Providers requiring credentials for STT
const CREDENTIALED_PROVIDERS = new Set(
  Object.entries(AI_PROVIDERS)
    .filter(([, p]) => p.serviceKinds?.includes("stt") && !p.noAuth && p.sttConfig?.authType !== "none")
    .map(([id]) => id)
);

// Custom-model transport marker: models registered through
// /api/models/custom may pin a specialized STT transport (e.g.
// "gemini-live"). The engine dispatches on the marker itself, so the app
// layer only resolves it — same getModelInfo-style provider+model pairing,
// restricted to type "stt" records.
async function resolveCustomModelTransport(provider, model) {
  try {
    const customModels = await getCustomModels();
    const hit = customModels.find((c) => c && c.type === "stt"
      && c.providerAlias === provider && c.id === model
      && typeof c.transport === "string" && c.transport.trim());
    return hit ? hit.transport.trim() : null;
  } catch {
    return null; // DB unreadable → built-in registry marker still applies
  }
}

export async function handleStt(request) {
  let formData;
  try {
    formData = await request.formData();
  } catch {
    return errorResponse(HTTP_STATUS.BAD_REQUEST, "Invalid multipart form data");
  }

  const modelStr = formData.get("model");
  log.request("POST", `/v1/audio/transcriptions | ${modelStr}`);

  const { denied } = await enforceApiKey(request);
  if (denied) return denied;

  if (!modelStr) return errorResponse(HTTP_STATUS.BAD_REQUEST, "Missing model");
  if (!formData.get("file")) return errorResponse(HTTP_STATUS.BAD_REQUEST, "Missing required field: file");

  const modelInfo = await getModelInfo(modelStr);
  if (!modelInfo.provider) return errorResponse(HTTP_STATUS.BAD_REQUEST, "Invalid model format");

  const { provider, model } = modelInfo;
  if (provider === "codex" && model !== "transcribe") return errorResponse(400, "Use model cx/transcribe for Codex STT");

  // Per-key access control: checked before any credential lookup.
  const keyAccessDenied = await enforceKeyAccessResolved(await getKeyAccessContext(request), modelStr, provider, model);
  if (keyAccessDenied) return keyAccessDenied;

  log.info("ROUTING", `Provider: ${provider}, Model: ${model}`);

  const modelTransport = await resolveCustomModelTransport(provider, model);

  // noAuth providers
  if (!CREDENTIALED_PROVIDERS.has(provider)) {
    const result = await handleSttCore({ provider, model, formData, sttConfig: AI_PROVIDERS[provider]?.sttConfig, transport: modelTransport });
    if (result.success) return result.response;
    return errorResponse(result.status || HTTP_STATUS.BAD_GATEWAY, result.error || "STT failed");
  }

  const isXai = provider === "xai";

  return runCredentialLoop({
    provider,
    model,
    signal: request.signal,
    fetchCredentials: (excludeConnectionIds) => isXai
      ? getProviderCredentials(provider, excludeConnectionIds, model, { authType: "apikey" })
      : getProviderCredentials(provider, excludeConnectionIds, model),
    validateCredentials: async (credentials) => {
      if (provider === "codex" && isChatGPTSharingConnection(credentials)) {
        return errorResponse(501, "Codex transcription requires re-authentication");
      }
      return null;
    },
    invoke: async (credentials, { signal }) => {
      try {
        const isCodex = provider === "codex";
        let attemptCredentials = credentials;
        if (isCodex) attemptCredentials = await checkAndRefreshToken(provider, attemptCredentials);
        const proxyOptions = isCodex
          ? await resolveConnectionProxyConfig(attemptCredentials._connection?.providerSpecificData || attemptCredentials.providerSpecificData)
          : undefined;
        const args = { provider, model, formData, credentials: attemptCredentials, sttConfig: AI_PROVIDERS[provider]?.sttConfig, transport: modelTransport, signal, proxyOptions };
        if (isXai) args.proxyOptions = await resolveConnectionProxyConfig(attemptCredentials._connection?.providerSpecificData || attemptCredentials.providerSpecificData);
        let result = await handleSttCore(args);
        if (isCodex && result.status === 401 && attemptCredentials.refreshToken && !request.signal.aborted) {
          const previous = attemptCredentials.accessToken;
          attemptCredentials = await checkAndRefreshToken(provider, attemptCredentials, { force: true });
          if (attemptCredentials.accessToken !== previous) result = await handleSttCore({ ...args, credentials: attemptCredentials });
        }
        if (result.success && isCodex) {
          await clearAccountError(credentials.connectionId, attemptCredentials, model);
        }
        return result;
      } catch {
        return errorResponse(HTTP_STATUS.BAD_GATEWAY, "STT credential or transport failure");
      }
    },
    interceptFailure: async ({ result }) => {
      if (request.signal.aborted) return errorResponse(504, "Transcription cancelled");
      if (provider === "codex" && [400, 413, 501, 504].includes(result.status)) {
        return result.response || errorResponse(result.status, result.error);
      }
      if (isXai && [400, 413, 415, 422, 504].includes(result.status)) {
        return result.response || errorResponse(result.status, result.error);
      }
      return null;
    },
  });
}

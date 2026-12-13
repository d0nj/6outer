import { extractApiKey, isValidApiKey, markAccountUnavailable } from "../services/auth.js";
import { getSettings } from "@/lib/localDb";
import { errorResponse, unavailableResponse } from "open-sse/utils/error.js";
import { HTTP_STATUS } from "open-sse/config/runtimeConfig.js";
import { handleComboChat } from "open-sse/services/combo.js";
import * as log from "../utils/logger.js";

export async function enforceApiKey(request, { verbose = false } = {}) {
  const apiKey = extractApiKey(request);
  if (verbose) {
    if (apiKey) {
      log.debug("AUTH", `API Key: ${log.maskKey(apiKey)}`);
    } else {
      log.debug("AUTH", "No API key provided (local mode)");
    }
  }

  const settings = await getSettings();
  if (settings.requireApiKey) {
    if (!apiKey) {
      if (verbose) log.warn("AUTH", "Missing API key (requireApiKey=true)");
      return { denied: errorResponse(HTTP_STATUS.UNAUTHORIZED, "Missing API key"), apiKey, settings };
    }
    const valid = await isValidApiKey(apiKey);
    if (!valid) {
      if (verbose) log.warn("AUTH", "Invalid API key (requireApiKey=true)");
      return { denied: errorResponse(HTTP_STATUS.UNAUTHORIZED, "Invalid API key"), apiKey, settings };
    }
  }

  return { denied: null, apiKey, settings };
}

export function expandCombo({ settings, modelStr, comboModels, body, handleSingleModel, tag, noun = "models" }) {
  const comboStrategies = settings.comboStrategies || {};
  const comboStrategy = comboStrategies[modelStr]?.fallbackStrategy || settings.comboStrategy || "fallback";
  const comboStickyLimit = settings.comboStickyRoundRobinLimit;
  log.info(tag, `Combo "${modelStr}" with ${comboModels.length} ${noun} (strategy: ${comboStrategy}, sticky: ${comboStickyLimit})`);
  return handleComboChat({
    body,
    models: comboModels,
    handleSingleModel,
    log,
    comboName: modelStr,
    comboStrategy,
    comboStickyLimit,
  });
}

export async function runCredentialLoop({
  provider,
  model,
  tag,
  label,
  unavailableStatus,
  announceAccount = true,
  fetchCredentials,
  validateCredentials,
  invoke,
  onSuccess,
  interceptFailure,
  markUnavailable,
  respondFailure,
  onCredentialsMissing,
}) {
  const excludeConnectionIds = new Set();
  const envelopeLabel = label ?? `[${provider}/${model}]`;
  let lastError = null;
  let lastStatus = null;
  let lastHeaders = null;

  while (true) {
    const credentials = await fetchCredentials(excludeConnectionIds);

    if (!credentials || credentials.allRateLimited) {
      if (credentials?.allRateLimited) {
        const errorMsg = lastError || credentials.lastError || "Unavailable";
        const status = unavailableStatus !== undefined
          ? (typeof unavailableStatus === "function" ? unavailableStatus({ credentials, lastStatus, lastError, errorMsg }) : unavailableStatus)
          : lastStatus || Number(credentials.lastErrorCode) || HTTP_STATUS.SERVICE_UNAVAILABLE;
        if (tag) log.warn(tag, `${envelopeLabel} ${errorMsg} (${credentials.retryAfterHuman})`);
        return unavailableResponse(status, `${envelopeLabel} ${errorMsg}`, credentials.retryAfter, credentials.retryAfterHuman, lastHeaders);
      }
      if (excludeConnectionIds.size === 0) {
        if (onCredentialsMissing) {
          const missing = await onCredentialsMissing(credentials);
          if (missing) return missing;
        }
        if (tag) log.error("AUTH", `No credentials for provider: ${provider}`);
        return errorResponse(HTTP_STATUS.BAD_REQUEST, `No credentials for provider: ${provider}`);
      }
      if (tag) log.warn(tag, "No more accounts available", { provider });
      return errorResponse(lastStatus || HTTP_STATUS.SERVICE_UNAVAILABLE, lastError || "All accounts unavailable", lastHeaders);
    }

    if (validateCredentials) {
      const validated = await validateCredentials(credentials, { lastError, lastStatus });
      if (validated instanceof Response) return validated;
      if (validated?.skip) {
        excludeConnectionIds.add(credentials.connectionId);
        if (validated.lastError !== undefined) lastError = validated.lastError;
        if (validated.lastStatus !== undefined) lastStatus = validated.lastStatus;
        continue;
      }
    }

    if (announceAccount) log.info("AUTH", `\x1b[32mUsing ${provider} account: ${credentials.connectionName}\x1b[0m`);

    const result = await invoke(credentials);
    if (result instanceof Response) return result;

    if (result.success) {
      if (onSuccess) {
        const shaped = await onSuccess({ credentials, result });
        if (shaped) return shaped;
      }
      return result.response;
    }

    if (interceptFailure) {
      const intercepted = await interceptFailure({ credentials, result });
      if (intercepted) return intercepted;
    }

    const marked = markUnavailable
      ? await markUnavailable({ credentials, result, provider, model, lastError, lastStatus })
      : await markAccountUnavailable(credentials.connectionId, result.status, result.error, provider, model);
    const { shouldFallback } = marked;

    if (shouldFallback) {
      if (marked.fallbackLog !== false && tag) log.warn("AUTH", `Account ${credentials.connectionName} unavailable (${result.status}), trying fallback`);
      if (marked.lastHeaders !== undefined) lastHeaders = marked.lastHeaders;
      excludeConnectionIds.add(credentials.connectionId);
      lastError = result.error;
      lastStatus = result.status;
      continue;
    }

    return respondFailure ? respondFailure({ credentials, result }) : (result.response || errorResponse(result.status, result.error));
  }
}

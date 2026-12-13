import { PROVIDERS, PROVIDER_OAUTH } from "../../config/providers.js";
import { OAUTH_ENDPOINTS, CODEX_ORIGINATOR, getCodexUserAgent } from "../../config/appConstants.js";
import { dedupRefresh } from "./dedup.js";
import { classifyOAuthRefreshError } from "./generic.js";

let _xaiServiceSingleton = null;
export async function refreshXaiToken(refreshToken, log) {
  if (!refreshToken) return null;
  return dedupRefresh("xai", refreshToken, async () => {
    try {
      if (!_xaiServiceSingleton) {
        const mod = await import("../../../src/lib/oauth/services/xai.js");
        _xaiServiceSingleton = new mod.XaiService();
      }
      const tokens = await _xaiServiceSingleton.refreshAccessToken(refreshToken);
      return {
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token || refreshToken,
        expiresIn: tokens.expires_in,
        idToken: tokens.id_token,
      };
    } catch (e) {
      log?.warn?.("TOKEN_REFRESH", `xai refresh failed: ${e?.message || e}`);
      const msg = String(e?.message || "");
      if (msg.includes("invalid_grant") || msg.includes("invalid_request")) {
        return { error: "invalid_grant" };
      }
      return null;
    }
  }, log);
}

async function refreshLegacyCodexToken(refreshToken, log) {
  const legacy = PROVIDER_OAUTH["codex"] || {};
  const tokenUrl = legacy.tokenUrl || "https://auth.openai.com/oauth/token";
  const legacyClientId = legacy.clientId || "app_EMoamEEZ73f0CkXaXp7hrann";
  return dedupRefresh("codex-legacy", refreshToken, async () => {
    try {
      const response = await fetch(tokenUrl, {
        method: "POST",
        headers: {
          originator: CODEX_ORIGINATOR,
          "User-Agent": getCodexUserAgent(),
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          client_id: legacyClientId,
          grant_type: "refresh_token",
          refresh_token: refreshToken,
          refresh_reason: "proactive_expiry",
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        const failure = classifyOAuthRefreshError(errorText, response.status);
        if (failure.permanent) {
          log?.error?.("TOKEN_REFRESH", "Codex refresh token already used or invalid. Re-auth required.", {
            status: response.status,
            code: failure.code,
          });
          return { error: "unrecoverable_refresh_error", code: failure.code };
        }

        log?.error?.("TOKEN_REFRESH", "Failed to refresh Codex token", {
          status: response.status,
          error: errorText,
          code: failure.code,
          permanent: failure.permanent,
        });
        return null;
      }

      const tokens = await response.json();

      log?.info?.("TOKEN_REFRESH", "Successfully refreshed Codex token", {
        hasNewAccessToken: !!tokens.access_token,
        hasNewRefreshToken: !!tokens.refresh_token,
        hasIdToken: !!tokens.id_token,
        expiresIn: tokens.expires_in,
      });

      return {
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token || refreshToken,
        idToken: tokens.id_token,
        expiresIn: tokens.expires_in,
      };
    } catch (error) {
      log?.error?.("TOKEN_REFRESH", "Network error refreshing Codex token: " + error.message);
      return null;
    }
  }, log);
}

export async function refreshCodexToken(refreshToken, log) {
  if (!refreshToken) return null;
  return refreshLegacyCodexToken(refreshToken, log);
}

export async function refreshChatGPTToken(refreshToken, log, clientId) {
  if (!refreshToken) return null;
  if (!clientId) {
    log?.error?.("TOKEN_REFRESH", "ChatGPT refresh missing client_id. Re-auth required.", { code: "missing_client_id" });
    return { error: "unrecoverable_refresh_error", code: "missing_client_id" };
  }
  const tokenUrl = PROVIDER_OAUTH["chatgpt"]?.tokenUrl || PROVIDERS.chatgpt?.tokenUrl || PROVIDERS.chatgpt?.oauth?.tokenUrl || OAUTH_ENDPOINTS.openai?.token || "https://auth.openai.com/api/accounts/oauth/token";
  const resource = PROVIDER_OAUTH["chatgpt"]?.resource || PROVIDERS.chatgpt?.resource || PROVIDERS.chatgpt?.oauth?.resource || "https://api.openai.com/v1";
  return dedupRefresh("chatgpt:" + clientId, refreshToken, async () => {
    try {
      const response = await fetch(tokenUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
        body: new URLSearchParams({
          grant_type: "refresh_token",
          client_id: clientId,
          refresh_token: refreshToken,
          resource,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        const failure = classifyOAuthRefreshError(errorText, response.status);
        if (failure.permanent) {
          log?.error?.("TOKEN_REFRESH", "ChatGPT refresh token already used or invalid. Re-auth required.", {
            status: response.status,
            code: failure.code,
          });
          return { error: "unrecoverable_refresh_error", code: failure.code };
        }

        log?.error?.("TOKEN_REFRESH", "Failed to refresh ChatGPT token", {
          status: response.status,
          error: errorText,
          code: failure.code,
          permanent: failure.permanent,
        });
        return null;
      }

      const tokens = await response.json();
      const scopes = tokens.scope?.split(" ").filter(Boolean);

      log?.info?.("TOKEN_REFRESH", "Successfully refreshed ChatGPT token", {
        hasNewAccessToken: !!tokens.access_token,
        hasNewRefreshToken: !!tokens.refresh_token,
        expiresIn: tokens.expires_in,
      });

      return {
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token || refreshToken,
        expiresIn: tokens.expires_in ?? 3600,
        scopes,
        ...(tokens.scope ? { providerSpecificData: { scopes } } : {}),
      };
    } catch (error) {
      log?.error?.("TOKEN_REFRESH", "Network error refreshing ChatGPT token: " + error.message);
      return null;
    }
  }, log);
}

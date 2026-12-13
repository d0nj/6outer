import { PROVIDER_OAUTH } from "../../config/providers.js";
import { OAUTH_ENDPOINTS } from "../../config/appConstants.js";
import { dedupRefresh } from "./dedup.js";

export async function refreshGoogleToken(refreshToken, clientId, clientSecret, log) {
  if (!refreshToken) return null;
  return dedupRefresh(`google:${clientId}`, refreshToken, async () => {
  try {
    const response = await fetch(OAUTH_ENDPOINTS.google.token, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
        client_id: clientId,
        client_secret: clientSecret,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      log?.error?.("TOKEN_REFRESH", "Failed to refresh Google token", { status: response.status, error: errorText });
      return null;
    }

    const tokens = await response.json();
    log?.info?.("TOKEN_REFRESH", "Successfully refreshed Google token", { hasNewAccessToken: !!tokens.access_token, expiresIn: tokens.expires_in });
    return { accessToken: tokens.access_token, refreshToken: tokens.refresh_token || refreshToken, expiresIn: tokens.expires_in };
  } catch (error) {
    log?.error?.("TOKEN_REFRESH", `Network error refreshing Google token: ${error.message}`);
    return null;
  }
  }, log);
}

// ── MiniMax Code (mcode) ─────────────────────────────────────────────────────
// MiniMax refresh tokens are SINGLE-USE: sending the same one twice answers
// invalid_grant (HTTP 400) and signs the account out. Two paths reach refresh
// (background scheduler + executor's on-401 retry) and may hold different
// snapshots of one connection, so dedupRefresh keys on the spent token value —
// a token already sent resolves to the cached result instead of a second send.
// An invalid_grant is the ONLY answer that means the sign-in is gone; anything
// else (5xx, timeout) returns null and the current access token stays usable.
const MINIMAX_CODE_SITES = {
  "minimax-code": "https://account.minimax.cn/oauth2/token",
  "minimax-code-global": "https://account.minimax.io/oauth2/token",
};

export async function refreshMiniMaxCodeToken(provider, refreshToken, log) {
  const tokenUrl = MINIMAX_CODE_SITES[provider];
  if (!tokenUrl || !refreshToken) return null;
  return dedupRefresh(provider, refreshToken, async () => {
    try {
      const response = await fetch(tokenUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
        body: new URLSearchParams({
          grant_type: "refresh_token",
          refresh_token: refreshToken,
          client_id: "mcode-public",
          scope: "agent.default",
          audience: "agent-backend",
        }).toString(),
        signal: AbortSignal.timeout(30000),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || (data && typeof data.error === "string" && data.error)) {
        const code = data?.error || `HTTP ${response.status}`;
        if (response.status === 400 && data?.error === "invalid_grant") {
          log?.warn?.("TOKEN_REFRESH", `MiniMax refresh token spent/rejected (${provider}) — sign-in gone`);
          return { error: "invalid_grant" };
        }
        log?.error?.("TOKEN_REFRESH", `MiniMax token refresh failed (${provider})`, { status: response.status, error: code });
        return null;
      }
      if (!data?.access_token) {
        log?.error?.("TOKEN_REFRESH", `MiniMax refresh returned no access_token (${provider})`);
        return null;
      }
      return {
        accessToken: data.access_token,
        // MiniMax rotates the refresh token on every refresh; keep the old one
        // only if the answer oddly omits it.
        refreshToken: data.refresh_token || refreshToken,
        expiresIn: data.expires_in,
      };
    } catch (error) {
      log?.error?.("TOKEN_REFRESH", `Error refreshing MiniMax token (${provider}): ${error.message}`);
      return null;
    }
  }, log);
}

// OpenCode Console device grant — shared refresh for OpenCode Go and Zen.
// The console rotates both tokens; a rejected refresh means the sign-in is gone.
export async function refreshOpencodeToken(refreshToken, log) {
  const tokenUrl = PROVIDER_OAUTH["opencode-go"]?.tokenUrl;
  if (!tokenUrl || !refreshToken) return null;
  return dedupRefresh("opencode-console", refreshToken, async () => {
    try {
      const response = await fetch(tokenUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "User-Agent": PROVIDER_OAUTH["opencode-go"]?.userAgent || "opencode",
        },
        body: JSON.stringify({
          grant_type: "refresh_token",
          refresh_token: refreshToken,
          client_id: PROVIDER_OAUTH["opencode-go"]?.clientId,
        }),
        signal: AbortSignal.timeout(30000),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.error) {
        if (response.status === 400 && data?.error === "invalid_grant") {
          log?.warn?.("TOKEN_REFRESH", "OpenCode Console refresh token rejected — sign-in gone");
          return { error: "invalid_grant" };
        }
        log?.error?.("TOKEN_REFRESH", "Failed to refresh OpenCode Console token", {
          status: response.status,
          error: data?.error || `HTTP ${response.status}`,
        });
        return null;
      }
      if (!data?.access_token) {
        log?.error?.("TOKEN_REFRESH", "OpenCode Console refresh returned no access_token");
        return null;
      }
      return {
        accessToken: data.access_token,
        refreshToken: data.refresh_token || refreshToken,
        expiresIn: data.expires_in,
        ...(data.org_id ? { providerSpecificData: { orgId: data.org_id } } : {}),
      };
    } catch (error) {
      log?.error?.("TOKEN_REFRESH", `Error refreshing OpenCode Console token: ${error.message}`);
      return null;
    }
  }, log);
}

// ── Nous Research Portal (hermes-cli) ────────────────────────────────────────
// Flow: refresh_token → new access_token, which IS the invoke credential.
// The Portal retired `/api/oauth/agent-key` (session-key minting) — it answers
// `session_key_minting_retired`, and current hermes-cli logins ask for
// `inference:invoke` only — so there is no second credential to mint. An older
// stored connection may still carry a minted key in providerSpecificData; the
// refreshed access token supersedes it and is what we return as apiKey.
export async function refreshNousToken(refreshToken, log) {
  if (!refreshToken) return null;
  return dedupRefresh("nous", refreshToken, async () => {
    try {
      const tokenResponse = await fetch("https://portal.nousresearch.com/api/oauth/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
          "x-nous-refresh-token": refreshToken,
        },
        body: new URLSearchParams({
          grant_type: "refresh_token",
          refresh_token: refreshToken,
          client_id: "hermes-cli",
        }),
        signal: AbortSignal.timeout(30000),
      });

      if (!tokenResponse.ok) {
        const error = await tokenResponse.text().catch(() => "");
        log?.error?.("TOKEN_REFRESH", "Failed to refresh Nous token", {
          status: tokenResponse.status,
          error,
        });
        return null;
      }

      const tokenData = await tokenResponse.json();
      if (!tokenData?.access_token) {
        log?.error?.("TOKEN_REFRESH", "Nous token refresh returned no access_token");
        return null;
      }

      // The retired session-key mint used to run here. The refreshed access
      // token is the invoke credential, so it is returned as apiKey directly.
      return {
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token || refreshToken,
        expiresIn: tokenData.expires_in,
        apiKey: tokenData.access_token,
        agentKey: null,
      };
    } catch (error) {
      log?.error?.("TOKEN_REFRESH", `Error refreshing Nous token: ${error.message}`);
      return null;
    }
  }, log);
}

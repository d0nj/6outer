import { PROVIDERS } from "../../config/providers.js";
import { proxyAwareFetch } from "../../utils/proxyFetch.js";
import { dedupRefresh } from "./dedup.js";
import { buildExternalIdpRefreshParams } from "../../../src/lib/oauth/kiroExternalIdp.js";
import { awsOidcFetch } from "../../utils/awsOidcFetch.js";
import { buildKiroIdentityHeaders } from "../../shared/kiroIdentity.js";
import { classifyOAuthRefreshError } from "./generic.js";

async function resolveKiroProfileArnPatch(providerSpecificData, accessToken, refreshedArn) {
  if (providerSpecificData?.profileArn) return {};
  let profileArn = refreshedArn?.trim?.() || null;
  if (!profileArn) {
    const { fetchKiroProfileArn } = await import("../../../src/lib/oauth/providers.js");
    profileArn = await fetchKiroProfileArn(accessToken);
  }
  return profileArn ? { providerSpecificData: { profileArn } } : {};
}

export async function refreshKiroToken(refreshToken, providerSpecificData, log, proxyOptions = null) {
  if (!refreshToken) return null;
  return dedupRefresh("kiro", refreshToken, async () => {
    try {
      const authMethod = providerSpecificData?.authMethod;
      const clientId = providerSpecificData?.clientId;
      const clientSecret = providerSpecificData?.clientSecret;
      const region = providerSpecificData?.region;

      if (authMethod === "external_idp") {
        let refreshRequest;
        try {
          refreshRequest = buildExternalIdpRefreshParams(refreshToken, providerSpecificData);
        } catch (error) {
          log?.warn?.("TOKEN_REFRESH", `Invalid Kiro external_idp refresh config: ${error.message}`);
          return null;
        }

        const response = await proxyAwareFetch(refreshRequest.tokenEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Accept: "application/json",
          },
          body: refreshRequest.body,
        }, proxyOptions);

        if (!response.ok) {
          const errorText = await response.text();
          log?.error?.("TOKEN_REFRESH", "Failed to refresh Kiro external_idp token", {
            status: response.status,
            error: errorText,
          });
          return null;
        }

        const tokens = await response.json();

        log?.info?.("TOKEN_REFRESH", "Successfully refreshed Kiro external_idp token", {
          hasNewAccessToken: !!tokens.access_token,
          hasNewRefreshToken: !!tokens.refresh_token,
          expiresIn: tokens.expires_in,
        });

        return {
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token || refreshToken,
          expiresIn: tokens.expires_in,
          providerSpecificData: refreshRequest.providerSpecificData,
        };
      }

      if (clientId && clientSecret) {
        const isIDC = authMethod === "idc";
        const endpoint = isIDC && region
          ? `https://oidc.${region}.amazonaws.com/token`
          : "https://oidc.us-east-1.amazonaws.com/token";

        const response = await awsOidcFetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            clientId: clientId,
            clientSecret: clientSecret,
            refreshToken: refreshToken,
            grantType: "refresh_token",
          }),
        }, proxyOptions);

        if (!response.ok) {
          const errorText = await response.text();
          log?.error?.("TOKEN_REFRESH", "Failed to refresh Kiro AWS token", {
            status: response.status,
            error: errorText,
          });
          return null;
        }

        const tokens = await response.json();

        log?.info?.("TOKEN_REFRESH", "Successfully refreshed Kiro AWS token", {
          hasNewAccessToken: !!tokens.accessToken,
          expiresIn: tokens.expiresIn,
        });

        return {
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken || refreshToken,
          expiresIn: tokens.expiresIn,
          ...(await resolveKiroProfileArnPatch(providerSpecificData, tokens.accessToken, tokens.profileArn)),
        };
      }

      const response = await proxyAwareFetch(PROVIDERS.kiro.tokenUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...buildKiroIdentityHeaders({ refreshToken }),
        },
        body: JSON.stringify({
          refreshToken: refreshToken,
        }),
      }, proxyOptions);

      if (!response.ok) {
        const errorText = await response.text();
        log?.error?.("TOKEN_REFRESH", "Failed to refresh Kiro social token", {
          status: response.status,
          error: errorText,
        });
        return null;
      }

      const tokens = await response.json();

      log?.info?.("TOKEN_REFRESH", "Successfully refreshed Kiro social token", {
        hasNewAccessToken: !!tokens.accessToken,
        expiresIn: tokens.expiresIn,
      });

      return {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken || refreshToken,
        expiresIn: tokens.expiresIn,
        ...(await resolveKiroProfileArnPatch(providerSpecificData, tokens.accessToken, tokens.profileArn)),
      };
    } catch (error) {
      log?.error?.("TOKEN_REFRESH", `Error refreshing Kiro token: ${error?.message || error}`);
      return null;
    }
  }, log);
}

export async function refreshAwsQuickToken(refreshToken, providerSpecificData, log, proxyOptions = null) {
  if (!refreshToken) return null;
  return dedupRefresh("awsquick", refreshToken, async () => {
    const clientId = providerSpecificData?.clientId;
    const clientSecret = providerSpecificData?.clientSecret;
    const region = providerSpecificData?.region || "us-east-1";
    const oidcHost = providerSpecificData?.oidcHost || `oidc.${region}.amazonaws.com`;
    if (!clientId || !clientSecret) {
      log?.warn?.("TOKEN_REFRESH", "AWS Quick refresh skipped: no registered client credentials");
      return null;
    }
    const response = await awsOidcFetch(`https://${oidcHost}/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ clientId, clientSecret, refreshToken, grantType: "refresh_token" }),
    }, proxyOptions);
    if (!response.ok) {
      const errorText = await response.text();
      const failure = classifyOAuthRefreshError(errorText, response.status);
      if (failure.permanent) {
        log?.error?.("TOKEN_REFRESH", "AWS Quick refresh token already used or invalid. Re-auth required.", {
          status: response.status,
          code: failure.code,
        });
        return { error: "unrecoverable_refresh_error", code: failure.code };
      }
      log?.error?.("TOKEN_REFRESH", "Failed to refresh AWS Quick token", {
        status: response.status,
        error: errorText,
      });
      return null;
    }
    const tokens = await response.json();
    log?.info?.("TOKEN_REFRESH", "Successfully refreshed AWS Quick token", {
      hasNewAccessToken: !!tokens.accessToken,
      expiresIn: tokens.expiresIn,
    });
    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken || refreshToken,
      expiresIn: tokens.expiresIn,
      idToken: tokens.idToken,
    };
  }, log);
}

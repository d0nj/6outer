import { RIVER_PILOT_CONFIG } from "../constants/oauth.js";
import { riverPilotDeviceName } from "open-sse/config/riverPilot.js";

const riverPilot = {
  config: RIVER_PILOT_CONFIG,
  flowType: "authorization_code_pkce",
  callbackPath: RIVER_PILOT_CONFIG.callbackPath,
  buildAuthUrl: (config, redirectUri, state, codeChallenge) => {
    const params = new URLSearchParams({
      response_type: "code",
      client_id: config.clientId,
      redirect_uri: redirectUri,
      code_challenge: codeChallenge,
      code_challenge_method: config.codeChallengeMethod || "S256",
      state,
    });
    if (Array.isArray(config.scopes) && config.scopes.length > 0) {
      params.set("scope", config.scopes.join(" "));
    }
    return `${config.authorizeUrl}?${params.toString()}`;
  },
  exchangeToken: async (config, code, redirectUri, codeVerifier, state) => {
    let authCode = String(code || "").trim();
    if (authCode.includes("://") || authCode.includes("?")) {
      const parsed = new URL(authCode);
      const callbackError = parsed.searchParams.get("error");
      if (callbackError) throw new Error(parsed.searchParams.get("error_description") || callbackError);
      const iss = parsed.searchParams.get("iss");
      if (!iss) throw new Error("The sign-in answer did not name its issuer. Try again.");
      if (iss !== config.issuer) throw new Error("The sign-in answer came from another issuer. Try again.");
      const callbackState = parsed.searchParams.get("state");
      if (callbackState && state && callbackState !== state) throw new Error("This callback URL belongs to a different sign-in. Start again.");
      authCode = parsed.searchParams.get("code") || authCode;
    }
    const form = new URLSearchParams({
      grant_type: "authorization_code",
      code: authCode,
      redirect_uri: redirectUri,
      client_id: config.clientId,
      code_verifier: codeVerifier,
      device_name: riverPilotDeviceName(),
    });
    const response = await fetch(config.tokenUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "*/*",
      },
      body: form,
    });
    if (!response.ok) {
      const text = await response.text().catch(() => "");
      let detail = text;
      try {
        const parsed = JSON.parse(text);
        detail = parsed.error_description || parsed.error || text;
      } catch {}
      throw new Error(`River Pilot token exchange failed (HTTP ${response.status})${detail ? `: ${detail.slice(0, 200)}` : ""}`);
    }
    return await response.json();
  },
  mapTokens: (tokens) => ({
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token || null,
    expiresIn: tokens.expires_in,
    idToken: tokens.id_token || undefined,
    providerSpecificData: {
      authMethod: "oauth",
      issuer: RIVER_PILOT_CONFIG.issuer,
      clientId: RIVER_PILOT_CONFIG.clientId,
      deviceName: riverPilotDeviceName(),
    },
  }),
};

export default riverPilot;

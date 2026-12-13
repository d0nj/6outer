/**
 * xAI (Grok) OAuth Configuration
 *
 * Source of truth: router-for-me/CLIProxyAPI internal/auth/xai/types.go
 * Mirrors the upstream Go constants 1:1.
 */
import { PROVIDER_OAUTH } from "open-sse/providers/index.js";

const XAI_OAUTH = PROVIDER_OAUTH["xai"];

// xAI client_id for OAuth (PKCE public client) — single source: registry xai.oauth
export const XAI_CLIENT_ID = XAI_OAUTH?.clientId;

// OAuth issuer + endpoints
export const XAI_ISSUER = XAI_OAUTH?.issuer;
export const XAI_AUTH_ENDPOINT_PATH = new URL(XAI_OAUTH.authorizeUrl).pathname;
export const XAI_TOKEN_ENDPOINT_PATH = new URL(XAI_OAUTH.tokenUrl).pathname;
export const XAI_DISCOVERY_PATH = new URL(XAI_OAUTH.discoveryUrl).pathname;

// Scopes (space-separated, matches Go upstream)
export const XAI_SCOPE = XAI_OAUTH?.scope;

// xAI inference API base URL
export const XAI_API_BASE = "https://api.x.ai/v1";

// Loopback callback (PKCE)
export const XAI_LOOPBACK_PORT = XAI_OAUTH?.fixedPort;
export const XAI_CALLBACK_PATH = XAI_OAUTH?.callbackPath;
export const XAI_REDIRECT_URI = `http://127.0.0.1:${XAI_LOOPBACK_PORT}${XAI_CALLBACK_PATH}`;

// PKCE verifier length (bytes pre-base64url)
export const XAI_PKCE_VERIFIER_BYTES = XAI_OAUTH?.pkceVerifierBytes;

// Refresh tokens this many seconds before expiry
export const XAI_REFRESH_LEAD_SECONDS = 5 * 60;

// User-Agent — mirror Go grok-cli UA. Version is best-effort; xAI does not pin a specific version.
export const XAI_USER_AGENT = XAI_OAUTH?.userAgent;

/**
 * Aggregated config object — mirrors the shape of CLAUDE_CONFIG/CODEX_CONFIG in oauth.js.
 * Includes both the discovery-derived defaults and the static fallbacks used when
 * discovery is unavailable. Discovery results override authorizeUrl/tokenUrl at runtime.
 */
export const XAI_CONFIG = {
  clientId: XAI_CLIENT_ID,
  issuer: XAI_ISSUER,
  authEndpointPath: XAI_AUTH_ENDPOINT_PATH,
  tokenEndpointPath: XAI_TOKEN_ENDPOINT_PATH,
  discoveryPath: XAI_DISCOVERY_PATH,
  // Static fallbacks (these are also the values returned by xAI discovery today)
  authorizeUrl: XAI_OAUTH?.authorizeUrl,
  tokenUrl: XAI_OAUTH?.tokenUrl,
  discoveryUrl: XAI_OAUTH?.discoveryUrl,
  scope: XAI_SCOPE,
  apiBaseUrl: XAI_API_BASE,
  redirectUri: XAI_REDIRECT_URI,
  loopbackPort: XAI_LOOPBACK_PORT,
  callbackPath: XAI_CALLBACK_PATH,
  pkceVerifierBytes: XAI_PKCE_VERIFIER_BYTES,
  refreshLeadSeconds: XAI_REFRESH_LEAD_SECONDS,
  userAgent: XAI_USER_AGENT,
  codeChallengeMethod: XAI_OAUTH?.codeChallengeMethod,
};

import { hostname } from "node:os";

export const RIVER_PILOT_BUILD = process.env.RIVER_PILOT_BUILD || "261220-e6e841b4";
export const RIVER_PILOT_USER_AGENT = `river-pilot/${RIVER_PILOT_BUILD}`;
export const RIVER_PILOT_ISSUER = "https://services.river.ai/river-pilot";
export const RIVER_PILOT_API_BASE = `${RIVER_PILOT_ISSUER}/v1`;
export const RIVER_PILOT_RESPONSES_URL = `${RIVER_PILOT_API_BASE}/responses`;
export const RIVER_PILOT_MODELS_URL = `${RIVER_PILOT_API_BASE}/models`;
export const RIVER_PILOT_AUTHORIZE_URL = `${RIVER_PILOT_ISSUER}/oauth/authorize`;
export const RIVER_PILOT_TOKEN_URL = `${RIVER_PILOT_ISSUER}/oauth/token`;
export const RIVER_PILOT_REFRESH_URL = RIVER_PILOT_TOKEN_URL;
export const RIVER_PILOT_REVOKE_URL = `${RIVER_PILOT_ISSUER}/oauth/revoke`;
export const RIVER_PILOT_METADATA_URL = "https://services.river.ai/.well-known/oauth-authorization-server/river-pilot";
export const RIVER_PILOT_CLIENT_ID = "river-pilot";
export const RIVER_PILOT_CALLBACK_PATH = "/auth/callback";

export const RIVER_PILOT_EFFORTS = ["low", "medium", "high", "xhigh"];
export const RIVER_PILOT_RIVER_EFFORTS = ["low", "high", "max"];
export const RIVER_PILOT_META_EFFORTS = ["minimal", "low", "medium", "high", "xhigh", "max"];
export const RIVER_PILOT_META_CACHE_KEY = "river-pilot";

export function riverPilotDeviceName() {
  try {
    const name = String(hostname() || "").split(".")[0].trim();
    return name || "River Pilot";
  } catch {
    return "River Pilot";
  }
}

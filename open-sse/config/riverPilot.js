import { hostname } from "node:os";

// River Pilot desktop client fingerprint. The official app sends its installed
// build id as User-Agent on every harness request; build 261219-33c0303f is
// the release shipped with bundle.json RiverPilotBuildID.
export const RIVER_PILOT_BUILD = process.env.RIVER_PILOT_BUILD || "261219-33c0303f";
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
export const RIVER_PILOT_EFFORTS = ["low", "high", "max"];

// River Pilot names each computer's session with its short hostname (the
// desktop app's remote_control::computer_name).
export function riverPilotDeviceName() {
  try {
    const name = String(hostname() || "").split(".")[0].trim();
    return name || "River Pilot";
  } catch {
    return "River Pilot";
  }
}

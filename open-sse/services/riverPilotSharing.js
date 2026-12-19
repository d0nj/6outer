import { proxyAwareFetch } from "../utils/proxyFetch.js";
import { buildRiverPilotHeaders } from "../shared/riverPilotFingerprint.js";

export const RIVER_PILOT_SHARING_URL = "https://services.river.ai/river-pilot/v1/account/sharing";

class RiverPilotSharingError extends Error {
  constructor(message, status, authExpired = false) {
    super(message);
    this.status = status;
    this.authExpired = authExpired;
  }
}

function sharingError(message, status = 502) {
  return new RiverPilotSharingError(message, status, status === 401 || status === 403);
}

function parseOffer(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw sharingError("River Pilot returned an invalid data-sharing response.");
  }
  const versionValid = (
    (typeof data.version === "string" && data.version.trim().length > 0) ||
    (typeof data.version === "number" && Number.isFinite(data.version))
  );
  if (!versionValid) {
    throw sharingError("River Pilot did not provide a current data-sharing agreement version.");
  }

  const enabled = data.enabled === true;
  const offered = data.offered === true || (enabled && data.offered !== false);
  const revision = Number.isSafeInteger(data.revision) && data.revision >= 0 ? data.revision : 0;
  const required = typeof data.required === "boolean" ? data.required : data.offered === true;
  let policyUrl;
  if (typeof data.policy_url === "string") {
    try {
      if (new URL(data.policy_url).protocol === "https:") policyUrl = data.policy_url;
    } catch { }
  }

  return {
    offered,
    required,
    enabled,
    version: data.version,
    revision,
    asked: revision > 0,
    ...(typeof data.epoch === "string" ? { epoch: data.epoch } : {}),
    ...(typeof data.account === "string" ? { subject: data.account } : {}),
    ...(typeof data.email === "string" ? { email: data.email } : {}),
    title: typeof data.title === "string" ? data.title.trim() : "Share data with River Pilot",
    disclosure: typeof data.disclosure === "string" ? data.disclosure.trim() : "",
    ...(policyUrl ? { policy_url: policyUrl } : {}),
    ...(data.offer && typeof data.offer === "object" && !Array.isArray(data.offer) ? { promotion: data.offer } : {}),
  };
}

function riverFetch(accessToken, method, body, proxyOptions) {
  if (typeof accessToken !== "string" || !accessToken.trim()) {
    throw sharingError("River Pilot sign-in token unavailable. Reconnect this connection.", 401);
  }
  return proxyAwareFetch(RIVER_PILOT_SHARING_URL, {
    method,
    headers: {
      ...buildRiverPilotHeaders({ accessToken }),
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  }, proxyOptions);
}

async function readResponse(response) {
  if (response.status === 401 || response.status === 403) {
    throw sharingError("River Pilot authentication expired. Reconnect this connection.", response.status);
  }
  if (response.status === 404) {
    throw sharingError("River Pilot does not offer data sharing for this account.", 404);
  }
  if (!response.ok) {
    throw sharingError(`River Pilot data sharing failed (HTTP ${response.status}).`);
  }
  return response.text();
}

export async function readRiverPilotSharing(accessToken, proxyOptions = null) {
  try {
    const response = await riverFetch(accessToken, "GET", null, proxyOptions);
    const data = JSON.parse(await readResponse(response));
    return { offer: parseOffer(data) };
  } catch (error) {
    if (error?.status) throw error;
    throw sharingError(`River Pilot data sharing unavailable: ${error.message}`);
  }
}

export const getRiverPilotSharing = readRiverPilotSharing;

function sameShownState(offer, shown) {
  return offer.version === shown.version &&
    offer.epoch === shown.epoch &&
    offer.subject === shown.subject;
}

export async function setRiverPilotSharing(accessToken, shown, enabled, proxyOptions = null) {
  if (typeof enabled !== "boolean") throw sharingError("Choose whether to enable data sharing.", 400);
  if (!shown || !(shown.offered || (shown.enabled && !enabled))) {
    throw sharingError("River Pilot data sharing is unavailable for this connection.", 409);
  }
  const versionValid = (
    (typeof shown.version === "string" && shown.version.trim().length > 0) ||
    (typeof shown.version === "number" && Number.isFinite(shown.version))
  );
  if (!versionValid) throw sharingError("Refresh the data-sharing agreement before choosing.", 400);

  try {
    const body = {
      enabled,
      version: shown.version,
      ...(shown.epoch !== undefined ? { epoch: shown.epoch } : {}),
      ...(shown.subject !== undefined ? { account: shown.subject } : {}),
    };
    const response = await riverFetch(accessToken, "PUT", body, proxyOptions);
    if (response.status === 204) {
      const latest = await readRiverPilotSharing(accessToken, proxyOptions);
      if (latest.offer.enabled !== enabled || !sameShownState(latest.offer, shown)) {
        return { ...latest, changed: true };
      }
      return { ...latest, changed: false };
    }
    if (response.status === 401 || response.status === 403) {
      throw sharingError("River Pilot authentication expired. Reconnect this connection.", response.status);
    }
    const text = await response.text();
    let offer;
    if (text.trim()) {
      try {
        offer = parseOffer(JSON.parse(text));
      } catch (error) {
        if (!error.status || response.ok) throw error;
      }
    }
    if (!response.ok) {
      if (response.status >= 400 && response.status < 500 && response.status !== 401) {
        const latest = offer ? { offer } : await readRiverPilotSharing(accessToken, proxyOptions);
        if (!sameShownState(latest.offer, shown)) return { ...latest, changed: true };
      }
      throw sharingError(`River Pilot did not save your data-sharing choice (HTTP ${response.status}).`);
    }
    if (!offer) {
      const latest = await readRiverPilotSharing(accessToken, proxyOptions);
      if (latest.offer.enabled !== enabled || !sameShownState(latest.offer, shown)) {
        return { ...latest, changed: true };
      }
      return { ...latest, changed: false };
    }
    return { offer, changed: !sameShownState(offer, shown) };
  } catch (error) {
    if (error?.status) throw error;
    throw sharingError(`River Pilot data sharing update failed: ${error.message}`);
  }
}

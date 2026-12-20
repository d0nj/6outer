import { proxyAwareFetch } from "../../utils/proxyFetch.js";
import { U, parseResetTime, toFiniteNumber } from "./shared.js";
import { buildRiverPilotHeaders } from "../../shared/riverPilotFingerprint.js";

const USAGE_URL = U("river-pilot").url || "https://services.river.ai/river-pilot/v1/account/limits";

function normalizePercentWindow(window) {
  if (!window || typeof window !== "object" || Array.isArray(window)) return null;
  const used = toFiniteNumber(window.used_percent ?? window.usedPercent, NaN);
  const remaining = toFiniteNumber(window.remaining_percent ?? window.remainingPercent, NaN);
  if (!Number.isFinite(used) && !Number.isFinite(remaining)) return null;
  const usedPercent = Number.isFinite(used)
    ? Math.max(0, Math.min(100, used))
    : Math.max(0, Math.min(100, 100 - remaining));
  const remainingPercent = Number.isFinite(remaining)
    ? Math.max(0, Math.min(100, remaining))
    : Math.max(0, Math.min(100, 100 - usedPercent));
  return {
    label: String(window.label || window.id || "Limit").trim() || "Limit",
    usedPercent,
    remainingPercent,
    resetAt: parseResetTime(window.resets_at ?? window.resetsAt ?? null),
  };
}

export function parseRiverPilotLimits(data) {
  const quotas = {};
  if (!data || typeof data !== "object" || Array.isArray(data)) return quotas;

  const addWindow = (window, prefix = "") => {
    const parsed = normalizePercentWindow(window);
    if (!parsed) return;
    const baseName = prefix ? `${prefix} · ${parsed.label}` : parsed.label;
    let name = baseName;
    let suffix = 2;
    while (quotas[name]) name = `${baseName} ${suffix++}`;
    quotas[name] = {
      used: parsed.usedPercent,
      total: 100,
      remainingPercentage: parsed.remainingPercent,
      resetAt: parsed.resetAt,
      unlimited: false,
    };
  };

  const windows = Array.isArray(data.windows) ? data.windows : [];
  for (const window of windows) addWindow(window);

  const pools = Array.isArray(data.pools) ? data.pools : [];
  const primaryPoolKey = typeof data.primary_pool_key === "string"
    ? data.primary_pool_key
    : typeof data.primaryPoolKey === "string"
      ? data.primaryPoolKey
      : null;

  for (const pool of pools) {
    if (!pool || typeof pool !== "object" || Array.isArray(pool)) continue;
    const poolKey = pool.pool_key ?? pool.poolKey;
    if (primaryPoolKey && poolKey === primaryPoolKey && windows.length > 0) continue;
    const label = String(pool.label || poolKey || "Pool").trim() || "Pool";
    for (const window of Array.isArray(pool.windows) ? pool.windows : []) addWindow(window, label);
  }

  return quotas;
}

export async function getRiverPilotUsage(accessToken, proxyOptions = null) {
  if (!accessToken || typeof accessToken !== "string" || !accessToken.trim()) {
    return { message: "River Pilot sign-in token not available. Reconnect River Pilot to view usage." };
  }

  try {
    const response = await proxyAwareFetch(USAGE_URL, {
      method: "GET",
      headers: buildRiverPilotHeaders({ accessToken: accessToken.trim(), contentType: false, accept: "application/json" }),
    }, proxyOptions);

    if (response.status === 401 || response.status === 403) {
      return { plan: "River Pilot", message: "River Pilot authentication failed. Reconnect the account to view usage." };
    }
    if (response.status === 404) {
      return { plan: "River Pilot", message: "No River Pilot usage limits are reported for this account." };
    }
    if (!response.ok) {
      return { plan: "River Pilot", message: `River Pilot usage API error (${response.status}).` };
    }

    const data = await response.json().catch(() => null);
    const quotas = parseRiverPilotLimits(data);
    if (Object.keys(quotas).length === 0) {
      return { plan: "River Pilot", message: "River Pilot reported no active usage limits for this account." };
    }
    return {
      plan: "River Pilot",
      quotas,
      ...(data?.checked_at ? { checkedAt: data.checked_at } : {}),
    };
  } catch (error) {
    return { message: `River Pilot error: ${error.message}` };
  }
}

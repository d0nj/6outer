import { REQUEST_ATTEMPT_BUDGET } from "./runtimeConfig.js";

const DEFAULT_MAX_ATTEMPTS = REQUEST_ATTEMPT_BUDGET.maxAttempts;

export function abortError(message = "Request aborted") {
  const err = new Error(message);
  err.name = "AbortError";
  return err;
}

export function cancellableDelay(ms, signal) {
  if (!ms || ms <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError());
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener?.("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(abortError());
    };
    signal?.addEventListener?.("abort", onAbort, { once: true });
  });
}

export function createAttemptBudget({ maxAttempts = DEFAULT_MAX_ATTEMPTS, logicalRequestId = null } = {}) {
  const fallback = Number.isFinite(maxAttempts) && maxAttempts > 0 ? Math.floor(maxAttempts) : DEFAULT_MAX_ATTEMPTS;
  let used = 0;
  let rateLimitRetries = 0;

  function reserve(kind = "dispatch") {
    if (used >= fallback) return false;
    used++;
    if (kind === "rateLimitRetry") rateLimitRetries++;
    return true;
  }

  return {
    logicalRequestId,
    get used() { return used; },
    get remaining() { return Math.max(fallback - used, 0); },
    get rateLimitRetries() { return rateLimitRetries; },
    reserve,
    canRetryRateLimited() {
      return rateLimitRetries < REQUEST_ATTEMPT_BUDGET.maxRateLimitRetries && used < fallback;
    },
    snapshot() {
      return { used, remaining: Math.max(fallback - used, 0), rateLimitRetries, logicalRequestId };
    }
  };
}

export function resolveAttemptBudget(candidate, { logicalRequestId = null } = {}) {
  if (candidate && typeof candidate === "object" && typeof candidate.reserve === "function") return candidate;
  if (candidate && typeof candidate === "object" && candidate.attemptBudget?.reserve) return candidate.attemptBudget;
  return createAttemptBudget({ logicalRequestId });
}

export function errorTextFromBody(body) {
  if (typeof body === "string") return body;
  if (body?.error?.message) return String(body.error.message);
  if (typeof body?.error === "string") return body.error;
  if (body?.message) return String(body.message);
  if (body?.status) return String(body.status);
  try { return JSON.stringify(body || ""); } catch { return ""; }
}

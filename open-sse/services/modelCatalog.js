export function createCatalogCache(ttlMs) {
  const entries = new Map();
  return {
    ttlMs,
    get(key) {
      const entry = entries.get(key);
      if (!entry || entry.expiresAt <= Date.now()) return undefined;
      return entry.value;
    },
    set(key, value) {
      entries.set(key, { value, expiresAt: Date.now() + ttlMs });
    },
    delete(key) {
      entries.delete(key);
    },
    clear() {
      entries.clear();
    },
  };
}

export function createTimeoutSignal(outerSignal, timeoutMs, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(options.timeoutReason), timeoutMs);
  const done = () => clearTimeout(timer);
  if (!outerSignal) return { signal: controller.signal, done };
  if (!options.combine) return { signal: outerSignal, done };
  return { signal: AbortSignal.any([outerSignal, controller.signal]), done };
}

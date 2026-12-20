import { loadRuntimeDep } from "../services/lazyRuntime.js";
import { RIVER_PILOT_TLS_OPTIONS } from "../config/riverPilotTls.js";

export const RIVER_PILOT_WIRE_ORDER = ["host", "content-length"];

const TRANSPORTS_MAX = 8;
const TLS_CERT_ERROR_PATTERN = /CERTIFICATE_VERIFY_FAILED|self[- ]signed|unable to get local issuer/i;

const transports = new Map();
let wreqPromise = null;
let warnedWreqUnavailable = false;

function normalizeString(value) {
  if (value === undefined || value === null) return "";
  return String(value).trim();
}

function toHeaderEntries(headers) {
  if (!headers) return [];
  if (typeof Headers !== "undefined" && headers instanceof Headers) return [...headers.entries()];
  if (Array.isArray(headers)) return headers;
  return Object.entries(headers);
}

function normalizeHeaderEntries(headers, extraEntries = []) {
  const entries = [];
  for (const [name, value] of [...toHeaderEntries(headers), ...extraEntries]) {
    if (value === undefined || value === null) continue;
    entries.push([String(name).toLowerCase(), String(value)]);
  }
  return entries;
}

export function buildRiverPilotWireHeaders(headers, url, body, extraEntries = []) {
  const entries = normalizeHeaderEntries(headers, extraEntries);
  const has = (name) => entries.some(([entryName]) => entryName === name);
  if (!has("host")) entries.push(["host", new URL(url).host]);
  if (body !== undefined && body !== null && !has("content-length")) {
    const payload = body instanceof URLSearchParams ? body.toString() : body;
    entries.push(["content-length", String(Buffer.byteLength(payload))]);
  }
  return entries;
}

export function isRiverPilotTlsCertError(error) {
  return TLS_CERT_ERROR_PATTERN.test(String(error?.message || ""));
}

function shouldBypassByNoProxy(targetUrl, noProxyValue) {
  const noProxy = normalizeString(noProxyValue);
  if (!noProxy) return false;
  let hostname;
  try {
    hostname = new URL(targetUrl).hostname.toLowerCase();
  } catch {
    return false;
  }
  const patterns = noProxy.split(",").map((pattern) => pattern.trim().toLowerCase()).filter(Boolean);
  return patterns.some((pattern) => {
    if (pattern === "*") return true;
    if (pattern.startsWith(".")) return hostname.endsWith(pattern) || hostname === pattern.slice(1);
    return hostname === pattern || hostname.endsWith(`.${pattern}`);
  });
}

function getEnvProxyUrl(targetUrl) {
  const noProxy = process.env.NO_PROXY || process.env.no_proxy;
  if (shouldBypassByNoProxy(targetUrl, noProxy)) return null;
  let protocol;
  try {
    protocol = new URL(targetUrl).protocol;
  } catch {
    return null;
  }
  if (protocol === "https:") {
    return process.env.HTTPS_PROXY || process.env.https_proxy || process.env.ALL_PROXY || process.env.all_proxy;
  }
  return process.env.HTTP_PROXY || process.env.http_proxy || process.env.ALL_PROXY || process.env.all_proxy;
}

function normalizeProxyUrl(proxyUrl) {
  const normalizedInput = normalizeString(proxyUrl);
  if (!normalizedInput) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(normalizedInput)) return `http://${normalizedInput}`;
  try {
    new URL(normalizedInput);
    return normalizedInput;
  } catch {
    return `http://${normalizedInput}`;
  }
}

function resolveConnectionProxyUrl(targetUrl, proxyOptions) {
  const enabled = proxyOptions?.enabled === true || proxyOptions?.connectionProxyEnabled === true;
  if (!enabled) return null;
  const proxyUrlRaw = normalizeString(proxyOptions?.url ?? proxyOptions?.connectionProxyUrl);
  if (!proxyUrlRaw) return null;
  const noProxy = normalizeString(proxyOptions?.noProxy ?? proxyOptions?.connectionNoProxy);
  if (noProxy && shouldBypassByNoProxy(targetUrl, noProxy)) return null;
  return normalizeProxyUrl(proxyUrlRaw);
}

function resolveProxyUrl(targetUrl, proxyOptions) {
  const connectionProxyUrl = resolveConnectionProxyUrl(targetUrl, proxyOptions);
  if (connectionProxyUrl) return connectionProxyUrl;
  return normalizeProxyUrl(getEnvProxyUrl(targetUrl));
}

function normalizeProxyKey(proxyUrl) {
  const raw = typeof proxyUrl === "string" ? proxyUrl.trim() : "";
  if (!raw) return "";
  try {
    const parsed = new URL(raw);
    return `${parsed.protocol}//${parsed.hostname}${parsed.port ? `:${parsed.port}` : ""}`;
  } catch {
    return raw;
  }
}

function sanitizeProxyKey(proxyUrl) {
  const raw = typeof proxyUrl === "string" ? proxyUrl.trim() : "";
  if (!raw) return "";
  try {
    const parsed = new URL(raw);
    return `${parsed.protocol}//${parsed.hostname}${parsed.port ? `:${parsed.port}` : ""}`;
  } catch {
    return "proxy";
  }
}

function warnWreqUnavailableOnce(error) {
  if (warnedWreqUnavailable) return;
  warnedWreqUnavailable = true;
  console.warn(`[RiverPilotWire] wreq-js unavailable, falling back to native fetch: ${error?.message || error}`);
}

async function loadWreq() {
  if (!wreqPromise) {
    wreqPromise = loadRuntimeDep("wreq-js")
      .then((mod) => {
        if (typeof mod?.createTransport !== "function" || typeof mod?.fetch !== "function") {
          throw new Error("wreq-js runtime is missing createTransport/fetch");
        }
        return mod;
      })
      .catch((error) => {
        wreqPromise = null;
        throw error;
      });
  }
  return wreqPromise;
}

async function getTransport(wreq, proxyUrl) {
  const key = normalizeProxyKey(proxyUrl);
  if (!transports.has(key)) {
    if (transports.size >= TRANSPORTS_MAX) {
      const oldestKey = transports.keys().next().value;
      const oldest = transports.get(oldestKey);
      transports.delete(oldestKey);
      oldest?.then?.((transport) => transport?.close?.()).catch(() => {});
    }
    const created = Promise.resolve().then(() =>
      wreq.createTransport({
        emulation: { tlsOptions: RIVER_PILOT_TLS_OPTIONS },
        ...(proxyUrl ? { proxy: proxyUrl } : {}),
      })
    );
    const tracked = created.catch((error) => {
      if (transports.get(key) === tracked) transports.delete(key);
      throw error;
    });
    transports.set(key, tracked);
  }
  return transports.get(key);
}

function withProxyViaHeader(response, proxyUrl) {
  const via = sanitizeProxyKey(proxyUrl);
  try {
    response.headers.set("x-9r-proxy-via", via);
    return response;
  } catch {
    const headers = new Headers();
    response.headers?.forEach?.((value, key) => headers.append(key, value));
    headers.set("x-9r-proxy-via", via);
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }
}

function nativeFetch(requestUrl, method, headers, body, signal) {
  const init = { method, headers };
  if (body !== undefined && body !== null) init.body = body;
  if (signal) init.signal = signal;
  return globalThis.fetch(requestUrl, init);
}

export async function riverPilotWireFetch(url, options = {}, proxyOptions = null) {
  options = options || {};
  const targetUrl = typeof url === "string" ? url : url.toString();
  const method = options.method || "GET";
  let body = options.body;
  if (body instanceof URLSearchParams) body = body.toString();
  const signal = options.signal;

  const vercelRelayUrl = normalizeString(proxyOptions?.vercelRelayUrl);
  let requestUrl = targetUrl;
  let relayHeaderEntries = [];
  if (vercelRelayUrl) {
    const parsed = new URL(targetUrl);
    requestUrl = vercelRelayUrl;
    relayHeaderEntries = [
      ["x-relay-target", `${parsed.protocol}//${parsed.host}`],
      ["x-relay-path", `${parsed.pathname}${parsed.search}`],
    ];
  }

  const wireHeaders = buildRiverPilotWireHeaders(options.headers || {}, requestUrl, body, relayHeaderEntries);
  const nativeHeaders = Object.fromEntries(normalizeHeaderEntries(options.headers || {}, relayHeaderEntries));

  let proxyUrl = null;
  if (!vercelRelayUrl) {
    proxyUrl = resolveProxyUrl(targetUrl, proxyOptions);
    if (!proxyUrl && proxyOptions?.strictProxy === true) {
      const proxyIntended =
        !!proxyOptions?.proxyPoolId ||
        proxyOptions?.enabled === true ||
        proxyOptions?.connectionProxyEnabled === true ||
        !!normalizeString(proxyOptions?.url ?? proxyOptions?.connectionProxyUrl);
      if (proxyIntended) {
        throw new Error("[ProxyFetch] Proxy required but none resolved (strictProxy=true)");
      }
    }
  }

  const fetchNative = () => nativeFetch(requestUrl, method, nativeHeaders, body, signal);

  let wreq;
  try {
    wreq = await loadWreq();
  } catch (error) {
    warnWreqUnavailableOnce(error);
    return fetchNative();
  }

  const buildInit = (transport) => {
    const init = {
      transport,
      method,
      headers: wireHeaders,
      disableDefaultHeaders: true,
      compress: false,
      redirect: "manual",
      timeout: 0,
    };
    if (body !== undefined && body !== null) init.body = body;
    if (signal) init.signal = signal;
    return init;
  };

  const fetchDirect = async () => {
    try {
      const transport = await getTransport(wreq, "");
      return await wreq.fetch(requestUrl, buildInit(transport));
    } catch (error) {
      if (isRiverPilotTlsCertError(error)) {
        console.warn(`[RiverPilotWire] wreq-js TLS verification failed, falling back to native fetch: ${error?.message || error}`);
        return fetchNative();
      }
      throw error;
    }
  };

  if (proxyUrl) {
    try {
      const transport = await getTransport(wreq, proxyUrl);
      const response = await wreq.fetch(requestUrl, buildInit(transport));
      return withProxyViaHeader(response, proxyUrl);
    } catch (error) {
      if (proxyOptions?.strictProxy === true) {
        throw new Error(`[ProxyFetch] Proxy required but failed (strictProxy=true): ${error?.message || error}`);
      }
      console.warn(`[RiverPilotWire] Proxy failed, falling back to direct: ${error?.message || error}`);
    }
  }

  return fetchDirect();
}

export const __test__ = {
  RIVER_PILOT_WIRE_ORDER,
  buildRiverPilotWireHeaders,
  isRiverPilotTlsCertError,
  normalizeProxyKey,
  resolveProxyUrl,
  sanitizeProxyKey,
  transports,
  reset() {
    transports.clear();
    wreqPromise = null;
    warnedWreqUnavailable = false;
  },
};

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mergeWithDefaults } from "../../src/lib/db/repos/settingsRepo.js";
import { resolveSettingUrl } from "../../open-sse/config/runtimeConfig.js";
import { applyOutboundProxyEnv } from "../../src/lib/network/outboundProxy.js";

const ENV_KEYS = [
  "HEADROOM_URL",
  "MITM_ROUTER_BASE",
  "SOME_URL",
  "HTTP_PROXY",
  "HTTPS_PROXY",
  "ALL_PROXY",
  "NO_PROXY",
  "http_proxy",
  "https_proxy",
  "all_proxy",
  "no_proxy",
  "NINE_ROUTER_PROXY_MANAGED",
  "NINE_ROUTER_PROXY_URL",
  "NINE_ROUTER_NO_PROXY",
];

let savedEnv;

beforeEach(() => {
  savedEnv = {};
  for (const key of ENV_KEYS) {
    savedEnv[key] = process.env[key];
    delete process.env[key];
  }
});

afterEach(() => {
  for (const key of ENV_KEYS) {
    delete process.env[key];
    if (savedEnv[key] !== undefined) process.env[key] = savedEnv[key];
  }
});

describe("env/settings precedence: headroomUrl (HEADROOM_URL)", () => {
  it("DB value wins over env", () => {
    process.env.HEADROOM_URL = "http://env-headroom:8787";
    const merged = mergeWithDefaults({ headroomUrl: "http://db-headroom:9999" });
    expect(merged.headroomUrl).toBe("http://db-headroom:9999");
  });

  it("falls back to env when DB has no value", () => {
    process.env.HEADROOM_URL = "http://env-headroom:8787";
    expect(mergeWithDefaults({}).headroomUrl).toBe("http://env-headroom:8787");
    expect(mergeWithDefaults({ headroomUrl: "" }).headroomUrl).toBe("http://env-headroom:8787");
    expect(mergeWithDefaults({ headroomUrl: "   " }).headroomUrl).toBe("http://env-headroom:8787");
  });

  it("falls back to the built-in default when neither DB nor env is set", () => {
    expect(mergeWithDefaults({}).headroomUrl).toBe("http://localhost:8787");
    expect(mergeWithDefaults({ headroomUrl: "" }).headroomUrl).toBe("http://localhost:8787");
  });

  it("treats a whitespace-only env value as unset", () => {
    process.env.HEADROOM_URL = "   ";
    expect(mergeWithDefaults({}).headroomUrl).toBe("http://localhost:8787");
  });
});

describe("env/settings precedence: mitmRouterBaseUrl (MITM_ROUTER_BASE)", () => {
  it("DB value wins over env", () => {
    process.env.MITM_ROUTER_BASE = "http://env-router:20128";
    const merged = mergeWithDefaults({ mitmRouterBaseUrl: "http://db-router:20128" });
    expect(merged.mitmRouterBaseUrl).toBe("http://db-router:20128");
  });

  it("falls back to env when DB has no value", () => {
    process.env.MITM_ROUTER_BASE = "http://env-router:20128";
    expect(mergeWithDefaults({}).mitmRouterBaseUrl).toBe("http://env-router:20128");
    expect(mergeWithDefaults({ mitmRouterBaseUrl: "" }).mitmRouterBaseUrl).toBe("http://env-router:20128");
  });

  it("falls back to the built-in default when neither DB nor env is set", () => {
    expect(mergeWithDefaults({}).mitmRouterBaseUrl).toBe("http://localhost:20128");
    expect(mergeWithDefaults({ mitmRouterBaseUrl: "" }).mitmRouterBaseUrl).toBe("http://localhost:20128");
  });
});

describe("resolveSettingUrl", () => {
  it("returns the DB value verbatim when set", () => {
    process.env.SOME_URL = "http://env.example:1";
    expect(resolveSettingUrl("http://db.example:2", "SOME_URL", "http://default.example:3")).toBe("http://db.example:2");
  });

  it("returns the env value when DB is missing or blank", () => {
    process.env.SOME_URL = " http://env.example:1 ";
    expect(resolveSettingUrl(undefined, "SOME_URL", "http://default.example:3")).toBe("http://env.example:1");
    expect(resolveSettingUrl("  ", "SOME_URL", "http://default.example:3")).toBe("http://env.example:1");
  });

  it("returns the default when neither DB nor env is set", () => {
    expect(resolveSettingUrl(null, "SOME_URL", "http://default.example:3")).toBe("http://default.example:3");
  });
});

describe("env/settings precedence: outbound proxy", () => {
  it("DB value wins over pre-existing env proxy vars", () => {
    process.env.HTTP_PROXY = "http://env-proxy:8080";
    process.env.HTTPS_PROXY = "http://env-proxy:8080";
    process.env.ALL_PROXY = "http://env-proxy:8080";
    applyOutboundProxyEnv({
      outboundProxyEnabled: true,
      outboundProxyUrl: "http://db-proxy:3128",
      outboundNoProxy: "",
    });
    expect(process.env.HTTP_PROXY).toContain("http://db-proxy:3128");
    expect(process.env.HTTPS_PROXY).toContain("http://db-proxy:3128");
    expect(process.env.ALL_PROXY).toContain("http://db-proxy:3128");
    expect(process.env.NINE_ROUTER_PROXY_MANAGED).toBe("1");
  });

  it("preserves env proxy vars when the DB setting is disabled", () => {
    process.env.HTTP_PROXY = "http://env-proxy:8080";
    applyOutboundProxyEnv({
      outboundProxyEnabled: false,
      outboundProxyUrl: "http://db-proxy:3128",
      outboundNoProxy: "",
    });
    expect(process.env.HTTP_PROXY).toBe("http://env-proxy:8080");
  });

  it("preserves env proxy vars when enabled in DB but no DB URL is set", () => {
    process.env.HTTP_PROXY = "http://env-proxy:8080";
    applyOutboundProxyEnv({
      outboundProxyEnabled: true,
      outboundProxyUrl: "",
      outboundNoProxy: "",
    });
    expect(process.env.HTTP_PROXY).toBe("http://env-proxy:8080");
  });

  it("leaves proxy env unset when neither DB nor env provides a proxy", () => {
    applyOutboundProxyEnv({
      outboundProxyEnabled: false,
      outboundProxyUrl: "",
      outboundNoProxy: "",
    });
    expect(process.env.HTTP_PROXY).toBeUndefined();
    expect(process.env.HTTPS_PROXY).toBeUndefined();
    expect(process.env.ALL_PROXY).toBeUndefined();
  });
});

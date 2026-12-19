import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const proxyFetchMock = vi.hoisted(() => vi.fn());
vi.mock("../../open-sse/utils/proxyFetch.js", () => ({ proxyAwareFetch: proxyFetchMock }));

import { RiverPilotExecutor } from "../../open-sse/executors/river-pilot.js";
import { getExecutor, hasSpecializedExecutor } from "../../open-sse/executors/index.js";
import { PROVIDERS, PROVIDER_OAUTH, PROVIDER_MODELS } from "../../open-sse/providers/index.js";
import { resolveProviderAlias } from "../../open-sse/services/model.js";
import { getCapabilitiesForModel } from "../../open-sse/providers/capabilities.js";
import { getThinkingLevels } from "../../open-sse/providers/thinkingLevels.js";
import { OAUTH_PROVIDERS } from "../../src/shared/constants/providers.js";
import {
  RIVER_PILOT_CLIENT_ID,
  RIVER_PILOT_ISSUER,
  RIVER_PILOT_MODELS_URL,
  RIVER_PILOT_RESPONSES_URL,
  RIVER_PILOT_TOKEN_URL,
  RIVER_PILOT_USER_AGENT,
} from "../../open-sse/config/riverPilot.js";
import { normalizeRiverPilotEffort } from "../../open-sse/shared/riverPilotFingerprint.js";
import { normalizeRiverPilotModels } from "../../open-sse/services/riverPilotModels.js";
import riverPilotOAuth from "../../src/lib/oauth/providers/river-pilot.js";
import { RIVER_PILOT_CONFIG } from "../../src/lib/oauth/constants/oauth.js";

describe("river-pilot registry", () => {
  it("registers transport, oauth, and models", () => {
    const cfg = PROVIDERS["river-pilot"];
    expect(cfg).toBeTruthy();
    expect(cfg.baseUrl).toBe(RIVER_PILOT_RESPONSES_URL);
    expect(cfg.format).toBe("openai-responses");
    expect(cfg.forceStream).toBe(true);
    expect(cfg.thinkingFormat).toBe("openai-responses");
    expect(cfg.headers["User-Agent"]).toBe(RIVER_PILOT_USER_AGENT);
    expect(cfg.clientId).toBe(RIVER_PILOT_CLIENT_ID);
    expect(cfg.tokenUrl).toBe(RIVER_PILOT_TOKEN_URL);

    const oauth = PROVIDER_OAUTH["river-pilot"];
    expect(oauth.issuer).toBe(RIVER_PILOT_ISSUER);
    expect(oauth.clientId).toBe("river-pilot");
    expect(oauth.authorizeUrl).toBe("https://services.river.ai/river-pilot/oauth/authorize");
    expect(oauth.tokenUrl).toBe("https://services.river.ai/river-pilot/oauth/token");
    expect(oauth.refreshUrl).toBe("https://services.river.ai/river-pilot/oauth/token");
    expect(oauth.revokeUrl).toBe("https://services.river.ai/river-pilot/oauth/revoke");
    expect(oauth.codeChallengeMethod).toBe("S256");
    expect(oauth.callbackPath).toBe("/auth/callback");
    expect(oauth.refreshLeadMs).toBe(60000);
    expect(oauth.tokenExchange).toBe(true);

    expect(PROVIDER_MODELS.rp?.some((m) => m.id === "moonshotai/Kimi-K3.1-Pro")).toBe(true);
  });

  it("is listed as an OAuth provider and resolves aliases", () => {
    expect(OAUTH_PROVIDERS["river-pilot"]).toBeTruthy();
    expect(OAUTH_PROVIDERS["river-pilot"].name).toBe("River Pilot");
    expect(resolveProviderAlias("river-pilot")).toBe("river-pilot");
    expect(resolveProviderAlias("rp")).toBe("river-pilot");
    expect(resolveProviderAlias("river")).toBe("river-pilot");
    expect(resolveProviderAlias("river-ai")).toBe("river-pilot");
  });

  it("exposes Kimi 3.1 Pro capabilities and River effort levels", () => {
    const caps = getCapabilitiesForModel("rp", "moonshotai/Kimi-K3.1-Pro");
    expect(caps.reasoning).toBe(true);
    expect(caps.contextWindow).toBe(1000000);
    expect(getThinkingLevels("rp", "moonshotai/Kimi-K3.1-Pro")).toEqual(["low", "high", "max"]);
  });
});

describe("RiverPilotExecutor", () => {
  let executor;
  beforeEach(() => { executor = new RiverPilotExecutor(); });

  it("is registered on the executor map", () => {
    expect(hasSpecializedExecutor("river-pilot")).toBe(true);
    expect(getExecutor("river-pilot")).toBeInstanceOf(RiverPilotExecutor);
  });

  it("builds the official River Pilot headers", () => {
    const headers = executor.buildHeaders({ accessToken: "tok_test" }, true);
    expect(headers).toEqual({
      "Content-Type": "application/json",
      Accept: "*/*",
      "User-Agent": RIVER_PILOT_USER_AGENT,
      Authorization: "Bearer tok_test",
    });
    expect(headers["originator"]).toBeUndefined();
    expect(headers["Accept"]).not.toBe("text/event-stream");
  });

  it("shapes the Responses body like River Pilot", () => {
    const body = executor.transformRequest("moonshotai/Kimi-K3.1-Pro", {
      model: "moonshotai/Kimi-K3.1-Pro",
      instructions: "be brief",
      input: [
        { type: "message", id: "msg_1", role: "developer", content: [{ type: "input_text", text: "context", attached_video: "x" }] },
        { type: "message", id: "msg_2", role: "assistant", content: [{ type: "output_text", text: "ok", annotations: [{ type: "url_citation", start_index: 0, end_index: 2 }, { type: "other" }] }] },
        { type: "function_call", id: "fc_1", call_id: "c1", name: "read", arguments: "{}" },
        { type: "function_call_output", call_id: "c1", output: "done", is_error: true, capture: "/tmp/x", exit_code: 1 },
      ],
      tools: [{ type: "function", name: "read", parameters: { type: "object", properties: {} } }],
      reasoning_effort: "medium",
      temperature: 0.2,
      max_output_tokens: 500,
      stream: false,
    }, false, { connectionId: "conn-1" });

    expect(body.stream).toBe(true);
    expect(body.store).toBe(false);
    expect(body.parallel_tool_calls).toBe(true);
    expect(body.tool_choice).toBe("auto");
    expect(body.include).toEqual(["reasoning.encrypted_content"]);
    expect(body.reasoning).toEqual({ effort: "high", summary: "auto" });
    expect(body.instructions).toBe("be brief");
    expect(body.prompt_cache_key).toBeTruthy();
    expect(body.temperature).toBeUndefined();
    expect(body.max_output_tokens).toBeUndefined();
    expect(body.reasoning_effort).toBeUndefined();

    expect(body.input[0].id).toBeUndefined();
    expect(body.input[0].role).toBe("user");
    expect(body.input[0].content[0].attached_video).toBeUndefined();
    expect(body.input[1].id).toBeUndefined();
    expect(body.input[1].content[0].annotations).toEqual([{ type: "url_citation", start_index: 0, end_index: 2 }]);
    expect(body.input[2].id).toBeUndefined();
    expect(body.input[3].is_error).toBeUndefined();
    expect(body.input[3].capture).toBeUndefined();
    expect(body.input[3].exit_code).toBeUndefined();
  });

  it("normalizes effort to River's low/high/max set", () => {
    expect(normalizeRiverPilotEffort("low")).toBe("low");
    expect(normalizeRiverPilotEffort("minimal")).toBe("low");
    expect(normalizeRiverPilotEffort("medium")).toBe("high");
    expect(normalizeRiverPilotEffort("xhigh")).toBe("high");
    expect(normalizeRiverPilotEffort("max")).toBe("max");
    expect(normalizeRiverPilotEffort("auto")).toBeNull();
    expect(normalizeRiverPilotEffort("none")).toBeNull();
  });
});

describe("river-pilot OAuth", () => {
  afterEach(() => vi.restoreAllMocks());

  it("builds an S256 PKCE authorize URL without a scope", () => {
    const url = new URL(riverPilotOAuth.buildAuthUrl(RIVER_PILOT_CONFIG, "http://127.0.0.1:43123/auth/callback", "state-1", "challenge-1"));
    expect(url.origin + url.pathname).toBe("https://services.river.ai/river-pilot/oauth/authorize");
    expect(url.searchParams.get("response_type")).toBe("code");
    expect(url.searchParams.get("client_id")).toBe("river-pilot");
    expect(url.searchParams.get("redirect_uri")).toBe("http://127.0.0.1:43123/auth/callback");
    expect(url.searchParams.get("code_challenge")).toBe("challenge-1");
    expect(url.searchParams.get("code_challenge_method")).toBe("S256");
    expect(url.searchParams.get("state")).toBe("state-1");
    expect(url.searchParams.has("scope")).toBe(false);
  });

  it("sends device_name on the authorization-code exchange", async () => {
    let captured;
    vi.spyOn(globalThis, "fetch").mockImplementation(async (url, opts) => {
      captured = { url, opts };
      return new Response(JSON.stringify({ access_token: "at", refresh_token: "rt", expires_in: 3600 }), { status: 200, headers: { "Content-Type": "application/json" } });
    });
    const tokens = await riverPilotOAuth.exchangeToken(RIVER_PILOT_CONFIG, "code-1", "http://127.0.0.1:43123/auth/callback", "verifier-1");
    expect(captured.url).toBe(RIVER_PILOT_TOKEN_URL);
    const form = new URLSearchParams(captured.opts.body);
    expect(form.get("grant_type")).toBe("authorization_code");
    expect(form.get("code")).toBe("code-1");
    expect(form.get("redirect_uri")).toBe("http://127.0.0.1:43123/auth/callback");
    expect(form.get("client_id")).toBe("river-pilot");
    expect(form.get("code_verifier")).toBe("verifier-1");
    expect(form.get("device_name")).toBeTruthy();
    expect(tokens.access_token).toBe("at");
    const mapped = riverPilotOAuth.mapTokens(tokens);
    expect(mapped.accessToken).toBe("at");
    expect(mapped.refreshToken).toBe("rt");
    expect(mapped.expiresIn).toBe(3600);
    expect(mapped.providerSpecificData.issuer).toBe(RIVER_PILOT_ISSUER);
    expect(mapped.providerSpecificData.deviceName).toBeTruthy();
  });
});

describe("river-pilot model listing", () => {
  it("normalizes OpenAI-shaped data and drops anthropic/gemini routes", () => {
    const models = normalizeRiverPilotModels({
      data: [
        { id: "moonshotai/Kimi-K3.1-Pro", owned_by: "river", context_length: 200000, architecture: { input_modalities: ["text", "image"] }, reasoning: { supported_efforts: ["max", "high", "low"] } },
        { id: "claude-opus-5-5", owned_by: "anthropic", context_length: 1000000 },
        { id: "gemini-4-hydrogen", owned_by: "gemini", context_length: 1000000 },
      ],
    });
    expect(models).toHaveLength(1);
    expect(models[0]).toMatchObject({ id: "moonshotai/Kimi-K3.1-Pro", contextLength: 200000, isVL: true, isReasoning: true });
  });

  it("lists models with the River Pilot User-Agent and bearer token", async () => {
    const { fetchRiverPilotModels } = await import("../../open-sse/services/riverPilotModels.js");
    let seen;
    const result = await fetchRiverPilotModels({ accessToken: "tok" }, {
      fetchImpl: async (url, opts) => {
        seen = { url, opts };
        return new Response(JSON.stringify({ data: [{ id: "moonshotai/Kimi-K3.1-Pro", owned_by: "river" }] }), { status: 200, headers: { "Content-Type": "application/json" } });
      },
    });
    expect(seen.url).toBe(RIVER_PILOT_MODELS_URL);
    expect(seen.opts.headers.Authorization).toBe("Bearer tok");
    expect(seen.opts.headers["User-Agent"]).toBe(RIVER_PILOT_USER_AGENT);
    expect(result.models.map((m) => m.id)).toEqual(["moonshotai/Kimi-K3.1-Pro"]);
  });
});

describe("river-pilot token refresh", () => {
  afterEach(() => vi.restoreAllMocks());

  it("refreshes with form grant + device_name and keeps rotation", async () => {
    const { refreshRiverPilotToken } = await import("../../open-sse/services/tokenRefresh.js");
    let captured;
    vi.spyOn(globalThis, "fetch").mockImplementation(async (url, opts) => {
      captured = { url, opts };
      return new Response(JSON.stringify({ access_token: "new-at", refresh_token: "new-rt", expires_in: 1800 }), { status: 200, headers: { "Content-Type": "application/json" } });
    });
    const result = await refreshRiverPilotToken("old-rt", { providerSpecificData: { deviceName: "DESKTOP-1" } }, console);
    expect(captured.url).toBe(RIVER_PILOT_TOKEN_URL);
    const form = new URLSearchParams(captured.opts.body);
    expect(form.get("grant_type")).toBe("refresh_token");
    expect(form.get("refresh_token")).toBe("old-rt");
    expect(form.get("client_id")).toBe("river-pilot");
    expect(form.get("device_name")).toBe("DESKTOP-1");
    expect(result).toEqual({ accessToken: "new-at", refreshToken: "new-rt", expiresIn: 1800 });
  });

  it("reports invalid_grant as a permanent refresh error", async () => {
    const { refreshRiverPilotToken } = await import("../../open-sse/services/tokenRefresh.js");
    vi.spyOn(globalThis, "fetch").mockImplementation(async () => new Response(JSON.stringify({ error: "invalid_grant" }), { status: 400, headers: { "Content-Type": "application/json" } }));
    const result = await refreshRiverPilotToken("spent-rt", {}, console);
    expect(result).toEqual({ error: "invalid_grant" });
  });
});

describe("river-pilot loopback proxy", () => {
  afterEach(async () => {
    const { stopRiverPilotProxy } = await import("../../src/lib/oauth/utils/server.js");
    stopRiverPilotProxy();
  });

  it("starts on a dynamic loopback port at /auth/callback and registers the PKCE session", async () => {
    const {
      startRiverPilotProxy,
      registerRiverPilotSession,
      getRiverPilotSessionStatus,
      clearRiverPilotSession,
    } = await import("../../src/lib/oauth/utils/server.js");
    const started = await startRiverPilotProxy();
    expect(started.success).toBe(true);
    expect(started.callbackUrl).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/auth\/callback$/);
    expect(registerRiverPilotSession({ state: "st-1", codeVerifier: "ver-1" })).toBe(true);
    const session = getRiverPilotSessionStatus("st-1");
    expect(session.status).toBe("pending");
    expect(session.redirectUri).toBe(started.callbackUrl);
    expect(session.codeVerifier).toBe("ver-1");
    clearRiverPilotSession("st-1");
    expect(getRiverPilotSessionStatus("st-1")).toBeNull();
  });
});

describe("river-pilot quota", () => {
  afterEach(() => vi.restoreAllMocks());

  it("is listed as a usage-supported provider", async () => {
    const { USAGE_SUPPORTED_PROVIDERS } = await import("../../src/shared/constants/providers.js");
    expect(USAGE_SUPPORTED_PROVIDERS).toContain("river-pilot");
  });

  it("parses percentage windows and per-model pools, skipping the mirrored primary pool", async () => {
    const { parseRiverPilotLimits } = await import("../../open-sse/services/usage/river-pilot.js");
    const quotas = parseRiverPilotLimits({
      windows: [
        { id: "five_hour", label: "5-hour", used_percent: 25, remaining_percent: 75, resets_at: "2026-12-20T00:00:00Z" },
      ],
      pools: [
        {
          pool_key: "kimi",
          label: "Kimi",
          models: ["moonshotai/Kimi-K3.1-Pro"],
          windows: [{ id: "weekly", label: "Weekly", used_percent: 25, remaining_percent: 75, resets_at: "2026-12-27T00:00:00Z" }],
        },
        {
          pool_key: "other",
          label: "Other models",
          windows: [{ id: "weekly", label: "Weekly", used_percent: 10, remaining_percent: 90, resets_at: "2026-12-27T00:00:00Z" }],
        },
      ],
      primary_pool_key: "kimi",
    });
    expect(quotas["5-hour"]).toMatchObject({ used: 25, total: 100, remainingPercentage: 75 });
    expect(quotas["Kimi · Weekly"]).toBeUndefined();
    expect(quotas["Other models · Weekly"]).toMatchObject({ used: 10, total: 100, remainingPercentage: 90 });
  });

  it("fetches limits with the River Pilot fingerprint headers", async () => {
    const { getRiverPilotUsage } = await import("../../open-sse/services/usage/river-pilot.js");
    proxyFetchMock.mockReset?.();
    proxyFetchMock.mockClear();
    proxyFetchMock.mockImplementation(async () => {
      return new Response(JSON.stringify({
        windows: [{ id: "weekly", label: "Weekly", used_percent: 40, remaining_percent: 60, resets_at: "2026-12-27T00:00:00Z" }],
      }), { status: 200, headers: { "Content-Type": "application/json" } });
    });
    const result = await getRiverPilotUsage("tok-river");
    const [url, opts] = proxyFetchMock.mock.calls.at(-1);
    expect(url).toBe("https://services.river.ai/river-pilot/v1/account/limits");
    expect(opts.headers.Authorization).toBe("Bearer tok-river");
    expect(opts.headers["User-Agent"]).toBe(RIVER_PILOT_USER_AGENT);
    expect(result.plan).toBe("River Pilot");
    expect(result.quotas.Weekly).toMatchObject({ used: 40, total: 100, remainingPercentage: 60, unlimited: false });
  });

  it("normalizes into rows for the quota page", async () => {
    const { parseQuotaData } = await import("../../src/app/(dashboard)/dashboard/usage/components/ProviderLimits/utils.js");
    const rows = parseQuotaData("river-pilot", {
      quotas: {
        Weekly: { used: 40, total: 100, remainingPercentage: 60, resetAt: "2026-12-27T00:00:00Z", unlimited: false },
      },
    });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ name: "Weekly", used: 40, total: 100, remainingPercentage: 60 });
  });
});

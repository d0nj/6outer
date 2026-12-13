import { describe, it, expect, vi, afterEach } from "vitest";

const { fetchMock, mimoCookieMock } = vi.hoisted(() => ({
  fetchMock: vi.fn(),
  mimoCookieMock: vi.fn(async () => "session=abc"),
}));

vi.mock("../../open-sse/utils/proxyFetch.js", () => ({
  proxyAwareFetch: fetchMock,
}));

vi.mock("../../open-sse/shared/mimoAccount.js", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    getMimoAccountCookie: mimoCookieMock,
    invalidateMimoAccountCookieCache: vi.fn(),
  };
});

import { CodexExecutor } from "../../open-sse/executors/codex.js";
import { BaseExecutor } from "../../open-sse/executors/base.js";
import { OpenCodeExecutor } from "../../open-sse/executors/opencode.js";
import { XiaomiMimoExecutor } from "../../open-sse/executors/xiaomi-mimo.js";
import { DefaultExecutor } from "../../open-sse/executors/default.js";
import { createAttemptBudget } from "../../open-sse/config/attemptBudget.js";

afterEach(() => {
  vi.restoreAllMocks();
  fetchMock.mockReset();
  mimoCookieMock.mockClear();
  mimoCookieMock.mockResolvedValue("session=abc");
});

function sseResponse(text) {
  return new Response(text, { status: 200, headers: { "Content-Type": "text/event-stream" } });
}

const createdFrame = 'event: response.created\ndata: {"type":"response.created","response":{"id":"resp_1"}}\n\n';
const overloadFrame = 'event: error\ndata: {"type":"error","error":{"code":"server_is_overloaded","message":"server_is_overloaded"}}\n\n';
const okFrame = 'event: response.output_text.delta\ndata: {"type":"response.output_text.delta","delta":"OK"}\n\n';

describe("ResponsesExecutor peek retry respects the request attempt budget", () => {
  it("does not re-dispatch when the budget is exhausted", async () => {
    const executor = new CodexExecutor();
    executor.config = { ...executor.config, retry: { 503: { attempts: 3, delayMs: 0 } } };
    const base = vi.spyOn(BaseExecutor.prototype, "execute")
      .mockResolvedValueOnce({ response: sseResponse(createdFrame + overloadFrame) })
      .mockResolvedValueOnce({ response: sseResponse(createdFrame + okFrame) });
    const budget = createAttemptBudget({ maxAttempts: 1 });
    budget.reserve("dispatch");

    const { response } = await executor.execute({
      body: { input: "hi" },
      stream: true,
      credentials: { availableAccountCount: 1 },
      attemptBudget: budget,
      log: { warn: vi.fn(), debug: vi.fn() },
    });

    expect(response.status).toBe(503);
    expect(base).toHaveBeenCalledTimes(1);
  });

  it("re-dispatches within budget and returns the recovered stream", async () => {
    const executor = new CodexExecutor();
    executor.config = { ...executor.config, retry: { 503: { attempts: 3, delayMs: 0 } } };
    const base = vi.spyOn(BaseExecutor.prototype, "execute")
      .mockResolvedValueOnce({ response: sseResponse(createdFrame + overloadFrame) })
      .mockResolvedValueOnce({ response: sseResponse(createdFrame + okFrame) });
    const budget = createAttemptBudget({ maxAttempts: 30 });

    const { response } = await executor.execute({
      body: { input: "hi" },
      stream: true,
      credentials: { availableAccountCount: 1 },
      attemptBudget: budget,
      log: { warn: vi.fn(), debug: vi.fn() },
    });

    expect(response.status).toBe(200);
    expect(base).toHaveBeenCalledTimes(2);
    expect(budget.used).toBe(1);
    expect(await response.text()).toContain("OK");
  });
});

describe("OpenCodeExecutor overload retry respects the request attempt budget", () => {
  const overloadBody = JSON.stringify({
    error: { type: "server_error", message: "The inference service is overloaded. Please try again later." },
  });

  function mockFetchSequence() {
    fetchMock
      .mockResolvedValueOnce(new Response(overloadBody, { status: 429, headers: { "content-type": "application/json" } }))
      .mockResolvedValueOnce(new Response("data: ok\n\n", { status: 200, headers: { "content-type": "text/event-stream" } }));
  }

  it("hands the 429 back without re-dispatching when the budget is exhausted", async () => {
    const executor = new OpenCodeExecutor();
    mockFetchSequence();
    const budget = createAttemptBudget({ maxAttempts: 1 });
    budget.reserve("dispatch");

    const result = await executor.execute({
      model: "deepseek-v4.1-flash-free",
      body: { messages: [{ role: "user", content: "say OK" }] },
      stream: true,
      credentials: { rawHeaders: {} },
      attemptBudget: budget,
      log: { debug: vi.fn() },
    });

    expect(result.response.status).toBe(429);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("re-dispatches within budget and returns the recovered stream", async () => {
    const executor = new OpenCodeExecutor();
    mockFetchSequence();
    const budget = createAttemptBudget({ maxAttempts: 30 });

    const result = await executor.execute({
      model: "deepseek-v4.1-flash-free",
      body: { messages: [{ role: "user", content: "say OK" }] },
      stream: true,
      credentials: { rawHeaders: {} },
      attemptBudget: budget,
      log: { debug: vi.fn() },
    });

    expect(result.response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(budget.used).toBe(1);
  });
});

describe("XiaomiMimoExecutor 401 cookie retry respects the request attempt budget", () => {
  const credentials = () => ({ providerSpecificData: { mimoPassToken: "token123" } });

  it("returns the 401 without re-dispatching when the budget is exhausted", async () => {
    const executor = new XiaomiMimoExecutor();
    const base = vi.spyOn(DefaultExecutor.prototype, "execute")
      .mockResolvedValueOnce({ response: new Response("unauthorized", { status: 401 }) })
      .mockResolvedValueOnce({ response: new Response("{}", { status: 200 }) });
    const budget = createAttemptBudget({ maxAttempts: 1 });
    budget.reserve("dispatch");

    const result = await executor.execute({
      model: "mimo-v2.6-pro",
      body: { messages: [{ role: "user", content: "hi" }] },
      stream: true,
      credentials: credentials(),
      attemptBudget: budget,
    });

    expect(result.response.status).toBe(401);
    expect(base).toHaveBeenCalledTimes(1);
  });

  it("re-dispatches once with a fresh cookie within budget", async () => {
    const executor = new XiaomiMimoExecutor();
    const base = vi.spyOn(DefaultExecutor.prototype, "execute")
      .mockResolvedValueOnce({ response: new Response("unauthorized", { status: 401 }) })
      .mockResolvedValueOnce({ response: new Response("{}", { status: 200 }) });
    const budget = createAttemptBudget({ maxAttempts: 30 });

    const result = await executor.execute({
      model: "mimo-v2.6-pro",
      body: { messages: [{ role: "user", content: "hi" }] },
      stream: true,
      credentials: credentials(),
      attemptBudget: budget,
    });

    expect(result.response.status).toBe(200);
    expect(base).toHaveBeenCalledTimes(2);
    expect(budget.used).toBe(1);
  });
});

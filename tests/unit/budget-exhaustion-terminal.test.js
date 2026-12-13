import { describe, it, expect, vi } from "vitest";

vi.mock("../../src/sse/services/auth.js", () => ({
  extractApiKey: () => null,
  isValidApiKey: async () => true,
  markAccountUnavailable: vi.fn(async () => ({ shouldFallback: true })),
}));

const { runCredentialLoop } = await import("../../src/sse/handlers/runHosted.js");
const { createAttemptBudget } = await import("../../open-sse/config/attemptBudget.js");

function exhaustedResult() {
  return {
    success: false,
    status: 503,
    error: "Request attempt budget exhausted",
    requestScoped: true,
    budgetExhausted: true,
    response: new Response(JSON.stringify({ error: { message: "Request attempt budget exhausted" } }), { status: 503, headers: { "content-type": "application/json" } }),
  };
}

describe("budget exhaustion is terminal in runCredentialLoop", () => {
  it("passes its budget and cancellation signal to invoke", async () => {
    const controller = new AbortController();
    const invoke = vi.fn(async () => ({ success: true, response: new Response("ok") }));
    const budget = createAttemptBudget({ maxAttempts: 2 });
    await runCredentialLoop({ provider: "openai", model: "test", fetchCredentials: async () => ({ connectionId: "c1" }), invoke, signal: controller.signal, attemptBudget: budget });
    expect(invoke).toHaveBeenCalledWith(expect.anything(), { attemptBudget: budget, signal: controller.signal });
  });
  it("stops rotation without marking any account", async () => {
    const markUnavailable = vi.fn(async () => ({ shouldFallback: true }));
    const invoke = vi.fn(async () => exhaustedResult());
    const fetchCredentials = vi.fn(async () => ({ connectionId: "c1", connectionName: "Acct1" }));
    const budget = createAttemptBudget({ maxAttempts: 1 });

    const res = await runCredentialLoop({
      provider: "openai", model: "gpt-4o", tag: "T", unavailableStatus: 503,
      fetchCredentials, invoke, markUnavailable,
      respondFailure: ({ result }) => result.response,
      attemptBudget: budget, logicalRequestId: "log-1",
    });

    expect(res.status).toBe(503);
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(fetchCredentials).toHaveBeenCalledTimes(1);
    expect(markUnavailable).not.toHaveBeenCalled();
  });

  it("requestScoped result also returns immediately without marking", async () => {
    const markUnavailable = vi.fn(async () => ({ shouldFallback: true }));
    const invoke = vi.fn(async () => ({
      success: false, status: 400, error: "bad request", requestScoped: true,
      response: new Response("{}", { status: 400 }),
    }));
    const fetchCredentials = vi.fn(async () => ({ connectionId: "c1", connectionName: "Acct1" }));

    const res = await runCredentialLoop({
      provider: "openai", model: "gpt-4o", tag: "T", unavailableStatus: 503,
      fetchCredentials, invoke, markUnavailable,
      respondFailure: ({ result }) => result.response,
    });

    expect(res.status).toBe(400);
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(markUnavailable).not.toHaveBeenCalled();
  });
});

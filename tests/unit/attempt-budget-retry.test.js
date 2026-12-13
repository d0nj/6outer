import { describe, it, expect, vi } from "vitest";
import { createAttemptBudget, cancellableDelay } from "../../open-sse/config/attemptBudget.js";
import { errorResponse, parseRetryAfterMs, getSameAccountRetryDelayMs, sanitizeClientMessage, buildErrorBodyForFormat } from "../../open-sse/utils/error.js";
import { FORMATS } from "../../open-sse/translator/formats.js";
import { handleComboChat } from "../../open-sse/services/combo.js";
import { peekStreamForContent } from "../../open-sse/services/emptyFailover.js";

describe("attempt budget", () => {
  it("stops after maxAttempts reservations", () => {
    const budget = createAttemptBudget({ maxAttempts: 3 });
    expect(budget.reserve()).toBe(true);
    expect(budget.reserve()).toBe(true);
    expect(budget.reserve()).toBe(true);
    expect(budget.reserve()).toBe(false);
    expect(budget.remaining).toBe(0);
  });

  it("cancellation stops waits", async () => {
    const ctrl = new AbortController();
    const pending = cancellableDelay(5000, ctrl.signal);
    const assertion = expect(pending).rejects.toMatchObject({ name: "AbortError" });
    ctrl.abort();
    await assertion;
  });

  it("429 helper preserves Retry-After only within bound", () => {
    const headers = new Headers({ "retry-after": "3" });
    expect(parseRetryAfterMs(headers)).toBe(3000);
    expect(getSameAccountRetryDelayMs(429, headers)).toBe(3000);
    const longHeaders = new Headers({ "retry-after": "60" });
    expect(getSameAccountRetryDelayMs(429, longHeaders)).toBeNull();
  });

  it("client error body has no upstream raw body or cause codes", async () => {
    const res = errorResponse(502, "UND_ERR_SOCKET [cause: ECONNRESET] secret upstream body");
    const body = await res.json();
    expect(body.error.message).toBe("Bad gateway - upstream provider error");
    expect(JSON.stringify(body)).not.toContain("UND_ERR_SOCKET");
    expect(JSON.stringify(body)).not.toContain("secret");
  });

  it("per-format envelopes keep type/code shape", () => {
    expect(buildErrorBodyForFormat(FORMATS.CLAUDE, 400, "bad")).toEqual({
      type: "error",
      error: { type: "invalid_request_error", message: "bad", code: "bad_request" }
    });
    expect(buildErrorBodyForFormat(FORMATS.GEMINI, 429, "slow down")).toEqual({
      error: { code: 429, message: "slow down", status: "RATE_LIMIT_ERROR" }
    });
    expect(buildErrorBodyForFormat(FORMATS.OPENAI, 429, "slow down")).toEqual({
      error: { message: "slow down", type: "rate_limit_error", code: "rate_limit_exceeded" }
    });
  });

  it("sanitizes transport leakage", () => {
    expect(sanitizeClientMessage(502, "[502]: boom (cause: ETIMEDOUT)")).toBe("Bad gateway - upstream provider error");
  });
});

describe("combo budget + shared logical id", () => {
  const log = { info: vi.fn(), warn: vi.fn(), debug: vi.fn() };

  it("budget exhaustion stops combo replays", async () => {
    const budget = createAttemptBudget({ maxAttempts: 2 });
    const calls = [];
    const handleSingleModel = vi.fn(async (_body, model) => {
      calls.push(model);
      return new Response(JSON.stringify({ error: { message: "boom" } }), { status: 500, headers: { "content-type": "application/json" } });
    });
    const res = await handleComboChat({
      body: { messages: [{ role: "user", content: "hi" }] },
      models: ["p/a", "p/b", "p/c"],
      handleSingleModel,
      log,
      comboName: "budget-test",
      comboStrategy: "fallback",
      attemptBudget: budget,
      logicalRequestId: "logical-1"
    });
    expect(calls.length).toBeLessThanOrEqual(2);
    expect(res.status).toBe(500);
  });

  it("threads one logicalRequestId across combo attempts", async () => {
    const seen = [];
    const handleSingleModel = vi.fn(async (_body, model, ctx) => {
      seen.push(ctx?.logicalRequestId);
      if (model === "p/a") return new Response(JSON.stringify({ error: { message: "boom" } }), { status: 503, headers: { "content-type": "application/json" } });
      return new Response(JSON.stringify({ choices: [{ message: { content: "ok" } }] }), { status: 200, headers: { "content-type": "application/json" } });
    });
    await handleComboChat({
      body: { messages: [{ role: "user", content: "hi" }] },
      models: ["p/a", "p/b"],
      handleSingleModel,
      log,
      comboName: "logical-test",
      comboStrategy: "fallback",
      logicalRequestId: "shared-logical-id"
    });
    expect(seen).toEqual(["shared-logical-id", "shared-logical-id"]);
  });

  it("cancellation stops combo cooldown waits", async () => {
    const ctrl = new AbortController();
    const handleSingleModel = vi.fn(async () => {
      return new Response(JSON.stringify({ error: { message: "overloaded" } }), { status: 503, headers: { "content-type": "application/json" } });
    });
    const pending = handleComboChat({
      body: { messages: [{ role: "user", content: "hi" }] },
      models: ["p/a", "p/b"],
      handleSingleModel,
      log,
      comboName: "cancel-test",
      comboStrategy: "fallback",
      signal: ctrl.signal
    });
    ctrl.abort();
    await expect(pending).rejects.toMatchObject({ name: "AbortError" });
  });

  it("gemini candidates stream peeks as content", async () => {
    const enc = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(enc.encode(`data: {"candidates":[{"content":{"role":"model","parts":[{"text":"hello"}]},"finishReason":"STOP"}]}\n\n`));
        controller.close();
      }
    });
    const peeked = await peekStreamForContent(stream);
    expect(peeked.outcome).toBe("content");
  });

  it("empty stream peek does not report content", async () => {
    const enc = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(enc.encode(`data: {"choices":[{"delta":{},"finish_reason":"stop"}]}\n\n`));
        controller.close();
      }
    });
    const peeked = await peekStreamForContent(stream);
    expect(peeked.outcome).toBe("empty");
  });
});

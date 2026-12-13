import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { closeAdapterForTests } from "@/lib/db/driver.js";

const originalDataDir = process.env.DATA_DIR;
let tempDir;
let db;

beforeAll(async () => {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "9router-a1-"));
  process.env.DATA_DIR = tempDir;
  vi.resetModules();
  db = await import("@/lib/db/index.js");
  await db.initDb();
});

afterAll(async () => {
  await closeAdapterForTests();
  if (tempDir) fs.rmSync(tempDir, { recursive: true, force: true });
  if (originalDataDir === undefined) delete process.env.DATA_DIR;
  else process.env.DATA_DIR = originalDataDir;
});

describe("usage identity + unpriced cost (Lane A1)", () => {
  it("unpriced model yields cost=null + unpriced=true, never 0", async () => {
    await db.saveRequestUsage({
      timestamp: new Date().toISOString(),
      provider: "openai",
      model: "totally-unknown-model-xyz-999",
      connectionId: "c-unpriced",
      tokens: { prompt_tokens: 100, completion_tokens: 50 },
      endpoint: "/v1/chat/completions",
      status: "ok",
    });

    const hist = await db.getUsageHistory({ provider: "openai", model: "totally-unknown-model-xyz-999" });
    expect(hist.length).toBe(1);
    expect(hist[0].cost).toBeNull();
    expect(hist[0].unpriced).toBe(true);
  });

  it("priced model yields a numeric cost and unpriced=false", async () => {
    await db.saveRequestUsage({
      timestamp: new Date().toISOString(),
      provider: "anthropic",
      model: "claude-sonnet-4-6",
      connectionId: "c-priced",
      tokens: { prompt_tokens: 100, completion_tokens: 50 },
      endpoint: "/v1/messages",
      status: "ok",
    });

    const hist = await db.getUsageHistory({ provider: "anthropic", model: "claude-sonnet-4-6" });
    expect(hist.length).toBe(1);
    expect(typeof hist[0].cost).toBe("number");
    expect(hist[0].cost).toBeGreaterThan(0);
    expect(hist[0].unpriced).toBe(false);
  });

  it("concurrent identical requests with distinct attemptIds both record", async () => {
    const ts = new Date().toISOString();
    const mk = (n) => ({
      timestamp: ts,
      provider: "mistral",
      model: "a1-dup-model",
      connectionId: "c-dup",
      tokens: { prompt_tokens: 7, completion_tokens: 3 },
      endpoint: "/v1/chat/completions",
      status: "ok",
      requestId: `req-dup-${n}`,
      attemptId: `att-dup-${n}`,
    });

    await Promise.all([db.saveRequestUsage(mk(1)), db.saveRequestUsage(mk(2))]);

    const hist = await db.getUsageHistory({ provider: "mistral", model: "a1-dup-model" });
    expect(hist.length).toBe(2);
    expect(hist.map((h) => h.attemptId).sort()).toEqual(["att-dup-1", "att-dup-2"]);
  });

  it("same attemptId saved twice records once (idempotent retry)", async () => {
    const entry = () => ({
      timestamp: new Date().toISOString(),
      provider: "mistral",
      model: "a1-idem-model",
      connectionId: "c-idem",
      tokens: { prompt_tokens: 11, completion_tokens: 4 },
      endpoint: "/v1/chat/completions",
      status: "ok",
      requestId: "req-idem-1",
      attemptId: "att-idem-1",
    });

    await db.saveRequestUsage(entry());
    await db.saveRequestUsage(entry());

    const hist = await db.getUsageHistory({ provider: "mistral", model: "a1-idem-model" });
    expect(hist.length).toBe(1);
  });

  it("failure row persists with status=error and zero tokens", async () => {
    await db.saveRequestUsage({
      timestamp: new Date().toISOString(),
      provider: "openai",
      model: "gpt-4o",
      connectionId: "c-fail",
      tokens: { prompt_tokens: 0, completion_tokens: 0 },
      endpoint: "/v1/chat/completions",
      status: "error",
      requestId: "req-fail-1",
      attemptId: "att-fail-1",
    });

    const hist = await db.getUsageHistory({ provider: "openai", model: "gpt-4o" });
    const row = hist.find((h) => h.attemptId === "att-fail-1");
    expect(row).toBeDefined();
    expect(row.status).toBe("error");
    expect(row.requestId).toBe("req-fail-1");
  });

  it("attempt rows with a requestId do not inflate logical request counters", async () => {
    const before = await db.getUsageStats("24h");
    const beforeReq = before.totalRequests || 0;

    await db.saveRequestUsage({
      timestamp: new Date().toISOString(),
      provider: "mistral",
      model: "a1-logical-model",
      connectionId: "c-logical",
      tokens: { prompt_tokens: 5, completion_tokens: 2 },
      endpoint: "/v1/chat/completions",
      status: "ok",
      requestId: "req-logical-1",
      attemptId: "att-logical-1",
    });

    const after = await db.getUsageStats("24h");
    expect(after.totalRequests).toBe(beforeReq + 1);
  });

  it("short-window counts first attempt of a logical request once (second attempt adds 0 requests)", async () => {
    const before = await db.getUsageStats("24h");
    const beforeReq = before.totalRequests || 0;

    const base = {
      timestamp: new Date().toISOString(),
      provider: "mistral",
      model: "a1-window-model",
      connectionId: "c-window",
      endpoint: "/v1/chat/completions",
      status: "ok",
      requestId: "req-window-1",
    };
    await db.saveRequestUsage({ ...base, tokens: { prompt_tokens: 5, completion_tokens: 2 }, attemptId: "att-window-1" });
    await db.saveRequestUsage({ ...base, tokens: { prompt_tokens: 5, completion_tokens: 2 }, attemptId: "att-window-2" });

    const after = await db.getUsageStats("24h");
    expect(after.totalRequests).toBe(beforeReq + 1);
  });
});

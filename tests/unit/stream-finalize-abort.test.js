import { describe, it, expect, vi } from "vitest";

vi.mock("@/lib/usageDb.js", () => ({
  saveRequestDetail: vi.fn(async () => {}),
  saveRequestUsage: vi.fn(async () => {}),
  appendRequestLog: vi.fn(async () => {}),
  trackPendingRequest: vi.fn(),
}));

import { createSSEStream, STREAM_OUTCOME, pipeWithDisconnect, createStreamController } from "../../open-sse/utils/stream.js";
import { saveRequestUsage } from "@/lib/usageDb.js";
import { getOpenAIResponsesOutcome } from "../../open-sse/utils/responsesStreamHelpers.js";

const enc = new TextEncoder();
const dec = new TextDecoder();
const frame = (obj) => `data: ${JSON.stringify(obj)}\n\n`;

async function readAll(stream) {
  const reader = stream.readable.getReader();
  let text = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    text += dec.decode(value, { stream: true });
  }
  return text;
}

async function writeFrames(stream, frames) {
  const writer = stream.writable.getWriter();
  for (const f of frames) await writer.write(enc.encode(f));
  await writer.close();
}

describe("stream finalize exactly-once + outcome", () => {
  it("finalize-on-abort records partial usage exactly once with aborted outcome", async () => {
    vi.clearAllMocks();
    const completions = [];
    const stream = createSSEStream({
      mode: "passthrough",
      provider: "openai",
      model: "gpt-4o",
      body: { messages: [{ role: "user", content: "hello world hello world" }] },
      onStreamComplete: (content, usage, ttftAt, meta) => completions.push({ content, usage, meta }),
    });

    const controller = createStreamController({ provider: "openai", model: "gpt-4o" });
    const source = new ReadableStream({
      start(c) {
        c.enqueue(enc.encode(frame({ id: "chatcmpl-12345678", object: "chat.completion.chunk", choices: [{ index: 0, delta: { role: "assistant", content: "partial answer here" }, finish_reason: null }] })));
      },
    });
    const wrapped = pipeWithDisconnect({ body: source }, stream, controller, null, 30000);
    const reader = wrapped.getReader();
    const reading = (async () => {
      let text = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        text += dec.decode(value, { stream: true });
      }
      return text;
    })();

    await new Promise((r) => setTimeout(r, 50));
    await reader.cancel();
    stream.cancelFinalize();
    stream.finalize(STREAM_OUTCOME.COMPLETED);

    await reading.catch(() => {});

    expect(completions).toHaveLength(1);
    expect(completions[0].meta.outcome).toBe("aborted");
    expect(completions[0].usage).toBeTruthy();
    expect(completions[0].content.content).toContain("partial answer");
  });

  it("duplicate finalize is a no-op", async () => {
    vi.clearAllMocks();
    const completions = [];
    const stream = createSSEStream({
      mode: "passthrough",
      provider: "openai",
      model: "gpt-4o",
      body: { messages: [] },
      onStreamComplete: (content, usage, ttftAt, meta) => completions.push({ usage, meta }),
    });

    const reading = readAll(stream);
    await writeFrames(stream, [
      frame({ id: "chatcmpl-12345678", object: "chat.completion.chunk", choices: [{ index: 0, delta: { content: "done" }, finish_reason: "stop" }], usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 } }),
      "data: [DONE]\n\n",
    ]);
    await reading;

    stream.finalize(STREAM_OUTCOME.ABORTED);
    stream.abortFinalize();

    expect(completions).toHaveLength(1);
    expect(completions[0].meta.outcome).toBe("completed");
    expect(stream.isFinalized()).toBe(true);
  });

  it("response.failed terminal finalizes as failed (passthrough)", async () => {
    vi.clearAllMocks();
    const completions = [];
    const stream = createSSEStream({
      mode: "passthrough",
      provider: "codex",
      model: "gpt-5-codex",
      body: { messages: [] },
      onStreamComplete: (content, usage, ttftAt, meta) => completions.push({ usage, meta }),
    });
    const failedFrame = `event: response.failed\ndata: ${JSON.stringify({ type: "response.failed", response: { id: "resp_1", status: "failed", error: { code: "server_error", message: "boom" } } })}\n\n`;
    expect(getOpenAIResponsesOutcome("response.failed", { type: "response.failed", response: { status: "failed" } })).toBe("failed");

    const reading = readAll(stream);
    await writeFrames(stream, [
      `event: response.created\ndata: {"type":"response.created","response":{"id":"resp_1","status":"in_progress"}}\n\n`,
      failedFrame,
    ]);
    await reading;

    expect(completions).toHaveLength(1);
    expect(completions[0].meta.outcome).toBe("failed");
    expect(stream.finalizeOutcome()).toBe("failed");
    stream.finalize(STREAM_OUTCOME.COMPLETED);
    expect(completions).toHaveLength(1);
    expect(completions[0].meta.outcome).toBe("failed");
  });

  it("response.failed finalizes as failed (responses translate passthrough)", async () => {
    vi.clearAllMocks();
    const completions = [];
    const stream = createSSEStream({
      mode: "translate",
      targetFormat: "openai-responses",
      sourceFormat: "openai-responses",
      provider: "codex",
      model: "gpt-5-codex",
      body: { input: "hi" },
      onStreamComplete: (content, usage, ttftAt, meta) => completions.push({ usage, meta }),
    });
    const reading = readAll(stream);
    await writeFrames(stream, [
      `event: response.created\ndata: {"type":"response.created","response":{"id":"resp_1","status":"in_progress"}}\n\n`,
      `event: response.failed\ndata: {"type":"response.failed","response":{"id":"resp_1","status":"failed","error":{"code":"server_error","message":"boom"}}}\n\n`,
    ]);
    await reading;
    expect(completions).toHaveLength(1);
    expect(completions[0].meta.outcome).toBe("failed");
  });

  it.each([
    ["response.failed", "failed"],
    ["error", "failed"],
    ["response.completed", "completed"],
  ])("%s translated to OpenAI finalizes as %s", async (event, outcome) => {
    const completions = [];
    const stream = createSSEStream({
      mode: "translate",
      targetFormat: "openai-responses",
      sourceFormat: "openai",
      onStreamComplete: (content, usage, ttftAt, meta) => completions.push(meta.outcome),
    });
    const reading = readAll(stream);
    await writeFrames(stream, [
      `event: ${event}\ndata: ${JSON.stringify({ type: event, response: { id: "resp_1", status: outcome } })}\n\n`,
    ]);
    await reading;
    expect(completions).toEqual([outcome]);
  });

  it("cancel-then-late-flush converges to a single aborted finalize", async () => {
    vi.clearAllMocks();
    const completions = [];
    const stream = createSSEStream({
      mode: "passthrough",
      provider: "openai",
      model: "gpt-4o",
      body: { messages: [{ role: "user", content: "hi there hi there" }] },
      onStreamComplete: (content, usage, ttftAt, meta) => completions.push({ usage, meta }),
    });

    stream.cancelFinalize();
    stream.finalize(STREAM_OUTCOME.COMPLETED);
    stream.cancelFinalize();

    expect(completions).toHaveLength(1);
    expect(completions[0].meta.outcome).toBe("aborted");
    expect(stream.isFinalized()).toBe(true);
    expect(stream.finalizeOutcome()).toBe("aborted");
  });
});

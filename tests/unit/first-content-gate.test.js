import { describe, it, expect, vi, beforeEach } from "vitest";

const { executeMock } = vi.hoisted(() => ({ executeMock: vi.fn() }));

vi.mock("../../open-sse/executors/index.js", () => ({
  getExecutor: () => ({ noAuth: true, execute: executeMock })
}));

vi.mock("../../open-sse/utils/requestLogger.js", () => ({
  createRequestLogger: async () => ({
    logClientRawRequest: vi.fn(), logRawRequest: vi.fn(), logTargetRequest: vi.fn(),
    logProviderResponse: vi.fn(), logConvertedResponse: vi.fn(), logError: vi.fn()
  })
}));

vi.mock("@/lib/usageDb.js", () => ({
  trackPendingRequest: vi.fn(),
  appendRequestLog: vi.fn(async () => {}),
  saveRequestDetail: vi.fn(async () => {}),
  saveRequestUsage: vi.fn(async () => {})
}));

const { handleChatCore } = await import("../../open-sse/handlers/chatCore.js");

function sseBody(frames) {
  const enc = new TextEncoder();
  return new ReadableStream({
    start(controller) {
      for (const f of frames) controller.enqueue(enc.encode(f));
      controller.close();
    }
  });
}

const ROLE = `data: {"id":"x","choices":[{"index":0,"delta":{"role":"assistant"},"finish_reason":null}]}\n\n`;
const EMPTY_STOP = `data: {"id":"x","choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}\n\n`;
const CONTENT = `data: {"id":"x","choices":[{"index":0,"delta":{"content":"hi"},"finish_reason":null}]}\n\n`;
const TOOL = `data: {"id":"x","choices":[{"index":0,"delta":{"tool_calls":[{"index":0,"id":"c1","type":"function","function":{"name":"f","arguments":"{}"}}]},"finish_reason":null}]}\n\n`;

function baseOptions() {
  return {
    body: { model: "openai/gpt-4o", stream: true, messages: [{ role: "user", content: "hi" }] },
    modelInfo: { provider: "openai", model: "gpt-4o" },
    credentials: { apiKey: "k", providerSpecificData: {} },
    log: { debug: vi.fn(), info: vi.fn(), warn: vi.fn(), line: vi.fn(), errorLine: vi.fn() },
    connectionId: "conn-1",
    clientRawRequest: { endpoint: "/v1/chat/completions", body: {}, headers: {} }
  };
}

describe("first-content gate (single-model streaming)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("empty stream does NOT clear account lock via onRequestSuccess", async () => {
    const onRequestSuccess = vi.fn(async () => {});
    executeMock.mockResolvedValue({
      response: new Response(sseBody([ROLE, EMPTY_STOP, "data: [DONE]\n\n"]), { status: 200, headers: { "content-type": "text/event-stream" } }),
      url: "https://api.openai.com/v1/chat/completions", headers: {}, transformedBody: null
    });
    const result = await handleChatCore({ ...baseOptions(), onRequestSuccess });
    expect(result.success).toBe(false);
    expect(result.status).toBe(502);
    expect(onRequestSuccess).not.toHaveBeenCalled();
  });

  it("content stream commits and clears", async () => {
    const onRequestSuccess = vi.fn(async () => {});
    executeMock.mockResolvedValue({
      response: new Response(sseBody([ROLE, CONTENT, EMPTY_STOP, "data: [DONE]\n\n"]), { status: 200, headers: { "content-type": "text/event-stream" } }),
      url: "https://api.openai.com/v1/chat/completions", headers: {}, transformedBody: null
    });
    const result = await handleChatCore({ ...baseOptions(), onRequestSuccess });
    expect(result.success).toBe(true);
    expect(onRequestSuccess).toHaveBeenCalled();
  });

  it("tool-only output is preserved as content", async () => {
    const onRequestSuccess = vi.fn(async () => {});
    executeMock.mockResolvedValue({
      response: new Response(sseBody([ROLE, TOOL, EMPTY_STOP, "data: [DONE]\n\n"]), { status: 200, headers: { "content-type": "text/event-stream" } }),
      url: "https://api.openai.com/v1/chat/completions", headers: {}, transformedBody: null
    });
    const result = await handleChatCore({ ...baseOptions(), onRequestSuccess });
    expect(result.success).toBe(true);
    expect(onRequestSuccess).toHaveBeenCalled();
  });

  it.each([
    ["gemini candidates", `data: {"candidates":[{"content":{"role":"model","parts":[{"text":"hello"}]},"finishReason":"STOP"}]}\n\n`],
    ["wrapped gemini", `data: {"response":{"candidates":[{"content":{"role":"model","parts":[{"text":"hello"}]},"finishReason":"STOP"}]}}\n\n`],
    ["gemini functionCall part", `data: {"candidates":[{"content":{"role":"model","parts":[{"functionCall":{"name":"f","args":{}}}]},"finishReason":"STOP"}]}\n\n`],
  ])("%s stream passes the gate as content", async (_label, frame) => {
    const onRequestSuccess = vi.fn(async () => {});
    executeMock.mockResolvedValue({
      response: new Response(sseBody([frame]), { status: 200, headers: { "content-type": "text/event-stream" } }),
      url: "https://generativelanguage.googleapis.com/v1beta/models/gemini:streamGenerateContent", headers: {}, transformedBody: null, responseFormat: "gemini"
    });
    const opts = baseOptions();
    opts.modelInfo = { provider: "gemini", model: "gemini-2.5-flash" };
    opts.body = { model: "gemini/gemini-2.5-flash", stream: true, contents: [{ role: "user", parts: [{ text: "hi" }] }] };
    const result = await handleChatCore({ ...opts, onRequestSuccess });
    expect(result.success).toBe(true);
    expect(onRequestSuccess).toHaveBeenCalled();
  });

  it("preserves malformed-function terminal without retry", async () => {
    const onRequestSuccess = vi.fn(async () => {});
    executeMock.mockResolvedValue({
      response: new Response(sseBody([`data: {"candidates":[{"finishReason":"MALFORMED_FUNCTION_CALL"}]}\n\n`]), { status: 200, headers: { "content-type": "text/event-stream" } }),
      url: "https://generativelanguage.googleapis.com/v1beta/models/gemini:streamGenerateContent", headers: {}, transformedBody: null, responseFormat: "gemini"
    });
    const opts = baseOptions();
    opts.modelInfo = { provider: "gemini", model: "gemini-2.5-flash" };
    opts.body = { model: "gemini/gemini-2.5-flash", stream: true, contents: [{ role: "user", parts: [{ text: "hi" }] }] };
    const result = await handleChatCore({ ...opts, onRequestSuccess });
    expect(result.success).toBe(true);
    expect(onRequestSuccess).toHaveBeenCalled();
  });

  it("preserves content-filter terminal without retry", async () => {
    executeMock.mockResolvedValue({
      response: new Response(sseBody([`data: {"choices":[{"delta":{},"finish_reason":"content_filter"}]}\n\n`]), { headers: { "content-type": "text/event-stream" } }),
      url: "https://api.openai.com", headers: {}, transformedBody: null
    });
    const result = await handleChatCore(baseOptions());
    expect(result.success).toBe(true);
  });
});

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
import { normalizeRiverPilotEffort, shapeRiverPilotResponsesBody } from "../../open-sse/shared/riverPilotFingerprint.js";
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
      Authorization: "Bearer tok_test",
      Accept: "*/*",
      "User-Agent": RIVER_PILOT_USER_AGENT,
    });
    expect(Object.keys(headers)).toEqual(["Content-Type", "Authorization", "Accept", "User-Agent"]);
    expect(headers["originator"]).toBeUndefined();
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
    expect(Object.keys(body)).toEqual([
      "model",
      "input",
      "tools",
      "tool_choice",
      "parallel_tool_calls",
      "stream",
      "store",
      "include",
      "instructions",
      "reasoning",
      "prompt_cache_key",
    ]);

    expect(body.input[0].id).toBeUndefined();
    expect(body.input[0].role).toBe("user");
    expect(body.input[0].content[0].attached_video).toBeUndefined();
    expect(body.input[1].id).toBeUndefined();
    expect(body.input[1].content[0].annotations).toBeUndefined();
    expect(body.input[2].id).toBeUndefined();
    expect(body.input[3].is_error).toBeUndefined();
    expect(body.input[3].capture).toBeUndefined();
    expect(body.input[3].exit_code).toBeUndefined();
  });

  it("normalizes effort to River's low/high/max set for open-weights models", () => {
    const model = "moonshotai/Kimi-K3.1-Pro";
    expect(normalizeRiverPilotEffort("low", model)).toBe("low");
    expect(normalizeRiverPilotEffort("high", model)).toBe("high");
    expect(normalizeRiverPilotEffort("max", model)).toBe("max");
    expect(normalizeRiverPilotEffort("minimal", model)).toBe("high");
    expect(normalizeRiverPilotEffort("medium", model)).toBe("high");
    expect(normalizeRiverPilotEffort("xhigh", model)).toBe("high");
    expect(normalizeRiverPilotEffort("ultra", model)).toBe("high");
    expect(normalizeRiverPilotEffort("auto", model)).toBe("high");
    expect(normalizeRiverPilotEffort("none", model)).toBe("high");
    expect(normalizeRiverPilotEffort("max", model, "meta")).toBe("max");
  });

  it("keeps the generic River Responses effort set for other models", () => {
    expect(normalizeRiverPilotEffort("low", "qwen/qwen3-coder")).toBe("low");
    expect(normalizeRiverPilotEffort("medium", "qwen/qwen3-coder")).toBe("medium");
    expect(normalizeRiverPilotEffort("high", "qwen/qwen3-coder")).toBe("high");
    expect(normalizeRiverPilotEffort("xhigh", "qwen/qwen3-coder")).toBe("xhigh");
    expect(normalizeRiverPilotEffort("max", "qwen/qwen3-coder")).toBe("high");
    expect(normalizeRiverPilotEffort("minimal", "qwen/qwen3-coder")).toBe("high");
    expect(normalizeRiverPilotEffort("high", "gpt-4o-mini")).toBe("high");
  });

  it("keeps instructions top-level for provider-prefixed GPT-6.2+ ids", () => {
    const body = executor.transformRequest("openai/gpt-6.2-astra", {
      model: "openai/gpt-6.2-astra",
      instructions: "be brief",
      input: "hi",
      tools: [],
    }, false, { connectionId: "conn-1" });
    expect(body.instructions).toBe("be brief");
    expect(body.input[0]).not.toMatchObject({ role: "developer" });
  });

  it("shapes generic-lane requests with the provider dialect", () => {
    const body = executor.transformRequest("gpt-6.2-astra", {
      model: "gpt-6.2-astra",
      instructions: "be brief",
      input: [
        { type: "message", role: "developer", content: [{ type: "input_text", text: "context", prompt_cache_breakpoint: true }] },
        { type: "reasoning", id: "rs_1", summary: [], content: [{ type: "reasoning_text", text: "plain" }], source: "river", encrypted_content: "enc" },
        { type: "message", role: "assistant", content: [{ type: "output_text", text: "ok", annotations: [{ type: "url_citation", start_index: 0, end_index: 2 }, { type: "url_citation", start_index: 0.5, end_index: 2 }] }] },
        { type: "function_call", id: "fc_1", call_id: "c1", name: "read", arguments: "{\"path\":\"a.txt\"}" },
        { type: "function_call_output", call_id: "c1", output: "first" },
        { type: "function_call_output", call_id: "c1", output: "late" },
      ],
      reasoning_effort: "xhigh",
      tools: [],
    }, false, { connectionId: "conn-1" });

    expect(body.instructions).toBeUndefined();
    expect(body.input[0]).toEqual({ type: "message", role: "developer", content: [{ type: "input_text", text: "be brief" }] });
    expect(body.input[1].role).toBe("developer");
    expect(body.input[1].content[0].prompt_cache_breakpoint).toBe(true);
    expect(body.input[2].content).toBeUndefined();
    expect(body.input[2].encrypted_content).toBe("enc");
    expect(body.input[3].content[0].annotations).toEqual([{ type: "url_citation", start_index: 0, end_index: 2 }]);
    expect(body.input[6].type).toBe("message");
    expect(body.input[6].role).toBe("user");
    expect(body.input[6].content[0].text).toContain("late");
    expect(body.reasoning).toEqual({ effort: "xhigh", summary: "auto" });
    expect(body.tool_choice).toBe("auto");
    expect(body.input[1]).toEqual({ type: "message", role: "developer", content: [{ type: "input_text", text: "context", prompt_cache_breakpoint: true }] });
    expect(body.input[2]).toEqual({ type: "reasoning", id: "rs_1", summary: [], encrypted_content: "enc" });
    expect(Object.keys(body.input[2])).toEqual(["type", "id", "summary", "encrypted_content"]);
    expect(Object.keys(body.input[4])).toEqual(["type", "call_id", "name", "arguments"]);
    expect(Object.keys(body.input[5])).toEqual(["type", "call_id", "output"]);
    expect(body.input[3]).toEqual({
      type: "message",
      role: "assistant",
      content: [{ type: "output_text", text: "ok", annotations: [{ type: "url_citation", start_index: 0, end_index: 2 }] }],
    });
  });

  it("drops unsourced reasoning and canonicalizes typed items like River", () => {
    const body = shapeRiverPilotResponsesBody({
      model: "moonshotai/Kimi-K3.1-Pro",
      instructions: "sys",
      input: [
        { type: "message", id: "m1", role: "developer", extra: 1, content: [
          { type: "input_text", text: "ctx", prompt_cache_breakpoint: true, attached_video: "x", extra: 2 },
          { type: "input_image", image_url: "data:image/png;base64,AA", detail: "high" },
          { type: "input_file", file_id: "f1" },
        ] },
        { type: "reasoning", id: "rs_missing", summary: [], encrypted_content: "drop" },
        { type: "reasoning", id: "rs_keep", content: [{ type: "reasoning_text", text: "plain" }], source: "river:river", native_step: 1, extra: 2 },
        { type: "function_call", id: "fc1", call_id: "c1", name: "read", arguments: "{}", extra: true },
        { type: "function_call_output", call_id: "c1", output: "done", is_error: true, capture: "/tmp/x", exit_code: 1, extra: 1 },
        { type: "function_call_output", call_id: "c1", output: "late", extra: 1 },
        { role: "user", content: "untyped" },
        { type: "web_search_call", id: "ws_1", status: "completed" },
      ],
      tools: [],
    }, { connectionId: "conn-1" });

    expect(body.input[0]).toEqual({
      type: "message",
      role: "user",
      content: [
        { type: "input_text", text: "ctx" },
        { type: "input_image", image_url: "data:image/png;base64,AA" },
        { type: "input_file" },
      ],
    });
    expect(body.input[1]).toEqual({
      type: "reasoning",
      id: "rs_keep",
      summary: [],
      content: [{ type: "reasoning_text", text: "plain" }],
    });
    expect(Object.keys(body.input[1])).toEqual(["type", "id", "summary", "content"]);
    expect(body.input[2]).toEqual({ type: "function_call", call_id: "c1", name: "read", arguments: "{}" });
    expect(Object.keys(body.input[2])).toEqual(["type", "call_id", "name", "arguments"]);
    expect(body.input[3]).toEqual({ type: "function_call_output", call_id: "c1", output: "done" });
    expect(body.input[4]).toEqual({ type: "function_call_output", call_id: "c1", output: "late" });
    expect(Object.keys(body.input[3])).toEqual(["type", "call_id", "output"]);
    expect(body.input[5]).toEqual({ role: "user", content: "untyped" });
    expect(body.input).toHaveLength(6);
  });

  it("offers hosted web search only on the generic lane and replays only OpenAI hosted records", () => {
    const run = (model, tools) => shapeRiverPilotResponsesBody({
      model,
      instructions: "sys",
      input: [
        { type: "message", role: "user", content: [{ type: "input_text", text: "go" }] },
        { type: "web_search_call", id: "ws_1", status: "completed", action: { type: "search", query: "q" } },
        { type: "anthropic_block", id: "m:0", block: { type: "server_tool_use", id: "s1" } },
        { type: "anthropic_pause" },
      ],
      tools,
    }, { connectionId: "conn-1" });

    const generic = run("gpt-5.6-luna", [
      { type: "function", name: "bash", parameters: {} },
      { type: "function", name: "web_search", parameters: {} },
      { type: "web_search_preview", search_context_size: "high", filters: { allowed_domains: ["example.com"] } },
    ]);
    expect(generic.tools).toEqual([
      { type: "function", name: "bash", parameters: {} },
      { type: "web_search", search_context_size: "high", filters: { allowed_domains: ["example.com"] } },
    ]);
    expect(generic.include).toEqual(["reasoning.encrypted_content", "web_search_call.action.sources"]);
    expect(generic.input.map((item) => item.type)).toEqual(["message", "web_search_call"]);
    expect(generic.input[1]).toEqual({ type: "web_search_call", id: "ws_1", status: "completed", action: { type: "search", query: "q" } });

    const defaultSearch = run("gpt-5.6-luna", [{ type: "function", name: "web_search", parameters: {} }]);
    expect(defaultSearch.tools).toEqual([{ type: "web_search", search_context_size: "medium" }]);

    for (const model of ["moonshotai/Kimi-K3.1-Pro", "muse-wonder-1.0"]) {
      const owner = run(model, [
        { type: "function", name: "bash", parameters: {} },
        { type: "function", name: "web_search", parameters: {} },
      ]);
      expect(owner.tools).toEqual([
        { type: "function", name: "bash", parameters: {} },
        { type: "function", name: "web_search", parameters: {} },
      ]);
      expect(owner.include).toEqual(["reasoning.encrypted_content"]);
      expect(owner.input.map((item) => item.type)).toEqual(["message"]);
    }

    const off = shapeRiverPilotResponsesBody({
      model: "gpt-5.6-luna",
      input: [
        { type: "message", role: "user", content: [{ type: "input_text", text: "go" }] },
        { type: "web_search_call", id: "ws_1", status: "completed" },
      ],
      tools: [],
    }, { connectionId: "conn-1" });
    expect(off.include).toEqual(["reasoning.encrypted_content"]);
    expect(off.input.map((item) => item.type)).toEqual(["message"]);
  });

  it("matches River tool_choice compaction semantics", () => {
    const base = { model: "qwen/qwen3-coder", input: "hi", tools: [], tool_choice: "required" };
    expect(shapeRiverPilotResponsesBody(base, { connectionId: "conn-1" }).tool_choice).toBe("auto");
    expect(shapeRiverPilotResponsesBody({ ...base, tool_choice: "none" }, { connectionId: "conn-1" }).tool_choice).toBe("auto");
    expect(shapeRiverPilotResponsesBody(base, { connectionId: "conn-1", toolsReadOnly: true }).tool_choice).toBe("none");
    expect(shapeRiverPilotResponsesBody(base, { connectionId: "conn-1", toolsReadOnly: true, forceToolsNone: true }).tool_choice).toBe("none");

    const kimi = { model: "moonshotai/Kimi-K3.1-Pro", input: "hi", tools: [] };
    expect(shapeRiverPilotResponsesBody(kimi, { connectionId: "conn-1", toolsReadOnly: true }).tool_choice).toBe("auto");
    expect(shapeRiverPilotResponsesBody(kimi, { connectionId: "conn-1", toolsReadOnly: true, forceToolsNone: true }).tool_choice).toBe("none");
  });

  it("shapes open-weights Kimi requests with the River owner dialect", () => {
    const body = executor.transformRequest("moonshotai/Kimi-K3.1-Pro", {
      model: "moonshotai/Kimi-K3.1-Pro",
      instructions: "be brief",
      input: [
        { type: "message", role: "developer", content: [{ type: "input_text", text: "context", prompt_cache_breakpoint: true }] },
        { type: "reasoning", id: "rs_1", summary: [], content: [{ type: "reasoning_text", text: "plain" }], source: "river:river", encrypted_content: "enc" },
        { type: "reasoning", id: "rs_2", summary: [], content: [{ type: "reasoning_text", text: "other" }], source: "river" },
        { type: "function_call", id: "fc_1", call_id: "c1", name: "read", arguments: "{}" },
        { type: "function_call_output", call_id: "c1", output: "first" },
        { type: "function_call_output", call_id: "c1", output: "late" },
      ],
      reasoning_effort: "max",
      tools: [],
    }, false, { connectionId: "conn-1" });

    expect(body.instructions).toBe("be brief");
    expect(body.input[0].role).toBe("user");
    expect(body.input[0].content[0].prompt_cache_breakpoint).toBeUndefined();
    expect(body.input[1].content).toEqual([{ type: "reasoning_text", text: "plain" }]);
    expect(body.input.some((item) => item.id === "rs_2")).toBe(false);
    expect(body.input[3].type).toBe("function_call_output");
    expect(body.input[4].type).toBe("function_call_output");
    expect(body.input[4].call_id).toBe("c1");
    expect(body.reasoning).toEqual({ effort: "max", summary: "auto" });
  });

  it("uses the meta dialect for Muse models", () => {
    const body = executor.transformRequest("muse-wonder-1.0", {
      model: "muse-wonder-1.0",
      instructions: "be brief",
      input: [
        { type: "reasoning", id: "rs_1", summary: [], source: "river:meta", encrypted_content: "enc" },
        { type: "message", role: "user", content: [{ type: "input_text", text: "hi" }] },
      ],
      reasoning_effort: "max",
      tools: [],
    }, false, { connectionId: "conn-1" });

    expect(body.prompt_cache_key).toBe("river-pilot");
    expect(body.reasoning).toEqual({ effort: "max", summary: "auto" });
    expect(body.input[1]).toMatchObject({ type: "message", role: "assistant", content: [{ type: "output_text", text: "(no visible output)" }] });
  });

  it("sends the same raw bytes as the River reqwest client, including canonical items and hosted search", async () => {
    const net = await import("node:net");
    const requests = [];
    const server = net.createServer((socket) => {
      const entry = { raw: "" };
      requests.push(entry);
      let handled = false;
      socket.on("data", (chunk) => {
        entry.raw += chunk.toString("utf8");
        if (handled) return;
        const headerEnd = entry.raw.indexOf("\r\n\r\n");
        if (headerEnd === -1) return;
        const lengthMatch = /content-length: (\d+)/i.exec(entry.raw.slice(0, headerEnd));
        if (!lengthMatch) return;
        const total = Buffer.byteLength(entry.raw.slice(0, headerEnd + 4), "utf8") + Number(lengthMatch[1]);
        if (Buffer.byteLength(entry.raw, "utf8") < total) return;
        handled = true;
        const sse = 'event: response.completed\ndata: {"type":"response.completed","response":{"id":"resp_1","usage":{"input_tokens":1,"output_tokens":1,"total_tokens":2}}}\n\n';
        socket.write(`HTTP/1.1 200 OK\r\ncontent-type: text/event-stream\r\ncontent-length: ${Buffer.byteLength(sse)}\r\n\r\n${sse}`);
        socket.end();
      });
    });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const port = server.address().port;
    const wireExecutor = new RiverPilotExecutor();
    wireExecutor.buildUrl = () => `http://127.0.0.1:${port}/river-pilot/v1/responses`;
    const assertWire = (entry, expectedBody) => {
      const headerEnd = entry.raw.indexOf("\r\n\r\n");
      const expectedHead = [
        "POST /river-pilot/v1/responses HTTP/1.1",
        "content-type: application/json",
        "authorization: Bearer tok",
        "accept: */*",
        `user-agent: ${RIVER_PILOT_USER_AGENT}`,
        `host: 127.0.0.1:${port}`,
        `content-length: ${Buffer.byteLength(expectedBody)}`,
      ].join("\r\n");
      expect(entry.raw.slice(0, headerEnd)).toBe(expectedHead);
      expect(entry.raw.slice(headerEnd + 4)).toBe(expectedBody);
    };
    try {
      const kimiResult = await wireExecutor.execute({
        model: "moonshotai/Kimi-K3.1-Pro",
        body: {
          model: "moonshotai/Kimi-K3.1-Pro",
          instructions: "be brief",
          input: [
            { type: "message", id: "m1", role: "developer", content: [{ type: "input_text", text: "context", prompt_cache_breakpoint: true, attached_video: "x" }] },
            { type: "reasoning", id: "rs_drop", summary: [] },
            { type: "reasoning", id: "rs_1", source: "river:river", content: [{ type: "reasoning_text", text: "plain" }], encrypted_content: "enc" },
            { type: "function_call", id: "fc_1", call_id: "c1", name: "read", arguments: "{\"path\":\"a.txt\"}" },
            { type: "function_call_output", call_id: "c1", output: "first", is_error: true },
            { type: "function_call_output", call_id: "c1", output: "late" },
            { type: "web_search_call", id: "ws_1", status: "completed" },
          ],
          tools: [
            { type: "function", name: "bash", parameters: { type: "object", properties: {} } },
            { type: "function", name: "web_search", parameters: { type: "object", properties: {} } },
          ],
          reasoning_effort: "max",
          tool_choice: "none",
          prompt_cache_key: "thread-wire-1",
          temperature: 0.2,
        },
        stream: true,
        credentials: { accessToken: "tok" },
        signal: new AbortController().signal,
      });
      await kimiResult.response.text();
      assertWire(
        requests[0],
        '{"model":"moonshotai/Kimi-K3.1-Pro","input":[{"type":"message","role":"user","content":[{"type":"input_text","text":"context"}]},{"type":"reasoning","id":"rs_1","summary":[],"content":[{"type":"reasoning_text","text":"plain"}],"encrypted_content":"enc"},{"type":"function_call","call_id":"c1","name":"read","arguments":"{\\"path\\":\\"a.txt\\"}"},{"type":"function_call_output","call_id":"c1","output":"first"},{"type":"function_call_output","call_id":"c1","output":"late"}],"tools":[{"type":"function","name":"bash","parameters":{"type":"object","properties":{}}},{"type":"function","name":"web_search","parameters":{"type":"object","properties":{}}}],"tool_choice":"auto","parallel_tool_calls":true,"stream":true,"store":false,"include":["reasoning.encrypted_content"],"instructions":"be brief","reasoning":{"effort":"max","summary":"auto"},"prompt_cache_key":"thread-wire-1"}'
      );

      const genericResult = await wireExecutor.execute({
        model: "gpt-5.6-luna",
        body: {
          model: "gpt-5.6-luna",
          instructions: "be brief",
          input: [
            { type: "message", role: "user", content: [{ type: "input_text", text: "go" }] },
            { type: "web_search_call", id: "ws_1", status: "completed", action: { type: "search", query: "q" } },
          ],
          tools: [
            { type: "function", name: "bash", parameters: { type: "object", properties: {} } },
            { type: "function", name: "web_search", parameters: { type: "object", properties: {} } },
          ],
          reasoning_effort: "medium",
          prompt_cache_key: "thread-wire-2",
        },
        stream: true,
        credentials: { accessToken: "tok" },
        signal: new AbortController().signal,
      });
      await genericResult.response.text();
      assertWire(
        requests[1],
        '{"model":"gpt-5.6-luna","input":[{"type":"message","role":"user","content":[{"type":"input_text","text":"go"}]},{"type":"web_search_call","id":"ws_1","status":"completed","action":{"type":"search","query":"q"}}],"tools":[{"type":"function","name":"bash","parameters":{"type":"object","properties":{}}},{"type":"web_search","search_context_size":"medium"}],"tool_choice":"auto","parallel_tool_calls":true,"stream":true,"store":false,"include":["reasoning.encrypted_content","web_search_call.action.sources"],"instructions":"be brief","reasoning":{"effort":"medium","summary":"auto"},"prompt_cache_key":"thread-wire-2"}'
      );
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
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

  it("rejects a pasted callback URL that does not name its issuer", async () => {
    await expect(
      riverPilotOAuth.exchangeToken(RIVER_PILOT_CONFIG, "http://127.0.0.1:43123/auth/callback?code=abc&state=s", "http://127.0.0.1:43123/auth/callback", "verifier-1", "s"),
    ).rejects.toThrow(/issuer/);
    await expect(
      riverPilotOAuth.exchangeToken(RIVER_PILOT_CONFIG, "http://127.0.0.1:43123/auth/callback?code=abc&iss=https://evil.example&state=s", "http://127.0.0.1:43123/auth/callback", "verifier-1", "s"),
    ).rejects.toThrow(/another issuer/);
  });

  it("sends device_name on the authorization-code exchange", async () => {
    let captured;
    vi.spyOn(globalThis, "fetch").mockImplementation(async (url, opts) => {
      captured = { url, opts };
      return new Response(JSON.stringify({ access_token: "at", refresh_token: "rt", expires_in: 3600 }), { status: 200, headers: { "Content-Type": "application/json" } });
    });
    const tokens = await riverPilotOAuth.exchangeToken(RIVER_PILOT_CONFIG, "code-1", "http://127.0.0.1:43123/auth/callback", "verifier-1");
    expect(captured.url).toBe(RIVER_PILOT_TOKEN_URL);
    expect(captured.opts.headers.Accept).toBe("*/*");
    expect(captured.opts.headers["User-Agent"]).toBeUndefined();
    const form = new URLSearchParams(captured.opts.body);
    expect(form.get("grant_type")).toBe("authorization_code");
    expect(form.get("code")).toBe("code-1");
    expect(form.get("redirect_uri")).toBe("http://127.0.0.1:43123/auth/callback");
    expect(form.get("client_id")).toBe("river-pilot");
    expect(form.get("device_name")).toBeTruthy();
    expect(form.get("code_verifier")).toBe("verifier-1");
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
    expect(models[0]).toMatchObject({ id: "moonshotai/Kimi-K3.1-Pro", owner: "river", contextLength: 200000, isVL: true, isReasoning: true });
    expect(models[0].supportedEfforts).toEqual(["low", "high", "max"]);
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
    expect(seen.opts.headers["Content-Type"]).toBeUndefined();
    expect(seen.opts.headers.Accept).toBe("*/*");
    expect(Object.keys(seen.opts.headers)).toEqual(["Authorization", "Accept", "User-Agent"]);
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
    expect(captured.opts.headers.Accept).toBe("*/*");
    expect(captured.opts.headers["User-Agent"]).toBeUndefined();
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
    expect(opts.headers.Accept).toBe("application/json");
    expect(opts.headers["Content-Type"]).toBeUndefined();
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

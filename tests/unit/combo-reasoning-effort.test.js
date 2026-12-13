// Combo reasoning: one shared body across attempts. A member that drops the
// effort (unsupported level) must not poison later members — every attempt
// must re-see the client's original intent.
import { describe, expect, it } from "vitest";
import { handleComboChat } from "../../open-sse/services/combo.js";
import { captureThinking, applyThinking } from "../../open-sse/translator/concerns/thinkingUnified.js";

const log = { info: () => {}, warn: () => {}, debug: () => {}, error: () => {} };

describe("combo reasoning pass-through across attempts", () => {
  it("later members keep client reasoning_effort after an earlier member drops it", async () => {
    const seen = [];
    const handleSingleModel = async (body, modelStr) => {
      const [provider, model] = modelStr.split("/");
      const fmt = provider === "gemini" ? "gemini" : "openai";
      const intent = captureThinking(body);
      applyThinking(fmt, model, body, provider, intent);
      seen.push({ model: modelStr, reasoning_effort: body.reasoning_effort, thinkingConfig: body.generationConfig?.thinkingConfig });
      if (seen.length === 1) {
        return new Response(JSON.stringify({ error: { message: "rate limited", type: "rate_limit_error", code: "rate_limit_exceeded" } }), {
          status: 429,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ id: "x", object: "chat.completion", choices: [], usage: {} }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    };

    const body = { model: "combo", messages: [{ role: "user", content: "hi" }], reasoning_effort: "xhigh" };
    const result = await handleComboChat({
      body,
      models: ["gemini/gemini-3-pro", "deepseek/deepseek-v4-pro"],
      handleSingleModel,
      log,
      comboName: "test",
      comboStrategy: "fallback",
      autoSwitch: false,
    });
    expect(result.status).toBe(200);
    // Gemini 3 advertises no xhigh: thinking dropped on attempt 1...
    expect(seen[0].thinkingConfig).toBeUndefined();
    // ...but DeepSeek's vocabulary includes xhigh and must still receive it.
    expect(seen[1].reasoning_effort).toBe("xhigh");
  });

  it("budget intent survives a drop on the first member", async () => {
    const seen = [];
    const handleSingleModel = async (body, modelStr) => {
      const [provider, model] = modelStr.split("/");
      const fmt = provider === "gemini" ? "gemini" : "openai";
      const intent = captureThinking(body);
      applyThinking(fmt, model, body, provider, intent);
      seen.push({ reasoning_effort: body.reasoning_effort, thinking: body.thinking, thinkingConfig: body.generationConfig?.thinkingConfig });
      if (seen.length === 1) {
        return new Response(JSON.stringify({ error: { message: "rate limited", type: "rate_limit_error", code: "rate_limit_exceeded" } }), {
          status: 429,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ id: "x", object: "chat.completion", choices: [], usage: {} }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    };

    const body = { model: "combo", messages: [{ role: "user", content: "hi" }], thinking: { type: "enabled", budget_tokens: 4096 } };
    const result = await handleComboChat({
      body,
      models: ["gemini/gemini-3-pro", "deepseek/deepseek-v4-pro"],
      handleSingleModel,
      log,
      comboName: "test",
      comboStrategy: "fallback",
      autoSwitch: false,
    });
    expect(result.status).toBe(200);
    // Budget mode re-derives an effort level per member: high on both wires.
    expect(seen[0].thinkingConfig?.thinkingLevel).toBe("high");
    expect(seen[1].reasoning_effort).toBe("high");
  });
});

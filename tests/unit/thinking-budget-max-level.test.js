import { describe, expect, it } from "vitest";
import { budgetToLevel } from "../../open-sse/translator/concerns/thinking.js";
import { applyThinking } from "../../open-sse/translator/concerns/thinkingUnified.js";
import { FORMATS } from "../../open-sse/translator/formats.js";

// Reverse map follows LiteLLM thresholds (DEFAULT_REASONING_EFFORT_* +
// reasoning_effort_from_thinking_budget): max 16384, xhigh 8192, high 4096,
// medium 2048, low 1024.
describe("budgetToLevel reaches max tier", () => {
  it("budget 16384 → \"max\"", () => {
    expect(budgetToLevel(16384)).toBe("max");
  });

  it("budget 98304 → \"max\"", () => {
    expect(budgetToLevel(98304)).toBe("max");
  });

  it("budget 16383 → \"xhigh\" (just under max threshold)", () => {
    expect(budgetToLevel(16383)).toBe("xhigh");
  });

  it("budget 8192 → \"xhigh\"", () => {
    expect(budgetToLevel(8192)).toBe("xhigh");
  });

  it("budget 4096 → \"high\"; 2048 → \"medium\"; 1024 → \"low\"; 512 → \"minimal\"", () => {
    expect(budgetToLevel(4096)).toBe("high");
    expect(budgetToLevel(2048)).toBe("medium");
    expect(budgetToLevel(1024)).toBe("low");
    expect(budgetToLevel(512)).toBe("minimal");
  });
});

describe("applyThinking (openai-responses): large budgets map to max effort", () => {
  it("budget 98304 → reasoning_effort \"max\" for gpt-5.6-sol (openai wire)", () => {
    const body = { thinking: { type: "enabled", budget_tokens: 98304 } };
    const out = applyThinking(FORMATS.OPENAI_RESPONSES, "gpt-5.6-sol", body, "codex");
    expect(out?.reasoning_effort).toBe("max");
  });
});

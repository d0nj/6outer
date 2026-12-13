// Concern: reasoning_effort <-> provider-native thinking config.
// Canonical levels/budgets follow LiteLLM (litellm.constants):
// effort -> thinking budget uses its DEFAULT_REASONING_EFFORT_* thresholds,
// and budget -> effort buckets by the same numbers. Provider-specific
// application lives in thinkingUnified.js; this file is maps-only.

// Discrete effort levels in the universal (LiteLLM/OpenAI-style) vocabulary.
export const EFFORT_LEVELS = ["minimal", "low", "medium", "high", "xhigh", "max", "ultra"];

// Level -> budget_tokens, LiteLLM DEFAULT_REASONING_EFFORT_*_THINKING_BUDGET.
export const LEVEL_TO_BUDGET = {
  none: 0,
  minimal: 128,
  low: 1024,
  medium: 2048,
  high: 4096,
  xhigh: 8192,
  max: 16384,
};

// Returns budget_tokens for an effort level, or undefined if unknown.
// 0 means "no thinking"; undefined means "effort not recognized".
export function effortToBudget(effort) {
  if (!effort) return undefined;
  return LEVEL_TO_BUDGET[String(effort).toLowerCase()];
}

// OpenAI reasoning_effort -> Gemini thinkingLevel.
// Gemini cannot fully disable thinking; "none"/"off" map to "minimal"
// (LiteLLM: disable/none -> minimal, or low when minimal is unsupported).
// Anything outside the Gemini level vocabulary is unsupported and returns
// null; callers drop the thinking config instead of substituting a level
// (LiteLLM raises UnsupportedParamsError for these).
export function effortToThinkingLevel(effort) {
  const e = String(effort).toLowerCase().trim();
  if (e === "none" || e === "off") return "minimal";
  if (["minimal", "low", "medium", "high", "xhigh"].includes(e)) return e;
  return null;
}

// Numeric budget -> effort level, bucketed by LiteLLM threshold constants
// (reasoning_effort_from_thinking_budget). Returns null when budget <= 0.
export function budgetToLevel(budget) {
  const b = Number(budget);
  if (!b || b <= 0) return null;
  if (b >= 16384) return "max";
  if (b >= 8192) return "xhigh";
  if (b >= 4096) return "high";
  if (b >= 2048) return "medium";
  if (b >= 1024) return "low";
  return "minimal";
}

// Gemini thinkingBudget (numeric) -> OpenAI reasoning_effort. Same bucketing
// as budgetToLevel; exposed under the legacy name for antigravity request
// translation.
export function budgetToEffort(budget) {
  return budgetToLevel(budget);
}

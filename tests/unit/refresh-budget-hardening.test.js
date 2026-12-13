import { describe, expect, it, vi } from "vitest";
import { refreshWithRetry } from "../../open-sse/services/tokenRefresh.js";
import { createAttemptBudget } from "../../open-sse/config/attemptBudget.js";

describe("refresh attempt budget", () => {
  it("reserves each dispatch and stops on exhaustion", async () => {
    const budget = createAttemptBudget({ maxAttempts: 1 });
    const refresh = vi.fn(async () => null);
    await refreshWithRetry(refresh, 3, null, { budget });
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(budget.used).toBe(1);
  });

  it("does not dispatch with an exhausted budget", async () => {
    const budget = createAttemptBudget({ maxAttempts: 1 });
    budget.reserve();
    const refresh = vi.fn();
    await refreshWithRetry(refresh, 3, null, { budget });
    expect(refresh).not.toHaveBeenCalled();
  });

  it("aborts the retry wait", async () => {
    const controller = new AbortController();
    const refresh = vi.fn(async () => { controller.abort(); return null; });
    await expect(refreshWithRetry(refresh, 3, null, { signal: controller.signal })).rejects.toMatchObject({ name: "AbortError" });
    expect(refresh).toHaveBeenCalledTimes(1);
  });
});

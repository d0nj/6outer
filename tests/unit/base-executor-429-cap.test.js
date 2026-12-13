import { describe, it, expect, vi } from "vitest";

const fetchMock = vi.fn();
vi.mock("../../open-sse/utils/proxyFetch.js", () => ({
  proxyAwareFetch: (...args) => fetchMock(...args),
}));

const { BaseExecutor } = await import("../../open-sse/executors/base.js");

function res429(headers = {}) {
  const h = new Headers(headers);
  return { status: 429, headers: h };
}

describe("BaseExecutor 429 same-account retry cap", () => {
  it("explicit retry config does not bypass absent Retry-After", async () => {
    fetchMock.mockReset();
    const ex = new BaseExecutor("test", { baseUrl: "https://x/api", retry: { 429: { attempts: 2, delayMs: 0 } } });
    fetchMock.mockResolvedValueOnce(res429());
    fetchMock.mockResolvedValueOnce({ status: 200, headers: new Headers() });
    const out = await ex.execute({ model: "m", body: {}, stream: false, credentials: { apiKey: "k" } });
    expect(out.response.status).toBe(429);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("explicit retry config does not bypass excessive Retry-After", async () => {
    fetchMock.mockReset();
    const ex = new BaseExecutor("test", { baseUrl: "https://x/api", retry: { 429: { attempts: 2, delayMs: 0 } } });
    fetchMock.mockResolvedValueOnce(res429({ "retry-after": "60" }));
    fetchMock.mockResolvedValueOnce({ status: 200, headers: new Headers() });
    const out = await ex.execute({ model: "m", body: {}, stream: false, credentials: { apiKey: "k" } });
    expect(out.response.status).toBe(429);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not retry when the hook delay exceeds 15s", async () => {
    vi.useFakeTimers();
    try {
      fetchMock.mockReset();
      const ex = new BaseExecutor("test", { baseUrl: "https://x/api", retry: { 429: { attempts: 2, delayMs: 0 } } });
      ex.computeRetryDelay = () => 15001;
      fetchMock.mockResolvedValueOnce(res429({ "retry-after": "0" }));
      fetchMock.mockResolvedValueOnce({ status: 200, headers: new Headers() });
      const result = ex.execute({ model: "m", body: {}, stream: false, credentials: { apiKey: "k" } });
      await vi.runAllTimersAsync();
      const out = await result;
      expect(out.response.status).toBe(429);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("retry happens with Retry-After within 15s", async () => {
    fetchMock.mockReset();
    const ex = new BaseExecutor("test", { baseUrl: "https://x/api", retry: { 429: { attempts: 2, delayMs: 0 } } });
    fetchMock.mockResolvedValueOnce(res429({ "retry-after": "0" }));
    fetchMock.mockResolvedValueOnce({ status: 200, headers: new Headers() });
    const out = await ex.execute({ model: "m", body: {}, stream: false, credentials: { apiKey: "k" } });
    expect(out.response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

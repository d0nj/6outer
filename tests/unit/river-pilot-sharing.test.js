import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("open-sse/utils/proxyFetch.js", () => ({
  proxyAwareFetch: vi.fn(),
}));

import { proxyAwareFetch } from "open-sse/utils/proxyFetch.js";
import { getRiverPilotSharing, setRiverPilotSharing } from "open-sse/services/riverPilotSharing.js";
import { RIVER_PILOT_USER_AGENT } from "open-sse/config/riverPilot.js";

const OFFER = {
  offered: true,
  required: true,
  enabled: false,
  version: "2026-12",
  revision: 2,
  epoch: "current-terms",
  account: "subject-123",
  email: "user@example.com",
  title: "Share data to use Kimi 3.1 Pro",
  disclosure: "River describes what is shared here.",
  policy_url: "https://river.ai/privacy",
  offer: {
    title: "Kimi 3.1 Pro",
    label: "Included",
    text: "Data sharing included.",
    models: ["moonshotai/Kimi-K3.1-Pro"],
  },
};

const response = (body, status = 200) => status === 204
  ? new Response(null, { status })
  : new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

describe("River Pilot data sharing", () => {
  beforeEach(() => {
    proxyAwareFetch.mockReset();
  });

  it("reads official disclosure and model promotion", async () => {
    proxyAwareFetch.mockResolvedValue(response(OFFER));

    const result = await getRiverPilotSharing("test-token", { proxy: "configured" });

    expect(proxyAwareFetch).toHaveBeenCalledWith(
      "https://services.river.ai/river-pilot/v1/account/sharing",
      expect.objectContaining({
        method: "GET",
        headers: {
          Authorization: "Bearer test-token",
          Accept: "application/json",
          "Content-Type": "application/json",
          "User-Agent": RIVER_PILOT_USER_AGENT,
        },
      }),
      { proxy: "configured" },
    );
    expect(result.offer).toEqual({
      ...OFFER,
      account: undefined,
      offer: undefined,
      subject: "subject-123",
      offered: true,
      required: true,
      asked: true,
      promotion: OFFER.offer,
      policy_url: "https://river.ai/privacy",
    });
  });

  it("accepts an explicitly offered setting without a promotional title", async () => {
    proxyAwareFetch.mockResolvedValue(response({ ...OFFER, offered: true, title: "" }));
    const result = await getRiverPilotSharing("token");
    expect(result.offer.offered).toBe(true);
  });

  it("allows a currently unoffered setting to be turned off", async () => {
    proxyAwareFetch.mockResolvedValue(response({ ...OFFER, offered: false, enabled: true }));
    const result = await getRiverPilotSharing("token");
    expect(result.offer.enabled).toBe(true);
    expect(result.offer.offered).toBe(false);
  });

  it("does not pass a non-https policy link to the browser", async () => {
    proxyAwareFetch.mockResolvedValue(response({ ...OFFER, policy_url: "javascript:alert(1)" }));
    expect((await getRiverPilotSharing("token")).offer.policy_url).toBeUndefined();
  });

  it("returns specific authentication and service failures", async () => {
    proxyAwareFetch.mockResolvedValueOnce(response({ error: "Unauthorized" }, 401));
    await expect(getRiverPilotSharing("token")).rejects.toMatchObject({ status: 401, authExpired: true });
    proxyAwareFetch.mockResolvedValueOnce(response({ error: " temporarily down " }, 503));
    await expect(getRiverPilotSharing("token")).rejects.toMatchObject({ status: 502 });
  });

  it("rejects a response without an agreement version rather than fabricating consent", async () => {
    proxyAwareFetch.mockResolvedValue(response({ ...OFFER, version: null }));
    await expect(getRiverPilotSharing("token")).rejects.toMatchObject({ status: 502 });
  });

  it("submits enabled plus current version, epoch, and River account", async () => {
    proxyAwareFetch.mockResolvedValueOnce(response(OFFER));
    const shown = (await getRiverPilotSharing("token")).offer;
    proxyAwareFetch.mockResolvedValueOnce(response(null, 204));
    proxyAwareFetch.mockResolvedValueOnce(response({ ...OFFER, enabled: true, revision: 3 }));
    const result = await setRiverPilotSharing("token", shown, true, { strictProxy: true });

    expect(proxyAwareFetch.mock.calls[1]).toEqual([
      "https://services.river.ai/river-pilot/v1/account/sharing",
      {
        method: "PUT",
        headers: {
          Authorization: "Bearer token",
          Accept: "application/json",
          "User-Agent": RIVER_PILOT_USER_AGENT,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ enabled: true, version: "2026-12", epoch: "current-terms", account: "subject-123" }),
      },
      { strictProxy: true },
    ]);
    expect(result.offer.enabled).toBe(true);
    expect(result.changed).toBe(false);
  });

  it("parses the current state returned directly from a successful PUT", async () => {
    proxyAwareFetch.mockResolvedValue(response({ ...OFFER, enabled: false, revision: 4 }));
    const result = await setRiverPilotSharing("token", { ...OFFER, subject: OFFER.account, enabled: true }, false);
    expect(result.offer.enabled).toBe(false);
    expect(proxyAwareFetch).toHaveBeenCalledTimes(1);
  });

  it("refreshes changed terms without retrying automatically", async () => {
    proxyAwareFetch.mockResolvedValueOnce(response({ ...OFFER, version: "2027-01", epoch: "new-terms", revision: 5 }, 409));
    const result = await setRiverPilotSharing("token", { ...OFFER, subject: OFFER.account }, true);
    expect(result.changed).toBe(true);
    expect(result.offer.version).toBe("2027-01");
    expect(proxyAwareFetch).toHaveBeenCalledTimes(1);
  });

  it("requires the current agreement version on the request", async () => {
    await expect(setRiverPilotSharing("token", { ...OFFER, version: null }, true)).rejects.toMatchObject({ status: 400 });
    expect(proxyAwareFetch).not.toHaveBeenCalled();
  });
});

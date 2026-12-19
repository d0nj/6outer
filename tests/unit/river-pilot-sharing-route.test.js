import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getConnection: vi.fn(),
  resolveProxy: vi.fn(),
  refresh: vi.fn(),
  getSharing: vi.fn(),
  setSharing: vi.fn(),
}));

vi.mock("@/models", () => ({ getProviderConnectionById: mocks.getConnection }));
vi.mock("@/lib/network/connectionProxy", () => ({ resolveConnectionProxyConfig: mocks.resolveProxy }));
vi.mock("@/app/api/usage/[connectionId]/route.js", () => ({ refreshAndUpdateCredentials: mocks.refresh }));
vi.mock("open-sse/services/riverPilotSharing.js", () => ({
  getRiverPilotSharing: mocks.getSharing,
  setRiverPilotSharing: mocks.setSharing,
}));

import { GET, PUT } from "@/app/api/river-pilot/connections/[id]/sharing/route.js";

const connection = {
  id: "river-1",
  provider: "river-pilot",
  authType: "oauth",
  accessToken: "token-1",
  providerSpecificData: { proxyPoolId: "pool-1" },
};

const offer = {
  offered: true,
  enabled: false,
  version: "terms-1",
  revision: 1,
  epoch: "epoch-1",
  subject: "subject-1",
  title: "Official title",
  disclosure: "Official disclosure",
};

const authError = Object.assign(new Error("Expired token"), { status: 401, authExpired: true });

function put(enabled, currentOffer = {}) {
  return PUT(new Request("http://localhost/api/river-pilot/connections/river-1/sharing", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      enabled,
      version: currentOffer.version === undefined ? "terms-1" : currentOffer.version,
      epoch: "epoch-1",
      subject: "subject-1",
    }),
  }), { params: Promise.resolve({ id: "river-1" }) });
}

describe("River Pilot connection data sharing route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getConnection.mockResolvedValue(connection);
    mocks.resolveProxy.mockResolvedValue({
      connectionProxyEnabled: false,
      connectionProxyUrl: "",
      connectionNoProxy: "",
      vercelRelayUrl: "",
      strictProxy: true,
    });
    mocks.getSharing.mockResolvedValue({ offer });
    mocks.refresh.mockResolvedValue({ connection });
  });

  it("uses the saved connection token, not a browser-supplied token", async () => {
    const response = await GET(new Request("http://localhost/api/river-pilot/connections/river-1/sharing"), {
      params: Promise.resolve({ id: "river-1" }),
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ offer });
    expect(mocks.getSharing).toHaveBeenCalledWith("token-1", {
      connectionProxyEnabled: false,
      connectionProxyUrl: "",
      connectionNoProxy: "",
      vercelRelayUrl: "",
      strictProxy: true,
    });
    expect(mocks.refresh).not.toHaveBeenCalled();
  });

  it("does not let a connection from another provider invoke River sharing", async () => {
    mocks.getConnection.mockResolvedValue({ ...connection, provider: "codex" });
    const response = await GET(new Request("http://localhost/api/river-pilot/connections/codex/sharing"), {
      params: Promise.resolve({ id: "codex" }),
    });
    expect(response.status).toBe(400);
    expect(mocks.getSharing).not.toHaveBeenCalled();
  });

  it("refreshes an expired River token once", async () => {
    mocks.getSharing.mockRejectedValueOnce(authError);
    const response = await GET(new Request("http://localhost/api/river-pilot/connections/river-1/sharing"), {
      params: Promise.resolve({ id: "river-1" }),
    });
    expect(response.status).toBe(200);
    expect(mocks.refresh).toHaveBeenCalledWith(connection, true, expect.objectContaining({ strictProxy: true }));
    expect(mocks.getSharing).toHaveBeenCalledTimes(2);
  });

  it("submits only the agreement context shown for this connection", async () => {
    const shown = { ...offer, enabled: true };
    mocks.setSharing.mockResolvedValue({ offer: shown, changed: false });
    const response = await put(false);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ offer: shown, changed: false });
    expect(mocks.setSharing).toHaveBeenCalledWith("token-1", {
      version: "terms-1",
      epoch: "epoch-1",
      subject: "subject-1",
      offered: true,
      enabled: false,
    }, false, expect.objectContaining({ strictProxy: true }));
  });

  it("rejects malformed or client-mediated offers", async () => {
    const response = await put(true, { version: null });
    expect(response.status).toBe(400);
    expect(mocks.setSharing).not.toHaveBeenCalled();
  });

  it("returns the changed disclosure for re-review without saving again", async () => {
    mocks.getSharing.mockResolvedValue({ offer: { ...offer, enabled: true, revision: 2 } });
    mocks.setSharing.mockResolvedValue({ offer: { ...offer, version: "terms-2", revision: 3 }, changed: true });
    const response = await put(false);
    expect(response.status).toBe(409);
    const body = await response.json();
    expect(body.changed).toBe(true);
    expect(body.offer.version).toBe("terms-2");
    expect(mocks.setSharing).toHaveBeenCalledTimes(1);
  });

  it("returns remaining authentication failures and service errors", async () => {
    mocks.getSharing.mockRejectedValue(authError);
    const response = await GET(new Request("http://localhost/api/river-pilot/connections/river-1/sharing"), {
      params: Promise.resolve({ id: "river-1" }),
    });
    expect(response.status).toBe(401);
    expect(mocks.refresh).toHaveBeenCalledTimes(1);
    expect(mocks.getSharing).toHaveBeenCalledTimes(2);
  });
});

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import net from "node:net";
import { RIVER_PILOT_TLS_OPTIONS } from "../../open-sse/config/riverPilotTls.js";

const { control, loadRuntimeDepMock } = vi.hoisted(() => ({
  control: { impl: null },
  loadRuntimeDepMock: vi.fn(),
}));

vi.mock("../../open-sse/services/lazyRuntime.js", async () => {
  const actual = await vi.importActual("../../open-sse/services/lazyRuntime.js");
  return {
    loadRuntimeDep: (...args) => (control.impl ? control.impl(...args) : actual.loadRuntimeDep(...args)),
  };
});

function loadWireModule() {
  return import("../../open-sse/utils/riverPilotWire.js");
}
const PROXY_ENV_NAMES = [
  "HTTPS_PROXY",
  "https_proxy",
  "HTTP_PROXY",
  "http_proxy",
  "ALL_PROXY",
  "all_proxy",
  "NO_PROXY",
  "no_proxy",
];

function stubEmptyProxyEnv() {
  for (const name of PROXY_ENV_NAMES) vi.stubEnv(name, "");
}

function mockWreq(fetchImpl) {
  const transport = { close: vi.fn() };
  const createTransport = vi.fn(async () => transport);
  const fetch = vi.fn(fetchImpl || (async () => new Response("ok", { status: 200 })));
  loadRuntimeDepMock.mockResolvedValue({ createTransport, fetch });
  return { transport, createTransport, fetch };
}

function startRawWireServer() {
  const requests = [];
  const sockets = new Set();
  const server = net.createServer((socket) => {
    sockets.add(socket);
    socket.on("close", () => sockets.delete(socket));
    socket.on("error", () => {});
    let buffer = Buffer.alloc(0);
    const handleData = (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);
      const headerEnd = buffer.indexOf("\r\n\r\n");
      if (headerEnd === -1) return;
      const head = buffer.subarray(0, headerEnd).toString("utf8");
      const lengthMatch = head.match(/\r\ncontent-length:\s*(\d+)/i);
      const contentLength = lengthMatch ? Number(lengthMatch[1]) : 0;
      const total = headerEnd + 4 + contentLength;
      if (buffer.length < total) return;
      socket.off("data", handleData);
      requests.push(buffer.subarray(0, total).toString("utf8"));
      socket.end("HTTP/1.1 200 OK\r\ncontent-type: application/json\r\ncontent-length: 2\r\nconnection: close\r\n\r\nok");
    };
    socket.on("data", handleData);
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      resolve({
        port: server.address().port,
        requests,
        close: () =>
          new Promise((done) => {
            for (const socket of sockets) socket.destroy();
            server.close(() => done());
          }),
      });
    });
  });
}

describe("riverPilotWire", () => {
  beforeEach(() => {
    vi.resetModules();
    stubEmptyProxyEnv();
    loadRuntimeDepMock.mockReset();
    control.impl = loadRuntimeDepMock;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("emits reqwest-order lowercase header tuples with host and content-length last", async () => {
    const { transport, createTransport, fetch } = mockWreq();
    const { riverPilotWireFetch } = await loadWireModule();

    const response = await riverPilotWireFetch("https://river.example/river-pilot/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer tok",
        Accept: "*/*",
        "User-Agent": "river-pilot/261220-e6e841b4",
      },
      body: '{"a":1}',
    });

    expect(response.status).toBe(200);
    expect(loadRuntimeDepMock).toHaveBeenCalledWith("wreq-js");
    expect(createTransport).toHaveBeenCalledTimes(1);
    expect(createTransport).toHaveBeenCalledWith({ emulation: { tlsOptions: RIVER_PILOT_TLS_OPTIONS } });

    expect(fetch).toHaveBeenCalledTimes(1);
    const [calledUrl, init] = fetch.mock.calls[0];
    expect(calledUrl).toBe("https://river.example/river-pilot/v1/responses");
    expect(init).toMatchObject({
      transport,
      method: "POST",
      body: '{"a":1}',
      disableDefaultHeaders: true,
      compress: false,
      redirect: "manual",
      timeout: 0,
    });
    expect(init.headers).toEqual([
      ["content-type", "application/json"],
      ["authorization", "Bearer tok"],
      ["accept", "*/*"],
      ["user-agent", "river-pilot/261220-e6e841b4"],
      ["host", "river.example"],
      ["content-length", "7"],
    ]);
    expect(init.headers.map(([name]) => name)).toEqual([
      "content-type",
      "authorization",
      "accept",
      "user-agent",
      "host",
      "content-length",
    ]);
  });

  it("omits content-length for GET and computes byte length for urlencoded and multibyte bodies", async () => {
    const { fetch } = mockWreq();
    const { riverPilotWireFetch, __test__ } = await loadWireModule();

    await riverPilotWireFetch("https://river.example/river-pilot/v1/models?limit=5", {
      headers: {
        Authorization: "Bearer tok",
        Accept: "*/*",
        "User-Agent": "river-pilot/261220-e6e841b4",
      },
    });

    const getInit = fetch.mock.calls[0][1];
    expect(getInit.method).toBe("GET");
    expect("body" in getInit).toBe(false);
    expect(getInit.headers).toEqual([
      ["authorization", "Bearer tok"],
      ["accept", "*/*"],
      ["user-agent", "river-pilot/261220-e6e841b4"],
      ["host", "river.example"],
    ]);

    await riverPilotWireFetch("https://river.example/river-pilot/v1/responses", {
      method: "POST",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        skipped: null,
        missing: undefined,
        "x-count": 2,
      },
      body: new URLSearchParams({ q: "é" }),
    });

    const postInit = fetch.mock.calls[1][1];
    expect(postInit.body).toBe("q=%C3%A9");
    expect(postInit.headers).toEqual([
      ["content-type", "application/x-www-form-urlencoded"],
      ["x-count", "2"],
      ["host", "river.example"],
      ["content-length", String(Buffer.byteLength("q=%C3%A9"))],
    ]);

    const existing = __test__.buildRiverPilotWireHeaders(
      { "X-Test": "a", Host: "custom.example", "Content-Length": "99" },
      "https://river.example/path",
      "ignored"
    );
    expect(existing).toEqual([
      ["x-test", "a"],
      ["host", "custom.example"],
      ["content-length", "99"],
    ]);

    const unicode = __test__.buildRiverPilotWireHeaders({}, "https://river.example/", "é");
    expect(unicode[unicode.length - 1]).toEqual(["content-length", "2"]);
  });

  it("forwards the abort signal to wreq fetch", async () => {
    const { fetch } = mockWreq();
    const { riverPilotWireFetch } = await loadWireModule();
    const controller = new AbortController();

    await riverPilotWireFetch("https://river.example/a", { signal: controller.signal });

    expect(fetch.mock.calls[0][1].signal).toBe(controller.signal);
  });

  it("routes through vercelRelayUrl with relay headers before host and content-length and no proxy", async () => {
    const { createTransport, fetch } = mockWreq();
    const { riverPilotWireFetch } = await loadWireModule();

    await riverPilotWireFetch(
      "https://river.example/river-pilot/v1/responses?beta=1",
      {
        method: "POST",
        headers: { "content-type": "application/json", authorization: "Bearer tok" },
        body: "{}",
      },
      { vercelRelayUrl: "https://relay.example/relay", enabled: true, url: "http://127.0.0.1:7890" }
    );

    expect(fetch.mock.calls[0][0]).toBe("https://relay.example/relay");
    expect(fetch.mock.calls[0][1].headers).toEqual([
      ["content-type", "application/json"],
      ["authorization", "Bearer tok"],
      ["x-relay-target", "https://river.example"],
      ["x-relay-path", "/river-pilot/v1/responses?beta=1"],
      ["host", "relay.example"],
      ["content-length", "2"],
    ]);
    expect(createTransport).toHaveBeenCalledWith({ emulation: { tlsOptions: RIVER_PILOT_TLS_OPTIONS } });
  });

  it("caches transports by credential-stripped proxy and tags responses with the sanitized proxy", async () => {
    const firstTransport = { close: vi.fn() };
    const secondTransport = { close: vi.fn() };
    const createTransport = vi
      .fn()
      .mockResolvedValueOnce(firstTransport)
      .mockResolvedValueOnce(secondTransport);
    const fetch = vi.fn(async () => new Response("ok", { status: 200 }));
    loadRuntimeDepMock.mockResolvedValue({ createTransport, fetch });
    const { riverPilotWireFetch, __test__ } = await loadWireModule();

    const first = await riverPilotWireFetch(
      "https://river.example/a",
      {},
      { enabled: true, url: "http://user:secret@127.0.0.1:7890" }
    );
    const second = await riverPilotWireFetch(
      "https://river.example/b",
      {},
      { enabled: true, url: "http://other:creds@127.0.0.1:7890" }
    );

    expect(createTransport).toHaveBeenCalledTimes(1);
    expect(createTransport).toHaveBeenCalledWith({
      emulation: { tlsOptions: RIVER_PILOT_TLS_OPTIONS },
      proxy: "http://user:secret@127.0.0.1:7890",
    });
    expect(fetch.mock.calls[0][1].transport).toBe(firstTransport);
    expect(fetch.mock.calls[1][1].transport).toBe(firstTransport);
    expect(first.headers.get("x-9r-proxy-via")).toBe("http://127.0.0.1:7890");
    expect(second.headers.get("x-9r-proxy-via")).toBe("http://127.0.0.1:7890");
    expect([...__test__.transports.keys()]).toEqual(["http://127.0.0.1:7890"]);

    await riverPilotWireFetch("https://river.example/c", {}, { enabled: true, url: "http://127.0.0.1:7891" });
    expect(createTransport).toHaveBeenCalledTimes(2);
    expect(createTransport.mock.calls[1][0].proxy).toBe("http://127.0.0.1:7891");
    expect(fetch.mock.calls[2][1].transport).toBe(secondTransport);
  });

  it("evicts and closes the oldest transport beyond the cache limit", async () => {
    const created = [];
    const createTransport = vi.fn(async () => {
      const transport = { close: vi.fn() };
      created.push(transport);
      return transport;
    });
    const fetch = vi.fn(async () => new Response("ok"));
    loadRuntimeDepMock.mockResolvedValue({ createTransport, fetch });
    const { riverPilotWireFetch, __test__ } = await loadWireModule();

    for (let index = 0; index < 9; index++) {
      await riverPilotWireFetch(
        "https://river.example/a",
        {},
        { enabled: true, url: `http://127.0.0.1:${7900 + index}` }
      );
    }

    expect(createTransport).toHaveBeenCalledTimes(9);
    expect(__test__.transports.size).toBe(8);
    await vi.waitFor(() => expect(created[0].close).toHaveBeenCalledTimes(1));
  });

  it("resolves connection and env proxies, normalizes host:port and honors NO_PROXY bypass", async () => {
    vi.stubEnv("HTTPS_PROXY", "http://env.example:3128");
    const { createTransport } = mockWreq();
    const { riverPilotWireFetch } = await loadWireModule();

    await riverPilotWireFetch("https://river.example/a", {}, { enabled: true, url: "conn.example:8080" });
    expect(createTransport.mock.calls[0][0].proxy).toBe("http://conn.example:8080");

    await riverPilotWireFetch("https://river.example/b", {});
    expect(createTransport.mock.calls[1][0].proxy).toBe("http://env.example:3128");

    vi.stubEnv("NO_PROXY", ".river.example");
    const callsBeforeBypass = createTransport.mock.calls.length;
    await riverPilotWireFetch(
      "https://api.river.example/c",
      {},
      { connectionProxyEnabled: true, connectionProxyUrl: "conn.example:8080", connectionNoProxy: ".river.example" }
    );
    expect(createTransport.mock.calls.length).toBe(callsBeforeBypass + 1);
    expect("proxy" in createTransport.mock.calls[callsBeforeBypass][0]).toBe(false);
  });

  it("retries once direct when proxy transport creation fails", async () => {
    const directTransport = { close: vi.fn() };
    const createTransport = vi
      .fn()
      .mockRejectedValueOnce(new Error("proxy down"))
      .mockResolvedValueOnce(directTransport);
    const fetch = vi.fn(async () => new Response("direct"));
    loadRuntimeDepMock.mockResolvedValue({ createTransport, fetch });
    const { riverPilotWireFetch } = await loadWireModule();

    const response = await riverPilotWireFetch(
      "https://river.example/a",
      {},
      { enabled: true, url: "http://127.0.0.1:7890" }
    );

    expect(await response.text()).toBe("direct");
    expect(createTransport).toHaveBeenCalledTimes(2);
    expect(createTransport.mock.calls[0][0].proxy).toBe("http://127.0.0.1:7890");
    expect("proxy" in createTransport.mock.calls[1][0]).toBe(false);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0][1].transport).toBe(directTransport);
    expect(response.headers.get("x-9r-proxy-via")).toBeNull();
  });

  it("retries once direct when proxied fetch throws", async () => {
    const proxyTransport = { close: vi.fn() };
    const directTransport = { close: vi.fn() };
    const createTransport = vi
      .fn()
      .mockResolvedValueOnce(proxyTransport)
      .mockResolvedValueOnce(directTransport);
    const fetch = vi
      .fn()
      .mockRejectedValueOnce(new Error("tunnel refused"))
      .mockResolvedValueOnce(new Response("direct-ok"));
    loadRuntimeDepMock.mockResolvedValue({ createTransport, fetch });
    const { riverPilotWireFetch } = await loadWireModule();

    const response = await riverPilotWireFetch(
      "https://river.example/a",
      {},
      { enabled: true, url: "http://127.0.0.1:7890" }
    );

    expect(await response.text()).toBe("direct-ok");
    expect(createTransport).toHaveBeenCalledTimes(2);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(fetch.mock.calls[0][1].transport).toBe(proxyTransport);
    expect(fetch.mock.calls[1][1].transport).toBe(directTransport);
  });

  it("throws when strictProxy is set and a proxy fails or none resolves", async () => {
    const createTransport = vi.fn().mockRejectedValue(new Error("proxy down"));
    const fetch = vi.fn();
    loadRuntimeDepMock.mockResolvedValue({ createTransport, fetch });
    const first = await loadWireModule();

    await expect(
      first.riverPilotWireFetch("https://river.example/a", {}, { enabled: true, url: "http://127.0.0.1:7890", strictProxy: true })
    ).rejects.toThrow("[ProxyFetch] Proxy required but failed (strictProxy=true): proxy down");
    expect(createTransport).toHaveBeenCalledTimes(1);
    expect(fetch).not.toHaveBeenCalled();

    vi.resetModules();
    loadRuntimeDepMock.mockReset();
    loadRuntimeDepMock.mockResolvedValue({ createTransport: vi.fn(), fetch: vi.fn() });
    const second = await loadWireModule();

    await expect(
      second.riverPilotWireFetch("https://river.example/a", {}, { strictProxy: true, enabled: true })
    ).rejects.toThrow("[ProxyFetch] Proxy required but none resolved (strictProxy=true)");
    expect(loadRuntimeDepMock).not.toHaveBeenCalled();
  });

  it("does not retry after a proxied response is returned", async () => {
    const { createTransport, fetch } = mockWreq(async () => new Response("server-error", { status: 500 }));
    const { riverPilotWireFetch } = await loadWireModule();

    const response = await riverPilotWireFetch(
      "https://river.example/a",
      {},
      { enabled: true, url: "http://127.0.0.1:7890" }
    );

    expect(response.status).toBe(500);
    expect(createTransport).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("falls back to native fetch when loadRuntimeDep rejects and warns once", async () => {
    loadRuntimeDepMock.mockRejectedValue(new Error("MODULE_NOT_FOUND"));
    const nativeFetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("native", { status: 201 }));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { riverPilotWireFetch } = await loadWireModule();

    const first = await riverPilotWireFetch("https://river.example/a", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    const second = await riverPilotWireFetch("https://river.example/b", {});

    expect(first.status).toBe(201);
    expect(second.status).toBe(201);
    expect(nativeFetch).toHaveBeenCalledTimes(2);
    expect(nativeFetch).toHaveBeenNthCalledWith(
      1,
      "https://river.example/a",
      expect.objectContaining({
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{}",
      })
    );
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("falls back to native fetch when wreq-js lacks createTransport/fetch", async () => {
    loadRuntimeDepMock.mockResolvedValue({});
    const nativeFetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("native"));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { riverPilotWireFetch } = await loadWireModule();

    const response = await riverPilotWireFetch("https://river.example/a", { method: "POST", body: "x" });

    expect(await response.text()).toBe("native");
    expect(nativeFetch).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("falls back to native fetch on wreq-js TLS certificate errors", async () => {
    const createTransport = vi.fn(async () => ({ close: vi.fn() }));
    const fetch = vi.fn().mockRejectedValue(new Error("error sending request: CERTIFICATE_VERIFY_FAILED"));
    loadRuntimeDepMock.mockResolvedValue({ createTransport, fetch });
    const nativeFetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("native-ok"));
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const { riverPilotWireFetch } = await loadWireModule();

    const response = await riverPilotWireFetch("https://river.example/a", {
      method: "POST",
      headers: { authorization: "Bearer tok" },
      body: "{}",
    });

    expect(await response.text()).toBe("native-ok");
    expect(nativeFetch).toHaveBeenCalledWith(
      "https://river.example/a",
      expect.objectContaining({
        method: "POST",
        headers: { authorization: "Bearer tok" },
        body: "{}",
      })
    );
  });

  it("matches the captured reqwest wire bytes on a raw TCP socket", async (ctx) => {
    control.impl = null;
    vi.resetModules();
    let wreq;
    try {
      wreq = await import("wreq-js");
    } catch {
      ctx.skip();
      return;
    }
    if (typeof wreq.createTransport !== "function" || typeof wreq.fetch !== "function") {
      ctx.skip();
      return;
    }

    const server = await startRawWireServer();
    try {
      const { riverPilotWireFetch, __test__ } = await loadWireModule();
      __test__.reset();

      const postResponse = await riverPilotWireFetch(
        `http://127.0.0.1:${server.port}/river-pilot/v1/responses`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: "Bearer tok",
            accept: "*/*",
            "user-agent": "river-pilot/261220-e6e841b4",
          },
          body: '{"a":1}',
        }
      );
      expect(postResponse.status).toBe(200);
      expect(await postResponse.text()).toBe("ok");

      const getResponse = await riverPilotWireFetch(`http://127.0.0.1:${server.port}/river-pilot/v1/models`, {
        headers: {
          authorization: "Bearer tok",
          accept: "*/*",
          "user-agent": "river-pilot/261220-e6e841b4",
        },
      });
      expect(getResponse.status).toBe(200);
      expect(await getResponse.text()).toBe("ok");

      const expectedPost = `POST /river-pilot/v1/responses HTTP/1.1\r\ncontent-type: application/json\r\nauthorization: Bearer tok\r\naccept: */*\r\nuser-agent: river-pilot/261220-e6e841b4\r\nhost: 127.0.0.1:${server.port}\r\ncontent-length: 7\r\n\r\n{"a":1}`;
      const expectedGet = `GET /river-pilot/v1/models HTTP/1.1\r\nauthorization: Bearer tok\r\naccept: */*\r\nuser-agent: river-pilot/261220-e6e841b4\r\nhost: 127.0.0.1:${server.port}\r\n\r\n`;
      expect(server.requests).toEqual([expectedPost, expectedGet]);
    } finally {
      await server.close();
    }
  });
});

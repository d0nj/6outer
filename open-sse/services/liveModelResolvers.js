import { resolveKiroModels } from "./kiroModels.js";
import { resolveKimchiModels } from "./kimchiModels.js";
import { resolveQoderModels, routableQoderModels } from "./qoderModels.js";
import { resolveCopilotModels } from "./copilotModels.js";
import { resolveClinepassModels, resolveClineModels } from "./clinepassModels.js";
import { resolveGrokCliModels } from "./grokCliModels.js";
import { fetchRiverPilotModels } from "./riverPilotModels.js";
import { resolveCursorModels } from "./cursorModels.js";
import { resolveCommandCodeModels } from "./commandcodeModels.js";
import { resolveMiniMaxModels } from "./minimaxModels.js";
import { resolveZedModels } from "../shared/zedAuth.js";
import { isChatGPTSharingConnection } from "../shared/chatgptSharing.js";
import { fetchLegacyCodexModels, primeLegacyCatalog, resolveLegacyCatalog, getLegacyAccountId } from "../shared/codexLegacyModels.js";
import { fetchChatGPTModels, parseChatGPTModels } from "../shared/chatgptModels.js";

async function resolveQoderLiveModels(conn, provider) {
  const result = await resolveQoderModels({
    provider,
    accessToken: conn.accessToken,
    apiKey: conn.apiKey,
    refreshToken: conn.refreshToken,
    email: conn.email,
    displayName: conn.displayName,
    providerSpecificData: conn.providerSpecificData || {}
  });
  const models = routableQoderModels(result);
  if (!models.length) return null;
  return { models: models.map((m) => ({ id: m.id, name: m.name })) };
}

const normalizeChatGPTLiveModels = async (result) => {
  const normalizeList = (models) => (Array.isArray(models) ? models : [])
    .map((model) => (typeof model === "string"
      ? { id: model, name: model }
      : {
          ...model,
          id: model?.id || model?.slug || model?.model,
          name: model?.name || model?.id || model?.slug || model?.model,
        }))
    .filter((model) => model.id);
  if (result && typeof result === "object" && typeof result.json === "function" && typeof result.ok === "boolean") {
    if (!result.ok) {
      const error = new Error(`ChatGPT models request failed: ${result.status}`);
      error.status = result.status;
      throw error;
    }
    return normalizeList(parseChatGPTModels(await result.json()));
  }
  if (Array.isArray(result)) return normalizeList(result);
  return normalizeList(parseChatGPTModels(result));
};

const liveModelResolvers = {
  codex: async (conn, ctx) => {
    if (conn.providerSpecificData?.reauthRequired === true) return null;
    if (!conn.accessToken) return null;
    if (isChatGPTSharingConnection(conn)) return null;
    const cached = await resolveLegacyCatalog(conn);
    if (cached?.pickerModels?.length) return { models: cached.pickerModels };
    if (!conn.refreshToken) return null;
    const result = await ctx.refreshCodexAndPersist(conn);
    if (!result.success || !result.credentials?.accessToken) return null;
    try {
      const models = await fetchLegacyCodexModels({ accessToken: result.credentials.accessToken, accountId: getLegacyAccountId(conn) });
      const catalog = models?.length ? primeLegacyCatalog(conn, models) : null;
      return catalog?.pickerModels?.length ? { models: catalog.pickerModels } : null;
    } catch {
      return null;
    }
  },
  chatgpt: async (conn, ctx) => {
    if (conn.providerSpecificData?.reauthRequired === true) return null;
    if (!conn.accessToken) return null;
    if (!isChatGPTSharingConnection(conn)) return null;
    try {
      const models = await normalizeChatGPTLiveModels(await fetchChatGPTModels(conn.accessToken));
      if (models?.length) return { models };
      return null;
    } catch (error) {
      const status = error?.status ?? error?.statusCode;
      if (!((status === 401 || status === 403) && conn.refreshToken)) return null;
    }
    const result = await ctx.refreshChatGPTAndPersist(conn);
    if (!result.success || !result.credentials?.accessToken) return null;
    try {
      const models = await normalizeChatGPTLiveModels(await fetchChatGPTModels(result.credentials.accessToken));
      return models?.length ? { models } : null;
    } catch {
      return null;
    }
  },
  minimax: (conn, ctx) => resolveMiniMaxModels(conn),
  opencode: async (conn, ctx) => {
    try {
      const res = await fetch("https://opencode.ai/zen/v1/models", {
        headers: { "x-opencode-client": "desktop" },
        cache: "no-store",
      });
      if (!res.ok) return null;
      const data = await res.json();
      const raw = Array.isArray(data?.models) ? data.models : Array.isArray(data?.data) ? data.data : [];
      const KNOWN_FREE = new Set(["big-pickle"]);
      const DEAD = new Set(["deepseek-v4-flash-free"]);
      const models = raw
        .filter((m) => {
          const id = m?.id || m?.name;
          if (typeof id !== "string") return false;
          return id.endsWith("-free") || KNOWN_FREE.has(id);
        })
        .filter((m) => !DEAD.has(m?.id || m?.name))
        .map((m) => {
          const id = m.id || m.name;
          const caps = {};
          if (m.limit?.context) caps.contextWindow = m.limit.context;
          if (m.limit?.output) caps.maxOutput = m.limit.output;
          if (m.capabilities?.reasoning?.supported) caps.reasoning = true;
          if (m.capabilities?.tools?.supported) caps.tools = true;
          return { id, name: m.name || id, capabilities: Object.keys(caps).length ? caps : undefined };
        });
      return models.length ? { models } : null;
    } catch {
      return null;
    }
  },
  kiro: async (conn, ctx) => {
    const result = await resolveKiroModels({
      accessToken: conn.accessToken,
      refreshToken: conn.refreshToken,
      providerSpecificData: conn.providerSpecificData || {}
    }, { log: console });
    return result?.models?.length ? { models: result.models } : null;
  },
  qoder: async (conn, ctx) => resolveQoderLiveModels(conn, "qoder"),
  "qoder-cn": async (conn, ctx) => resolveQoderLiveModels(conn, "qoder-cn"),
  kimchi: async (conn, ctx) => {
    const result = await resolveKimchiModels({
      accessToken: conn.accessToken,
      apiKey: conn.apiKey,
      providerSpecificData: conn.providerSpecificData || {}
    }, { log: console });
    return result?.models?.length ? { models: result.models } : null;
  },
  github: async (conn, ctx) => {
    const result = await resolveCopilotModels({
      accessToken: conn.accessToken,
      refreshToken: conn.refreshToken,
      providerSpecificData: conn.providerSpecificData || {}
    }, {
      log: console,
      onCredentialsRefreshed: async (refreshed) => {
        await ctx.updateProviderCredentials(conn.id, {
          copilotToken: refreshed.copilotToken,
          copilotTokenExpiresAt: refreshed.copilotTokenExpiresAt,
          existingProviderSpecificData: conn.providerSpecificData || {},
        });
      },
    });
    return result?.models?.length ? { models: result.models } : null;
  },
  clinepass: async (conn, ctx) => {
    const result = await resolveClinepassModels({
      accessToken: conn.accessToken,
      apiKey: conn.apiKey,
    });
    return result?.models?.length ? { models: result.models } : null;
  },
  cline: async (conn, ctx) => {
    const result = await resolveClineModels({
      accessToken: conn.accessToken,
      apiKey: conn.apiKey,
    });
    return result?.models?.length ? { models: result.models } : null;
  },
  "grok-cli": async (conn, ctx) => {
    const proxy = await ctx.resolveConnectionProxyConfig(conn.providerSpecificData || {});
    const result = await resolveGrokCliModels({
      ...conn,
      connectionId: conn.id,
    }, {
      log: console,
      proxyOptions: {
        connectionProxyEnabled: proxy.connectionProxyEnabled === true,
        connectionProxyUrl: proxy.connectionProxyUrl || "",
        connectionNoProxy: proxy.connectionNoProxy || "",
        vercelRelayUrl: proxy.vercelRelayUrl || "",
        strictProxy: proxy.strictProxy === true,
      },
      onCredentialsRefreshed: async (refreshed) => {
        await ctx.updateProviderCredentials(conn.id, {
          ...refreshed,
          existingProviderSpecificData: conn.providerSpecificData || {},
        });
      },
    });
    return result?.models?.length ? { models: result.models } : null;
  },
  cursor: async (conn, ctx) => {
    const result = await resolveCursorModels({
      accessToken: conn.accessToken,
      providerSpecificData: conn.providerSpecificData || {},
    }, { log: console });
    return result?.models?.length ? { models: result.models } : null;
  },
  zed: async (conn, ctx) => {
    const result = await resolveZedModels({
      accessToken: conn.accessToken,
      providerSpecificData: conn.providerSpecificData || {},
    });
    if (!result?.models?.length) return null;
    return {
      models: result.models
        .filter((m) => !m.isDisabled)
        .map((m) => ({
          id: m.id,
          name: m.name,
          capabilities: m.supportsTools ? { tools: true } : undefined,
        })),
    };
  },
  commandcode: async () => {
    const result = await resolveCommandCodeModels();
    if (!result?.models?.length) return null;
    return { models: result.models.map(({ id, name }) => ({ id, name })) };
  },
  "river-pilot": async (conn, ctx) => {
    const result = await fetchRiverPilotModels({
      ...conn,
      providerSpecificData: conn.providerSpecificData || {},
    }, {
      log: console,
      onCredentialsRefreshed: async (refreshed) => {
        await ctx.updateProviderCredentials?.(conn.id, {
          ...refreshed,
          existingProviderSpecificData: conn.providerSpecificData || {},
        });
      },
    });
    return result.models?.length ? { models: result.models } : null;
  },
};

export function getLiveModelResolver(providerId) {
  return liveModelResolvers[providerId];
}

export function hasLiveModelResolver(providerId) {
  return !!liveModelResolvers[providerId];
}

export async function resolveLiveModels(providerId, conn, ctx = {}) {
  const resolver = liveModelResolvers[providerId];
  if (!resolver) return null;
  return resolver(conn, ctx);
}

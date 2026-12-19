const api = require("../api/client");
const { prompt, confirm, pause } = require("../utils/input");
const { clearScreen, showStatus, showHeader } = require("../utils/display");
const { formatDate, getRelativeTime } = require("../utils/format");
const { showMenuWithBack } = require("../utils/menuHelper");
const { copyToClipboard } = require("../utils/clipboard");

// ANSI colors for styling
const COLORS = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  cyan: "\x1b[36m",
  dim: "\x1b[2m"
};

const FALLBACK_PROVIDERS = [
  { id: "claude", alias: "cc", name: "Claude Code", authTypes: ["oauth"] },
  { id: "codex", alias: "cx", name: "OpenAI Codex", authTypes: ["oauth"] },
  { id: "gemini-cli", alias: "gc", name: "Gemini CLI", authTypes: ["oauth"] },
  { id: "github", alias: "gh", name: "GitHub Copilot", authTypes: ["oauth"] },
  { id: "antigravity", alias: "ag", name: "Antigravity", authTypes: ["oauth"] },
  { id: "iflow", alias: "if", name: "iFlow AI", authTypes: ["oauth"] },
  { id: "qwen", alias: "qw", name: "Qwen Code", authTypes: ["oauth"] },
  { id: "kiro", alias: "kr", name: "Kiro AI", authTypes: ["oauth"] },
  { id: "glm", alias: "glm", name: "Zai GLM Coding", authTypes: ["oauth", "apikey"] },
  { id: "awsquick", alias: "awsq", name: "AWS Quick", authTypes: ["oauth"] },
  { id: "zcode", alias: "zc", name: "ZCode (Z.ai)", authTypes: ["oauth"] },
  { id: "river-pilot", alias: "rp", name: "River Pilot", authTypes: ["oauth"] },
  { id: "zed", alias: "zd", name: "Zed", authTypes: ["oauth"] },
  { id: "openrouter", alias: "openrouter", name: "OpenRouter", authTypes: ["apikey"] },
  { id: "minimax", alias: "minimax", name: "Minimax Coding", authTypes: ["apikey"] },
  { id: "kimi", alias: "kimi", name: "Kimi", authTypes: ["apikey"] },
  { id: "openai", alias: "openai", name: "OpenAI", authTypes: ["apikey"] },
  { id: "anthropic", alias: "anthropic", name: "Anthropic", authTypes: ["apikey"] },
  { id: "gemini", alias: "gemini", name: "Gemini", authTypes: ["apikey"] },
];

const FALLBACK_ALIASES = {
  cursor: "cu", cline: "cline", clinepass: "clinepass", qoder: "qd", "qoder-cn": "qd",
  gitlab: "gitlab", "codebuddy-cn": "cb", "codebuddy-intl": "cbai", kimchi: "kimchi",
  "grok-cli": "grok-cli", trae: "trae", windsurf: "windsurf", opencode: "oc",
  "opencode-go": "ocg", "opencode-zen": "ocz", xai: "xai",
  "river-pilot": "rp", river: "rp",
};

const CUSTOM_PROVIDER_PREFIXES = ["openai-compatible-", "anthropic-compatible-", "custom-embedding-"];

function buildFallbackCatalog() {
  const providers = {};
  for (const entry of FALLBACK_PROVIDERS) {
    providers[entry.id] = { ...entry, authTypes: [...entry.authTypes] };
  }
  return { providers, modelsByAlias: {}, live: false };
}

function resolveProviderEntry(catalog, providerId) {
  if (!providerId) return null;
  if (catalog?.providers?.[providerId]) return catalog.providers[providerId];
  const fallback = FALLBACK_PROVIDERS.find((entry) => entry.id === providerId);
  if (fallback) return { ...fallback, authTypes: [...fallback.authTypes] };
  return { id: providerId, alias: FALLBACK_ALIASES[providerId] || providerId, name: providerId, authTypes: ["apikey"] };
}

function getAuthType(providerId, catalog) {
  const entry = catalog?.providers?.[providerId];
  return entry?.authTypes?.includes("oauth") ? "oauth" : "apikey";
}

async function loadProviderCatalog() {
  const catalog = buildFallbackCatalog();
  let modelsResult = null;
  let providersResult = null;
  try {
    [modelsResult, providersResult] = await Promise.all([api.getModels(), api.getProviders()]);
  } catch {
    return catalog;
  }
  if (modelsResult?.success) {
    for (const model of modelsResult.data?.models || []) {
      const routed = String(model.routedModel || "");
      const alias = routed.split("/")[0] || model.provider;
      const modelId = model.model || routed.split("/").slice(1).join("/");
      if (!alias || !modelId) continue;
      if (!catalog.modelsByAlias[alias]) catalog.modelsByAlias[alias] = [];
      catalog.modelsByAlias[alias].push({ id: modelId });
    }
    if (Object.keys(catalog.modelsByAlias).length > 0) catalog.live = true;
  }
  if (providersResult?.success) {
    for (const conn of providersResult.data?.connections || []) {
      const providerId = conn.provider || conn.providerId;
      if (!providerId || CUSTOM_PROVIDER_PREFIXES.some((prefix) => providerId.startsWith(prefix))) continue;
      if (!catalog.providers[providerId]) {
        catalog.providers[providerId] = {
          id: providerId,
          alias: FALLBACK_ALIASES[providerId] || providerId,
          name: providerId,
          authTypes: [],
        };
      }
      const entry = catalog.providers[providerId];
      const authType = conn.authType === "oauth" ? "oauth" : "apikey";
      if (!entry.authTypes.includes(authType)) entry.authTypes.push(authType);
    }
  }
  return catalog;
}

function getCatalogProviders(catalog, authType) {
  const knownOrder = FALLBACK_PROVIDERS.map((entry) => entry.id);
  return Object.values(catalog?.providers || {})
    .filter((entry) => entry.authTypes.includes(authType))
    .sort((a, b) => {
      const orderA = knownOrder.indexOf(a.id);
      const orderB = knownOrder.indexOf(b.id);
      if (orderA !== -1 || orderB !== -1) return (orderA === -1 ? 999 : orderA) - (orderB === -1 ? 999 : orderB);
      return a.id.localeCompare(b.id);
    });
}

/**
 * Count connections by provider
 * @param {Array} connections - Array of connection objects
 * @returns {Object} Map of providerId -> count
 */
function countConnectionsByProvider(connections) {
  const counts = {};
  connections.forEach(conn => {
    const providerId = conn.provider || conn.providerId;
    counts[providerId] = (counts[providerId] || 0) + 1;
  });
  return counts;
}

/**
 * Show main providers menu
 * @param {Array<string>} breadcrumb - Breadcrumb path
 */
async function showProvidersMenu(breadcrumb = []) {
  const catalog = await loadProviderCatalog();
  // Build provider items list
  const providerItems = [];
  
  getCatalogProviders(catalog, "oauth").forEach(provider => {
    providerItems.push({
      provider,
      authType: "oauth",
      label: (data) => {
        const count = data.counts[provider.id] || 0;
        return `${provider.name} (OAuth) - ${count} Connected`;
      },
      action: async (data) => {
        await showProviderDetail(provider.id, "oauth", data.connections, [...breadcrumb, provider.name], catalog);
        return true;
      }
    });
  });
  
  getCatalogProviders(catalog, "apikey").forEach(provider => {
    providerItems.push({
      provider,
      authType: "apikey",
      label: (data) => {
        const count = data.counts[provider.id] || 0;
        return `${provider.name} (API) - ${count} Connected`;
      },
      action: async (data) => {
        await showProviderDetail(provider.id, "apikey", data.connections, [...breadcrumb, provider.name], catalog);
        return true;
      }
    });
  });

  // Custom provider nodes section
  providerItems.push({
    label: () => `${COLORS.dim}── Custom Providers ──${COLORS.reset}`,
    action: async () => true, // separator, no-op
    isSeparator: true,
  });
  providerItems.push({
    label: (data) => {
      const count = data.nodeCount || 0;
      return `Custom Providers - ${count} Configured`;
    },
    action: async () => {
      await showCustomProvidersMenu([...breadcrumb, "Custom Providers"]);
      return true;
    }
  });

  await showMenuWithBack({
    title: "🔌 Providers Management",
    breadcrumb,
    refresh: async () => {
      const [provRes, nodeRes] = await Promise.all([api.getProviders(), api.getProviderNodes()]);
      if (!provRes.success) {
        showStatus(`Failed to fetch providers: ${provRes.error}`, "error");
        await pause();
        return null;
      }
      const connections = provRes.data.connections || [];
      const nodes = nodeRes.success ? (nodeRes.data.nodes || nodeRes.data || []) : [];
      return {
        connections,
        counts: countConnectionsByProvider(connections),
        nodeCount: nodes.length,
        catalog,
      };
    },
    items: providerItems
  });
}

/**
 * Build provider header with alias and models
 * @param {string} providerId - Provider ID
 * @returns {string}
 */
function buildProviderHeader(providerId, catalog) {
  const provider = resolveProviderEntry(catalog, providerId);
  const alias = provider?.alias || providerId;
  
  const lines = [];
  lines.push(`Alias: ${COLORS.cyan}${alias}${COLORS.reset}`);
  
  const models = catalog?.modelsByAlias?.[alias] || catalog?.modelsByAlias?.[providerId] || [];
  if (models.length > 0) {
    const modelList = models
      .slice(0, 5)
      .map(m => `${alias}/${m.id}`)
      .join(", ");
    const more = models.length > 5 ? ` (+${models.length - 5} more)` : "";
    lines.push(`Models: ${COLORS.dim}${modelList}${more}${COLORS.reset}`);
  } else {
    lines.push(`Models: ${COLORS.dim}No models configured${COLORS.reset}`);
  }
  
  return lines.join("\n");
}

/**
 * Show provider detail with connections and actions
 * @param {string} providerId - Provider ID
 * @param {string} authType - "oauth" or "apikey"
 * @param {Array} allConnections - All connections
 * @param {Array<string>} breadcrumb - Breadcrumb path
 */
async function showProviderDetail(providerId, authType, allConnections, breadcrumb = [], catalog = null) {
  const resolvedCatalog = catalog || await loadProviderCatalog();
  const provider = resolveProviderEntry(resolvedCatalog, providerId);
  const { showListMenu } = require("../utils/menuHelper");
  
  await showListMenu({
    title: `🔌 ${provider.name} (${authType.toUpperCase()})`,
    breadcrumb,
    backLabel: "← Back to Providers",
    headerContent: buildProviderHeader(providerId, resolvedCatalog),
    fetchItems: async () => {
      const response = await api.getProviders();
      if (response.success) {
        allConnections.length = 0;
        allConnections.push(...(response.data.connections || []));
      }
      const providerConns = allConnections.filter(conn => 
        (conn.provider || conn.providerId) === providerId
      );
      return { items: providerConns };
    },
    formatItem: (conn) => {
      const status = conn.testStatus === "active" ? "✓" : conn.testStatus === "error" ? "✗" : "?";
      const name = conn.name || conn.email || conn.displayName || "Unnamed";
      return `${name} (${status})`;
    },
    onSelect: async (conn) => {
      await showConnectionActions(conn, providerId, breadcrumb);
    },
    createAction: {
      label: "Add New Connection",
      action: async () => {
        await handleAddConnection(providerId, authType, provider);
      }
    }
  });
}

/**
 * Show actions for a specific connection
 * @param {Object} connection - Connection object
 * @param {string} providerId - Provider ID
 * @param {Array<string>} breadcrumb - Breadcrumb path
 */
async function showConnectionActions(connection, providerId, breadcrumb = []) {
  const name = connection.name || connection.email || connection.displayName || "Unnamed";
  const status = connection.testStatus === "active" ? "✓ Active" : 
                 connection.testStatus === "error" ? "✗ Error" : "? Unknown";
  
  await showMenuWithBack({
    title: `🔌 ${name}`,
    breadcrumb: [...breadcrumb, name],
    headerContent: `Connection: ${name}\nStatus: ${status}`,
    items: [
      {
        label: "Rename Connection",
        action: async () => {
          const newName = await prompt(`New name (current: ${name}): `);
          if (newName && newName.trim()) {
            showStatus("Renaming connection...", "info");
            const result = await api.updateConnection(connection.id, { name: newName.trim() });
            if (result.success) {
              showStatus("Connection renamed!", "success");
              connection.name = newName.trim();
            } else {
              showStatus(`Rename failed: ${result.error}`, "error");
            }
            await pause();
          }
          return true;
        }
      },
      {
        label: "Test Connection",
        action: async () => {
          showStatus("Testing connection...", "info");
          const result = await api.testConnection(connection.id);
          if (result.success) {
            showStatus("Connection is working!", "success");
          } else {
            showStatus(`Test failed: ${result.error}`, "error");
          }
          await pause();
          return true;
        }
      },
      {
        label: "Delete Connection",
        action: async () => {
          const confirmed = await confirm(`Delete connection "${name}"?`);
          if (confirmed) {
            const result = await api.deleteConnection(connection.id);
            if (result.success) {
              showStatus("Connection deleted!", "success");
            } else {
              showStatus(`Delete failed: ${result.error}`, "error");
            }
            await pause();
            return false; // Exit menu after delete
          }
          return true;
        }
      }
    ]
  });
}

/**
 * Handle adding new connection
 * @param {string} providerId - Provider ID
 * @param {string} authType - "oauth" or "apikey"
 */
// Providers that use Device Code Flow (terminal-based polling)
const DEVICE_CODE_PROVIDERS = ["github", "qwen", "kiro", "glm", "zcode"];

/**
 * Handle adding new connection - auto-detect flow type
 * @param {string} providerId - Provider ID
 * @param {string} authType - "oauth" or "apikey"
 */
async function handleAddConnection(providerId, authType, provider) {
  if (authType === "apikey") {
    await handleAddApiKeyConnection(providerId, provider);
  } else {
    // OAuth: auto-detect flow type based on provider
    if (DEVICE_CODE_PROVIDERS.includes(providerId)) {
      // Device Code Flow for GitHub, Qwen, Kiro
      await handleAddDeviceCodeConnection(providerId, provider);
    } else {
      // Authorization Code Flow for Claude, Codex, Gemini, etc.
      await handleAddOAuthConnection(providerId, provider);
    }
  }
}

/**
 * Handle adding API Key connection
 * @param {string} providerId - Provider ID
 */
async function handleAddApiKeyConnection(providerId, providerEntry) {
  clearScreen();
  const provider = providerEntry?.name ? providerEntry : resolveProviderEntry(null, providerId);
  console.log(`\n➕ Add ${provider.name} API Key Connection\n`);
  
  const name = await prompt("Connection Name: ");
  if (!name) {
    showStatus("Cancelled", "warning");
    await pause();
    return;
  }
  
  const apiKey = await prompt("API Key: ");
  if (!apiKey) {
    showStatus("Cancelled", "warning");
    await pause();
    return;
  }
  
  showStatus("Creating connection...", "info");
  
  const result = await api.createApiKeyProvider({
    provider: providerId,
    name,
    apiKey
  });
  
  if (result.success) {
    showStatus("✓ Connection created successfully!", "success");
  } else {
    showStatus(`✗ Failed: ${result.error}`, "error");
  }
  
  await pause();
}

async function handleAddCodexConnection(provider) {
  provider = provider?.name ? provider : resolveProviderEntry(null, provider?.id || "codex");
  clearScreen();
  showStatus("Requesting authorization URL...", "info");
  const authResult = await api.getOAuthAuthUrl("codex");

  if (!authResult.success) {
    showStatus(`Failed: ${authResult.error}`, "error");
    await pause();
    return;
  }

  const authData = authResult.data || authResult;
  const authUrl = authData.authUrl;
  const state = authData.state;

  if (!authUrl || !state) {
    showStatus("Failed: No auth URL received", "error");
    await pause();
    return;
  }

  clearScreen();
  showHeader("🔐 OAuth Login", `Providers > ${provider.name} > Add Connection`);

  console.log(`  ${COLORS.bold}${COLORS.cyan}1.${COLORS.reset} Open this URL in your browser:`);
  console.log(`     ${COLORS.dim}${authUrl}${COLORS.reset}`);
  if (copyToClipboard(authUrl)) {
    console.log(`     \x1b[32m✓ Link copied to clipboard!\x1b[0m`);
  }
  console.log();
  console.log(`  ${COLORS.bold}${COLORS.cyan}2.${COLORS.reset} Complete authorization in browser`);
  console.log(`     ${COLORS.dim}Waiting for the local callback to finish sign-in...${COLORS.reset}`);
  console.log();

  const pollAttempt = async (maxAttempts) => {
    for (let i = 0; i < maxAttempts; i++) {
      const pollResult = await api.getOAuthPollStatus("codex", state);
      if (pollResult.success) {
        const status = pollResult.data?.status;
        if (status === "done") return { outcome: "done", data: pollResult.data };
        if (status === "error") return { outcome: "error", error: pollResult.data?.error || "Authentication failed" };
        if (status === "unknown") return { outcome: "error", error: "Sign-in attempt expired; restart the sign-in" };
      } else if (pollResult.statusCode === 200 && pollResult.error) {
        return { outcome: "error", error: pollResult.error };
      }
      if (i < maxAttempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }
    return { outcome: "timeout" };
  };

  const firstPoll = await pollAttempt(150);
  if (firstPoll.outcome === "done") {
    showStatus("Connection created successfully!", "success");
    await pause();
    return;
  }
  if (firstPoll.outcome === "error") {
    showStatus(`Failed: ${firstPoll.error}`, "error");
    await pause();
    return;
  }

  console.log(`  ${COLORS.bold}${COLORS.cyan}3.${COLORS.reset} Waiting timed out. Paste the callback URL from your browser if you have one:`);
  console.log(`     ${COLORS.dim}(looks like: http://127.0.0.1:.../auth/callback?code=...)${COLORS.reset}`);
  console.log();

  const callbackUrl = await prompt("  Paste callback URL: ");
  if (!callbackUrl) {
    showStatus("Cancelled", "warning");
    await pause();
    return;
  }

  let code;
  let urlState;
  let callbackClientId;
  try {
    const url = new URL(callbackUrl.trim());
    code = url.searchParams.get("code");
    urlState = url.searchParams.get("state");
    callbackClientId = url.searchParams.get("client_id") || undefined;
    const error = url.searchParams.get("error");

    if (error) {
      showStatus(`Authorization failed: ${url.searchParams.get("error_description") || error}`, "error");
      await pause();
      return;
    }

    if (!code) {
      showStatus("No authorization code found in URL", "error");
      await pause();
      return;
    }
  } catch (err) {
    showStatus("Invalid URL format", "error");
    await pause();
    return;
  }

  if (urlState && urlState !== state) {
    showStatus("This URL belongs to a different sign-in", "error");
    await pause();
    return;
  }

  const secondPoll = await pollAttempt(15);
  if (secondPoll.outcome === "done") {
    showStatus("Connection created successfully!", "success");
    await pause();
    return;
  }
  if (secondPoll.outcome === "error") {
    showStatus(`Failed: ${secondPoll.error}`, "error");
    await pause();
    return;
  }

  console.log();
  showStatus("Exchanging code for tokens...", "info");
  const exchangeResult = await api.exchangeOAuthCode("codex", {
    code,
    ...(callbackClientId ? { client_id: callbackClientId } : {}),
    state: urlState || state,
  });

  if (exchangeResult.success) {
    showStatus("Connection created successfully!", "success");
  } else {
    showStatus(`Failed: ${exchangeResult.error}`, "error");
  }

  await pause();
}

/**
 * Handle adding OAuth Authorization Code connection
 * User opens URL manually and pastes callback URL
 * @param {string} providerId - Provider ID
 */
async function handleAddOAuthConnection(providerId, providerEntry) {
  if (providerId === "codex") {
    await handleAddCodexConnection(providerEntry?.name ? providerEntry : resolveProviderEntry(null, providerId));
    return;
  }
  clearScreen();
  const provider = providerEntry?.name ? providerEntry : resolveProviderEntry(null, providerId);
  
  // Step 1: Get auth URL
  showStatus("Requesting authorization URL...", "info");
  const authResult = await api.getOAuthAuthUrl(providerId);
  
  if (!authResult.success) {
    showStatus(`Failed: ${authResult.error}`, "error");
    await pause();
    return;
  }
  
  const authData = authResult.data || authResult;
  const authUrl = authData.authUrl;
  const codeVerifier = authData.codeVerifier;
  const state = authData.state;
  const redirectUri = authData.redirectUri;
  
  if (!authUrl) {
    showStatus("Failed: No auth URL received", "error");
    await pause();
    return;
  }
  
  // Step 2: Show URL and instructions
  clearScreen();
  showHeader("🔐 OAuth Login", `Providers > ${provider.name} > Add Connection`);
  
  console.log(`  ${COLORS.bold}${COLORS.cyan}1.${COLORS.reset} Open this URL in your browser:`);
  console.log(`     ${COLORS.dim}${authUrl}${COLORS.reset}`);
  if (copyToClipboard(authUrl)) {
    console.log(`     \x1b[32m✓ Link copied to clipboard!\x1b[0m`);
  }
  console.log();
  console.log(`  ${COLORS.bold}${COLORS.cyan}2.${COLORS.reset} Complete authorization in browser`);
  console.log();
  console.log(`  ${COLORS.bold}${COLORS.cyan}3.${COLORS.reset} Copy the callback URL from address bar`);
  console.log(`     ${COLORS.dim}(looks like: http://localhost:20128/callback?code=...)${COLORS.reset}`);
  console.log();
  
  const callbackUrl = await prompt("  Paste callback URL: ");
  if (!callbackUrl) {
    showStatus("Cancelled", "warning");
    await pause();
    return;
  }
  
  // Step 3: Parse callback URL and extract code
  let code, urlState, error;
  try {
    const url = new URL(callbackUrl.trim());
    code = url.searchParams.get("code");
    urlState = url.searchParams.get("state");
    error = url.searchParams.get("error");
    
    if (error) {
      const errorDesc = url.searchParams.get("error_description") || error;
      showStatus(`Authorization failed: ${errorDesc}`, "error");
      await pause();
      return;
    }
    
    if (!code) {
      showStatus("No authorization code found in URL", "error");
      await pause();
      return;
    }
  } catch (err) {
    showStatus("Invalid URL format", "error");
    await pause();
    return;
  }
  
  // Step 4: Exchange code for tokens
  console.log();
  showStatus("Exchanging code for tokens...", "info");
  const exchangeResult = await api.exchangeOAuthCode(providerId, {
    code,
    redirectUri,
    codeVerifier,
    state: urlState || state
  });
  
  if (exchangeResult.success) {
    showStatus("Connection created successfully!", "success");
  } else {
    showStatus(`Failed: ${exchangeResult.error}`, "error");
  }
  
  await pause();
}

/**
 * Handle adding OAuth Device Code connection
 * @param {string} providerId - Provider ID
 */
async function handleAddDeviceCodeConnection(providerId, providerEntry) {
  clearScreen();
  const provider = providerEntry?.name ? providerEntry : resolveProviderEntry(null, providerId);
  
  // Step 1: Request device code
  showStatus("Requesting device code...", "info");
  const deviceResult = await api.getOAuthDeviceCode(providerId);
  
  if (!deviceResult.success) {
    showStatus(`Failed: ${deviceResult.error}`, "error");
    await pause();
    return;
  }
  
  const deviceData = deviceResult.data || deviceResult;
  const device_code = deviceData.device_code;
  const user_code = deviceData.user_code;
  const verification_uri = deviceData.verification_uri;
  const verification_uri_complete = deviceData.verification_uri_complete;
  const codeVerifier = deviceData.codeVerifier;
  const extraData = deviceData.extraData || deviceData;
  
  if (!device_code) {
    showStatus("Failed: No device code received", "error");
    await pause();
    return;
  }
  
  // Step 2: Show instructions
  clearScreen();
  const deviceUrl = verification_uri_complete || verification_uri;
  showHeader("📱 Device Login", `Providers > ${provider.name} > Add Connection`);
  
  console.log(`  ${COLORS.bold}${COLORS.cyan}1.${COLORS.reset} Open: ${COLORS.dim}${deviceUrl}${COLORS.reset}`);
  if (copyToClipboard(deviceUrl)) {
    console.log(`     \x1b[32m✓ Link copied to clipboard!\x1b[0m`);
  }
  console.log();
  if (!verification_uri_complete && user_code) {
    console.log(`  ${COLORS.bold}${COLORS.cyan}2.${COLORS.reset} Enter code: ${COLORS.bold}${user_code}${COLORS.reset}`);
    console.log();
  }
  console.log(`  ${COLORS.dim}Waiting for authorization...${COLORS.reset}`);
  console.log();
  
  // Step 3: Poll for token
  const maxAttempts = 60; // 5 minutes (5s interval)
  for (let i = 0; i < maxAttempts; i++) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    const pollResult = await api.pollOAuthToken(providerId, {
      deviceCode: device_code,
      codeVerifier,
      extraData
    });
    
    if (pollResult.success) {
      showStatus("\nConnection created successfully!", "success");
      await pause();
      return;
    }
    
    // Check if still pending (pending flag is at root level, not in data)
    const isPending = pollResult.pending || pollResult.error === "authorization_pending" || pollResult.error === "slow_down";
    if (!isPending) {
      showStatus(`\nFailed: ${pollResult.error || "Unknown error"}`, "error");
      await pause();
      return;
    }
    
    process.stdout.write(".");
  }
  
  showStatus("\nTimeout waiting for authorization", "error");
  await pause();
}

// ============================================================================
// CUSTOM PROVIDERS (provider nodes)
// ============================================================================

const CUSTOM_NODE_TYPES = ["openai-compatible", "anthropic-compatible"];
const OPENAI_API_TYPES = ["chat", "responses"];

/**
 * Show custom providers section in main providers menu
 * @param {Array} nodes - List of provider nodes
 * @param {Array} connections - All connections
 * @param {Array<string>} breadcrumb
 */
async function showCustomProvidersMenu(breadcrumb = []) {
  const { showListMenu } = require("../utils/menuHelper");

  await showListMenu({
    title: "🔧 Custom Providers",
    breadcrumb,
    backLabel: "← Back to Providers",
    fetchItems: async () => {
      const res = await api.getProviderNodes();
      if (!res.success) return { items: [] };
      return { items: res.data.nodes || res.data || [] };
    },
    formatItem: (node) => `[${node.prefix}] ${node.name} (${node.type})`,
    onSelect: async (node) => {
      await showCustomNodeDetail(node, [...breadcrumb, node.name]);
    },
    createAction: {
      label: "➕ Add Custom Provider",
      action: async () => {
        await handleAddCustomNode();
      }
    }
  });
}

/**
 * Show detail menu for a custom provider node
 */
async function showCustomNodeDetail(node, breadcrumb = []) {
  await showMenuWithBack({
    title: `🔧 ${node.name}`,
    breadcrumb,
    headerContent: [
      `Type: ${node.type}`,
      `Prefix: ${COLORS.cyan}${node.prefix}${COLORS.reset}`,
      `Base URL: ${COLORS.dim}${node.baseUrl}${COLORS.reset}`,
    ].join("\n"),
    items: [
      {
        label: "Connections",
        action: async () => {
          await showCustomNodeConnections(node, breadcrumb);
          return true;
        }
      },
      {
        label: "Edit Node",
        action: async () => {
          await handleEditCustomNode(node);
          return true;
        }
      },
      {
        label: "Delete Node",
        action: async () => {
          const confirmed = await confirm(`Delete "${node.name}" and all its connections?`);
          if (confirmed) {
            const res = await api.deleteProviderNode(node.id);
            if (res.success) {
              showStatus("Node deleted!", "success");
            } else {
              showStatus(`Delete failed: ${res.error}`, "error");
            }
            await pause();
            return false;
          }
          return true;
        }
      }
    ]
  });
}

/**
 * Show connections for a custom provider node
 */
async function showCustomNodeConnections(node, breadcrumb = []) {
  const { showListMenu } = require("../utils/menuHelper");

  await showListMenu({
    title: `🔌 ${node.name} – Connections`,
    breadcrumb,
    backLabel: "← Back",
    fetchItems: async () => {
      const res = await api.getProviders();
      if (!res.success) return { items: [] };
      const all = res.data.connections || [];
      const items = all.filter(c => c.provider === node.id);
      return { items };
    },
    formatItem: (conn) => {
      const status = conn.testStatus === "active" ? "✓" : conn.testStatus === "error" ? "✗" : "?";
      return `${conn.name || "Unnamed"} (${status})`;
    },
    onSelect: async (conn) => {
      await showConnectionActions(conn, node.id, breadcrumb);
    },
    createAction: {
      label: "Add API Key Connection",
      action: async () => {
        await handleAddCustomNodeConnection(node);
      }
    }
  });
}

/**
 * Add API key connection to a custom provider node
 */
async function handleAddCustomNodeConnection(node) {
  clearScreen();
  console.log(`\n➕ Add Connection to ${node.name}\n`);

  const name = await prompt("Connection Name: ");
  if (!name) { showStatus("Cancelled", "warning"); await pause(); return; }

  const apiKey = await prompt("API Key: ");
  if (!apiKey) { showStatus("Cancelled", "warning"); await pause(); return; }

  showStatus("Creating connection...", "info");
  const res = await api.createApiKeyProvider({ provider: node.id, name, apiKey });

  showStatus(res.success ? "✓ Connection created!" : `✗ Failed: ${res.error}`, res.success ? "success" : "error");
  await pause();
}

/**
 * Handle adding a new custom provider node
 */
async function handleAddCustomNode() {
  clearScreen();
  console.log("\n➕ Add Custom Provider\n");

  // Step 1: Select type
  const typeChoices = CUSTOM_NODE_TYPES.map((t, i) => `  ${i + 1}. ${t}`).join("\n");
  console.log(`Select type:\n${typeChoices}\n`);
  const typeInput = await prompt("Type (1/2): ");
  const typeIdx = parseInt(typeInput) - 1;
  if (isNaN(typeIdx) || !CUSTOM_NODE_TYPES[typeIdx]) {
    showStatus("Cancelled", "warning"); await pause(); return;
  }
  const type = CUSTOM_NODE_TYPES[typeIdx];

  // Step 2: Inputs
  const name = await prompt("Name: ");
  if (!name) { showStatus("Cancelled", "warning"); await pause(); return; }

  const prefix = await prompt("Prefix (used in model IDs, e.g. myapi): ");
  if (!prefix) { showStatus("Cancelled", "warning"); await pause(); return; }

  const baseUrl = await prompt("Base URL (e.g. https://api.example.com/v1): ");
  if (!baseUrl) { showStatus("Cancelled", "warning"); await pause(); return; }

  // Step 3: API type (OpenAI only)
  let apiType;
  if (type === "openai-compatible") {
    const apiTypeChoices = OPENAI_API_TYPES.map((t, i) => `  ${i + 1}. ${t}`).join("\n");
    console.log(`\nAPI Type:\n${apiTypeChoices}\n`);
    const apiTypeInput = await prompt("API Type (1/2, default 1): ");
    const apiTypeIdx = parseInt(apiTypeInput) - 1;
    apiType = OPENAI_API_TYPES[apiTypeIdx] || "chat";
  }

  showStatus("Creating provider node...", "info");
  const body = { name, prefix, baseUrl, type, ...(apiType && { apiType }) };
  const res = await api.createProviderNode(body);

  showStatus(res.success ? "✓ Provider created!" : `✗ Failed: ${res.error}`, res.success ? "success" : "error");
  await pause();
}

/**
 * Handle editing a custom provider node
 */
async function handleEditCustomNode(node) {
  clearScreen();
  console.log(`\n✏️  Edit ${node.name}\n`);
  console.log(`${COLORS.dim}Leave blank to keep current value${COLORS.reset}\n`);

  const name = await prompt(`Name (${node.name}): `);
  const baseUrl = await prompt(`Base URL (${node.baseUrl}): `);
  const prefix = await prompt(`Prefix (${node.prefix}): `);

  const updates = {};
  if (name && name.trim()) updates.name = name.trim();
  if (baseUrl && baseUrl.trim()) updates.baseUrl = baseUrl.trim();
  if (prefix && prefix.trim()) updates.prefix = prefix.trim();

  if (!Object.keys(updates).length) {
    showStatus("No changes", "warning"); await pause(); return;
  }

  showStatus("Updating...", "info");
  const res = await api.updateProviderNode(node.id, updates);
  if (res.success) {
    Object.assign(node, updates);
    showStatus("✓ Updated!", "success");
  } else {
    showStatus(`✗ Failed: ${res.error}`, "error");
  }
  await pause();
}

module.exports = { showProvidersMenu, loadProviderCatalog, buildProviderHeader };

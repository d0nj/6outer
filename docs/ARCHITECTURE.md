# 9Router Architecture

_Last updated: 2026-12-13_

## Executive summary

9Router is a local AI routing gateway and dashboard built on Next.js. It exposes one
OpenAI-compatible API surface (public `/v1/*`, rewritten to
`/api/v1/*` by `next.config.mjs`) plus a browser dashboard (UI under
`src/app/(dashboard)/dashboard/`, management APIs under `src/app/api/*`).

- One client request in the client's own format, routed to any upstream provider and
  streamed back in the client's format.
- Format translation through an OpenAI pivot, with direct translators for fragile exact
  format pairs.
- Model-combo fallback and per-provider multi-account fallback.
- OAuth and API-key provider connections, token refresh at dispatch time.
- Live model catalog: `/v1/models` merges the provider registry, stored connections,
  aliases, combos, and per-provider live resolvers.
- Local SQLite persistence for all state, usage history, and request logs.

Runtime shape: Next.js app routes (`src/app/api/*`) are the HTTP entry point;
`src/sse/*` is the app-side host layer; `open-sse/*` is the provider-agnostic
engine (chat core, translator, executors, provider registry). The same engine is also
used standalone.

## System context

```mermaid
flowchart LR
    CLI["CLI tools and SDKs"] --> API["Compatibility API /v1/*"]
    DASH["Browser dashboard"] --> MGMT["Management API /api/*"]
    API --> HOST["Host handlers src/sse"]
    HOST --> CORE["Engine open-sse"]
    MGMT --> DB[("SQLite data file")]
    HOST --> DB
    CORE --> DB
    CORE --> UP["Upstream provider APIs"]
```

Compatibility routes live under `src/app/api/v1/*` (chat completions, messages,
responses, models, embeddings, images, audio, video, search, web fetch,
systemone) and `src/app/api/v1beta/*` (Gemini-style models). Management domains under
`src/app/api/*` include auth, settings, providers, provider-nodes,
oauth, keys, combos, pricing, usage, tunnel, proxy-pools, mcp, and cli-tools.

## Request lifecycle

```mermaid
sequenceDiagram
    participant Client
    participant Route as /api/v1 route
    participant Host as src/sse host handler
    participant Core as open-sse chatCore
    participant Exec as Executor
    participant Up as Upstream
    Client->>Route: POST /v1/chat/completions
    Route->>Host: handleChat
    Host->>Host: API key, key access, combo expansion
    Host->>Host: select account credentials
    Host->>Core: handleChatCore
    Core->>Core: detect format, translate request
    Core->>Exec: execute
    Exec->>Up: upstream call
    Up-->>Exec: stream or JSON
    Exec-->>Core: response
    Core-->>Client: translated stream
    Core->>Core: record usage and request detail
```

1. **Route.** `/v1/*` rewrites to `/api/v1/*` (`next.config.mjs`); the chat route
   delegates to `handleChat` in `src/sse/handlers/chat.js`.
2. **Host handler.** `chat.js` parses the body, enforces the local API key when
   `requireApiKey` is set, applies per-key access control, answers bypass/warmup
   patterns, expands combos, then for a single model picks provider credentials,
   pre-refreshes the token, and calls the engine. Non-chat modalities have their own
   host handlers in `src/sse/handlers/` (embeddings, image/video generation, speech,
   transcription, search, web fetch, systemone).
3. **Engine core.** `handleChatCore` in `open-sse/handlers/chatCore.js` detects the
   source format (endpoint override first, then body shape), picks target format and
   transport, optionally passes the body through for native passthrough pairs,
   translates, applies final-body token savers (RTK compression, optional Headroom
   proxy, Caveman/Ponytail/custom-prompt injection, optional pxpipe), and dispatches to
   an executor. Cursor is special: RTK runs pre-translate because its translator
   rewrites tool-result shapes.
4. **Translator pivot.** `open-sse/translator/index.js` converts source → OpenAI →
   target, or uses a registered direct `source:target` translator when one exists.
   Translators self-register on import; every translator module must be imported by the
   registry entry.
5. **Executor.** `getExecutor(provider)` in `open-sse/executors/index.js` returns a
   specialized executor or `DefaultExecutor` for OpenAI-compatible upstreams. Executors
   own the upstream call, headers, and binary/protobuf framing that cannot round-trip
   through the translator.
6. **Response.** Streaming, non-streaming, and forced SSE-to-JSON replies are handled in
   `open-sse/handlers/chatCore/`; chunks are translated back by the same registry, usage
   is extracted during the stream, and the request detail is persisted.

Known formats (`open-sse/translator/formats.js`): openai, openai-responses, claude,
gemini, gemini-cli, vertex, antigravity, kiro, cursor, ollama, commandcode.

## Combo and account fallback

Two nested loops, both fail over before the request fails:

- **Account fallback (per provider).** The host keeps an excluded-account set and
  re-selects credentials until one succeeds. On failure, `markAccountUnavailable` (host
  auth service) applies the rules in `open-sse/services/accountFallback.js`: text/status
  rules decide whether the credential is at fault (`shouldFallback`) vs the request
  itself (`requestScoped`), and set the cooldown (exponential backoff for quota errors).
  Exhausted accounts return a 503-style unavailable response with the last error and
  retry hint.
- **Combo fallback (per model combo).** A combo name expands to an ordered model list
  handled by `open-sse/services/combo.js` (`handleComboChat`, plus a `fusion` strategy
  that fans out to a judge). Each member runs the full single-model path, account loop
  included; a combo-eligible failure rotates to the next member. Empty-stream peeking
  (`open-sse/services/emptyFailover.js`) can abandon a member whose 2xx stream carries
  no content. Strategy/stickiness come from settings (`comboStrategy`, per-combo
  `comboStrategies`, sticky round-robin limit).

The shared skeleton for non-chat hosted handlers is `src/sse/handlers/runHosted.js`
(`enforceApiKey`, `expandCombo`, `runCredentialLoop`), used by the embeddings, speech,
and transcription handlers; the chat handler keeps its own loop (combo fusion, capacity
adapters, quota-specific handling).

## OAuth and token refresh

Provider OAuth configuration is single-sourced from the registry.
`open-sse/providers/index.js` builds `PROVIDER_OAUTH` from the `oauth` block of each
`open-sse/providers/registry/{id}.js` entry (36 registry files declare one) and injects
`clientId`, `clientSecret`, `tokenUrl`, `startPlan` into each transport as
`OAUTH_INJECT_FIELDS`. Dashboard consumers spread these entries in
`src/lib/oauth/constants/oauth.js`; executors read the injected transport fields. Change
OAuth settings in the registry file, not in consumer code.

Flow, briefly: the dashboard starts a provider flow through
`src/app/api/oauth/[provider]/[action]/route.js` (plus provider-specific
import/auto-import routes under `src/app/api/oauth/`), the user completes authorization
or device sign-in, and tokens are stored as a provider connection. Refresh happens in
three places: a pre-dispatch check in the host handler, a 401/403 retry inside
`chatCore` (see Failure modes), and a background scheduler in
`src/sse/services/backgroundTokenRefresh.js`.

## Persistence

All state lives in one SQLite database through the layer in `src/lib/db/`.

- **File.** `DATA_DIR/db/data.sqlite` (`src/lib/db/paths.js`). `DATA_DIR` resolves from
  the environment, else the platform default in `src/lib/dataDir.js` (Windows
  `%APPDATA%/9router`, otherwise `~/.9router`). Docker sets `DATA_DIR=/app/data`.
- **Drivers.** `src/lib/db/driver.js` picks the first working adapter: Bun uses
  `bun:sqlite` then the pure-JS fallback; Node uses `better-sqlite3` (optional native
  dep), then built-in `node:sqlite` (≥22.5; `better-sqlite3` skipped on Node ≥24), then
  `sql.js`. Adapters live in `src/lib/db/adapters/`.
- **Schema.** `src/lib/db/schema.js` (`SCHEMA_VERSION` 2) declares `_meta`, `settings`,
  `providerConnections`, `providerNodes`, `proxyPools`, `apiKeys`, `combos`, `kv`,
  `usageHistory`, `usageDaily`, `requestDetails`. Several tables keep the flexible
  payload in a JSON `data` TEXT column next to indexed lookup columns; aliases, custom
  models, MITM aliases, pricing, and disabled models are scoped rows in `kv`. Per-entity
  logic lives in `src/lib/db/repos/` behind the barrel in `src/lib/db/index.js`;
  `src/lib/localDb.js` and `src/lib/usageDb.js` are compat shims re-exporting it.
- **Settings precedence: DB > env > default.** Settings are one JSON row; missing keys
  fill from `DEFAULT_SETTINGS` in `src/lib/db/repos/settingsRepo.js`. URL settings
  resolve via `resolveSettingUrl` in `open-sse/config/runtimeConfig.js`: non-empty DB
  value wins, then the env var, then the built-in default. Applies to `headroomUrl`
  (`HEADROOM_URL`, default `http://localhost:8787`) and `mitmRouterBaseUrl`
  (`MITM_ROUTER_BASE`, default `http://localhost:20128`).
- **Migrations and backup.** Boot runs versioned migrations (`src/lib/db/migrations/`,
  currently `001-initial`), then an additive sync adding any missing
  tables/columns/indexes from the schema. A one-time import loads legacy JSON state from
  `DATA_DIR` into a fresh DB, aborting cleanly (legacy files kept) on row-count
  mismatch. Before a schema-version change a lightweight backup goes to
  `DATA_DIR/db/backups/` (`src/lib/db/backup.js`): newest 3 kept, `requestDetails`
  excluded, restore is manual. Full export/import: `exportDb`/`importDb` in the DB
  barrel.

## Module map

| Area | Path | Role |
|---|---|---|
| HTTP entry | `src/app/api/v1/*`, `src/app/api/v1beta/*` | OpenAI-compatible and Gemini-style public APIs |
| Management | `src/app/api/*` | Dashboard APIs: auth, settings, providers, keys, combos, usage |
| Host layer | `src/sse/handlers/`, `src/sse/services/` | Per-modality handlers, credential/auth services, combo entry |
| Chat skeleton | `src/sse/handlers/runHosted.js` | Shared API-key/combo/credential loop for non-chat modalities |
| Engine core | `open-sse/handlers/chatCore.js`, `open-sse/handlers/chatCore/` | Format detect, translate, dispatch, refresh-retry, streaming |
| Translator | `open-sse/translator/` | Format registry, request/response pairs, pivot via OpenAI |
| Executors | `open-sse/executors/` | Per-provider upstream call; `default.js` for compatible APIs |
| Registry | `open-sse/providers/registry/{id}.js`, `open-sse/providers/index.js` | Transport, models, OAuth config per provider; builds provider maps |
| Live models | `open-sse/services/liveModelResolvers.js` | Per-provider live catalog fetchers used by `/v1/models` |
| Stream utils | `open-sse/utils/stream.js` | Canonical SSE stream creation, piping, disconnect handling |
| Persistence | `src/lib/db/` | SQLite adapters, schema, migrations, repositories |
| CLI launcher | `cli/` | Separate npm package; installs/starts the server, talks to its HTTP API |
| MITM proxy | `src/mitm/` | Separate MITM server process with per-tool handlers, cert/DNS handling |

Notes: `registry/index.js` is a generated static import list;
`open-sse/providers/index.js` derives provider/model/OAuth/media maps from the entries
and `open-sse/config/providers.js` re-exports them. `liveModelResolvers.js` maps
provider ids to async resolvers (codex, chatgpt, minimax, opencode, kiro, qoder,
qoder-cn, kimchi, github, clinepass, cline, grok-cli, cursor, zed, commandcode);
`/v1/models` calls `resolveLiveModels` so account-backed catalogs stay current.
`open-sse/utils/stream.js` is the single home for stream creation, SSE
parsing/formatting, tool-call-id repair, usage estimation, and the disconnect
controller; SSE constants live in `open-sse/utils/sseConstants.js` and are re-exported
by `stream.js`. The `cli/` package's connect flow lists models live from the running
server (`GET /v1/models`). `src/mitm/server.js` runs as its own process (Docker copies
`src/mitm/` + `node-forge` explicitly) and reads alias mappings via
`src/mitm/dbReader.js`.

## Deployment

Local development runs the Next.js app directly (`npm run dev`, port 20127 by default in
`package.json`). Production serves `custom-server.js`, which wraps the Next standalone
server, derives the client IP from the TCP socket, and strips attacker-controlled
forwarding headers.

Docker is the packaged deployment: the `Dockerfile` runner sets `PORT=20128`,
`HOSTNAME=0.0.0.0`, `DATA_DIR=/app/data`, exposes 20128, and starts `custom-server.js`.
`docker-compose.yml` runs `ghcr.io/d0nj/9router:latest` with the `9router-data` volume
at `/app/data`, so the SQLite file, backups, and generated secrets persist across
replacements.

Releases are batched, not per-push. Release Please (`.github/workflows/release.yml`,
`release-please-config.json`) maintains a release PR from Conventional Commits; merging
bumps root + CLI versions together, updates the changelog, and cuts the `vX.Y.Z` tag.
`.github/workflows/docker-publish.yml` builds two modes: tag `vX.Y.Z` (release)
validates the tag against both package versions, publishes `ghcr.io/d0nj/9router:X.Y.Z`,
smoke-tests `/api/health`, and does not move `:latest`; push to `master` (continuous)
publishes `ghcr.io/d0nj/9router:sha-<commit>`, smoke-tests, then promotes the verified
image to `:latest`.

## Failure modes

- **Account cooldown/rotation.** Fallback-eligible errors (rules in
  `open-sse/config/errorConfig.js`, evaluated by `open-sse/services/accountFallback.js`)
  cool the account down and rotate to the next credential, then across combo members,
  before the request fails. Request-scoped errors (bad shape, context overflow) do not
  penalize the credential.
- **Token refresh retry.** On upstream 401/403, `chatCore` calls `refreshWithRetry`
  around the executor's `refreshCredentials` (3 attempts,
  `open-sse/services/tokenRefresh.js`), mutates the rotated refresh token back between
  attempts, persists via the host callback, and retries once. If persistence fails, the
  retry is skipped.
- **Stream disconnects/stalls.** `createStreamController` aborts the upstream fetch
  shortly after client disconnect; disconnect-aware piping turns network resets/aborts
  into a graceful close (synthesized terminal frame where the client format needs one).
  A stall watchdog aborts when no upstream bytes arrive within `STREAM_STALL_TIMEOUT_MS`
  (default 360s). Missing usage metadata falls back to an estimate.

## Security boundaries

- **Dashboard auth.** `src/proxy.js` delegates to the dashboard guard; sessions are
  HS256 JWTs (24h) in the httpOnly `auth_token` cookie
  (`src/lib/auth/dashboardSession.js`), signed with `JWT_SECRET` or a generated secret
  file under `DATA_DIR` (mode 0600). Passwords are bcrypt-hashed in settings; the
  initial password comes from `INITIAL_PASSWORD`.
- **Local API keys.** Keys are `sk-{machineId}-{keyId}-{crc8}`; the CRC is HMAC-SHA256
  over machine id + key id keyed by `API_KEY_SECRET` (`src/shared/utils/apiKey.js`).
  Keys live in the `apiKeys` table and are enforced only when `requireApiKey` is on.
- **Secrets at rest.** Provider API keys/tokens are stored in the
  `providerConnections.data` JSON column inside the SQLite file; protect the `DATA_DIR`
  volume accordingly.
- **Environment secrets.** `INITIAL_PASSWORD` defaults to `123456` when unset and must
  be changed for any reachable deployment; set `JWT_SECRET`, `API_KEY_SECRET`, and
  `MACHINE_ID_SALT` explicitly. `.env.example` is the current env contract.

## Environment matrix (headline variables)

Only variables read by runtime code today; per-provider tuning variables exist beyond
this list.

| Group | Variables | Notes |
|---|---|---|
| Runtime | `DATA_DIR`, `PORT`, `HOSTNAME`, `NODE_ENV` | Storage root and listener; Docker defaults 20128 / `/app/data` |
| Auth | `JWT_SECRET`, `INITIAL_PASSWORD`, `API_KEY_SECRET`, `MACHINE_ID_SALT`, `AUTH_COOKIE_SECURE` | Session signing, first password, key HMAC, cookie Secure flag |
| URLs | `BASE_URL`, `NEXT_PUBLIC_BASE_URL`, `HEADROOM_URL`, `MITM_ROUTER_BASE`, `SEARXNG_URL` | Public base URL; DB URL settings fall back to env, then defaults |
| Proxy | `HTTP_PROXY`, `HTTPS_PROXY`, `ALL_PROXY`, `NO_PROXY` (+ lowercase) | Outbound proxy for upstream calls; per-connection proxies also exist |
| Timeouts | `STREAM_STALL_TIMEOUT_MS`, `STREAM_FIRST_CHUNK_TIMEOUT_MS`, `FETCH_CONNECT_TIMEOUT_MS`, `RESPONSES_JSON_IDLE_TIMEOUT_MS`, `FETCH_FRESH_RETRY` | Stream/fetch deadlines in `open-sse/config/runtimeConfig.js` |
| Ops | `ENABLE_REQUEST_LOGS`, `LOG_LEVEL`, `OBSERVABILITY_ENABLED` | Deep request logs, log verbosity, observability pipeline |

# 6outer — product context (inferred from owner brief)

Owner-directed redesign, 2026-12-13. Inferred, not interview-derived:
this file records assumptions the owner can correct.

- **Product:** local AI routing gateway + dashboard. One OpenAI-compatible
  endpoint (`/v1`) routing across 150+ providers with translation,
  combo/account fallback, OAuth+API-key connections, usage tracking.
- **User:** the operator running their own VPS box (OpenCode/Claude Code
  pointing at it). Not a public SaaS — no sign-up marketing needed.
- **Surface modes:** dashboard = Operate (scanability first); landing =
  Persuade-lite (operator self-serve, from GitHub).
- **Visual target:** Nous Research Portal — restrained dark theme,
  single accent, quiet type, generous whitespace, no chrome clutter.
- **Identity:** brand the app as 6outer everywhere user-facing (title,
  sidebar, landing). Data dir (`~/.9router`) unchanged for compat.
- **Constraints:** Next.js 16 App Router + Tailwind, standalone build,
  skeleton/placeholder loading states exist; no new deps for decoration.

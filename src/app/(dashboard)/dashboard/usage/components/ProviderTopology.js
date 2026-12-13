"use client";

import { useEffect, useMemo, useState } from "react";
import Card from "@/shared/components/Card";

const number = new Intl.NumberFormat();
const RECENT_MS = 15 * 60 * 1000;
const STATES = {
  active: { label: "In flight", ink: "text-success", line: "border-success/50", color: "var(--color-success)" },
  recent: { label: "Recent", ink: "text-primary", line: "border-primary/45", color: "var(--color-primary)" },
  idle: { label: "Idle", ink: "text-text-muted", line: "border-border", color: "var(--color-border-strong)" },
  disabled: { label: "Disabled", ink: "text-text-muted", line: "border-border", color: "var(--color-border-strong)" },
};
const STATE_ORDER = Object.keys(STATES);

function accountTotals(rows = {}) {
  const totals = new Map();
  for (const row of Object.values(rows)) {
    if (!row.connectionId) continue;
    const total = totals.get(row.connectionId) || { requests: 0 };
    total.requests += row.requests || 0;
    if (row.lastUsed && (!total.lastUsed || row.lastUsed > total.lastUsed)) total.lastUsed = row.lastUsed;
    totals.set(row.connectionId, total);
  }
  return totals;
}

function lastSeen(value) {
  if (!value) return "Not recorded";
  const time = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  if (!Number.isFinite(time.getTime())) return "Not recorded";
  return time.toLocaleString(undefined, value.length === 10
    ? { dateStyle: "medium" }
    : { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export default function ProviderTopology({ connections, byAccount, liveAccounts, pending, period }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const nodes = useMemo(() => {
    const volume = accountTotals(byAccount);
    const latest = accountTotals(liveAccounts);
    return (connections || []).map((connection) => {
      const { requests = 0, lastUsed } = volume.get(connection.id) || {};
      const historical = latest.get(connection.id)?.lastUsed;
      const seen = [lastUsed, historical].filter(Boolean).sort().at(-1);
      const inFlight = Object.values(pending?.[connection.id] || {}).reduce((n, value) => n + Math.max(0, value), 0);
      const age = seen?.length > 10 ? Math.max(0, now - Date.parse(seen)) : Infinity;
      const status = inFlight > 0 ? "active" : connection.isActive === false ? "disabled" : age <= RECENT_MS ? "recent" : "idle";
      return { ...connection, requests, seen, inFlight, status };
    }).sort((a, b) => STATE_ORDER.indexOf(a.status) - STATE_ORDER.indexOf(b.status)
      || b.requests - a.requests || a.name.localeCompare(b.name));
  }, [connections, byAccount, liveAccounts, pending, now]);

  const maxRequests = Math.max(1, ...nodes.map((node) => node.requests));
  const serving = nodes.filter((node) => node.status === "active").length;
  const recent = nodes.filter((node) => node.status === "recent").length;
  const lit = serving ? STATES.active : recent ? STATES.recent : STATES.idle;

  return (
    <Card padding="sm" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
        <div>
          <h2 className="text-base font-semibold text-text-main">Provider connections</h2>
          <p className="text-xs text-text-muted">Traffic routed to each configured connection</p>
        </div>
        {nodes.length > 0 && <span className="text-xs tabular-nums text-text-muted">{number.format(nodes.length)} configured</span>}
      </div>
      {connections === null ? (
        <p className="rounded-brand lg-inset px-4 py-8 text-sm text-text-muted">Loading connections…</p>
      ) : connections === false ? (
        <p className="rounded-brand lg-inset px-4 py-8 text-sm text-text-muted">Couldn’t load connections. Refresh the page to retry.</p>
      ) : nodes.length === 0 ? (
        <p className="rounded-brand lg-inset px-4 py-8 text-sm text-text-muted">Add a provider connection to see traffic routed here.</p>
      ) : (
        <div className="rounded-brand lg-inset p-3">
          <div className="flex w-fit items-center gap-2 rounded-brand border border-border bg-surface px-3 py-2 text-sm font-medium text-text-main">
            <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">hub</span>
            Router
            <span className="border-l border-border pl-2 text-xs font-normal text-text-muted">{pending === null ? "Live status unavailable" : `${number.format(serving)} serving now`}</span>
          </div>
          <ul className="max-h-[19rem] overflow-y-auto overscroll-contain pr-1" tabIndex={0} aria-label="Connections from the router">
            {nodes.map((node, index) => {
              const state = STATES[node.status];
              const weight = 1.4 + 2 * Math.sqrt(node.requests / maxRequests);
              return (
                <li key={node.id} className="relative min-w-0 pt-2 pl-8">
                  <svg className="pointer-events-none absolute inset-y-0 left-0 h-full w-8" viewBox="0 0 32 64" preserveAspectRatio="none" aria-hidden="true">
                    <path d={index === nodes.length - 1 ? "M12 0 V36" : "M12 0 V64"} stroke={lit.color} strokeOpacity=".65" fill="none" vectorEffect="non-scaling-stroke" />
                    <path d="M12 21 V28 Q12 36 20 36 H32" stroke={state.color} strokeWidth={weight}
                      strokeDasharray={node.status === "idle" || node.status === "disabled" ? "3 3" : undefined} fill="none" vectorEffect="non-scaling-stroke" />
                  </svg>
                  <div className={`relative min-w-0 rounded-brand border bg-surface px-2.5 py-2 ${state.line}`}>
                    <span className={`absolute top-1/2 -left-1 size-2 -translate-y-1/2 rounded-full border bg-surface ${state.ink} border-current`} aria-hidden="true" />
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <span className="min-w-0 wrap-anywhere text-sm font-semibold text-text-main">{node.name}</span>
                      <span className={`text-xs font-medium ${state.ink}`}>{state.label}{node.inFlight > 0 ? ` · ${number.format(node.inFlight)}` : ""}</span>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-xs text-text-muted">
                      <span className="min-w-0 wrap-anywhere">{node.providerName}</span>
                      <span className="tabular-nums">{number.format(node.requests)} requests</span>
                    </div>
                    <div className="text-xs text-text-muted" title={node.seen}>Last: {lastSeen(node.seen)}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
        <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="size-2 rounded-full bg-success" /> In flight</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="size-2 rounded-full bg-primary" /> Last 15 min</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="w-3 border-t border-dashed border-border-strong" /> Idle / disabled</span>
      </div>
      <p className="text-xs text-text-muted">Link width shows recorded requests ({period}). Older usage may only have a date. Requests without a connection ID aren’t shown.</p>
    </Card>
  );
}

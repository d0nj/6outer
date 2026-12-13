"use client";

import PropTypes from "prop-types";
import Card from "@/shared/components/Card";

const fmt = (n) => new Intl.NumberFormat().format(n || 0);
const currency = new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" });

function MetricCard({ label, value, note }) {
  return (
    <Card padding="none" className="flex flex-col gap-2 p-3 sm:p-4 last:col-span-full md:last:col-span-1">
      <span className="operator-label">{label}</span>
      <div className="min-w-0 @container">
        <span
          className="block wrap-anywhere text-[length:clamp(.875rem,calc(100cqw/var(--metric-width)),1.5rem)] leading-tight font-semibold tracking-tight text-text-main tabular-nums"
          style={{ "--metric-width": Math.max(1, Array.from(value).length * 0.63) }}
          title={value}
        >
          {value}
        </span>
      </div>
      {note && <span className="text-xs text-text-muted">{note}</span>}
    </Card>
  );
}

export default function OverviewCards({ stats }) {
  return (
    <div className="grid min-w-0 grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5 xl:gap-4">
      <MetricCard label="Total Requests" value={fmt(stats.totalRequests)} />
      <MetricCard label="Total Input Tokens" value={fmt(stats.totalPromptTokens)} />
      <MetricCard label="Cached Tokens" value={fmt(stats.totalCachedTokens)} />
      <MetricCard label="Output Tokens" value={fmt(stats.totalCompletionTokens)} />
      <MetricCard label="Est. Cost" value={`~${currency.format(stats.totalCost || 0)}`} note="Estimated, not actual billing" />
    </div>
  );
}

OverviewCards.propTypes = {
  stats: PropTypes.object.isRequired,
};

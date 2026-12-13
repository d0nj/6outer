"use client";

import PropTypes from "prop-types";
import Card from "@/shared/components/Card";

const fmt = (n) => new Intl.NumberFormat().format(n || 0);
const fmtCost = (n) => `$${(n || 0).toFixed(2)}`;

export default function OverviewCards({ stats }) {
  return (
    <div className="grid min-w-0 grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5 xl:gap-4">
      <Card className="flex min-w-0 flex-col gap-2 p-4 last:col-span-full md:last:col-span-1">
        <span className="operator-label">Total Requests</span>
        <span className="w-full whitespace-nowrap text-xl font-semibold tracking-tight text-text-main tabular-nums xl:text-2xl" title={fmt(stats.totalRequests)}>{fmt(stats.totalRequests)}</span>
      </Card>
      <Card className="flex min-w-0 flex-col gap-2 p-4 last:col-span-full md:last:col-span-1">
        <span className="operator-label">Total Input Tokens</span>
        <span className="w-full whitespace-nowrap text-xl font-semibold tracking-tight text-text-main tabular-nums xl:text-2xl" title={fmt(stats.totalPromptTokens)}>{fmt(stats.totalPromptTokens)}</span>
      </Card>
      <Card className="flex min-w-0 flex-col gap-2 p-4 last:col-span-full md:last:col-span-1">
        <span className="operator-label">Cached Tokens</span>
        <span className="w-full whitespace-nowrap text-xl font-semibold tracking-tight text-text-main tabular-nums xl:text-2xl" title={fmt(stats.totalCachedTokens)}>{fmt(stats.totalCachedTokens)}</span>
      </Card>
      <Card className="flex min-w-0 flex-col gap-2 p-4 last:col-span-full md:last:col-span-1">
        <span className="operator-label">Output Tokens</span>
        <span className="w-full whitespace-nowrap text-xl font-semibold tracking-tight text-text-main tabular-nums xl:text-2xl" title={fmt(stats.totalCompletionTokens)}>{fmt(stats.totalCompletionTokens)}</span>
      </Card>
      <Card className="flex min-w-0 flex-col gap-2 p-4 last:col-span-full md:last:col-span-1">
        <span className="operator-label">Est. Cost</span>
        <span className="w-full whitespace-nowrap text-xl font-semibold tracking-tight text-text-main tabular-nums xl:text-2xl" title={`~${fmtCost(stats.totalCost)}`}>~{fmtCost(stats.totalCost)}</span>
        <span className="text-xs text-text-muted">Estimated, not actual billing</span>
      </Card>
    </div>
  );
}

OverviewCards.propTypes = {
  stats: PropTypes.object.isRequired,
};

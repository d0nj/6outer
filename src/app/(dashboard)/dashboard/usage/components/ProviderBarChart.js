"use client";

import { useState, useMemo } from "react";
import PropTypes from "prop-types";
import Card from "@/shared/components/Card";
import { fmtCompactTokens } from "./tokenDisplay";

const COLORS = ["#6366f1", "#14b8a6", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#10b981", "#f97316"];

export default function ProviderBarChart({ byProvider }) {
  const [viewMode, setViewMode] = useState("tokens");

  const chartData = useMemo(() => {
    if (!byProvider) return [];
    return Object.entries(byProvider)
      .map(([id, data]) => ({
        name: id,
        tokens: (data.promptTokens || 0) + (data.completionTokens || 0),
        requests: data.requests || 0,
      }))
      .filter((d) => d[viewMode] > 0)
      .sort((a, b) => b[viewMode] - a[viewMode]);
  }, [byProvider, viewMode]);

  const fmt = viewMode === "tokens" ? fmtCompactTokens : String;
  const label = viewMode === "tokens" ? "Tokens" : "Requests";
  const maxValue = Math.max(0, ...chartData.map((d) => d[viewMode] || 0));
  const leftPad = 52;
  const rightPad = 8;
  const topPad = 8;
  const bottomPad = 22;
  const plotW = 600 - leftPad - rightPad;
  const plotH = 180 - topPad - bottomPad;
  const slotW = chartData.length ? plotW / chartData.length : 0;
  const barW = Math.min(48, slotW * 0.6);
  const xStep = Math.max(1, Math.ceil(chartData.length / 8));
  const yTicks = [0, maxValue / 2, maxValue];

  return (
    <Card className="flex min-w-0 flex-col gap-3 p-3 sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-text-muted uppercase tracking-wide">By Provider</span>
        <div className="grid grid-cols-2 items-center gap-1 rounded-full lg-inset p-1">
          <button
            type="button"
            aria-pressed={viewMode === "tokens"}
            onClick={() => setViewMode("tokens")}
            className={`px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors ${viewMode === "tokens" ? "bg-[#e56a4a] text-white shadow-sm" : "text-text-muted hover:text-text-main hover:bg-surface-2"}`}
          >
            Tokens
          </button>
          <button
            type="button"
            aria-pressed={viewMode === "requests"}
            onClick={() => setViewMode("requests")}
            className={`px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors ${viewMode === "requests" ? "bg-[#e56a4a] text-white shadow-sm" : "text-text-muted hover:text-text-main hover:bg-surface-2"}`}
          >
            Requests
          </button>
        </div>
      </div>

      {!chartData.length ? (
        <div className="h-44 flex items-center justify-center text-text-muted text-sm">No provider usage yet</div>
      ) : (
        <svg viewBox="0 0 600 180" width="100%" height={180} role="img" aria-label={`Usage by provider (${label})`}>
          {yTicks.map((tick, i) => (
            <line
              key={i}
              x1={leftPad}
              x2={600 - rightPad}
              y1={topPad + plotH - (maxValue > 0 ? (tick / maxValue) * plotH : 0)}
              y2={topPad + plotH - (maxValue > 0 ? (tick / maxValue) * plotH : 0)}
              stroke="var(--color-border)"
              strokeDasharray="3 3"
              strokeOpacity={0.6}
            />
          ))}
          {yTicks.map((tick, i) => (
            <text
              key={i}
              x={leftPad - 6}
              y={topPad + plotH - (maxValue > 0 ? (tick / maxValue) * plotH : 0)}
              textAnchor="end"
              dominantBaseline="middle"
              fontSize={10}
              fill="currentColor"
              fillOpacity={0.5}
            >
              {fmt(tick)}
            </text>
          ))}
          {chartData.map((d, i) => {
            const value = d[viewMode] || 0;
            const barH = maxValue > 0 ? (value / maxValue) * plotH : 0;
            const barX = leftPad + i * slotW + (slotW - barW) / 2;
            const barY = topPad + plotH - barH;
            return (
              <g key={i}>
                <rect x={barX} y={barY} width={barW} height={barH} rx={4} fill={COLORS[i % COLORS.length]} fillOpacity={0.85}>
                  <title>{`${d.name}: ${fmt(value)} ${label}`}</title>
                </rect>
                {(i % xStep === 0 || i === chartData.length - 1) && (
                  <text
                    x={barX + barW / 2}
                    y={180 - 6}
                    textAnchor={i === 0 ? "start" : i === chartData.length - 1 ? "end" : "middle"}
                    fontSize={10}
                    fill="currentColor"
                    fillOpacity={0.6}
                  >
                    {d.name.length > 10 ? d.name.slice(0, 10) + "…" : d.name}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      )}
    </Card>
  );
}

ProviderBarChart.propTypes = {
  byProvider: PropTypes.object,
};

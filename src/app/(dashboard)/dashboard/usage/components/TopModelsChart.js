"use client";

import { useState, useMemo } from "react";
import PropTypes from "prop-types";
import Card from "@/shared/components/Card";
import { fmtCompactTokens } from "./tokenDisplay";

const COLORS = ["#6366f1", "#14b8a6", "#f59e0b", "#ef4444", "#8b5cf6"];

const truncate = (s, max = 16) => (s && s.length > max ? s.slice(0, max) + "…" : s || "");

export default function TopModelsChart({ byModel }) {
  const [viewMode, setViewMode] = useState("tokens");

  const chartData = useMemo(() => {
    if (!byModel) return [];
    return Object.values(byModel)
      .map((data) => ({
        name: truncate(data.rawModel || "Unknown"),
        tokens: (data.promptTokens || 0) + (data.completionTokens || 0),
        requests: data.requests || 0,
      }))
      .filter((d) => d[viewMode] > 0)
      .sort((a, b) => b[viewMode] - a[viewMode])
      .slice(0, 5);
  }, [byModel, viewMode]);

  const fmt = viewMode === "tokens" ? fmtCompactTokens : String;
  const label = viewMode === "tokens" ? "Tokens" : "Requests";
  const maxValue = Math.max(0, ...chartData.map((d) => d[viewMode] || 0));
  const leftPad = 114;
  const rightPad = 60;
  const topPad = 6;
  const bottomPad = 20;
  const plotW = 600 - leftPad - rightPad;
  const plotH = 180 - topPad - bottomPad;
  const rowH = chartData.length ? plotH / chartData.length : 0;
  const barH = Math.min(28, rowH * 0.6);
  const xTicks = [0, maxValue / 2, maxValue];

  return (
    <Card className="flex min-w-0 flex-col gap-3 p-3 sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-text-muted uppercase tracking-wide">Top Models</span>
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
        <div className="h-44 flex items-center justify-center text-text-muted text-sm">No model usage yet</div>
      ) : (
        <svg viewBox="0 0 600 180" width="100%" height={180} role="img" aria-label={`Top models by ${label}`}>
          {xTicks.map((tick, i) => (
            <line
              key={i}
              x1={leftPad + (maxValue > 0 ? (tick / maxValue) * plotW : 0)}
              x2={leftPad + (maxValue > 0 ? (tick / maxValue) * plotW : 0)}
              y1={topPad}
              y2={topPad + plotH}
              stroke="var(--color-border)"
              strokeDasharray="3 3"
              strokeOpacity={0.6}
            />
          ))}
          {chartData.map((d, i) => {
            const value = d[viewMode] || 0;
            const barW = maxValue > 0 ? (value / maxValue) * plotW : 0;
            const barY = topPad + i * rowH + (rowH - barH) / 2;
            const centerY = barY + barH / 2;
            return (
              <g key={i}>
                <text x={leftPad - 6} y={centerY} textAnchor="end" dominantBaseline="middle" fontSize={10} fill="currentColor" fillOpacity={0.7}>
                  {d.name}
                </text>
                <rect x={leftPad} y={barY} width={barW} height={barH} rx={4} fill={COLORS[i % COLORS.length]} fillOpacity={0.85}>
                  <title>{`${d.name}: ${fmt(value)} ${label}`}</title>
                </rect>
                <text x={leftPad + barW + 4} y={centerY} dominantBaseline="middle" fontSize={10} fill="currentColor" fillOpacity={0.7}>
                  {fmt(value)}
                </text>
              </g>
            );
          })}
          {xTicks.map((tick, i) => (
            <text
              key={i}
              x={leftPad + (maxValue > 0 ? (tick / maxValue) * plotW : 0)}
              y={180 - 4}
              textAnchor={i === 0 ? "start" : i === xTicks.length - 1 ? "end" : "middle"}
              fontSize={10}
              fill="currentColor"
              fillOpacity={0.5}
            >
              {fmt(tick)}
            </text>
          ))}
        </svg>
      )}
    </Card>
  );
}

TopModelsChart.propTypes = {
  byModel: PropTypes.object,
};

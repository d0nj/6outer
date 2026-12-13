"use client";

import { useState, useEffect, useCallback } from "react";
import PropTypes from "prop-types";
import Card from "@/shared/components/Card";
import { fmtCompactTokens } from "./tokenDisplay";

const fmtCost = (n) => `$${(n || 0).toFixed(4)}`;
const fmtRequests = (n) => String(n || 0);

const VIEW_MODES = [
  { value: "tokens", label: "Tokens" },
  { value: "requests", label: "Requests" },
  { value: "cost", label: "Cost" },
];

const VIEW_CONFIG = {
  tokens:   { dataKey: "tokens",   color: "#6366f1", gradId: "gradTokens",   formatter: fmtCompactTokens, label: "Tokens" },
  requests: { dataKey: "requests", color: "#14b8a6", gradId: "gradRequests", formatter: fmtRequests, label: "Requests" },
  cost:     { dataKey: "cost",     color: "#f59e0b", gradId: "gradCost",     formatter: fmtCost,     label: "Cost" },
};

export default function UsageChart({ period = "7d" }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("tokens");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/usage/chart?period=${period}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (e) {
      console.error("Failed to fetch chart data:", e);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const cfg = VIEW_CONFIG[viewMode];
  const hasData = data.some((d) => (d[cfg.dataKey] || 0) > 0);
  const values = data.map((d) => d[cfg.dataKey] || 0);
  const maxValue = Math.max(0, ...values);
  const leftPad = 52;
  const rightPad = 8;
  const topPad = 8;
  const bottomPad = 22;
  const plotW = 600 - leftPad - rightPad;
  const plotH = 220 - topPad - bottomPad;
  const roundCoord = (n) => Math.round(n * 10) / 10;
  const pointX = (i) => roundCoord(values.length <= 1 ? leftPad + plotW / 2 : leftPad + (plotW * i) / (values.length - 1));
  const pointY = (v) => roundCoord(topPad + plotH - (maxValue > 0 ? (v / maxValue) * plotH : 0));
  const linePath = values.map((v, i) => `${i === 0 ? "M" : "L"}${pointX(i)},${pointY(v)}`).join(" ");
  const areaPath = values.length ? `${linePath} L${pointX(values.length - 1)},${topPad + plotH} L${pointX(0)},${topPad + plotH} Z` : "";
  const xStep = Math.max(1, Math.ceil(values.length / 7));
  const yTicks = [0, maxValue / 2, maxValue];

  return (
    <Card className="flex min-w-0 flex-col gap-3 p-3 sm:p-4">
      <div
        className="grid w-full items-center gap-1 rounded-full lg-inset p-1 sm:w-auto sm:self-start"
        style={{ gridTemplateColumns: `repeat(${VIEW_MODES.length}, minmax(0, 1fr))` }}
      >
        {VIEW_MODES.map((m) => (
          <button
            key={m.value}
            type="button"
            aria-pressed={viewMode === m.value}
            onClick={() => setViewMode(m.value)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${viewMode === m.value ? "bg-[#e56a4a] text-white shadow-sm" : "text-text-muted hover:text-text-main hover:bg-surface-2"}`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-48 flex items-center justify-center text-text-muted text-sm">Loading...</div>
      ) : !hasData ? (
        <div className="h-48 flex items-center justify-center text-text-muted text-sm">No data for this period</div>
      ) : (
        <svg viewBox="0 0 600 220" width="100%" height={220} role="img" aria-label={cfg.label}>
          <defs>
            <linearGradient id="gradTokens" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradRequests" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradCost" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
            </linearGradient>
          </defs>
          {yTicks.map((tick, i) => (
            <line
              key={i}
              x1={leftPad}
              x2={600 - rightPad}
              y1={pointY(tick)}
              y2={pointY(tick)}
              stroke="var(--color-border)"
              strokeDasharray="3 3"
              strokeOpacity={0.6}
            />
          ))}
          {yTicks.map((tick, i) => (
            <text key={i} x={leftPad - 6} y={pointY(tick)} textAnchor="end" dominantBaseline="middle" fontSize={10} fill="currentColor" fillOpacity={0.5}>
              {cfg.formatter(tick)}
            </text>
          ))}
          {data.map((d, i) => (i % xStep === 0 || i === data.length - 1) ? (
            <text
              key={i}
              x={pointX(i)}
              y={220 - 6}
              textAnchor={i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"}
              fontSize={10}
              fill="currentColor"
              fillOpacity={0.5}
            >
              {d.label}
            </text>
          ) : null)}
          {areaPath && <path d={areaPath} fill={`url(#${cfg.gradId})`} stroke="none" />}
          {linePath && <path d={linePath} fill="none" stroke={cfg.color} strokeWidth={2} />}
          {values.length > 1 && values.map((v, i) => (
            <circle key={i} cx={pointX(i)} cy={pointY(v)} r={3} fill={cfg.color}>
              <title>{`${data[i].label}: ${cfg.formatter(v)} ${cfg.label}`}</title>
            </circle>
          ))}
          {values.length === 1 && (
            <circle cx={pointX(0)} cy={pointY(values[0])} r={4} fill={cfg.color}>
              <title>{`${data[0].label}: ${cfg.formatter(values[0])} ${cfg.label}`}</title>
            </circle>
          )}
        </svg>
      )}
    </Card>
  );
}

UsageChart.propTypes = {
  period: PropTypes.string,
};

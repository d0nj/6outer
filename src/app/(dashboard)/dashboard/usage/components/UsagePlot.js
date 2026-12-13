"use client";

import { useEffect, useRef, useState } from "react";
import Card from "@/shared/components/Card";

const exactNumber = new Intl.NumberFormat();
const exactDollars = new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 20 });
const compact = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });
const compactDollars = new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const AXIS = "var(--color-text-muted)";
const GRID = "var(--color-border)";
const INK = "var(--color-text-main)";

export const METRICS = {
  tokens: { label: "Tokens", color: "var(--color-primary)" },
  requests: { label: "Requests", color: "var(--color-success)" },
  cost: { label: "Est. cost", color: "var(--color-warning)" },
};

function exact(value, metric) {
  return metric === "cost" ? exactDollars.format(value) : exactNumber.format(value);
}

function axisValue(value, metric) {
  if (metric !== "cost") return compact.format(value);
  return value > 0 && value < 0.01 ? exactDollars.format(Number(value.toPrecision(2))) : compactDollars.format(value);
}

function scale(values, intervals, isCount) {
  const max = values.reduce((result, value) => Math.max(result, value), 0);
  const raw = (max || 1) / intervals;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = Math.max(isCount ? 1 : 0, ([1, 2, 2.5, 5, 10].find((n) => n >= raw / power) || 10) * power);
  const count = Math.ceil(max / step) || 1;
  return { ceiling: count * step, ticks: Array.from({ length: count + 1 }, (_, i) => i * step) };
}

function usePlotWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const resize = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    resize.observe(element);
    return () => resize.disconnect();
  }, []);
  return [ref, width];
}

function shortLabel(label, width) {
  const limit = Math.max(3, Math.floor(width / 7));
  const chars = Array.from(label);
  return chars.length <= limit ? label : `${chars.slice(0, limit - 1).join("")}…`;
}

export function ChartCard({ title, subtitle, metric, setMetric, metrics, children }) {
  return (
    <Card padding="sm" className="flex flex-col gap-4">
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <h2 className="text-base font-semibold text-text-main">{title}</h2>
          <p className="text-xs text-text-muted">{subtitle}</p>
        </div>
        <div className="inline-flex max-w-full flex-wrap gap-1 rounded-brand lg-inset p-1" role="group" aria-label={`${title} metric`}>
          {metrics.map((key) => (
            <button key={key} type="button" aria-pressed={key === metric} onClick={() => setMetric(key)}
              className={`rounded-brand px-2 py-1 text-xs font-medium ${key === metric ? "lg-segment-active" : "text-text-muted hover:bg-surface-2 hover:text-text-main"}`}>
              {METRICS[key].label}
            </button>
          ))}
        </div>
      </header>
      {children}
    </Card>
  );
}

export function ChartMessage({ children, loading = false }) {
  return (
    <div role="status" className="grid min-h-48 flex-1 place-items-center rounded-brand lg-inset px-4 py-8 text-center text-sm text-text-muted">
      {loading ? <span className="motion-safe:animate-pulse">{children}</span> : children}
    </div>
  );
}

export function UsagePlot({ points, metric, label, bucket, type = "trend" }) {
  const [ref, width] = usePlotWidth();
  const [selection, setSelection] = useState(null);
  const trend = type === "trend";
  const { color, label: metricLabel } = METRICS[metric];
  const hovered = points[selection ?? -1];
  const { ceiling, ticks } = scale(points.map(({ value }) => value), trend ? 4 : width < 320 ? 2 : 4, metric !== "cost");
  const left = trend
    ? Math.max(44, ...ticks.map((tick) => axisValue(tick, metric).length * 7 + 10))
    : Math.min(148, Math.max(76, Math.floor(width * 0.34)));
  const right = 18;
  const top = trend ? 15 : 5;
  const bottom = trend ? 42 : 34;
  const height = trend ? (width >= 480 ? 334 : 252) : top + Math.max(5, points.length) * 33 + bottom;
  const plotWidth = Math.max(1, width - left - right);
  const plotHeight = height - top - bottom;
  const base = height - bottom;
  const slot = trend ? plotWidth / Math.max(1, points.length - 1) : plotHeight / Math.max(5, points.length);
  const trendX = (i) => points.length === 1 ? left + plotWidth / 2 : left + slot * i;
  const trendY = (value) => base - plotHeight * value / ceiling;
  const barY = (i) => top + (i + 0.5) * slot;
  const activeX = trend ? trendX(selection) : left;
  const activeY = trend ? trendY(hovered?.value || 0) : barY(selection);
  const line = trend && width > 0 ? points.map(({ value }, i) => `${i === 0 ? "M" : "L"}${trendX(i)},${trendY(value)}`).join(" ") : "";
  const xLabels = Math.min(points.length, Math.max(2, Math.floor(plotWidth / 66) + 1));
  const shown = new Set(Array.from({ length: xLabels }, (_, i) => xLabels === 1 ? 0 : Math.round(i * (points.length - 1) / (xLabels - 1))));
  const tooltipWidth = Math.min(215, width - 12);
  const tooltipLeft = activeX + tooltipWidth + 13 < width ? activeX + 12 : Math.max(6, activeX - tooltipWidth - 12);

  function handleKey(event) {
    if (event.key === "Escape") { setSelection(null); return; }
    const index = selection ?? -1;
    const next = {
      ArrowRight: index + 1, ArrowDown: index + 1,
      ArrowLeft: index < 0 ? points.length - 1 : index - 1,
      ArrowUp: index < 0 ? points.length - 1 : index - 1,
      Home: 0, End: points.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setSelection(Math.min(points.length - 1, Math.max(0, next)));
  }

  function handlePointer(event) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    if (y < top - 3 || y > base + (trend ? 4 : 0) || (trend && (x < left - 8 || x > left + plotWidth + 8))) {
      setSelection(null);
      return;
    }
    const index = trend ? Math.round((x - left) / slot) : Math.floor((y - top) / slot);
    setSelection(trend ? Math.max(0, Math.min(points.length - 1, index)) : index >= 0 && index < points.length ? index : null);
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-text-muted">
        <span className="inline-flex items-center gap-2"><span className="inline-block h-0.5 w-4 rounded" style={{ background: color }} aria-hidden="true" />{metricLabel}</span>
        <span className="text-xs">{trend ? bucket : `${points.length} shown`}</span>
      </div>
      <div ref={ref} className="relative min-w-0 rounded-brand" style={{ minHeight: height }}
        tabIndex={0} role="group" aria-label={`${label} by ${metricLabel.toLowerCase()}. Use arrow keys to inspect values.`}
        onKeyDown={handleKey} onBlur={() => setSelection(null)} onPointerLeave={() => setSelection(null)}>
        {width > 0 && (
          <svg width={width} height={height} className="block" aria-hidden="true" onPointerMove={handlePointer} onPointerDown={handlePointer}>
            {ticks.map((tick) => {
              const p = trend ? trendY(tick) : left + plotWidth * tick / ceiling;
              return (
                <g key={tick}>
                  <line x1={trend ? left : p} x2={trend ? width - right : p} y1={trend ? p : top} y2={trend ? p : base} stroke={GRID} strokeDasharray={tick === 0 ? undefined : "3 3"} />
                  <text x={trend ? left - 8 : p} y={trend ? p + 4 : base + 14} textAnchor={trend ? "end" : "middle"} fontSize="11" fill={AXIS} className="tabular-nums">{axisValue(tick, metric)}</text>
                </g>
              );
            })}
            {trend ? (
              <>
                {points.length > 1 && <path d={`${line} L${trendX(points.length - 1)},${base} H${trendX(0)} Z`} fill={color} fillOpacity=".11" />}
                <path d={line} stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" fill="none" />
                {points.length <= 14 && points.map((point, i) => <circle key={i} cx={trendX(i)} cy={trendY(point.value)} r={points.length === 1 ? 4 : 2.5} fill={color} />)}
                {points.map((point, i) => shown.has(i) && (
                  <text key={i} x={trendX(i)} y={base + 16} textAnchor={points.length === 1 ? "middle" : i === 0 ? "start" : i === points.length - 1 ? "end" : "middle"} fontSize="11" fill={AXIS}>{point.name}</text>
                ))}
                {hovered && <>
                  <line x1={activeX} x2={activeX} y1={top} y2={base} stroke={color} strokeOpacity=".7" strokeDasharray="4 4" />
                  <circle cx={activeX} cy={activeY} r="4.5" fill={color} stroke="var(--color-surface)" strokeWidth="2" />
                </>}
              </>
            ) : points.map((point, i) => {
              const length = plotWidth * point.value / ceiling;
              const y = barY(i);
              return (
                <g key={point.id}>
                  {selection === i && <rect y={y - slot / 2 + 1} width={width} height={slot - 2} rx="4" fill={color} fillOpacity=".09" />}
                  <text x={0} y={y + 4} fontSize="11" fill={selection === i ? INK : AXIS}>{shortLabel(point.name, left - 8)}</text>
                  <rect x={left} y={y - 6} width={length} height="12" rx="2" fill={color} opacity={selection === null || selection === i ? ".93" : ".46"} />
                </g>
              );
            })}
            <text x={left + plotWidth / 2} y={height - 3} textAnchor="middle" fontSize="11" fill={AXIS}>{trend ? "Time" : metricLabel}</text>
          </svg>
        )}
        {width > 0 && hovered && (
          <div role="tooltip" className="pointer-events-none absolute z-10 rounded-brand border border-border-strong bg-surface px-3 py-2 text-xs shadow-md"
            style={{ left: tooltipLeft, top: Math.max(4, Math.min(height - 78, activeY - 52)), width: tooltipWidth }}>
            <div className="wrap-anywhere font-medium text-text-main">{hovered.name}</div>
            {hovered.detail && <div className="wrap-anywhere text-text-muted">{hovered.detail}</div>}
            <div className="mt-1 flex flex-wrap justify-between gap-x-2 text-text-muted">
              <span>{metricLabel}</span><span className="font-semibold tabular-nums text-text-main">{exact(hovered.value, metric)}</span>
            </div>
          </div>
        )}
        <span className="sr-only" aria-live="polite">{hovered && `${hovered.name}, ${hovered.detail ? `${hovered.detail}, ` : ""}${exact(hovered.value, metric)} ${metricLabel.toLowerCase()}`}</span>
      </div>
    </div>
  );
}

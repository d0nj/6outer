"use client";

import { useEffect, useState } from "react";
import { ChartCard, ChartMessage, UsagePlot } from "./UsagePlot";

const METRICS = ["tokens", "requests", "cost"];

export default function UsageChart({ period = "7d" }) {
  const [result, setResult] = useState(null);
  const [metric, setMetric] = useState("tokens");
  const [retry, setRetry] = useState(0);
  const hourly = period === "today" || period === "24h";

  useEffect(() => {
    let controller;
    async function refresh(initial = false) {
      if (!initial && document.hidden) return;
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      try {
        const response = await fetch(`/api/usage/chart?period=${period}`, { signal });
        if (!response.ok) throw new Error("Usage chart unavailable");
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error("Usage chart unavailable");
        if (!signal.aborted) setResult({ period, data });
      } catch {
        if (!signal.aborted) setResult((previous) => initial || previous?.period !== period ? { period, error: true } : previous);
      }
    }
    refresh(true);
    const timer = setInterval(refresh, 30_000);
    return () => {
      clearInterval(timer);
      controller?.abort();
    };
  }, [period, retry]);

  const points = (result?.data || []).map((row) => ({ name: row.label, value: Number(row[metric]) || 0 }));
  const loading = result?.period !== period;
  return (
    <ChartCard title="Usage over time" subtitle="Input and output tokens, requests, and estimated cost" metric={metric} setMetric={setMetric} metrics={METRICS}>
      {loading ? <ChartMessage loading>Loading usage…</ChartMessage>
        : result.error ? <ChartMessage><div>Couldn’t load usage. <button className="text-primary underline underline-offset-2" onClick={() => setRetry((n) => n + 1)}>Retry</button></div></ChartMessage>
        : points.some((point) => point.value > 0) ? (
          <UsagePlot key={`${period}:${metric}`} points={points} metric={metric} label="Usage over time" bucket={hourly ? "Hourly · server time" : "Daily · server time"} />
        ) : <ChartMessage>No {metric === "cost" ? "estimated cost" : metric} recorded for this period.</ChartMessage>}
    </ChartCard>
  );
}
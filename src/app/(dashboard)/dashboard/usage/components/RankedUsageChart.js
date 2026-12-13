"use client";

import { useState } from "react";
import { ChartCard, ChartMessage, UsagePlot } from "./UsagePlot";

const METRICS = ["tokens", "requests"];

export default function RankedUsageChart({ title, category, entries, limit }) {
  const [metric, setMetric] = useState("tokens");
  const ranked = entries.map(({ id, name, detail, data }) => ({
    id, name, detail,
    value: metric === "requests" ? data.requests || 0 : (data.promptTokens || 0) + (data.completionTokens || 0),
  })).filter(({ value }) => value > 0).sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
  const points = limit ? ranked.slice(0, limit) : ranked;
  const subtitle = limit ? `Top ${limit} by selected metric` : "Ranked by selected metric";

  return (
    <ChartCard title={title} subtitle={subtitle} metric={metric} setMetric={setMetric} metrics={METRICS}>
      {points.length ? <UsagePlot key={metric} type="rank" points={points} metric={metric} label={title} />
        : <ChartMessage>No {category} {metric} recorded for this period.</ChartMessage>}
    </ChartCard>
  );
}
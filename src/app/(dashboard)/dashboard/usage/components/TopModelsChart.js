"use client";

import RankedUsageChart from "./RankedUsageChart";

export default function TopModelsChart({ byModel }) {
  const entries = Object.entries(byModel || {}).map(([id, data]) => ({
    id, name: data.rawModel || "Unknown model", detail: data.provider, data,
  }));
  return <RankedUsageChart title="Top models" category="model" entries={entries} limit={5} />;
}
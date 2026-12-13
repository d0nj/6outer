"use client";

import { AI_PROVIDERS } from "@/shared/constants/providers";
import RankedUsageChart from "./RankedUsageChart";

export default function ProviderBarChart({ byProvider, connections }) {
  const names = new Map((connections || []).map(({ provider, providerName }) => [provider, providerName]));
  const entries = Object.entries(byProvider || {}).map(([id, data]) => ({
    id, name: names.get(id) || AI_PROVIDERS[id]?.name || id || "Unknown provider", data,
  }));
  return <RankedUsageChart title="By provider" category="provider" entries={entries} />;
}
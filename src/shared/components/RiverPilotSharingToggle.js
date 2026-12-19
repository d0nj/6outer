"use client";

import { useEffect, useRef, useState } from "react";
import Toggle from "@/shared/components/Toggle";

export function RiverPilotSharingToggle({ connection }) {
  const [offer, setOffer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [changed, setChanged] = useState(false);
  const savingRef = useRef(false);

  useEffect(() => {
    let current = true;
    fetch(`/api/river-pilot/connections/${encodeURIComponent(connection.id)}/sharing`, { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not read data sharing");
        return data.offer;
      })
      .then((currentOffer) => {
        if (current) setOffer(currentOffer);
      })
      .catch((loadError) => {
        if (current) setError(loadError.message);
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [connection.id]);

  const save = async (enabled) => {
    if (savingRef.current || loading || !offer) return;
    savingRef.current = true;
    setSaving(true);
    setError("");
    setChanged(false);
    try {
      const response = await fetch(`/api/river-pilot/connections/${encodeURIComponent(connection.id)}/sharing`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled,
          version: offer.version,
          ...(offer.epoch !== undefined ? { epoch: offer.epoch } : {}),
          ...(offer.subject !== undefined ? { subject: offer.subject } : {}),
        }),
      });
      const data = await response.json();
      if (!response.ok && !data.changed) throw new Error(data.error || "Your choice was not saved. Try again.");
      if (data.offer) setOffer(data.offer);
      if (data.changed) setChanged(true);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <section aria-label="River Pilot data sharing" className="rounded-lg border border-border bg-sidebar/40 p-4" aria-busy={loading || saving}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold">{offer?.title || "Data sharing"}</h3>
          {offer?.promotion?.text && <p className="mt-1 text-xs text-text-muted">{offer.promotion.text}</p>}
        </div>
        <Toggle
          checked={offer?.enabled === true}
          disabled={loading || saving || !offer || (!offer.offered && !offer.enabled)}
          onChange={save}
          ariaLabel={offer?.title || "Data sharing"}
          className="shrink-0"
        />
      </div>
      {loading ? (
        <p role="status" className="mt-3 text-sm text-text-muted">Reading River's current data-sharing agreement…</p>
      ) : offer ? (
        <>
          {offer.disclosure && <p className="mt-3 whitespace-pre-wrap text-sm text-text-muted">{offer.disclosure}</p>}
          {offer.policy_url && (
            <a href={offer.policy_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-primary hover:underline">
              Read River's privacy policy
            </a>
          )}
          <p className="mt-2 text-xs text-text-muted">Sharing {offer.enabled ? "enabled" : "disabled"} for this account.</p>
        </>
      ) : (
        <p className="mt-3 text-sm text-text-muted">Data sharing is unavailable.</p>
      )}
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
      {changed && <p role="status" className="mt-3 text-sm text-amber-600">River changed this agreement. Review the current terms before choosing again.</p>}
    </section>
  );
}

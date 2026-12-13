"use client";

import { useCopyToClipboard } from "@/shared/hooks/useCopyToClipboard";

const sourceCheckout = "git clone https://github.com/d0nj/6outer.git\ncd 6outer";

export default function GetStarted() {
  const { copied, copy } = useCopyToClipboard();

  return (
    <section className="landing-section" id="get-started" aria-labelledby="start-title">
      <div className="landing-wrap grid items-center gap-8 lg:grid-cols-[.85fr_1.15fr] lg:gap-16">
        <div>
          <p className="eyebrow mb-4"><span aria-hidden="true" className="eyebrow-marker" />03 · Get started</p>
          <h2 id="start-title" className="display-section text-wrap">Run your own gateway</h2>
          <p className="mt-4 max-w-[46ch] text-text-muted">Deploy from GitHub, connect your providers in the dashboard, then update your client’s base URL.</p>
          <a className="portal-action portal-action-primary mt-7" href="https://github.com/d0nj/6outer/blob/master/DOCKER.md">
            Docker setup <span className="material-symbols-outlined text-base" aria-hidden="true">north_east</span>
          </a>
        </div>
        <div className="min-w-0 border border-border bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3">
            <p className="eyebrow"><span aria-hidden="true" className="eyebrow-marker" />Source checkout</p>
            <button type="button" className="eyebrow rounded-brand hover:text-text-main" onClick={() => copy(sourceCheckout)}>
              <span aria-live="polite">{copied ? "Copied" : "Copy commands"}</span>
            </button>
          </div>
          <pre className="whitespace-pre-wrap wrap-anywhere px-5 py-6 font-mono text-xs leading-loose text-text-muted sm:text-sm"><code>{sourceCheckout}</code></pre>
        </div>
      </div>
    </section>
  );
}

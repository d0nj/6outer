import FlowAnimation from "./FlowAnimation";

export default function HeroSection() {
  return (
    <section aria-labelledby="landing-title" className="landing-wrap grid items-center gap-12 py-12 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:py-24">
      <div className="min-w-0">
        <p className="eyebrow mb-6"><span aria-hidden="true" className="eyebrow-marker" />Self-hosted AI gateway</p>
        <h1 id="landing-title" className="display-title">One endpoint.<br />Many providers<span className="text-primary">.</span></h1>
        <p className="mt-6 max-w-[43ch] text-base leading-relaxed text-text-muted sm:text-lg">
          Point Claude Code, Codex, or your own client at 6outer. Connect providers, set up fallbacks, and see usage from one dashboard on your own server.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a className="portal-action portal-action-primary" href="#get-started">
            Get started <span className="material-symbols-outlined text-base" aria-hidden="true">south</span>
          </a>
          <a className="portal-action" href="https://github.com/d0nj/6outer">
            View on GitHub <span className="material-symbols-outlined text-base" aria-hidden="true">north_east</span>
          </a>
        </div>
      </div>
      <FlowAnimation />
    </section>
  );
}

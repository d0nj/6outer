const features = [
  { icon: "link", title: "Unified endpoint", description: "Use one OpenAI-compatible base URL across providers and clients." },
  { icon: "layers", title: "Model fallbacks", description: "Group models into combos so another route can handle a request when the first fails." },
  { icon: "key", title: "OAuth and API keys", description: "Manage provider credentials from the same dashboard." },
  { icon: "monitoring", title: "Usage tracking", description: "Track requests, token counts, and costs by model or provider." },
];

export default function Features() {
  return (
    <section className="landing-section bg-bg-alt" id="features" aria-labelledby="features-title">
      <div className="landing-wrap">
        <p className="eyebrow mb-4"><span aria-hidden="true" className="eyebrow-marker" />02 · Features</p>
        <h2 id="features-title" className="display-section text-wrap">What you can control</h2>
        <div className="mt-8 grid gap-px border border-border bg-border sm:grid-cols-2 lg:mt-10 lg:grid-cols-4">
          {features.map(({ icon, title, description }) => (
            <article className="bg-surface p-7" key={title}>
              <span className="material-symbols-outlined mb-8 text-[32px] text-primary" aria-hidden="true">{icon}</span>
              <h3 className="text-lg font-medium">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

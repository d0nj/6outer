const steps = [
  ["Send a request", "Point your CLI or SDK at the gateway’s OpenAI-compatible base URL."],
  ["Choose a route", "6outer translates the request for the selected provider. Model combos define where to fall back when a request fails."],
  ["Get a response", "The provider returns the result through the same endpoint. Inspect requests and usage in the dashboard."],
];

export default function HowItWorks() {
  return (
    <section className="landing-section" id="how-it-works" aria-labelledby="flow-title">
      <div className="landing-wrap grid gap-9 lg:grid-cols-[.85fr_1.15fr] lg:gap-16">
        <div>
          <p className="eyebrow mb-4"><span aria-hidden="true" className="eyebrow-marker" />01 · How it works</p>
          <h2 id="flow-title" className="display-section max-w-[13ch]">From client to model</h2>
        </div>
        <ol className="border-b border-border">
          {steps.map(([title, description], index) => (
            <li key={title} className="grid grid-cols-[2.5rem_1fr] gap-3 border-t border-border py-5 sm:grid-cols-[3.5rem_1fr]">
              <span aria-hidden="true" className="eyebrow text-primary">/0{index + 1}</span>
              <div>
                <h3 className="text-lg font-medium">{title}</h3>
                <p className="mt-1 max-w-[62ch] text-sm leading-relaxed text-text-muted">{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

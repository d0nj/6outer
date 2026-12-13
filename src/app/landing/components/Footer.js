export default function Footer() {
  return (
    <footer className="border-t border-border bg-sidebar">
      <div className="landing-wrap flex flex-col gap-7 py-8 sm:flex-row sm:items-end sm:justify-between lg:py-10">
        <div>
          <a href="#top" className="wordmark">6outer</a>
          <p className="mt-2 text-sm text-text-muted">Open-source AI gateway.</p>
        </div>
        <nav aria-label="Project links" className="flex flex-wrap gap-x-8 gap-y-3">
          <a className="eyebrow hover:text-text-main" href="https://github.com/d0nj/6outer">GitHub</a>
          <a className="eyebrow hover:text-text-main" href="https://github.com/d0nj/6outer/releases">Releases</a>
          <a className="eyebrow hover:text-text-main" href="https://github.com/d0nj/6outer/blob/master/LICENSE">MIT License</a>
        </nav>
      </div>
    </footer>
  );
}

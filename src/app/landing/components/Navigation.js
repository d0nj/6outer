import Link from "next/link";

export default function Navigation() {
  return (
    <header className="border-b border-border bg-sidebar">
      <div className="landing-wrap flex min-h-20 flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 sm:flex-nowrap">
        <Link href="/" className="wordmark">6outer</Link>
        <nav aria-label="Site navigation" className="order-3 flex w-full flex-wrap items-center gap-x-6 gap-y-2 sm:order-0 sm:w-auto lg:gap-x-9">
          <a className="eyebrow py-1 hover:text-text-main" href="#how-it-works">How it works</a>
          <a className="eyebrow py-1 hover:text-text-main" href="#features">Features</a>
          <a className="eyebrow py-1 hover:text-text-main" href="#get-started">Get started</a>
        </nav>
        <Link className="portal-action" href="/dashboard">
          Dashboard <span className="material-symbols-outlined text-base" aria-hidden="true">east</span>
        </Link>
      </div>
    </header>
  );
}

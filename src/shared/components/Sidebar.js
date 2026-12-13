"use client";

import { useState, useEffect, useId } from "react";
import PropTypes from "prop-types";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/shared/utils/cn";
import { APP_CONFIG } from "@/shared/constants/config";
import { MEDIA_PROVIDER_KINDS } from "@/shared/constants/providers";

// const VISIBLE_MEDIA_KINDS = ["embedding", "image", "imageToText", "tts", "stt", "webSearch", "webFetch", "video", "music"];
const VISIBLE_MEDIA_KINDS = ["embedding", "image", "video", "tts", "stt", "systemone"];
// Combined entry: webSearch + webFetch share one page at /dashboard/media-providers/web
const COMBINED_WEB_ITEM = { id: "web", label: "Web Fetch & Search", icon: "travel_explore", href: "/dashboard/media-providers/web" };

const navItems = [
  { href: "/dashboard/endpoint", label: "Endpoint & Key", icon: "api" },
  { href: "/dashboard/providers", label: "Providers", icon: "dns" },
  // { href: "/dashboard/basic-chat", label: "Basic Chat", icon: "chat" }, // Hidden
  { href: "/dashboard/combos", label: "Combo & Vision Adapter", icon: "layers" },
  { href: "/dashboard/usage", label: "Usage", icon: "bar_chart" },
  { href: "/dashboard/quota", label: "Quota Tracker", icon: "data_usage" },
  { href: "/dashboard/token-saver", label: "Token Saver", icon: "savings" },
  // { href: "/dashboard/pxpipe", label: "PXPIPE", icon: "image" },
  { href: "/dashboard/cli-tools", label: "CLI Tools", icon: "terminal" },
];

const debugItems = [
  { href: "/dashboard/console-log", label: "Console Log", icon: "terminal" },
];

const systemItems = [
  { href: "/dashboard/proxy-pools", label: "Proxy Pools", icon: "lan" },
  { href: "/dashboard/skills", label: "Skills", icon: "extension" },
];

const navItemClass = "lg-nav-item flex items-center gap-2.5 rounded-brand px-2.5 py-2 text-[13px] font-medium transition-colors";

function SidebarLink({ item, active, onClose }) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      onClick={onClose}
      className={cn(navItemClass, active ? "lg-nav-active" : "text-text-muted hover:text-text-main")}
    >
      <span className="material-symbols-outlined shrink-0" aria-hidden="true">{item.icon}</span>
      <span>{item.label}</span>
    </Link>
  );
}

export default function Sidebar({ onClose }) {
  const pathname = usePathname();
  const isMediaRoute = pathname.startsWith("/dashboard/media-providers");
  const [mediaExpanded, setMediaExpanded] = useState(null);
  const mediaOpen = mediaExpanded ?? isMediaRoute;
  const mediaSubnavId = useId();
  const [updateInfo, setUpdateInfo] = useState(null);

  const releaseUrl = updateInfo?.releaseUrl || "https://github.com/d0nj/6outer/releases";

  // Lazy check for a new version in background after initial render
  useEffect(() => {
    const timer = setTimeout(() => {
      fetch("/api/version")
        .then(res => res.json())
        .then(data => { if (data.hasUpdate) setUpdateInfo(data); })
        .catch(() => {});
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  const isActive = (href) => {
    if (href === "/dashboard/endpoint") {
      return pathname === "/dashboard" || pathname.startsWith("/dashboard/endpoint");
    }
    return pathname.startsWith(href);
  };

  return (
    <aside aria-label="Sidebar" className="flex h-full w-(--rail-width) max-w-[85vw] flex-col border-r border-border bg-sidebar">
      <div className="flex min-h-25 shrink-0 items-center justify-between gap-3 border-b border-border px-5 py-5 lg:min-h-(--console-header-height)">
        <div>
          <Link href="/dashboard" onClick={onClose} className="wordmark">{APP_CONFIG.name}</Link>
          <p className="eyebrow mt-3">Gateway console</p>
        </div>
        {onClose && (
          <button type="button" onClick={onClose} className="grid size-8 place-items-center rounded-brand text-text-muted hover:bg-surface-2" aria-label="Close navigation">
            <span className="material-symbols-outlined text-lg" aria-hidden="true">close</span>
          </button>
        )}
      </div>
      <nav aria-label="Main navigation" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-4 pt-5">
        <p className="eyebrow mb-2 px-2"><span aria-hidden="true" className="eyebrow-marker" />01 · Routing</p>
        <div className="space-y-0.5">
          {navItems.map((item) => <SidebarLink key={item.href} item={item} active={isActive(item.href)} onClose={onClose} />)}
        </div>
        <div className="mt-6 space-y-0.5 border-t border-border pt-6">
          <p className="eyebrow mb-2 px-2"><span aria-hidden="true" className="eyebrow-marker" />02 · System</p>
          <button
            type="button"
            aria-expanded={mediaOpen}
            aria-controls={mediaSubnavId}
            onClick={() => setMediaExpanded(!mediaOpen)}
            className={cn(navItemClass, "w-full", isMediaRoute ? "lg-nav-active" : "text-text-muted hover:text-text-main")}
          >
            <span className="material-symbols-outlined shrink-0" aria-hidden="true">perm_media</span>
            <span className="flex-1 text-left">Media Providers</span>
            <span className={cn("material-symbols-outlined shrink-0 transition-transform", mediaOpen && "rotate-180")} aria-hidden="true">expand_more</span>
          </button>
          <div id={mediaSubnavId} hidden={!mediaOpen} className="sidebar-subnav ml-4 border-l border-border pl-2">
            {MEDIA_PROVIDER_KINDS.filter((kind) => VISIBLE_MEDIA_KINDS.includes(kind.id)).map((kind) => {
              const href = `/dashboard/media-providers/${kind.id}`;
              return <SidebarLink key={kind.id} item={{ ...kind, href }} active={isActive(href)} onClose={onClose} />;
            })}
            <SidebarLink item={COMBINED_WEB_ITEM} active={isActive(COMBINED_WEB_ITEM.href)} onClose={onClose} />
          </div>
          {[...systemItems, ...debugItems, { href: "/dashboard/profile", label: "Settings", icon: "settings" }].map((item) => (
            <SidebarLink key={item.href} item={item} active={isActive(item.href)} onClose={onClose} />
          ))}
        </div>
      </nav>
      <svg className="rail-weave" viewBox="0 0 248 120" aria-hidden="true" fill="none" stroke="currentColor">
        {Array.from({ length: 33 }, (_, i) => (
          <path key={i} d={`M-4 ${105 - i * 2}C84 ${118 + i * 2} 152 ${-90 + i * 8} 252 ${35 + i * 2}`} />
        ))}
      </svg>
      <footer className="shrink-0 border-t border-border px-5 py-4">
        {updateInfo && (
          <a href={releaseUrl} target="_blank" rel="noopener noreferrer" className="mb-2 flex items-center gap-1.5 text-xs text-primary hover:underline">
            Update to v{updateInfo.latestVersion}
            <span className="material-symbols-outlined text-sm" aria-hidden="true">north_east</span>
          </a>
        )}
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-xs text-text-muted">v{APP_CONFIG.version}</span>
          <a href="https://github.com/d0nj/6outer" target="_blank" rel="noopener noreferrer" className="eyebrow hover:text-text-main">GitHub</a>
        </div>
      </footer>
    </aside>
  );
}

Sidebar.propTypes = {
  onClose: PropTypes.func,
};


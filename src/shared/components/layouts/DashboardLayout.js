"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useNotificationStore } from "@/store/notificationStore";
import Sidebar from "../Sidebar";
import Header from "../Header";
import { useDialogBehavior } from "../Modal";

function getToastStyle(type) {
  if (type === "success") {
    return {
      wrapper: "text-success",
      icon: "check_circle",
    };
  }
  if (type === "error") {
    return {
      wrapper: "text-danger",
      icon: "error",
    };
  }
  if (type === "warning") {
    return {
      wrapper: "text-warning",
      icon: "warning",
    };
  }
  return {
    wrapper: "text-info",
    icon: "info",
  };
}

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);
  const pathname = usePathname();
  const notifications = useNotificationStore((state) => state.notifications);
  const removeNotification = useNotificationStore((state) => state.removeNotification);

  useDialogBehavior({ isOpen: sidebarOpen, onClose: () => setSidebarOpen(false), panelRef: sidebarRef });

  // Preload heavy usage charts in background when browser is idle
  useEffect(() => {
    const preload = () => {
      import("@/shared/components/UsageStats").catch(() => {});
      import("@/app/(dashboard)/dashboard/usage/components/UsageChart").catch(() => {});
      import("@/app/(dashboard)/dashboard/usage/components/ProviderBarChart").catch(() => {});
      import("@/app/(dashboard)/dashboard/usage/components/TopModelsChart").catch(() => {});
    };
    if (typeof window !== "undefined") {
      if ("requestIdleCallback" in window) {
        const id = window.requestIdleCallback(preload, { timeout: 4000 });
        return () => window.cancelIdleCallback(id);
      }
      const timer = setTimeout(preload, 2500);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (!sidebarOpen) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = (event) => {
      if (event.matches) setSidebarOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [sidebarOpen]);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-bg lg-stage lg-dashboard lg-app-shell">
      <div className="lg-toast-region fixed z-[80] flex w-[min(92vw,380px)] flex-col gap-2">
        {notifications.map((n) => {
          const style = getToastStyle(n.type);
          return (
            <div
              key={n.id}
              className={`lg-toast lg-materialize rounded-brand-lg px-3.5 py-2.5 ${style.wrapper}`}
            >
              <div className="flex items-start gap-2">
                <span className="material-symbols-outlined text-[18px] leading-5">{style.icon}</span>
                <div className="min-w-0 flex-1">
                  {n.title ? <p className="text-xs font-semibold mb-0.5">{n.title}</p> : null}
                  <p className="text-xs whitespace-pre-wrap break-words">{n.message}</p>
                </div>
                {n.dismissible ? (
                  <button
                    type="button"
                    onClick={() => removeNotification(n.id)}
                    className="text-current/70 hover:text-current"
                    aria-label="Dismiss notification"
                  >
                    <span className="material-symbols-outlined text-[16px]">close</span>
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 lg-scrim lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Desktop */}
      <div className="hidden shrink-0 lg:flex">
        <Sidebar />
      </div>

      {/* Sidebar - Mobile */}
      <div
        ref={sidebarRef}
        inert={!sidebarOpen}
        role="dialog"
        aria-modal={sidebarOpen || undefined}
        aria-label="Navigation"
        tabIndex={-1}
        className={`lg-mobile-sidebar fixed inset-y-0 left-0 z-50 transform transition-transform duration-200 lg:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-[110%]"
        }`}
      >
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main content */}
      <main inert={sidebarOpen} className="relative isolate flex h-full min-w-0 flex-1 flex-col">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <div className={`lg-scroll-region min-h-0 flex-1 ${pathname === "/dashboard/basic-chat" ? "flex flex-col overflow-hidden" : "overflow-y-auto px-(--space-gutter) pb-8 pt-5 lg:pt-8"}`}>
          <div className={`${pathname === "/dashboard/basic-chat" ? "flex-1 w-full h-full flex flex-col" : "max-w-7xl mx-auto"}`}>{children}</div>
        </div>
      </main>
    </div>
  );
}

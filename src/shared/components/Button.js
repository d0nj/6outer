"use client";

import { cn } from "@/shared/utils/cn";

const variants = {
  primary: "border border-primary bg-primary text-on-primary enabled:hover:border-primary-hover enabled:hover:bg-primary-hover",
  secondary: "border border-border bg-surface-2 text-text-main enabled:hover:bg-surface-3",
  outline: "border border-border-strong bg-transparent text-text-main enabled:hover:bg-surface-2",
  ghost: "border border-transparent text-text-muted enabled:hover:bg-surface-2 enabled:hover:text-text-main",
  danger: "border border-danger/60 bg-danger/10 text-danger enabled:hover:bg-danger/20",
  success: "border border-success/60 bg-success/10 text-success enabled:hover:bg-success/20",
};

const sizes = {
  xs: "h-6 px-2.5 text-[11px] gap-1.5",
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-sm",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  type = "button",
  icon,
  iconRight,
  disabled = false,
  loading = false,
  fullWidth = false,
  className,
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(
        "lg-btn inline-flex items-center justify-center gap-2 rounded-brand font-semibold tracking-tight whitespace-nowrap",
        "transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed",
        variants[variant],
        sizes[size],
        fullWidth && "w-full",
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span aria-hidden="true" className={cn("material-symbols-outlined animate-spin", size === "xs" ? "text-[14px]" : "text-[18px]")}>progress_activity</span>
      ) : icon ? (
        <span aria-hidden="true" className={cn("material-symbols-outlined", size === "xs" ? "text-[14px]" : "text-[18px]")}>{icon}</span>
      ) : null}
      {children}
      {iconRight && !loading && (
        <span aria-hidden="true" className={cn("material-symbols-outlined", size === "xs" ? "text-[14px]" : "text-[18px]")}>{iconRight}</span>
      )}
    </button>
  );
}

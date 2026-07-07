"use client";

import { cn } from "@/lib/utils";

/**
 * Variants:
 *   primary  — filled accent
 *   secondary — outline
 *   ghost    — text only
 *   danger   — destructive
 */
export default function Button({
  children,
  variant = "primary",
  className = "",
  size = "md",
  loading = false,
  type = "button",
  disabled = false,
  ...props
}) {
  const base =
    "inline-flex items-center justify-center font-medium rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-accent-400 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-ink-900 disabled:opacity-50 disabled:cursor-not-allowed select-none";

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-sm",
    lg: "px-5 py-2.5 text-base",
  };

  const variants = {
    primary:
      "bg-accent-500 text-white hover:bg-accent-600 active:scale-[0.98] shadow-sm",
    secondary:
      "bg-transparent border border-ink-300 dark:border-ink-700 text-ink-900 dark:text-ink-100 hover:bg-ink-100 dark:hover:bg-ink-800",
    ghost:
      "bg-transparent text-ink-900 dark:text-ink-100 hover:bg-ink-100 dark:hover:bg-ink-800",
    danger:
      "bg-red-500 text-white hover:bg-red-600 active:scale-[0.98] shadow-sm",
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(base, sizes[size], variants[variant], className)}
      {...props}
    >
      {loading && (
        <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
      )}
      {children}
    </button>
  );
}

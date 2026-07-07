"use client";

import { cn, initials } from "@/lib/utils";

const sizes = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-16 w-16 text-lg",
  xl: "h-24 w-24 text-2xl",
};

export default function Avatar({ src, alt = "", name = "", size = "md", className = "" }) {
  const sizeCls = sizes[size] || sizes.md;
  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-accent-400 to-accent-600 text-white font-semibold ring-1 ring-ink-200/40 dark:ring-ink-700/40",
        sizeCls,
        className
      )}
      aria-label={alt || name || "avatar"}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt || name}
          className="h-full w-full object-cover"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      ) : (
        <span>{initials(name || alt)}</span>
      )}
    </div>
  );
}

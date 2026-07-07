"use client";

import { useEffect } from "react";
import { FiX } from "react-icons/fi";
import { cn } from "@/lib/utils";

/**
 * Modal — backdrop + center-aligned card. Closes on backdrop click or ESC.
 */
export default function Modal({ open, onClose, title, children, maxWidth = "max-w-lg" }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-fade-in"
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div
        className={cn(
          "w-full rounded-2xl bg-white dark:bg-ink-900 shadow-2xl ring-1 ring-ink-200 dark:ring-ink-800 animate-slide-up",
          maxWidth
        )}
        role="dialog"
        aria-modal="true"
      >
        {title && (
          <div className="flex items-center justify-between border-b border-ink-200 dark:border-ink-800 px-5 py-3">
            <h2 className="text-base font-semibold">{title}</h2>
            <button
              onClick={onClose}
              className="rounded-full p-1 hover:bg-ink-100 dark:hover:bg-ink-800"
              aria-label="Close"
            >
              <FiX size={20} />
            </button>
          </div>
        )}
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

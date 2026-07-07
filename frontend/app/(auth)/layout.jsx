"use client";

import Link from "next/link";

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-accent-50 via-white to-accent-100 dark:from-ink-950 dark:via-ink-900 dark:to-ink-950">
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-5 py-10">
        <Link href="/" className="mb-6 text-3xl font-extrabold tracking-tight">
          <span className="bg-gradient-to-br from-accent-500 to-accent-700 bg-clip-text text-transparent">
            Instance
          </span>
        </Link>
        <div className="w-full rounded-2xl bg-white/90 dark:bg-ink-900/90 p-6 shadow-xl ring-1 ring-ink-200 dark:ring-ink-800 backdrop-blur">
          {children}
        </div>
      </div>
    </div>
  );
}

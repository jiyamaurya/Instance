"use client";

/**
 * Top navbar — visible on mobile only (desktop uses the Sidebar).
 * Includes a centered search box and the ThemeToggle.
 */
import Link from "next/link";
import { FiSearch } from "react-icons/fi";
import ThemeToggle from "./ThemeToggle";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Navbar() {
  const router = useRouter();
  const [q, setQ] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const term = q.trim();
    if (!term) return;
    router.push(`/explore?q=${encodeURIComponent(term)}`);
  };

  return (
    <header className="md:hidden sticky top-0 z-30 flex items-center gap-2 border-b border-ink-200 dark:border-ink-800 bg-white/95 dark:bg-ink-900/95 backdrop-blur px-3 py-2">
      <Link href="/feed" className="text-lg font-extrabold tracking-tight">
        <span className="bg-gradient-to-br from-accent-500 to-accent-700 bg-clip-text text-transparent">
          Instance
        </span>
      </Link>
      <form onSubmit={submit} className="flex flex-1 items-center">
        <div className="flex w-full items-center gap-2 rounded-full bg-ink-100 dark:bg-ink-800 px-3 py-1.5">
          <FiSearch size={16} className="text-ink-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search users"
            className="w-full bg-transparent text-sm outline-none placeholder:text-ink-400"
          />
        </div>
      </form>
      <ThemeToggle />
    </header>
  );
}

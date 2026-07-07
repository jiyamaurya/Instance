"use client";

/**
 * AppShell — the chrome around (main) pages.
 * - Desktop: Sidebar + content
 * - Mobile:  Top navbar + content + bottom tab bar
 *
 * Owns the create-post modal trigger.
 */
import { useState } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import MobileTabBar from "./MobileTabBar";
import CreatePostModal from "./CreatePostModal";

export default function AppShell({ children }) {
  const [createOpen, setCreateOpen] = useState(false);
  return (
    <div className="flex min-h-screen">
      <Sidebar onCreate={() => setCreateOpen(true)} />
      <div className="flex flex-1 flex-col">
        <Navbar />
        <main className="flex-1 pb-20 md:pb-6">
          <div className="mx-auto w-full max-w-2xl px-3 py-4 md:px-6">{children}</div>
        </main>
        <MobileTabBar onCreate={() => setCreateOpen(true)} />
      </div>
      <CreatePostModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </div>
  );
}

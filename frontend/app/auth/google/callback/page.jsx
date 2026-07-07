"use client";

/**
 * /auth/google/callback
 *
 * The backend redirects here after a successful Google OAuth handshake,
 * with HttpOnly cookies already set. We just need to:
 *   1) Refresh the auth context (so `user` becomes populated)
 *   2) Bounce the user to the feed.
 */
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function GoogleCallbackPage() {
  const router = useRouter();
  const { refresh, user, loading } = useAuth();

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (loading) return;
    if (user) router.replace("/feed");
    else router.replace("/login?error=google_failed");
  }, [user, loading, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-accent-400 border-t-transparent" />
      <p className="text-sm text-ink-500">Signing you in with Google…</p>
    </div>
  );
}

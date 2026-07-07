"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FiMail, FiLock } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/Button";
import ThemeToggle from "@/components/ThemeToggle";
import { toast } from "@/context/ToastContext";

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const errorParam = params.get("error");

  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await login({ email: email.trim().toLowerCase(), password });
      toast.success("Welcome back!");
      router.replace("/feed");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const continueWithGoogle = () => {
    // Full-page redirect; backend sets cookies then bounces back to /auth/google/callback
    window.location.href = `${
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
    }/auth/google`;
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Log in</h1>
        <ThemeToggle />
      </div>
      {errorParam && (
        <div className="rounded-lg bg-red-50 dark:bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300">
          {errorParam === "google_failed"
            ? "Google sign-in failed. Please try again."
            : errorParam}
        </div>
      )}

      <button
        onClick={continueWithGoogle}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-ink-300 dark:border-ink-700 bg-white dark:bg-ink-900 py-2.5 text-sm font-medium hover:bg-ink-100 dark:hover:bg-ink-800"
      >
        <FcGoogle size={20} />
        Continue with Google
      </button>

      <div className="flex items-center gap-3 text-xs text-ink-400">
        <span className="h-px flex-1 bg-ink-200 dark:bg-ink-800" />
        OR
        <span className="h-px flex-1 bg-ink-200 dark:bg-ink-800" />
      </div>

      <form onSubmit={submit} className="space-y-3">
        <div className="flex items-center gap-2 rounded-xl bg-ink-100 dark:bg-ink-800 px-3 py-2.5">
          <FiMail className="text-ink-400" />
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-transparent text-sm outline-none"
            autoComplete="email"
          />
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-ink-100 dark:bg-ink-800 px-3 py-2.5">
          <FiLock className="text-ink-400" />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-transparent text-sm outline-none"
            autoComplete="current-password"
          />
        </div>
        <Button type="submit" loading={loading} className="w-full" size="lg">
          Log in
        </Button>
      </form>

      <p className="text-center text-sm text-ink-500">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-semibold text-accent-500 hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}

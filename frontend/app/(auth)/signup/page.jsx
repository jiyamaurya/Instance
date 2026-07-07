"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiMail, FiLock, FiUser, FiUserPlus } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/Button";
import ThemeToggle from "@/components/ThemeToggle";
import { toast } from "@/context/ToastContext";

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();

  const [form, setForm] = useState({ email: "", username: "", fullName: "", password: "" });
  const [loading, setLoading] = useState(false);

  const setField = (k) => (e) => setForm((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await signup({
        email: form.email.trim().toLowerCase(),
        username: form.username.trim().toLowerCase(),
        fullName: form.fullName.trim(),
        password: form.password,
      });
      toast.success("Account created!");
      router.replace("/feed");
    } catch (err) {
      toast.error(err.response?.data?.message || "Sign up failed");
    } finally {
      setLoading(false);
    }
  };

  const continueWithGoogle = () => {
    window.location.href = `${
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
    }/auth/google`;
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Create your account</h1>
        <ThemeToggle />
      </div>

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
          <FiUserPlus className="text-ink-400" />
          <input
            required
            placeholder="Full name"
            value={form.fullName}
            onChange={setField("fullName")}
            className="w-full bg-transparent text-sm outline-none"
            maxLength={60}
          />
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-ink-100 dark:bg-ink-800 px-3 py-2.5">
          <FiUser className="text-ink-400" />
          <input
            required
            placeholder="Username"
            value={form.username}
            onChange={setField("username")}
            className="w-full bg-transparent text-sm outline-none"
            pattern="^[a-z0-9_.]{3,20}$"
            maxLength={20}
            autoComplete="username"
          />
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-ink-100 dark:bg-ink-800 px-3 py-2.5">
          <FiMail className="text-ink-400" />
          <input
            type="email"
            required
            placeholder="Email"
            value={form.email}
            onChange={setField("email")}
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
            placeholder="Password (min 6)"
            value={form.password}
            onChange={setField("password")}
            className="w-full bg-transparent text-sm outline-none"
            autoComplete="new-password"
          />
        </div>
        <Button type="submit" loading={loading} className="w-full" size="lg">
          Sign up
        </Button>
      </form>

      <p className="text-center text-sm text-ink-500">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-accent-500 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}

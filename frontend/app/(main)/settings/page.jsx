"use client";

import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import ThemeToggle from "@/components/ThemeToggle";
import Button from "@/components/Button";
import api from "@/lib/api";
import { useRouter } from "next/navigation";
import { toast } from "@/context/ToastContext";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const router = useRouter();

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Settings</h1>

      <section className="rounded-2xl bg-white dark:bg-ink-900 ring-1 ring-ink-200 dark:ring-ink-800 p-5">
        <h2 className="text-sm font-semibold text-ink-500">Account</h2>
        <div className="mt-3 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-ink-500">Username</span>
            <span className="font-medium">{user?.username}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-500">Email</span>
            <span className="font-medium">{user?.email}</span>
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-white dark:bg-ink-900 ring-1 ring-ink-200 dark:ring-ink-800 p-5">
        <h2 className="text-sm font-semibold text-ink-500">Appearance</h2>
        <div className="mt-3 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Theme</p>
            <p className="text-xs text-ink-500">Switch between light and dark mode.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTheme("light")}
              className={`rounded-full px-3 py-1 text-xs ${theme === "light" ? "bg-accent-500 text-white" : "bg-ink-100 dark:bg-ink-800"}`}
            >
              Light
            </button>
            <button
              onClick={() => setTheme("dark")}
              className={`rounded-full px-3 py-1 text-xs ${theme === "dark" ? "bg-accent-500 text-white" : "bg-ink-100 dark:bg-ink-800"}`}
            >
              Dark
            </button>
            <ThemeToggle />
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-white dark:bg-ink-900 ring-1 ring-ink-200 dark:ring-ink-800 p-5">
        <h2 className="text-sm font-semibold text-red-500">Danger zone</h2>
        <div className="mt-3 space-y-2">
          <Button
            variant="secondary"
            onClick={async () => {
              await logout();
              toast.success("Logged out");
            }}
          >
            Log out
          </Button>
          <Button
            variant="danger"
            onClick={async () => {
              if (!confirm("Permanently delete your account and all data?")) return;
              try {
                await api.delete("/auth/me");
                toast.success("Account deleted");
                router.replace("/login");
              } catch {
                toast.error("Failed to delete account");
              }
            }}
          >
            Delete my account
          </Button>
        </div>
      </section>
    </div>
  );
}

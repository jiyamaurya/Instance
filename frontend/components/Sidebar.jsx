"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FiHome,
  FiSearch,
  FiPlusSquare,
  FiHeart,
  FiUser,
  FiCompass,
  FiBookmark,
  FiLogOut,
  FiSettings,
} from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";
import Avatar from "./Avatar";
import { cn } from "@/lib/utils";
import ThemeToggle from "./ThemeToggle";
import { toast } from "@/context/ToastContext";

const items = [
  { href: "/feed", label: "Feed", icon: FiHome },
  { href: "/explore", label: "Explore", icon: FiCompass },
  { href: "/notifications", label: "Notifications", icon: FiHeart },
  { href: "/bookmarks", label: "Saved", icon: FiBookmark },
];

export default function Sidebar({ onCreate }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const router = useRouter();

  return (
    <aside className="hidden md:flex sticky top-0 h-screen w-64 flex-col border-r border-ink-200 dark:border-ink-800 px-4 py-6">
      <Link
        href="/feed"
        className="mb-8 flex items-center gap-2 text-2xl font-extrabold tracking-tight"
      >
        <span className="bg-gradient-to-br from-accent-500 to-accent-700 bg-clip-text text-transparent">
          Instance
        </span>
      </Link>

      <nav className="flex-1 space-y-1">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-accent-50 text-accent-700 dark:bg-accent-500/10 dark:text-accent-300"
                  : "text-ink-700 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-800"
              )}
            >
              <Icon size={20} />
              {label}
            </Link>
          );
        })}
        <button
          onClick={onCreate}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-700 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-800"
        >
          <FiPlusSquare size={20} />
          Create
        </button>
        <Link
          href={user ? `/profile/${user.username}` : "/feed"}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
            pathname?.startsWith("/profile")
              ? "bg-accent-50 text-accent-700 dark:bg-accent-500/10 dark:text-accent-300"
              : "text-ink-700 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-800"
          )}
        >
          <FiUser size={20} />
          Profile
        </Link>
        <Link
          href="/settings"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-700 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-800"
        >
          <FiSettings size={20} />
          Settings
        </Link>
      </nav>

      <div className="mt-4 flex items-center gap-3 rounded-xl p-2">
        <Avatar src={user?.avatar?.url} name={user?.fullName || user?.username} size="sm" />
        <div className="flex-1 truncate">
          <p className="truncate text-sm font-semibold">{user?.username}</p>
          <p className="truncate text-xs text-ink-500">{user?.fullName}</p>
        </div>
        <ThemeToggle />
        <button
          onClick={async () => {
            await logout();
            toast.success("Logged out");
          }}
          title="Log out"
          className="rounded-full p-2 hover:bg-ink-100 dark:hover:bg-ink-800"
        >
          <FiLogOut size={18} />
        </button>
      </div>
    </aside>
  );
}

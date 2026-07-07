"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiHome, FiSearch, FiPlusSquare, FiHeart, FiUser } from "react-icons/fi";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

const tabs = [
  { href: "/feed", icon: FiHome, label: "Feed" },
  { href: "/explore", icon: FiSearch, label: "Explore" },
];

export default function MobileTabBar({ onCreate }) {
  const pathname = usePathname();
  const { user } = useAuth();

  const link = (href, Icon, label) => {
    const active = pathname === href;
    return (
      <Link
        href={href}
        aria-label={label}
        className={cn(
          "flex flex-1 flex-col items-center justify-center py-2 text-xs",
          active ? "text-accent-500" : "text-ink-500 dark:text-ink-400"
        )}
      >
        <Icon size={22} />
      </Link>
    );
  };

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-ink-200 dark:border-ink-800 bg-white/95 dark:bg-ink-900/95 backdrop-blur supports-[backdrop-filter]:bg-white/75 supports-[backdrop-filter]:dark:bg-ink-900/75">
      {link("/feed", FiHome, "Feed")}
      {link("/explore", FiSearch, "Explore")}
      <button
        onClick={onCreate}
        aria-label="Create post"
        className="flex flex-1 flex-col items-center justify-center py-2 text-accent-500"
      >
        <FiPlusSquare size={26} />
      </button>
      {link("/notifications", FiHeart, "Notifications")}
      <Link
        href={user ? `/profile/${user.username}` : "/feed"}
        aria-label="Profile"
        className={cn(
          "flex flex-1 flex-col items-center justify-center py-2 text-xs",
          pathname?.startsWith("/profile")
            ? "text-accent-500"
            : "text-ink-500 dark:text-ink-400"
        )}
      >
        <FiUser size={22} />
      </Link>
    </nav>
  );
}

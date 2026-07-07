"use client";

import { FiSun, FiMoon } from "react-icons/fi";
import { useTheme } from "@/context/ThemeContext";

export default function ThemeToggle({ className = "" }) {
  const { theme, toggle, mounted } = useTheme();
  // Avoid hydration mismatch by deferring the icon.
  const isDark = mounted && theme === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle theme"
      className={
        "rounded-full p-2 hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors " +
        className
      }
    >
      {isDark ? <FiSun size={18} /> : <FiMoon size={18} />}
    </button>
  );
}

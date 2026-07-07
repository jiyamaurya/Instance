"use client";

/**
 * Theme context — light/dark mode, persisted to localStorage.
 *
 *  - SSR safe: initial render reads nothing; effect sets the class.
 *  - Respects `prefers-color-scheme` on first load.
 */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from "react";
import { safeStorage } from "@/lib/utils";

const ThemeContext = createContext(null);

const STORAGE_KEY = "instance:theme";

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = safeStorage.get(STORAGE_KEY);
    const initial =
      stored ||
      (window.matchMedia?.("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light");
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
    setMounted(true);
  }, []);

  const applyTheme = useCallback((next) => {
    setTheme(next);
    safeStorage.set(STORAGE_KEY, next);
    document.documentElement.classList.toggle("dark", next === "dark");
  }, []);

  const toggle = useCallback(
    () => applyTheme(theme === "dark" ? "light" : "dark"),
    [theme, applyTheme]
  );

  const value = useMemo(
    () => ({ theme, toggle, setTheme: applyTheme, mounted }),
    [theme, toggle, applyTheme, mounted]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
};

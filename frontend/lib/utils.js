/**
 * Shared utilities used across the frontend.
 */
import { formatDistanceToNowStrict } from "date-fns";

export const cn = (...args) =>
  args
    .flat(Infinity)
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

export const timeAgo = (date) => {
  if (!date) return "";
  return formatDistanceToNowStrict(new Date(date), { addSuffix: true });
};

export const initials = (name = "") => {
  const parts = String(name).trim().split(/\s+/);
  if (!parts.length) return "?";
  return ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase() || "?";
};

export const truncate = (s, n = 80) =>
  (s || "").length > n ? `${s.slice(0, n)}…` : s || "";

export const safeStorage = {
  get(key, fallback = null) {
    if (typeof window === "undefined") return fallback;
    try {
      const v = window.localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* no-op */
    }
  },
  remove(key) {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* no-op */
    }
  },
};

"use client";

/**
 * Thin wrapper around react-hot-toast with a unified API for app actions.
 */
import { Toaster, toast as hotToast } from "react-hot-toast";

export function ToastProvider({ children }) {
  return (
    <>
      {children}
      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: "#18181b",
            color: "#fafafa",
            borderRadius: 12,
            fontSize: 14,
          },
          success: { iconTheme: { primary: "#f8397a", secondary: "#fff" } },
        }}
      />
    </>
  );
}

export const toast = {
  success: (msg) => hotToast.success(msg),
  error: (msg) => hotToast.error(msg || "Something went wrong"),
  info: (msg) => hotToast(msg),
};

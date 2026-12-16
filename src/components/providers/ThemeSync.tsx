"use client";

import { useEffect } from "react";
import { useUserState } from "@/hooks/useUserState";
import { resolveTheme } from "@/lib/theme/resolveTheme";

/**
 * Keeps the page's theme in step with the learner's choice.
 *
 * Before hydration the head script has already set the right theme, so this does nothing until
 * the saved state has been read. In "system" mode it also follows the device setting.
 */
export function ThemeSync() {
  const { state, meta } = useUserState();
  const ready = meta.hydration === "ready";
  const theme = state.theme;

  useEffect(() => {
    if (!ready || typeof window.matchMedia !== "function") return;

    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = (): void => {
      document.documentElement.setAttribute("data-theme", resolveTheme(theme, query.matches));
    };

    apply();
    if (theme !== "system") return;

    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [ready, theme]);

  return null;
}
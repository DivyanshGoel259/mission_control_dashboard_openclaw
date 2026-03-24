"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import { useUIStore } from "@/stores/ui-store";

const accentPrimary: Record<string, { light: string; dark: string; sidebar: string }> = {
  violet:  { light: "#7c3aed", dark: "#9470ff", sidebar: "#b7a4ff" },
  blue:    { light: "#2563eb", dark: "#60a5fa", sidebar: "#93c5fd" },
  rose:    { light: "#e11d48", dark: "#fb7185", sidebar: "#fda4af" },
  emerald: { light: "#059669", dark: "#34d399", sidebar: "#6ee7b7" },
  amber:   { light: "#d97706", dark: "#fbbf24", sidebar: "#fde68a" },
};

export function AppearanceSync() {
  const { resolvedTheme, setTheme } = useTheme();
  const { accent, compactMode, animationSpeed, theme } = useUIStore();

  // Sync zustand theme → next-themes on mount and whenever it changes
  useEffect(() => {
    setTheme(theme);
  }, [theme, setTheme]);

  // Apply accent CSS variables
  useEffect(() => {
    const isDark = resolvedTheme === "dark";
    const colors = accentPrimary[accent] ?? accentPrimary.violet;
    const primary = isDark ? colors.dark : colors.light;
    const root = document.documentElement;
    root.style.setProperty("--primary", primary);
    root.style.setProperty("--ring", primary);
    root.style.setProperty("--sidebar-active-foreground", isDark ? colors.sidebar : primary);
  }, [accent, resolvedTheme]);

  // Apply compact mode class
  useEffect(() => {
    document.documentElement.classList.toggle("compact", compactMode);
  }, [compactMode]);

  // Apply animation speed class
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("animation-fast", "animation-reduced");
    if (animationSpeed === "fast") root.classList.add("animation-fast");
    else if (animationSpeed === "reduced") root.classList.add("animation-reduced");
  }, [animationSpeed]);

  return null;
}

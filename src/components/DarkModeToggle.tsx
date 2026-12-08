"use client";

import { useEffect } from "react";
import { THEME_KEY, setStoredValue, useStoredValue } from "@/lib/clientStorage";

export default function DarkModeToggle() {
  const theme = useStoredValue(THEME_KEY, "light");
  const isDark = theme === "dark";

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  function toggle() {
    const next = isDark ? "light" : "dark";
    setStoredValue(THEME_KEY, next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="border border-white/15 bg-white/10 hover:bg-white/20 rounded-md px-2 py-1 text-xs text-white/90 transition-colors"
    >
      {isDark ? "☀ Light" : "☾ Dark"}
    </button>
  );
}

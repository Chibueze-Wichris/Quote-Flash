"use client";

import { useEffect, useState } from "react";

/**
 * Light/dark toggle for public pages. Same storage contract as the desk
 * topbar: flips [data-theme] on <html> and persists to localStorage("theme").
 * On mount it also re-applies any stored preference (the root layout ships
 * with data-theme="dark", so this is what makes a saved light theme stick).
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<string>("dark");

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    if (stored === "light" || stored === "dark") {
      document.documentElement.dataset.theme = stored;
      setTheme(stored);
    } else {
      setTheme(document.documentElement.dataset.theme || "dark");
    }
  }, []);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
    setTheme(next);
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle light and dark theme"
      title="Toggle light and dark theme"
      className="w-9 h-9 rounded flex items-center justify-center border border-lp-border text-lp-fg hover:border-lp-fg transition-colors duration-state-change shrink-0"
    >
      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
        {theme === "light" ? "dark_mode" : "light_mode"}
      </span>
    </button>
  );
}

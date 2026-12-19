"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function Topbar({
  orgName,
  userName,
  approvalCount,
}: {
  orgName: string;
  userName: string;
  approvalCount: number;
}) {
  const router = useRouter();
  const [theme, setTheme] = useState<string>("dark");

  useEffect(() => {
    const stored = document.documentElement.dataset.theme || "dark";
    setTheme(stored);
  }, []);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
    setTheme(next);
  }

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/sign-in");
    router.refresh();
  }

  const initials = userName
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase() || "?";

  return (
    <header className="h-16 border-b border-outline bg-surface-container-lowest px-gutter-md lg:px-gutter-xl flex items-center justify-between gap-gutter-md">
      <div className="flex items-center gap-gutter-md min-w-0">
        <span className="font-title text-title-md text-on-surface truncate">{orgName}</span>
        {approvalCount > 0 && (
          <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-primary-container text-on-primary-container border border-primary/30 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
            <span className="font-label text-label-sm">{approvalCount} quote{approvalCount > 1 ? "s" : ""} need approval</span>
          </span>
        )}
      </div>
      <div className="flex items-center gap-gutter-sm shrink-0">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle light and dark theme"
          className="w-8 h-8 rounded-full bg-surface-container-high border border-outline flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            {theme === "light" ? "dark_mode" : "light_mode"}
          </span>
        </button>
        <span className="hidden sm:inline font-body text-body-sm text-on-surface-variant">{userName}</span>
        <div
          className="w-8 h-8 rounded-full bg-surface-container-high border border-outline flex items-center justify-center font-mono text-mono-sm text-on-surface"
          aria-label={userName}
        >
          {initials}
        </div>
        <button
          type="button"
          onClick={signOut}
          title="Sign out"
          aria-label="Sign out"
          className="w-8 h-8 rounded-full bg-surface-container-high border border-outline flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">logout</span>
        </button>
      </div>
    </header>
  );
}

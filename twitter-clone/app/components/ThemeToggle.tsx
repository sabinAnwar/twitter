// Bonus toolbox: a manual dark mode switch.
// The choice is saved in localStorage; without a choice the operating
// system's setting is used (see the script in app/layout.tsx).
"use client";

import { useSyncExternalStore } from "react";
import { MoonIcon, SunIcon } from "@/app/components/Icons";

// Re-render whenever the "dark" class on <html> changes
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

const isDark = () => document.documentElement.classList.contains("dark");

export default function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  function toggle() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // private mode etc.: the switch still works until the page reloads
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      className="flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-sm font-medium text-navy/80 transition-colors hover:bg-surface/70 active:scale-95"
    >
      {dark ? <SunIcon width={20} height={20} /> : <MoonIcon width={20} height={20} />}
      {dark ? "Light mode" : "Dark mode"}
    </button>
  );
}

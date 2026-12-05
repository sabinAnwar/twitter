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

export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  const label = dark ? "Light mode" : "Dark mode";

  function toggle() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // private mode etc.: the switch still works until the page reloads
    }
  }

  const icon = dark ? <SunIcon width={18} height={18} /> : <MoonIcon width={18} height={18} />;

  // compact: just a round icon button (used in the menu's bottom row)
  if (compact) {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-pressed={dark}
        aria-label={label}
        title={label}
        className="rounded-xl p-2 text-navy/70 transition hover:bg-accent-soft hover:text-accent active:scale-90"
      >
        {icon}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      className="flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-sm font-medium text-navy/80 transition-colors hover:bg-surface/70 active:scale-95"
    >
      {icon}
      {label}
    </button>
  );
}

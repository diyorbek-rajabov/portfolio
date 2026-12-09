"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

import { useI18n } from "@/i18n/provider";
import { THEME_STORAGE_KEY, applyTheme, type Theme } from "@/lib/theme";
import { cn } from "@/lib/utils";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

function readDomTheme(): Theme {
  return document.documentElement.classList.contains("light") ? "light" : "dark";
}

export function ThemeToggle({ className }: { className?: string }) {
  const { t } = useI18n();
  // The <html> class (set before paint by THEME_INIT_SCRIPT) is the single source of truth.
  const theme = useSyncExternalStore(subscribe, readDomTheme, () => "dark" as Theme);

  const next: Theme = theme === "dark" ? "light" : "dark";
  const label = next === "light" ? t.nav.themeLight : t.nav.themeDark;

  return (
    <button
      type="button"
      onClick={() => {
        applyTheme(next, { animate: true });
        try {
          localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch {
          /* storage unavailable: the choice lasts for this page only */
        }
      }}
      aria-label={label}
      title={label}
      className={cn(
        "relative flex size-9 items-center justify-center overflow-hidden rounded-[9px] border border-line text-muted transition-colors hover:border-accent/50 hover:text-accent",
        className,
      )}
    >
      <Sun
        className={cn(
          "absolute size-4 transition-all duration-500",
          theme === "light" ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0",
        )}
        aria-hidden
      />
      <Moon
        className={cn(
          "absolute size-4 transition-all duration-500",
          theme === "dark" ? "rotate-0 scale-100 opacity-100" : "rotate-90 scale-50 opacity-0",
        )}
        aria-hidden
      />
    </button>
  );
}

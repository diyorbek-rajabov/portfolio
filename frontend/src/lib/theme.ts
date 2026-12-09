export type Theme = "dark" | "light";
export const THEME_STORAGE_KEY = "theme";

/**
 * Runs before first paint (inlined in <head>) so a saved light theme never flashes dark.
 * The admin dashboard is designed dark-only, so it is left out.
 */
export const THEME_INIT_SCRIPT = `try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="light"&&!location.pathname.startsWith("/admin"))document.documentElement.classList.add("light")}catch(e){}`;

export function readStoredTheme(): Theme {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function applyTheme(theme: Theme, { animate = false } = {}) {
  const root = document.documentElement;
  if (animate) {
    root.classList.add("theme-switching");
    window.setTimeout(() => root.classList.remove("theme-switching"), 400);
  }
  root.classList.toggle("light", theme === "light");
}

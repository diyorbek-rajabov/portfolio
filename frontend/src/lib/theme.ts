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

/** Switches the theme in a single frame: transitions are paused so nothing fades in late. */
export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.add("theme-switching");
  root.classList.toggle("light", theme === "light");
  void root.offsetHeight; // apply the new colours now, while transitions are off
  requestAnimationFrame(() => root.classList.remove("theme-switching"));
}

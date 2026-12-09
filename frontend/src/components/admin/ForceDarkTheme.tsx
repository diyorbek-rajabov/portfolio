"use client";

import { useEffect } from "react";

import { applyTheme, readStoredTheme } from "@/lib/theme";

/** The dashboard is dark-only: drop the visitor theme while it is open, restore it on the way out. */
export function ForceDarkTheme() {
  useEffect(() => {
    applyTheme("dark");
    return () => applyTheme(readStoredTheme());
  }, []);
  return null;
}

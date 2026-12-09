import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import type { Lang } from "@/types/api";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Pick the localized value of a bilingual field, falling back to the other language. */
export function tr<T extends object>(obj: T | null | undefined, field: string, lang: Lang): string {
  if (!obj) return "";
  const record = obj as Record<string, unknown>;
  const primary = record[`${field}_${lang}`];
  const fallback = record[`${field}_${lang === "uz" ? "en" : "uz"}`];
  return String(primary || fallback || "");
}

/** Split a multi-line text field into non-empty trimmed lines. */
export function lines(value: string | null | undefined): string[] {
  return (value || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

const MONTHS: Record<Lang, string[]> = {
  uz: ["Yan", "Fev", "Mar", "Apr", "May", "Iyun", "Iyul", "Avg", "Sen", "Okt", "Noy", "Dek"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

export function formatMonthYear(value: string | null, lang: Lang): string {
  if (!value) return "";
  const [year, month] = value.split("-").map(Number);
  if (!year || !month) return value;
  return `${MONTHS[lang][month - 1]} ${year}`;
}

export function formatDateTime(value: string, lang: Lang = "en"): string {
  try {
    return new Intl.DateTimeFormat(lang === "uz" ? "uz-UZ" : "en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export function timeAgo(value: string): string {
  const diff = (Date.now() - new Date(value).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(value).toLocaleDateString();
}

export const pad = (n: number, size = 2) => String(n).padStart(size, "0");

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’‘`ʻ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function simpleIconUrl(slug: string): string {
  return `https://cdn.simpleicons.org/${encodeURIComponent(slug)}/f4f7fa`;
}

/** Centralised runtime configuration. */

const trimSlash = (value: string) => value.replace(/\/+$/, "");

/** Base URL the Next.js server uses to reach Django (may be a private/internal URL). */
export const SERVER_API_URL = trimSlash(
  process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000",
);

/** Base URL the browser uses to reach Django (public contact endpoint). */
export const PUBLIC_API_URL = trimSlash(process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000");

export const SITE_URL = trimSlash(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000");

export const SITE_LANG = "en" as const;

export const AUTH_COOKIES = {
  access: "pf_access",
  refresh: "pf_refresh",
} as const;

/** Cache tag shared by all public content; revalidated after admin mutations. */
export const CONTENT_TAG = "content";
export const CONTENT_REVALIDATE_SECONDS = 60;

export const MAX_UPLOAD_MB = 4;

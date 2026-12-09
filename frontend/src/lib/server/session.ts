import "server-only";

import { cookies } from "next/headers";

import { AUTH_COOKIES, SERVER_API_URL } from "@/lib/config";

type CookieStore = Awaited<ReturnType<typeof cookies>>;

const secure = process.env.NODE_ENV === "production";

const ACCESS_MAX_AGE = 60 * 14; // slightly shorter than the backend's 15 min lifetime
const REFRESH_MAX_AGE = 60 * 60 * 24 * 7;

export function setSessionCookies(store: CookieStore, tokens: { access: string; refresh?: string }) {
  store.set(AUTH_COOKIES.access, tokens.access, {
    httpOnly: true,
    secure,
    sameSite: "strict",
    path: "/",
    maxAge: ACCESS_MAX_AGE,
  });
  if (tokens.refresh) {
    store.set(AUTH_COOKIES.refresh, tokens.refresh, {
      httpOnly: true,
      secure,
      sameSite: "strict",
      path: "/",
      maxAge: REFRESH_MAX_AGE,
    });
  }
}

export function clearSessionCookies(store: CookieStore) {
  store.delete(AUTH_COOKIES.access);
  store.delete(AUTH_COOKIES.refresh);
}

/** Exchange the refresh token for a new access (and rotated refresh) token. */
export async function refreshSession(store: CookieStore): Promise<string | null> {
  const refresh = store.get(AUTH_COOKIES.refresh)?.value;
  if (!refresh) return null;
  try {
    const res = await fetch(`${SERVER_API_URL}/api/auth/token/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ refresh }),
      cache: "no-store",
    });
    if (!res.ok) {
      clearSessionCookies(store);
      return null;
    }
    const data = (await res.json()) as { access: string; refresh?: string };
    setSessionCookies(store, data);
    return data.access;
  } catch {
    return null;
  }
}

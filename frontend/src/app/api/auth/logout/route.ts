import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { AUTH_COOKIES, SERVER_API_URL } from "@/lib/config";
import { clearSessionCookies } from "@/lib/server/session";

export async function POST() {
  const store = await cookies();
  const refresh = store.get(AUTH_COOKIES.refresh)?.value;
  if (refresh) {
    // Blacklist the refresh token server-side so it can never be reused.
    await fetch(`${SERVER_API_URL}/api/auth/logout/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
      cache: "no-store",
    }).catch(() => undefined);
  }
  clearSessionCookies(store);
  return NextResponse.json({ ok: true });
}

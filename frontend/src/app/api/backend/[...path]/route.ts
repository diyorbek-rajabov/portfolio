/**
 * Authenticated proxy from the admin dashboard to the Django API.
 *
 * The browser never sees a JWT: tokens live in httpOnly cookies and are attached
 * here, server-side. Only admin endpoints are reachable through this proxy.
 */
import { revalidateTag } from "next/cache";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { AUTH_COOKIES, CONTENT_TAG, SERVER_API_URL } from "@/lib/config";
import { refreshSession } from "@/lib/server/session";

const ALLOWED_PREFIXES = ["admin/", "auth/me/", "auth/change-password/"];
const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);

/** Defence in depth on top of SameSite=strict cookies: mutations must come from this origin. */
function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host || new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

async function forward(request: Request, ctx: RouteContext<"/api/backend/[...path]">) {
  const { path } = await ctx.params;
  if (MUTATING.has(request.method.toUpperCase()) && !isSameOrigin(request)) {
    return NextResponse.json({ detail: "Forbidden." }, { status: 403 });
  }
  if (path.some((segment) => segment === ".." || segment === "." || segment.includes("\\"))) {
    return NextResponse.json({ detail: "Not found." }, { status: 404 });
  }
  const joined = path.map(encodeURIComponent).join("/");
  if (!ALLOWED_PREFIXES.some((prefix) => `${joined}/`.startsWith(prefix))) {
    return NextResponse.json({ detail: "Not found." }, { status: 404 });
  }

  const store = await cookies();
  let access = store.get(AUTH_COOKIES.access)?.value ?? null;
  if (!access) access = await refreshSession(store);
  if (!access) return NextResponse.json({ detail: "Authentication required." }, { status: 401 });

  const search = new URL(request.url).search;
  const url = `${SERVER_API_URL}/api/${joined}/${search}`;
  const method = request.method.toUpperCase();
  const body = MUTATING.has(method) ? await request.arrayBuffer() : undefined;

  const send = (token: string) => {
    const headers = new Headers({ Accept: "application/json", Authorization: `Bearer ${token}` });
    const contentType = request.headers.get("content-type");
    if (contentType) headers.set("Content-Type", contentType);
    return fetch(url, { method, headers, body, cache: "no-store", redirect: "manual" });
  };

  let res: Response;
  try {
    res = await send(access);
    if (res.status === 401) {
      const renewed = await refreshSession(store);
      if (!renewed) return NextResponse.json({ detail: "Session expired." }, { status: 401 });
      res = await send(renewed);
    }
  } catch {
    return NextResponse.json({ detail: "API is unavailable." }, { status: 503 });
  }

  if (MUTATING.has(method) && res.ok) {
    // Public pages read content through a tagged cache; drop it so edits show up immediately.
    revalidateTag(CONTENT_TAG, { expire: 0 });
  }

  const headers = new Headers();
  const contentType = res.headers.get("content-type");
  if (contentType) headers.set("Content-Type", contentType);
  headers.set("Cache-Control", "no-store");
  return new NextResponse(res.status === 204 || res.status === 205 ? null : res.body, { status: res.status, headers });
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE };

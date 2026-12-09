import { NextResponse, type NextRequest } from "next/server";

import { AUTH_COOKIES } from "@/lib/config";

/**
 * Guards the admin dashboard: visitors without a session are sent to /admin/login.
 *    (The API itself enforces permissions — this only improves UX.)
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin")) {
    const hasSession = request.cookies.has(AUTH_COOKIES.refresh) || request.cookies.has(AUTH_COOKIES.access);
    const isLogin = pathname === "/admin/login";
    if (!hasSession && !isLogin) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      url.search = pathname === "/admin" ? "" : `?next=${encodeURIComponent(pathname)}`;
      return NextResponse.redirect(url);
    }
    if (hasSession && isLogin) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin";
      url.search = "";
      return NextResponse.redirect(url);
    }
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:png|jpg|jpeg|svg|webp|ico)$).*)"],
};

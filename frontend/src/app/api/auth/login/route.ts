import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";

import { SERVER_API_URL } from "@/lib/config";
import { setSessionCookies } from "@/lib/server/session";

const schema = z.object({
  username: z.string().trim().min(1).max(150),
  password: z.string().min(1).max(256),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ detail: "Username and password are required." }, { status: 400 });
  }

  let res: Response;
  try {
    res = await fetch(`${SERVER_API_URL}/api/auth/token/`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(parsed.data),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json({ detail: "Authentication service is unavailable." }, { status: 503 });
  }

  if (res.status === 429) {
    return NextResponse.json({ detail: "Too many login attempts. Try again later." }, { status: 429 });
  }
  if (!res.ok) {
    return NextResponse.json({ detail: "Invalid username or password." }, { status: 401 });
  }

  const tokens = (await res.json()) as { access: string; refresh: string };
  setSessionCookies(await cookies(), tokens);
  return NextResponse.json({ ok: true });
}

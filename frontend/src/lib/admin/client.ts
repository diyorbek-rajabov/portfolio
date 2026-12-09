"use client";

import type { ApiErrors } from "@/types/api";

/** Error thrown by the admin API client. `fields` holds DRF field validation messages. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

function flattenErrors(data: ApiErrors | null): { message: string; fields: Record<string, string> } {
  if (!data || typeof data !== "object") return { message: "Request failed.", fields: {} };
  const fields: Record<string, string> = {};
  let message = "";
  for (const [key, value] of Object.entries(data)) {
    const text = Array.isArray(value) ? value.join(" ") : typeof value === "string" ? value : JSON.stringify(value);
    if (key === "detail" || key === "non_field_errors") message = text;
    else fields[key] = text;
  }
  if (!message) {
    const first = Object.entries(fields)[0];
    message = first ? `${first[0]}: ${first[1]}` : "Request failed.";
  }
  return { message, fields };
}

type Body = Record<string, unknown> | FormData | undefined;

async function request<T>(method: string, path: string, body?: Body): Promise<T> {
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  // Next.js normalises away trailing slashes; the proxy re-adds the one Django expects.
  const clean = path.replace(/^\/+/, "").replace(/\/+(?=\?|$)/, "");
  const res = await fetch(`/api/backend/${clean}`, {
    method,
    headers: isForm ? { Accept: "application/json" } : { "Content-Type": "application/json", Accept: "application/json" },
    body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
    cache: "no-store",
    credentials: "same-origin",
  });

  if (res.status === 401) {
    if (typeof window !== "undefined" && !window.location.pathname.startsWith("/admin/login")) {
      const login = new URL("/admin/login", window.location.origin);
      login.searchParams.set("next", window.location.pathname);
      window.location.assign(login.toString());
    }
    throw new ApiError(401, "Session expired.");
  }
  if (res.status === 204 || res.status === 205) return undefined as T;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const { message, fields } = flattenErrors(data);
    throw new ApiError(res.status, message, fields);
  }
  return data as T;
}

export const adminApi = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: Body) => request<T>("POST", path, body),
  patch: <T>(path: string, body?: Body) => request<T>("PATCH", path, body),
  delete: (path: string) => request<void>("DELETE", path),
};

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong.";
}

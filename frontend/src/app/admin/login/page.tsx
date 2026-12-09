"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Starfield } from "@/components/site/Starfield";
import { Button } from "@/components/ui/Button";

const schema = z.object({
  username: z.string().trim().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});
type Values = z.infer<typeof schema>;

function safeNext(): string {
  if (typeof window === "undefined") return "/admin";
  const next = new URLSearchParams(window.location.search).get("next") || "/admin";
  // only allow internal admin paths (prevents open redirects)
  return next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";
}

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [show, setShow] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: Values) => {
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json().catch(() => ({}))) as { detail?: string };
      if (!res.ok) {
        setError(data.detail || "Login failed.");
        return;
      }
      router.replace(safeNext());
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    }
  };

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-12">
      <div aria-hidden className="absolute inset-0">
        <Starfield density={7000} glows={2} />
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(circle_at_center,black,transparent_65%)]" />
      </div>

      <div className="relative w-full max-w-[400px]">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-accent"
        >
          <ArrowLeft className="size-3.5" /> Back to site
        </Link>

        <div className="glass rounded-[18px] p-7 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)] md:p-8">
          <span className="mb-6 flex size-11 items-center justify-center rounded-[12px] border border-accent/40 bg-accent/10 text-accent shadow-[0_0_30px_-8px_rgba(54,214,176,0.7)]">
            <LockKeyhole className="size-5" />
          </span>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">Admin sign in</h1>
          <p className="mt-1.5 text-[14px] text-muted">Manage your portfolio content.</p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-7 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="username" className="text-[12px] font-medium text-fg/85">
                Username
              </label>
              <input
                id="username"
                autoComplete="username"
                autoFocus
                aria-invalid={errors.username ? true : undefined}
                {...register("username")}
                className="field"
              />
              {errors.username && <p className="text-[12px] text-danger">{errors.username.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-[12px] font-medium text-fg/85">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  aria-invalid={errors.password ? true : undefined}
                  {...register("password")}
                  className="field !pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted hover:text-fg"
                >
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {errors.password && <p className="text-[12px] text-danger">{errors.password.message}</p>}
            </div>

            {error && (
              <p role="alert" className="flex items-center gap-2 rounded-[10px] border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-[13px] text-danger">
                <AlertCircle className="size-4 shrink-0" /> {error}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="mt-2 w-full"
              icon={isSubmitting ? <Loader2 className="size-4 animate-spin" /> : undefined}
            >
              {isSubmitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        </div>
        <p className="mt-6 text-center font-mono text-[10.5px] uppercase tracking-[0.12em] text-subtle">
          Protected area · all attempts are rate limited
        </p>
      </div>
    </main>
  );
}

"use client";

import { RotateCcw } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/Button";

/** Error boundary for every route below the root layout. */
export default function ErrorBoundary({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh items-center justify-center px-6">
      <div className="max-w-md text-center">
        <p className="label-mono mb-5 text-danger">{"// runtime_error"}</p>
        <h1 className="text-3xl font-semibold tracking-tight">Something went wrong · Nimadir xato ketdi</h1>
        <p className="mt-3 text-muted">
          An unexpected error occurred. Please try again. · Kutilmagan xatolik yuz berdi. Qayta urinib ko&apos;ring.
        </p>
        {error.digest && <p className="mt-3 font-mono text-[11px] text-subtle">ref: {error.digest}</p>}
        <Button className="mt-8" onClick={reset} icon={<RotateCcw className="size-4" />}>
          Try again · Qayta urinish
        </Button>
      </div>
    </main>
  );
}

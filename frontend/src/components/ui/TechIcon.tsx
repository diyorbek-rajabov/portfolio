"use client";

import { useState } from "react";

import { cn, simpleIconUrl } from "@/lib/utils";

/** Real technology logo from Simple Icons, with a monogram fallback. */
export function TechIcon({ icon, name, className }: { icon?: string; name: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!icon || failed) {
    return (
      <span
        aria-hidden
        className={cn(
          "inline-flex size-4 items-center justify-center rounded-[4px] bg-white/10 font-mono text-[8px] font-bold text-fg",
          className,
        )}
      >
        {name.slice(0, 2).toUpperCase()}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- tiny SVG logos from a CDN; no optimisation needed
    <img
      src={simpleIconUrl(icon)}
      alt=""
      aria-hidden
      width={16}
      height={16}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={cn("tech-icon size-4 opacity-80", className)}
    />
  );
}

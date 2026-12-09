"use client";

import { useEffect, useRef } from "react";

/**
 * Desktop-only pointer layer:
 *  - updates --mx / --my on the hovered `[data-spotlight]` element (card spotlights & glow borders)
 *  - renders a soft glow that trails the cursor
 */
export function PointerEffects() {
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine) return;

    const glow = glowRef.current;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let gx = x;
    let gy = y;
    let raf = 0;

    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      const target = (event.target as Element | null)?.closest<HTMLElement>("[data-spotlight]");
      if (target) {
        const rect = target.getBoundingClientRect();
        target.style.setProperty("--mx", `${x - rect.left}px`);
        target.style.setProperty("--my", `${y - rect.top}px`);
      }
      if (glow) glow.style.opacity = "1";
    };

    const tick = () => {
      gx += (x - gx) * 0.12;
      gy += (y - gy) * 0.12;
      if (glow) glow.style.transform = `translate3d(${gx - 200}px, ${gy - 200}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    const onLeave = () => {
      if (glow) glow.style.opacity = "0";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    if (!reduce) raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={glowRef}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[1] hidden size-[400px] rounded-full opacity-0 transition-opacity duration-700 [@media(pointer:fine)]:block"
      style={{
        background: "radial-gradient(circle, rgba(54,214,176,0.07) 0%, rgba(101,168,255,0.03) 35%, transparent 65%)",
      }}
    />
  );
}

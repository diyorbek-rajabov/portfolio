"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

interface Star {
  x: number;
  y: number;
  r: number;
  a: number;
  speed: number;
  phase: number;
  drift: number;
  tint: string;
  sparkle: boolean;
}

interface Glow {
  x: number;
  y: number;
  r: number;
  color: string;
  phase: number;
}

interface StarfieldProps {
  className?: string;
  /** Approximate pixels² per star — lower means denser. */
  density?: number;
  glows?: number;
}

const TINTS = ["255,255,255", "255,255,255", "255,255,255", "190,225,255", "170,240,225"];

/**
 * A lightweight 2D canvas star field. Pauses when off-screen or when the tab is hidden,
 * and renders a single static frame when the user prefers reduced motion.
 */
export function Starfield({ className, density = 5200, glows = 3 }: StarfieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !parent || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let glowPoints: Glow[] = [];
    let frame = 0;
    let running = false;
    let visible = true;

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(420, Math.floor((width * height) / density));
      stars = Array.from({ length: count }, () => {
        const sparkle = Math.random() < 0.06;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: sparkle ? 1.1 + Math.random() * 0.8 : 0.25 + Math.random() * 0.85,
          a: 0.25 + Math.random() * 0.6,
          speed: 0.4 + Math.random() * 1.6,
          phase: Math.random() * Math.PI * 2,
          drift: 0.02 + Math.random() * 0.06,
          tint: TINTS[Math.floor(Math.random() * TINTS.length)],
          sparkle,
        };
      });
      glowPoints = Array.from({ length: glows }, (_, i) => ({
        x: width * (0.15 + Math.random() * 0.7),
        y: height * (0.1 + Math.random() * 0.8),
        r: 2 + Math.random() * 1.5,
        color: i % 2 === 0 ? "101,168,255" : "54,214,176",
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const draw = (time: number) => {
      const t = time / 1000;
      ctx.clearRect(0, 0, width, height);

      for (const s of stars) {
        if (!reduce) {
          s.y -= s.drift;
          if (s.y < -2) {
            s.y = height + 2;
            s.x = Math.random() * width;
          }
        }
        const twinkle = reduce ? 1 : 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
        const alpha = s.a * twinkle;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${s.tint},${alpha})`;
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        if (s.sparkle) {
          // four-point diffraction spike, like the stars in long-exposure photos
          const len = s.r * 4 * twinkle;
          ctx.strokeStyle = `rgba(${s.tint},${alpha * 0.45})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(s.x - len, s.y);
          ctx.lineTo(s.x + len, s.y);
          ctx.moveTo(s.x, s.y - len);
          ctx.lineTo(s.x, s.y + len);
          ctx.stroke();
        }
      }

      for (const g of glowPoints) {
        const pulse = reduce ? 1 : 0.75 + 0.25 * Math.sin(t * 0.8 + g.phase);
        const radius = g.r * 9 * pulse;
        const gradient = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, radius);
        gradient.addColorStop(0, `rgba(${g.color},0.9)`);
        gradient.addColorStop(0.12, `rgba(${g.color},0.55)`);
        gradient.addColorStop(1, `rgba(${g.color},0)`);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(g.x, g.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.95)";
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (time: number) => {
      draw(time);
      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      if (running || reduce || !visible || document.hidden) return;
      running = true;
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    build();
    draw(0);
    start();

    const resizeObserver = new ResizeObserver(() => {
      build();
      draw(performance.now());
    });
    resizeObserver.observe(parent);

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    intersection.observe(canvas);

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [density, glows]);

  return <canvas ref={canvasRef} aria-hidden className={cn("starfield pointer-events-none absolute inset-0", className)} />;
}

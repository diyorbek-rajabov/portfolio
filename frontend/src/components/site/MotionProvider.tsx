"use client";

import { MotionConfig } from "motion/react";

/**
 * Honours the visitor's "reduce motion" OS setting everywhere: Motion skips transform
 * and layout animations while keeping opacity fades, without per-component branching
 * (which would otherwise diverge between server and client render).
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

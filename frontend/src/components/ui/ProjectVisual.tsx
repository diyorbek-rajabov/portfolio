import { cn } from "@/lib/utils";

/** Deterministic pseudo-random generator so a project always gets the same artwork. */
function seeded(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generated "application window" artwork used when a project has no cover image.
 * Purely decorative — it never pretends to be a real screenshot.
 */
export function ProjectVisual({ seed, title, className }: { seed: string; title: string; className?: string }) {
  const rand = seeded(seed);
  const accentFirst = rand() > 0.5;
  const primary = accentFirst ? "#36d6b0" : "#65a8ff";
  const secondary = accentFirst ? "#65a8ff" : "#36d6b0";
  const points = Array.from({ length: 12 }, (_, i) => [i * (300 / 11), 30 + rand() * 70] as const);
  const path = points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${path} L300,120 L0,120 Z`;
  const bars = Array.from({ length: 7 }, () => 20 + rand() * 80);
  const gradientId = `pv-${seed.replace(/[^a-z0-9]/gi, "")}`;

  return (
    <div aria-hidden className={cn("absolute inset-0 overflow-hidden bg-bg-2", className)}>
      <div
        className="absolute inset-0 opacity-70"
        style={{
          background: `radial-gradient(80% 60% at ${20 + rand() * 60}% 0%, ${primary}22, transparent 60%), radial-gradient(60% 60% at 100% 100%, ${secondary}1a, transparent 60%)`,
        }}
      />
      <div className="bg-grid absolute inset-0 opacity-50" />

      <div className="absolute inset-x-[7%] bottom-0 top-[12%] overflow-hidden rounded-t-[10px] border border-b-0 border-white/10 bg-[#0b1117]/90 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]">
        <div className="flex h-7 items-center gap-1.5 border-b border-white/[0.07] px-3">
          <span className="size-2 rounded-full bg-white/15" />
          <span className="size-2 rounded-full bg-white/15" />
          <span className="size-2 rounded-full bg-white/15" />
          <span className="ml-3 h-3.5 flex-1 max-w-[55%] rounded bg-white/[0.04] px-2 font-mono text-[8px] leading-[14px] text-white/30">
            {seed}.app
          </span>
        </div>
        <div className="grid h-full grid-cols-[22%_1fr]">
          <div className="space-y-2 border-r border-white/[0.06] p-3">
            <div className="mb-3 h-2.5 w-2/3 rounded" style={{ background: `${primary}aa` }} />
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-1.5 rounded bg-white/[0.07]" style={{ width: `${50 + rand() * 45}%` }} />
            ))}
          </div>
          <div className="p-3 md:p-4">
            <p className="mb-3 truncate text-[clamp(11px,1.6vw,15px)] font-semibold tracking-tight text-white/85">{title}</p>
            <div className="mb-3 grid grid-cols-3 gap-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="rounded-md border border-white/[0.06] bg-white/[0.02] p-2">
                  <div className="mb-1.5 h-1 w-1/2 rounded bg-white/10" />
                  <div className="h-2 w-3/4 rounded" style={{ background: i === 0 ? `${primary}bb` : "rgba(255,255,255,0.18)" }} />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-[1.6fr_1fr] gap-2">
              <div className="rounded-md border border-white/[0.06] bg-white/[0.02] p-2">
                <svg viewBox="0 0 300 120" className="h-auto w-full" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor={primary} stopOpacity="0.35" />
                      <stop offset="100%" stopColor={primary} stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={area} fill={`url(#${gradientId})`} />
                  <path d={path} fill="none" stroke={primary} strokeWidth="2" vectorEffect="non-scaling-stroke" />
                </svg>
              </div>
              <div className="flex items-end gap-1 rounded-md border border-white/[0.06] bg-white/[0.02] p-2">
                {bars.map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-sm"
                    style={{ height: `${h * 0.6}px`, background: i === 3 ? secondary : "rgba(255,255,255,0.12)" }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { DynamicIcon } from "@/components/ui/DynamicIcon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TechIcon } from "@/components/ui/TechIcon";
import { useI18n } from "@/i18n/provider";
import { cn, pad, tr } from "@/lib/utils";
import type { SkillCategory, SkillLevel } from "@/types/api";

const LEVEL_VALUE: Record<SkillLevel, number> = { core: 3, proficient: 2, familiar: 1 };

function LevelMeter({ level, className }: { level: SkillLevel; className?: string }) {
  const value = LEVEL_VALUE[level] ?? 1;
  return (
    <span className={cn("flex items-center gap-[3px]", className)} aria-hidden>
      {[1, 2, 3].map((step) => (
        <span
          key={step}
          className={cn(
            "h-3 w-1.5 rounded-[2px] transition-all duration-300",
            step <= value
              ? "bg-accent/80 group-hover/row:bg-accent group-hover/row:shadow-[0_0_8px_rgba(54,214,176,0.7)]"
              : "bg-white/10",
          )}
        />
      ))}
    </span>
  );
}

function Marquee({ categories }: { categories: SkillCategory[] }) {
  const items = categories.flatMap((c) => c.skills ?? []);
  const unique = Array.from(new Map(items.map((s) => [s.name, s])).values());
  if (unique.length < 4) return null;
  const loop = [...unique, ...unique];
  return (
    <div className="relative mb-10 overflow-hidden border-y border-line py-4 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
      <ul className="flex w-max animate-marquee gap-10 hover:[animation-play-state:paused]" aria-hidden>
        {loop.map((skill, i) => (
          <li key={`${skill.id}-${i}`} className="flex items-center gap-2.5 font-mono text-[13px] text-muted">
            <TechIcon icon={skill.icon} name={skill.name} className="size-4 opacity-60" />
            {skill.name}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Skills({ categories }: { categories: SkillCategory[] }) {
  const { t, lang } = useI18n();
  const n = categories.length;
  const full = n - (n % 3);

  const legend = (
    <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
      <span className="text-subtle">{t.skills.legend}:</span>
      {(["core", "proficient", "familiar"] as SkillLevel[]).map((level) => (
        <span key={level} className="group/row flex items-center gap-2">
          <LevelMeter level={level} />
          {t.skills[level]}
        </span>
      ))}
    </div>
  );

  return (
    <section id="skills" className="relative py-20 md:py-24 2xl:py-32">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-line-strong to-transparent" />
      <div className="container-page">
        <SectionHeading index="03" label={t.sections.skills} title={t.sections.skills} lead={t.sections.skillsLead} action={legend} />

        {n === 0 ? (
          <p className="rounded-[var(--radius-card)] border border-dashed border-line py-16 text-center text-muted">{t.skills.empty}</p>
        ) : (
          <>
            <Marquee categories={categories} />
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-6">
              {categories.map((category, i) => {
                const span = i < full ? "lg:col-span-2" : n % 3 === 1 ? "md:col-span-2 lg:col-span-6" : "lg:col-span-3";
                const skills = category.skills ?? [];
                return (
                  <Reveal
                    key={category.id}
                    delay={(i % 3) * 0.08}
                    data-spotlight
                    className={cn("spotlight glow-border surface flex flex-col rounded-[var(--radius-card)] p-5 md:p-6", span)}
                  >
                    <header className="mb-5 flex items-center justify-between gap-3 border-b border-line pb-4">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 items-center justify-center rounded-[9px] border border-accent/25 bg-accent/[0.07] text-accent">
                          <DynamicIcon name={category.icon} className="size-4" />
                        </span>
                        <h3 className="text-[15px] font-semibold tracking-tight">{tr(category, "name", lang)}</h3>
                      </div>
                      <span className="font-mono text-[11px] text-subtle">
                        {pad(i + 1)} / {pad(skills.length)}
                      </span>
                    </header>
                    <ul
                      className={cn(
                        "grid gap-1",
                        span.includes("col-span-6") && "lg:grid-cols-3 lg:gap-x-6",
                        span.includes("col-span-3") && "lg:grid-cols-2 lg:gap-x-6",
                      )}
                    >
                      {skills.map((skill) => (
                        <li
                          key={skill.id}
                          className="group/row -mx-2 flex items-center justify-between gap-3 rounded-[8px] px-2 py-2 transition-colors hover:bg-white/[0.035]"
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <span className="flex size-7 shrink-0 items-center justify-center rounded-[7px] border border-line bg-bg/60 transition-colors group-hover/row:border-accent/40">
                              <TechIcon icon={skill.icon} name={skill.name} className="size-3.5" />
                            </span>
                            <span className="truncate text-[14px] text-fg/90">{skill.name}</span>
                          </span>
                          <span className="flex shrink-0 items-center gap-2.5">
                            <span aria-hidden className="hidden font-mono text-[10px] uppercase tracking-[0.1em] text-subtle transition-colors group-hover/row:text-muted sm:inline">
                              {t.skills[skill.level]}
                            </span>
                            <LevelMeter level={skill.level} />
                            <span className="sr-only">{t.skills[skill.level]}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

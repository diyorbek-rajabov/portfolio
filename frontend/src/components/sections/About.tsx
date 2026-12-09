"use client";

import { GraduationCap, MapPin, Target } from "lucide-react";

import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useI18n } from "@/i18n/provider";
import { cn, lines, pad, tr } from "@/lib/utils";
import type { Education, Profile } from "@/types/api";

interface AboutProps {
  profile: Profile;
  education: Education[];
  showEducation: boolean;
  stats: { projects: number; technologies: number };
}

export function About({ profile, education, showEducation, stats }: AboutProps) {
  const { t, lang } = useI18n();
  const story = tr(profile, "story", lang)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const philosophy = tr(profile, "philosophy", lang);
  const steps = lines(tr(profile, "approach", lang));
  const goals = tr(profile, "goals", lang);
  const interests = lines(tr(profile, "interests", lang));
  const location = tr(profile, "location", lang);

  const numbers = [
    stats.projects ? { value: pad(stats.projects), label: t.about.statProjects } : null,
    stats.technologies ? { value: `${stats.technologies}+`, label: t.about.statTech } : null,
    profile.years_experience
      ? { value: `${profile.years_experience}+`, label: t.about.statYears }
      : { value: "24/7", label: t.about.statLearning },
  ].filter(Boolean) as { value: string; label: string }[];

  return (
    <section id="about" className="relative py-20 md:py-24 2xl:py-32">
      <div className="container-page">
        <SectionHeading index="01" label={t.sections.about} title={t.sections.aboutLead} />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-8">
          {/* story */}
          <Reveal
            data-spotlight
            className="spotlight glow-border surface relative flex flex-col overflow-hidden rounded-[var(--radius-card)] p-7 md:p-10"
          >
            <div aria-hidden className="absolute -right-24 -top-24 size-72 rounded-full bg-accent/[0.07] blur-3xl" />
            <p className="label-mono mb-6">{t.about.story}</p>

            <div className="relative space-y-5 text-pretty">
              {story.map((paragraph, i) => (
                <p
                  key={i}
                  className={cn(
                    i === 0
                      ? "text-[clamp(1.15rem,min(1.8vw,3.6vh),1.5rem)] font-medium leading-[1.5] tracking-[-0.01em] text-fg"
                      : "text-[15px] leading-[1.8] text-muted md:text-base",
                  )}
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {philosophy && (
              <blockquote className="relative mt-8 border-l-2 border-accent pl-5 text-[15px] italic leading-relaxed text-fg/85 md:text-base">
                “{philosophy}”
              </blockquote>
            )}

            <div className="relative mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-8">
              <span className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full border border-accent/40 bg-accent/10 font-mono text-[12px] font-semibold text-accent">
                  {profile.initials || "RD"}
                </span>
                <span className="text-[15px] font-semibold">{profile.name}</span>
              </span>
              {location && (
                <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                  <MapPin className="size-3.5 text-accent" aria-hidden /> {location}
                </span>
              )}
            </div>
          </Reveal>

          <div className="flex flex-col gap-6">
            {numbers.length > 0 && (
              <Reveal delay={0.1}>
                <dl
                  className={cn(
                    "grid overflow-hidden rounded-[var(--radius-card)] border border-line bg-card/60",
                    numbers.length === 3 ? "grid-cols-3" : "grid-cols-2",
                  )}
                >
                  {numbers.map((n, i) => (
                    <div key={n.label} className={cn("flex flex-col-reverse p-5", i < numbers.length - 1 && "border-r border-line")}>
                      <dt className="label-mono mt-1.5 text-[10px] leading-snug">{n.label}</dt>
                      <dd className="text-gradient text-[clamp(1.7rem,3vw,2.4rem)] font-semibold tracking-[-0.04em] tabular-nums">
                        {n.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            )}

            {steps.length > 0 && (
              <Reveal delay={0.15} className="surface rounded-[var(--radius-card)] p-6 md:p-7">
                <p className="label-mono mb-5">{t.about.approach}</p>
                <ol className="space-y-4">
                  {steps.map((step, i) => (
                    <li key={step} className="flex gap-4">
                      <span className="mt-0.5 font-mono text-[12px] text-accent tabular-nums">{pad(i + 1)}</span>
                      <span className="text-[14.5px] leading-relaxed text-fg/85">{step}</span>
                    </li>
                  ))}
                </ol>
              </Reveal>
            )}

            {goals && (
              <Reveal delay={0.2} className="surface flex gap-4 rounded-[var(--radius-card)] p-6 md:p-7">
                <Target className="mt-0.5 size-5 shrink-0 text-accent-2" strokeWidth={1.5} aria-hidden />
                <div>
                  <p className="label-mono mb-2">{t.about.goals}</p>
                  <p className="text-[14.5px] leading-relaxed text-fg/85">{goals}</p>
                </div>
              </Reveal>
            )}

            {interests.length > 0 && (
              <Reveal delay={0.2} className="surface rounded-[var(--radius-card)] p-6">
                <p className="label-mono mb-4">{t.about.interests}</p>
                <ul className="flex flex-wrap gap-2">
                  {interests.map((interest) => (
                    <li
                      key={interest}
                      className="rounded-full border border-line bg-white/[0.02] px-3.5 py-1.5 text-[13px] text-fg/85"
                    >
                      {interest}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}

            {showEducation && education.length > 0 && (
              <Reveal delay={0.25} className="surface rounded-[var(--radius-card)] p-6">
                <p className="label-mono mb-4 flex items-center gap-2">
                  <GraduationCap className="size-4 text-accent" strokeWidth={1.5} aria-hidden /> {t.about.education}
                </p>
                <ul className="divide-y divide-line">
                  {education.map((item) => (
                    <li key={item.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                      <div>
                        <p className="text-[15px] font-medium">
                          {tr(item, "degree", lang)}
                          {tr(item, "field", lang) && <span className="text-muted"> · {tr(item, "field", lang)}</span>}
                        </p>
                        {item.institution_url ? (
                          <a
                            href={item.institution_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[13px] text-accent hover:underline"
                          >
                            {item.institution}
                          </a>
                        ) : (
                          <p className="text-[13px] text-muted">{item.institution}</p>
                        )}
                      </div>
                      <span className="shrink-0 font-mono text-[11px] tabular-nums text-subtle">
                        {item.start_year} — {item.end_year ?? t.experience.present}
                      </span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

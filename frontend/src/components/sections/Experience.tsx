"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import { ArrowUpRight, Briefcase, MapPin } from "lucide-react";
import { useRef } from "react";

import { Starfield } from "@/components/site/Starfield";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useI18n } from "@/i18n/provider";
import { cn, formatMonthYear, tr } from "@/lib/utils";
import type { Experience as ExperienceItem } from "@/types/api";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger, useGSAP);

function ExperienceCard({ item, side }: { item: ExperienceItem; side: "left" | "right" }) {
  const { t, lang } = useI18n();
  const start = formatMonthYear(item.start_date, lang);
  const end = item.is_current ? t.experience.present : formatMonthYear(item.end_date, lang);
  const location = tr(item, "location", lang);
  const type = tr(item, "employment_type", lang);

  return (
    <motion.article
      initial={{ opacity: 0, x: side === "left" ? -40 : 40, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -15% 0px" }}
      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
      data-spotlight
      className="spotlight glow-border glass relative rounded-[var(--radius-card)] p-6 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)] md:p-7"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <h3 className="text-lg font-semibold tracking-tight md:text-xl">{tr(item, "role", lang)}</h3>
        {item.is_current && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-2/40 bg-accent-2/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-accent-2">
            <span className="size-1.5 animate-pulse rounded-full bg-accent-2" />
            {t.experience.current}
          </span>
        )}
      </div>

      <p className="mt-2 text-[15px]">
        {item.company_url ? (
          <a
            href={item.company_url}
            target="_blank"
            rel="noopener noreferrer"
            className="group/co inline-flex items-center gap-1 text-accent-2 transition-colors hover:text-accent"
          >
            {item.company}
            <ArrowUpRight className="size-3.5 transition-transform group-hover/co:-translate-y-0.5 group-hover/co:translate-x-0.5" />
          </a>
        ) : (
          <span className="text-accent-2">{item.company}</span>
        )}
      </p>

      <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
        <span className="tabular-nums">
          {start} — {end}
        </span>
        {type && (
          <span className="flex items-center gap-1">
            <Briefcase className="size-3" /> {type}
          </span>
        )}
        {location && (
          <span className="flex items-center gap-1">
            <MapPin className="size-3" /> {location}
          </span>
        )}
      </p>

      {tr(item, "description", lang) && (
        <p className="mt-4 text-pretty text-[14px] leading-relaxed text-fg/75">{tr(item, "description", lang)}</p>
      )}

      {item.tags.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-1.5">
          {item.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-md border border-line bg-white/[0.04] px-2 py-0.5 font-mono text-[10.5px] text-fg/80"
            >
              {tag}
            </li>
          ))}
        </ul>
      )}
    </motion.article>
  );
}

export function Experience({ items, index = "04" }: { items: ExperienceItem[]; index?: string }) {
  const { t, lang } = useI18n();
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const fill = scope.current?.querySelectorAll<HTMLElement>("[data-line-fill]");
      if (!fill?.length) return;
      if (reduce) {
        gsap.set(fill, { scaleY: 1 });
        gsap.set("[data-node]", { attr: { "data-active": "true" } });
        return;
      }
      gsap.fromTo(
        fill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: "[data-timeline]", start: "top 65%", end: "bottom 65%", scrub: 0.6 },
        },
      );
      gsap.utils.toArray<HTMLElement>("[data-node]").forEach((node) => {
        ScrollTrigger.create({
          trigger: node,
          start: "top 65%",
          onEnter: () => node.setAttribute("data-active", "true"),
          onLeaveBack: () => node.setAttribute("data-active", "false"),
        });
      });
    },
    { scope, dependencies: [items.length, lang] },
  );

  return (
    <section id="experience" className="relative isolate overflow-hidden bg-deep py-20 md:py-24 2xl:py-32">
      <div aria-hidden className="absolute inset-0 -z-10">
        <Starfield density={3600} glows={4} />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-bg to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" />
        <div className="absolute left-1/2 top-1/3 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-accent-2/[0.05] blur-[140px]" />
      </div>

      <div ref={scope} className="container-page">
        <SectionHeading index={index} label={t.sections.experience} title={t.sections.experience} lead={t.sections.experienceLead} />

        {items.length === 0 ? (
          <p className="glass rounded-[var(--radius-card)] py-16 text-center text-muted">{t.experience.empty}</p>
        ) : (
          <div data-timeline className="relative">
            {/* track */}
            <div aria-hidden className="absolute bottom-0 left-[15px] top-0 w-px bg-white/10 md:left-1/2 md:-translate-x-1/2">
              <div
                data-line-fill
                className="absolute inset-0 origin-top bg-gradient-to-b from-accent-2 via-accent to-accent-2 shadow-[0_0_12px_rgba(101,168,255,0.8)]"
              />
            </div>

            <ol className="relative space-y-12 md:space-y-20">
              {items.map((item, i) => {
                const side = i % 2 === 0 ? "left" : "right";
                const year = item.start_date.slice(0, 4);
                return (
                  <li key={item.id} className="relative grid grid-cols-[32px_minmax(0,1fr)] gap-5 md:grid-cols-[minmax(0,1fr)_56px_minmax(0,1fr)] md:gap-0">
                    {/* node */}
                    <div className="relative flex justify-center pt-7 md:col-start-2 md:row-start-1">
                      <span
                        data-node
                        data-active="false"
                        className="group/node relative flex size-[15px] items-center justify-center rounded-full border border-white/25 bg-deep transition-all duration-500 data-[active=true]:border-accent-2 data-[active=true]:shadow-[0_0_0_5px_rgba(101,168,255,0.12),0_0_24px_rgba(101,168,255,0.9)]"
                      >
                        <span className="size-[7px] rounded-full bg-white/30 transition-colors duration-500 group-data-[active=true]/node:bg-accent-2" />
                        {item.is_current && (
                          <span className="absolute inset-[-6px] animate-ping rounded-full border border-accent-2/40" />
                        )}
                      </span>
                    </div>

                    {/* card */}
                    <div
                      className={cn(
                        "md:row-start-1",
                        side === "left" ? "md:col-start-1 md:pr-10" : "md:col-start-3 md:pl-10",
                      )}
                    >
                      <ExperienceCard item={item} side={side} />
                    </div>

                    {/* opposite side: big year marker (desktop) */}
                    <div
                      aria-hidden
                      className={cn(
                        "hidden pt-4 md:row-start-1 md:block",
                        side === "left" ? "md:col-start-3 md:pl-10" : "md:col-start-1 md:pr-10 md:text-right",
                      )}
                    >
                      <span className="block font-mono text-[clamp(2.5rem,5vw,4.5rem)] font-light leading-none tracking-[-0.05em] text-white/[0.07]">
                        {year}
                      </span>
                      <span className="label-mono mt-2 block text-[10px] text-subtle">
                        {formatMonthYear(item.start_date, lang)} —{" "}
                        {item.is_current ? t.experience.present : formatMonthYear(item.end_date, lang)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}

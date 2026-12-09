"use client";

import { ArrowUpRight, Check } from "lucide-react";

import { DynamicIcon } from "@/components/ui/DynamicIcon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useI18n } from "@/i18n/provider";
import { lines, pad, tr } from "@/lib/utils";
import type { Service } from "@/types/api";

export const PREFILL_EVENT = "portfolio:prefill-subject";

export function Services({ services, index = "05" }: { services: Service[]; index?: string }) {
  const { t, lang } = useI18n();

  const discuss = (title: string) => {
    window.dispatchEvent(new CustomEvent(PREFILL_EVENT, { detail: title }));
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="services" className="relative py-20 md:py-24 2xl:py-32">
      <div className="container-page">
        <SectionHeading index={index} label={t.sections.services} title={t.sections.services} lead={t.sections.servicesLead} />

        {services.length === 0 ? (
          <p className="rounded-[var(--radius-card)] border border-dashed border-line py-16 text-center text-muted">
            {t.services.empty}
          </p>
        ) : (
          <ul className="grid overflow-hidden rounded-[var(--radius-card)] border border-line md:grid-cols-2 lg:grid-cols-3">
            {services.map((service, i) => {
              const title = tr(service, "title", lang);
              const deliverables = lines(tr(service, "deliverables", lang));
              return (
                <Reveal
                  as="li"
                  key={service.id}
                  delay={(i % 3) * 0.06}
                  className="-mb-px -mr-px border-b border-r border-line"
                >
                  <button
                    type="button"
                    onClick={() => discuss(title)}
                    data-spotlight
                    className="spotlight group relative flex h-full w-full flex-col bg-card/40 p-7 text-left transition-colors duration-500 hover:bg-card md:p-8"
                  >
                    <div className="mb-10 flex items-start justify-between">
                      <span className="flex size-11 items-center justify-center rounded-[11px] border border-line bg-bg/60 text-muted transition-all duration-500 group-hover:border-accent/50 group-hover:text-accent group-hover:shadow-[0_0_30px_-6px_rgba(54,214,176,0.6)]">
                        <DynamicIcon name={service.icon} className="size-5" />
                      </span>
                      <span className="font-mono text-[11px] text-subtle transition-colors group-hover:text-accent">
                        {pad(i + 1)}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
                    <p className="mt-3 text-pretty text-[14px] leading-relaxed text-muted">{tr(service, "description", lang)}</p>
                    {deliverables.length > 0 && (
                      <ul className="mt-5 space-y-1.5">
                        {deliverables.map((d) => (
                          <li key={d} className="flex items-center gap-2 text-[13px] text-fg/75">
                            <Check className="size-3.5 text-accent" /> {d}
                          </li>
                        ))}
                      </ul>
                    )}
                    <span className="mt-auto flex items-center gap-2 pt-8 font-mono text-[11px] uppercase tracking-[0.12em] text-subtle transition-colors group-hover:text-accent">
                      {t.services.discuss}
                      <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </button>
                </Reveal>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

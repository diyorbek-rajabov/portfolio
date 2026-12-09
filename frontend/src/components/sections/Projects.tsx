"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, ExternalLink, FolderOpen, Lock, Maximize2, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { GithubIcon } from "@/components/ui/BrandIcons";
import { ProjectVisual } from "@/components/ui/ProjectVisual";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TechIcon } from "@/components/ui/TechIcon";
import { useI18n } from "@/i18n/provider";
import { cn, lines, pad, tr } from "@/lib/utils";
import type { ProjectSummary } from "@/types/api";

const EASE = [0.16, 1, 0.3, 1] as const;
const MAX_FEATURES = 4;

interface Slide {
  key: string;
  src: string;
  caption: string;
}

function slidesFor(project: ProjectSummary, lang: "uz" | "en"): Slide[] {
  const slides: Slide[] = [];
  if (project.cover_image) slides.push({ key: "cover", src: project.cover_image, caption: "" });
  for (const image of project.images ?? []) {
    slides.push({ key: `img-${image.id}`, src: image.image, caption: tr(image, "caption", lang) });
  }
  return slides;
}

/* -------------------------------------------------------------------------- */
/*  Lightbox                                                                  */
/* -------------------------------------------------------------------------- */

function Lightbox({
  slides,
  index,
  title,
  onIndex,
  onClose,
}: {
  slides: Slide[];
  index: number;
  title: string;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const closeRef = useRef<HTMLButtonElement>(null);
  const count = slides.length;
  const go = useCallback((step: number) => onIndex((index + step + count) % count), [index, count, onIndex]);

  useEffect(() => {
    closeRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  const slide = slides[index];

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[100] flex flex-col bg-bg/95 backdrop-blur-md"
      onClick={onClose}
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-6" onClick={(e) => e.stopPropagation()}>
        <p className="min-w-0 truncate font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
          <span className="text-fg">{title}</span>
          <span className="mx-2 text-subtle">/</span>
          <span className="tabular-nums">
            {index + 1} / {count}
          </span>
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={t.projects.close}
          className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-white/5 text-fg transition-colors hover:border-accent/60 hover:text-accent"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="relative min-h-0 flex-1 px-4 md:px-20" onClick={(e) => e.stopPropagation()}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slide.key}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3, ease: EASE }}
            drag={count > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60) go(1);
              else if (info.offset.x > 60) go(-1);
            }}
            className="relative h-full w-full"
          >
            <Image src={slide.src} alt={slide.caption || title} fill sizes="100vw" quality={90} className="object-contain" />
          </motion.div>
        </AnimatePresence>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label={t.projects.prev}
              className="absolute left-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-bg/70 text-fg backdrop-blur transition-colors hover:border-accent/60 hover:text-accent md:left-5"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label={t.projects.next}
              className="absolute right-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-bg/70 text-fg backdrop-blur transition-colors hover:border-accent/60 hover:text-accent md:right-5"
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
      </div>

      <div className="px-4 pb-5 pt-3 text-center md:px-6" onClick={(e) => e.stopPropagation()}>
        {slide.caption && <p className="mb-3 text-sm text-fg/80">{slide.caption}</p>}
        {count > 1 && (
          <div className="mx-auto flex max-w-full justify-center gap-2 overflow-x-auto pb-1">
            {slides.map((s, i) => (
              <button
                key={s.key}
                type="button"
                onClick={() => onIndex(i)}
                aria-label={`${i + 1} / ${count}`}
                aria-current={i === index}
                className={cn(
                  "relative h-12 w-20 shrink-0 overflow-hidden rounded-md border transition-all",
                  i === index ? "border-accent opacity-100" : "border-line opacity-50 hover:opacity-90",
                )}
              >
                <Image src={s.src} alt="" fill sizes="80px" className="object-cover object-top" />
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.div>,
    document.body,
  );
}

/* -------------------------------------------------------------------------- */
/*  Gallery                                                                   */
/* -------------------------------------------------------------------------- */

function Gallery({ project, title, wide }: { project: ProjectSummary; title: string; wide: boolean }) {
  const { t, lang } = useI18n();
  const slides = slidesFor(project, lang);
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const current = Math.min(index, Math.max(count - 1, 0));
  const go = (step: number) => setIndex((current + step + count) % count);

  if (count === 0) {
    return (
      <div className="relative aspect-[16/10] overflow-hidden rounded-[14px] border border-line">
        <ProjectVisual seed={project.slug} title={title} />
      </div>
    );
  }

  const slide = slides[current];

  return (
    <div>
      <div className="group/gallery relative aspect-[16/10] overflow-hidden rounded-[14px] border border-line bg-bg-2">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.button
            key={slide.key}
            type="button"
            onClick={() => setOpen(true)}
            aria-label={`${t.projects.openImage}: ${slide.caption || title}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            drag={count > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.15}
            onDragEnd={(_, info) => {
              if (info.offset.x < -50) go(1);
              else if (info.offset.x > 50) go(-1);
            }}
            className="absolute inset-0 cursor-zoom-in"
          >
            <Image
              src={slide.src}
              alt={slide.caption || title}
              fill
              sizes={wide ? "(min-width: 1024px) 640px, 100vw" : "(min-width: 1024px) 560px, 100vw"}
              className="pointer-events-none object-cover object-top transition-transform duration-700 group-hover/gallery:scale-[1.02]"
            />
          </motion.button>
        </AnimatePresence>

        <span className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-white/10 bg-bg/75 px-3 py-1 font-mono text-[11px] tabular-nums text-fg backdrop-blur">
          {current + 1} / {count}
        </span>
        <span className="pointer-events-none absolute right-3 top-3 flex size-8 items-center justify-center rounded-full border border-white/10 bg-bg/75 text-fg opacity-0 backdrop-blur transition-opacity group-hover/gallery:opacity-100">
          <Maximize2 className="size-3.5" />
        </span>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label={t.projects.prev}
              className="absolute left-3 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-bg/75 text-fg backdrop-blur transition-all hover:border-accent/60 hover:text-accent md:opacity-0 md:group-hover/gallery:opacity-100"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label={t.projects.next}
              className="absolute right-3 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-bg/75 text-fg backdrop-blur transition-all hover:border-accent/60 hover:text-accent md:opacity-0 md:group-hover/gallery:opacity-100"
            >
              <ChevronRight className="size-4" />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {slides.map((s, i) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${t.projects.gallery} ${i + 1} / ${count}`}
              aria-current={i === current}
              className={cn(
                "relative aspect-[16/10] w-[calc((100%-2rem)/5)] min-w-[72px] shrink-0 overflow-hidden rounded-[8px] border transition-all duration-300",
                i === current
                  ? "border-accent-2 shadow-[0_0_0_1px_rgba(101,168,255,0.5)]"
                  : "border-line opacity-55 hover:opacity-100",
              )}
            >
              <Image src={s.src} alt="" fill sizes="120px" className="object-cover object-top" />
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {open && (
          <Lightbox slides={slides} index={current} title={title} onIndex={setIndex} onClose={() => setOpen(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Project card                                                              */
/* -------------------------------------------------------------------------- */

function ProjectCard({ project, index }: { project: ProjectSummary; index: number }) {
  const { t, lang } = useI18n();
  const title = tr(project, "title", lang);
  const category = tr(project, "category", lang);
  const summary = tr(project, "summary", lang);
  const features = lines(tr(project, "features", lang)).slice(0, MAX_FEATURES);
  const flipped = index % 2 === 1;

  return (
    <motion.article
      id={`project-${project.slug}`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.9, ease: EASE }}
      data-spotlight
      className="spotlight glow-border relative scroll-mt-24 overflow-hidden rounded-[22px] border border-line bg-card/80 p-5 sm:p-7 lg:p-10"
    >
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-32 size-80 rounded-full bg-accent-2/[0.06] blur-[100px]" />

      <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-12">
        {/* content */}
        <div className={cn("relative order-2 min-w-0", flipped ? "lg:order-2" : "lg:order-1")}>
          <p className="label-mono mb-4 flex flex-wrap items-center gap-2 text-[10.5px]">
            <span aria-hidden className="mr-1 inline-flex items-center gap-2 text-foreground/80">
              {pad(index + 1)}
              <span className="h-px w-6 bg-gradient-to-r from-accent to-transparent" />
            </span>
            <span className="text-accent">{category || "—"}</span>
            {project.year && (
              <>
                <span className="text-subtle">·</span>
                <span>{project.year}</span>
              </>
            )}
            {project.is_featured && (
              <span className="ml-1 rounded-md border border-accent/40 px-1.5 py-0.5 text-[9.5px] text-accent">
                {t.projects.featured}
              </span>
            )}
          </p>

          <h3 className="text-[clamp(1.75rem,3vw,2.4rem)] font-semibold leading-[1.05] tracking-[-0.03em]">{title}</h3>

          {summary && <p className="mt-4 text-pretty text-[15px] leading-relaxed text-muted md:text-base">{summary}</p>}

          {features.length > 0 && (
            <ul className="mt-6 space-y-2.5">
              {features.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-[14.5px] leading-snug text-fg/90">
                  <span className="mt-[1px] flex size-5 shrink-0 items-center justify-center rounded-[6px] bg-gradient-to-br from-accent to-accent-2 text-on-accent">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  {feature}
                </li>
              ))}
            </ul>
          )}

          {project.technologies.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <li
                  key={tech.id}
                  className="flex items-center gap-1.5 rounded-md border border-line bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-fg/85"
                >
                  <TechIcon icon={tech.icon} name={tech.name} className="size-3" />
                  {tech.name}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-accent px-4 font-mono text-[11px] uppercase tracking-[0.1em] text-on-accent transition-colors hover:bg-accent/85"
              >
                <ExternalLink className="size-3.5" /> {t.projects.liveDemo}
              </a>
            )}
            {project.github_url ? (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-line px-4 font-mono text-[11px] uppercase tracking-[0.1em] text-fg/90 transition-colors hover:border-accent/50 hover:text-accent"
              >
                <GithubIcon className="size-3.5" /> {t.projects.source}
              </a>
            ) : (
              <span className="inline-flex h-10 items-center gap-2 rounded-full border border-dashed border-line-strong px-4 text-[13px] text-muted">
                <Lock className="size-3.5" /> {t.projects.privateRepo}
              </span>
            )}
          </div>
        </div>

        {/* gallery */}
        <div className={cn("order-1 min-w-0", flipped ? "lg:order-1" : "lg:order-2")}>
          <Gallery project={project} title={title} wide={project.is_featured} />
        </div>
      </div>
    </motion.article>
  );
}

export function Projects({ projects, githubUrl }: { projects: ProjectSummary[]; githubUrl?: string }) {
  const { t } = useI18n();

  return (
    <section id="projects" className="relative py-20 md:py-24 2xl:py-32">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-line-strong to-transparent" />
      <div className="container-page">
        <SectionHeading
          index="02"
          label={t.sections.projects}
          title={
            <>
              {t.sections.projects}
              <span className="text-subtle"> — {String(projects.length).padStart(2, "0")}</span>
            </>
          }
          lead={t.sections.projectsLead}
        />

        {projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border border-dashed border-line py-20 text-center text-muted">
            <FolderOpen className="size-6" strokeWidth={1.5} />
            <p>{t.projects.empty}</p>
          </div>
        ) : (
          <div className="space-y-6 md:space-y-8">
            {projects.map((project, i) => (
              <ProjectCard key={project.id} project={project} index={i} />
            ))}
          </div>
        )}

        {githubUrl && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: EASE }}
            className="mt-10 flex justify-center md:mt-14"
          >
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex h-14 items-center gap-3 rounded-full border border-line-strong bg-white/[0.03] px-7 text-[15px] font-semibold text-fg backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-accent/[0.06] hover:shadow-[0_10px_40px_-12px_rgba(54,214,176,0.45)]"
            >
              <GithubIcon className="size-[18px] transition-colors group-hover:text-accent" />
              {t.projects.moreOnGithub}
              <ArrowUpRight className="size-4 text-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
            </a>
          </motion.div>
        )}
      </div>
    </section>
  );
}

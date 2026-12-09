"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown, Download, MapPin } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { Starfield } from "@/components/site/Starfield";
import { SocialLinks } from "@/components/site/SocialLinks";
import { ButtonLink } from "@/components/ui/Button";
import { useI18n } from "@/i18n/provider";
import { cn, tr } from "@/lib/utils";
import type { Profile } from "@/types/api";

const EASE = [0.16, 1, 0.3, 1] as const;

function Line({ children, delay, className }: { children: React.ReactNode; delay: number; className?: string }) {
  return (
    <span className="-mb-[0.16em] block overflow-hidden pb-[0.16em]">
      <motion.span
        className={cn("block", className)}
        initial={{ y: "105%" }}
        animate={{ y: "0%" }}
        transition={{ duration: 1.1, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

function useClock(timeZone = "Asia/Tashkent") {
  const [time, setTime] = useState<string>("");
  useEffect(() => {
    const format = () => {
      try {
        setTime(
          new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone }).format(
            new Date(),
          ),
        );
      } catch {
        setTime(new Date().toLocaleTimeString());
      }
    };
    format();
    const id = window.setInterval(format, 1000);
    return () => window.clearInterval(id);
  }, [timeZone]);
  return time;
}

function Typewriter({ words }: { words: readonly string[] }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (reduce || words.length === 0) return;
    const word = words[index % words.length];
    let delay = deleting ? 35 : 75;
    if (!deleting && text === word) delay = 1800;
    else if (deleting && text === "") delay = 350;
    const id = window.setTimeout(() => {
      if (!deleting && text === word) setDeleting(true);
      else if (deleting && text === "") {
        setDeleting(false);
        setIndex((i) => (i + 1) % words.length);
      } else setText(word.slice(0, text.length + (deleting ? -1 : 1)));
    }, delay);
    return () => window.clearTimeout(id);
  }, [text, deleting, index, words, reduce]);

  return (
    <span aria-hidden className="inline-flex min-h-[1.5em] items-center">
      <span>{reduce ? words[0] : text}</span>
      <span className="ml-1 inline-block h-[1.05em] w-[0.5em] animate-pulse bg-accent" />
    </span>
  );
}

function SystemLog({ profile, projectsCount }: { profile: Profile; projectsCount: number }) {
  const { t, lang } = useI18n();
  const entries = [
    ["init", "portfolio.runtime loaded"],
    ["lang", lang === "uz" ? "o'zbekcha" : "english"],
    ["data", `${projectsCount} projects indexed`],
    ["status", profile.is_available ? "accepting new work" : "currently focused"],
  ];
  return (
    <div className="glass rounded-[12px] p-4 font-mono text-[11px] leading-relaxed">
      <div className="mb-3 flex items-center justify-between border-b border-line pb-2.5">
        <span className="flex items-center gap-1.5" aria-hidden>
          <span className="size-2 rounded-full bg-white/15" />
          <span className="size-2 rounded-full bg-white/15" />
          <span className="size-2 rounded-full bg-accent/70" />
        </span>
        <span className="text-subtle">{t.hero.logTitle}</span>
      </div>
      <ul className="space-y-1">
        {entries.map(([key, value], i) => (
          <motion.li
            key={key}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.2 + i * 0.18, duration: 0.5 }}
            className="flex gap-2 text-muted"
          >
            <span className="text-subtle">[{String(i).padStart(2, "0")}]</span>
            <span className="text-accent">{key}</span>
            <span className="truncate">{value}</span>
          </motion.li>
        ))}
        <li className="flex items-center gap-2 text-muted">
          <span className="text-accent">❯</span>
          <span className="inline-block h-3.5 w-[7px] animate-pulse bg-accent/80" aria-hidden />
        </li>
      </ul>
    </div>
  );
}

function Portrait({ profile }: { profile: Profile }) {
  const { t } = useI18n();
  return (
    <div className="corners relative aspect-[4/5] w-full p-3 [--s:18px]">
      <div className="relative h-full w-full overflow-hidden rounded-[10px] border border-line bg-card">
        {profile.avatar ? (
          <Image
            src={profile.avatar}
            alt={`${profile.name} — ${t.hero.portraitAlt}`}
            fill
            priority
            sizes="(min-width: 1024px) 420px, 90vw"
            className="object-cover grayscale-[35%] transition-all duration-700 hover:grayscale-0"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-dots absolute inset-0 opacity-60" aria-hidden />
            <svg viewBox="0 0 200 200" className="absolute size-[85%] animate-spin-slow opacity-60" aria-hidden>
              <circle cx="100" cy="100" r="96" fill="none" stroke="var(--color-line-strong)" strokeDasharray="2 6" />
              <circle cx="100" cy="100" r="70" fill="none" stroke="rgba(54,214,176,0.25)" />
              <circle cx="100" cy="4" r="2.5" fill="#36d6b0" />
              <circle cx="170" cy="100" r="2" fill="#65a8ff" />
            </svg>
            <span className="relative text-[clamp(3.25rem,min(8vw,13vh),6.5rem)] font-semibold tracking-[-0.06em] text-gradient">
              {profile.initials}
            </span>
          </div>
        )}
        {/* scanline + vignette */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(255,255,255,0.025)_0px,rgba(255,255,255,0.025)_1px,transparent_1px,transparent_3px)]"
        />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg/80 via-transparent to-transparent" />
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
          <span className="rounded-md border border-line bg-bg/70 px-2 py-1 text-muted backdrop-blur">
            ID://{profile.initials.toLowerCase()}.dev
          </span>
          <span className="flex items-center gap-1.5 rounded-md border border-accent/30 bg-bg/70 px-2 py-1 text-accent backdrop-blur">
            <span className="size-1.5 rounded-full bg-accent" /> {t.hero.online}
          </span>
        </div>
      </div>
    </div>
  );
}

export function Hero({ profile, projectsCount }: { profile: Profile; projectsCount: number }) {
  const { t, lang } = useI18n();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 80]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, reduce ? 1 : 0.3]);
  const clock = useClock();

  const title = tr(profile, "title", lang);
  const location = tr(profile, "location", lang);
  const availability = tr(profile, "availability", lang);
  const intro = tr(profile, "intro", lang);
  const nameParts = (profile.name || "Rajabov Diyorbek").trim().split(/\s+/);

  const meta = [
    { label: t.hero.role, value: title },
    { label: t.hero.location, value: location || "—" },
    profile.years_experience
      ? {
          label: t.hero.experience,
          value: `${profile.years_experience} ${profile.years_experience === 1 ? t.hero.year : t.hero.years}`,
        }
      : { label: t.hero.projects, value: projectsCount ? `${projectsCount} ${t.hero.projectsDone}` : "—" },
    {
      label: t.hero.timezone,
      value: clock ? `${profile.timezone || "UTC+5"} · ${clock}` : profile.timezone || "—",
    },
  ];

  return (
    <section ref={ref} id="home" className="relative isolate overflow-hidden pb-16 pt-28 md:pb-20 md:pt-28 2xl:pb-28 2xl:pt-40">
      {/* background */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_50%_30%,black_20%,transparent_75%)]" />
        <Starfield density={9000} glows={2} className="opacity-70" />
        <div className="absolute -left-40 top-10 h-[480px] w-[480px] rounded-full bg-accent/[0.07] blur-[120px]" />
        <div className="absolute -right-40 top-40 h-[420px] w-[420px] rounded-full bg-accent-2/[0.07] blur-[120px]" />
      </div>

      <motion.div style={{ opacity: fade }} className="container-page">
        <div className="grid items-start gap-14 lg:min-h-[calc(100svh-7rem)] lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:content-center lg:items-center lg:gap-16 2xl:min-h-[calc(100svh-10rem)]">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: EASE }}
              className="label-mono mb-4 flex items-center gap-3 text-[12px] md:text-[13px]"
            >
              <span className="text-accent">{"//"}</span>
              <span>{t.hero.greeting}</span>
              <span className="h-px w-8 bg-line-strong" aria-hidden />
            </motion.p>

            <h1
              aria-label={`${t.hero.greeting} ${profile.name} — ${t.hero.roles.join(", ")}`}
              className="text-[clamp(2.6rem,min(7.4vw,12.5vh),6.5rem)] font-semibold leading-[0.98] tracking-[-0.045em]"
            >
              {nameParts.map((part, i) => (
                <Line key={part + i} delay={0.25 + i * 0.13} className={i === nameParts.length - 1 ? "text-gradient" : undefined}>
                  {part}
                </Line>
              ))}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6, ease: EASE }}
              className="mt-5 flex items-center gap-3 font-mono text-[clamp(1rem,2vw,1.35rem)] text-foreground/90 2xl:mt-7"
            >
              <span className="text-accent" aria-hidden>
                {">_"}
              </span>
              <Typewriter words={t.hero.roles} />
            </motion.p>

            {intro && (
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.75, ease: EASE }}
                className="mt-6 max-w-xl text-pretty text-[15px] leading-relaxed text-muted md:text-base 2xl:mt-8 2xl:text-[17px]"
              >
                {intro}
              </motion.p>
            )}

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.9, ease: EASE }}
              className="mt-7 flex flex-wrap items-center gap-3 2xl:mt-10"
            >
              <ButtonLink href="#projects" arrow size="lg">
                {t.hero.viewWork}
              </ButtonLink>
              {profile.cv_file && (
                <ButtonLink
                  href={profile.cv_file}
                  external
                  variant="outline"
                  size="lg"
                  icon={<Download className="size-4" />}
                >
                  {t.hero.downloadCv}
                </ButtonLink>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9, delay: 1.05 }}
              className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4 2xl:mt-10"
            >
              <SocialLinks profile={profile} />
              {location && (
                <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                  <MapPin className="size-3.5 text-accent" /> {location}
                </span>
              )}
            </motion.div>
          </div>

          <motion.div
            style={{ y: portraitY }}
            initial={{ opacity: 0, scale: 0.96, filter: "blur(10px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 1.3, delay: 0.35, ease: EASE }}
            className="mx-auto w-full max-w-[300px] sm:max-w-[380px] lg:mx-0 lg:max-w-[min(380px,50vh)] lg:justify-self-end"
          >
            <Portrait profile={profile} />
            {availability && (
              <p className="mt-3 flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted lg:justify-start">
                <span className={cn("size-1.5 rounded-full", profile.is_available ? "bg-accent" : "bg-warning")} />
                {availability}
              </p>
            )}
          </motion.div>
        </div>

        {/* technical metadata panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.1, ease: EASE }}
          className="mt-12 grid gap-3 md:mt-14 2xl:mt-20 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:gap-16"
        >
          <dl className="grid grid-cols-2 overflow-hidden rounded-[12px] border border-line md:grid-cols-4">
            {meta.map((item, i) => (
              <div
                key={item.label}
                className={cn(
                  "bg-card/60 px-4 py-4 backdrop-blur-sm md:px-5",
                  i % 2 === 0 && "border-r border-line",
                  i < 2 && "border-b border-line md:border-b-0",
                  i === 1 && "md:border-r",
                )}
              >
                <dt className="label-mono mb-1.5 text-[10px]">{item.label}</dt>
                <dd className="truncate text-[13px] font-medium tabular-nums md:text-sm">{item.value}</dd>
              </div>
            ))}
          </dl>
          <SystemLog profile={profile} projectsCount={projectsCount} />
        </motion.div>

        <motion.a
          href="#about"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6 }}
          className="mt-10 hidden items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-subtle transition-colors hover:text-accent md:inline-flex"
        >
          <span className="flex h-8 w-5 justify-center rounded-full border border-line-strong pt-1.5">
            <motion.span
              animate={reduce ? undefined : { y: [0, 8, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              className="h-1.5 w-0.5 rounded-full bg-accent"
            />
          </span>
          {t.hero.scroll}
          <ArrowDown className="size-3.5" />
        </motion.a>
      </motion.div>
    </section>
  );
}

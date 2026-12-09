"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { useI18n } from "@/i18n/provider";
import { SECTION_IDS, type SectionId } from "@/lib/sections";
import { cn, pad } from "@/lib/utils";

import { ThemeToggle } from "./ThemeToggle";

export { SECTION_IDS } from "@/lib/sections";

function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<SectionId>("home");
  useEffect(() => {
    if (!enabled) return;
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id as SectionId);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [enabled]);
  return active;
}

export function Navbar({
  initials,
  name,
  title,
  sections = SECTION_IDS,
}: {
  initials: string;
  name: string;
  title: string;
  sections?: readonly SectionId[];
}) {
  const { t } = useI18n();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const active = useActiveSection(isHome);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const links = sections.map((id, i) => ({ id, index: pad(i), label: t.nav[id] }));

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-black"
      >
        {t.nav.skip}
      </a>
      <header className="fixed inset-x-0 top-0 z-50 pt-3 md:pt-4">
        <div className="container-page">
          <nav
            aria-label="Primary"
            className={cn(
              "relative flex h-14 items-center justify-between gap-4 overflow-hidden rounded-[14px] border px-3 pl-2.5 transition-all duration-500 md:px-4 md:pl-3",
              scrolled || open
                ? "border-line bg-bg/75 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl"
                : "border-transparent bg-transparent",
            )}
          >
            <Link href="/" className="group flex min-w-0 items-center gap-3" onClick={() => setOpen(false)}>
              <span className="relative flex size-9 shrink-0 items-center justify-center rounded-[9px] border border-accent/40 bg-accent/[0.08] font-mono text-[13px] font-semibold text-accent transition-all group-hover:border-accent group-hover:shadow-[0_0_24px_-4px_rgba(54,214,176,0.6)]">
                {initials}
              </span>
              <span className="hidden min-w-0 flex-col leading-tight sm:flex">
                <span className="truncate text-[13px] font-medium">{name}</span>
                <span className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{title}</span>
              </span>
            </Link>

            <ul className="hidden items-center gap-0.5 lg:flex">
              {links.map((link) => {
                const isActive = isHome && active === link.id;
                return (
                  <li key={link.id}>
                    <Link
                      href={`/#${link.id}`}
                      className={cn(
                        "relative flex h-9 items-center gap-1.5 rounded-[9px] px-3 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors",
                        isActive ? "text-fg" : "text-muted hover:text-fg",
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="nav-active"
                          className="absolute inset-0 rounded-[9px] border border-line bg-white/[0.05]"
                          transition={{ type: "spring", stiffness: 420, damping: 36 }}
                        />
                      )}
                      <span className={cn("relative transition-colors", isActive ? "text-accent" : "text-subtle")}>
                        {link.index}.
                      </span>
                      <span className="relative">{link.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-2">
              <ThemeToggle />
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? t.nav.close : t.nav.menu}
                className="flex size-9 items-center justify-center rounded-[9px] border border-line text-fg transition-colors hover:border-line-strong lg:hidden"
              >
                {open ? <X className="size-4" /> : <Menu className="size-4" />}
              </button>
            </div>

            <motion.span
              aria-hidden
              style={{ scaleX: progress }}
              className={cn(
                "absolute inset-x-0 bottom-0 h-px origin-left bg-gradient-to-r from-accent via-accent to-accent-2 transition-opacity",
                scrolled ? "opacity-100" : "opacity-0",
              )}
            />
          </nav>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={t.nav.menu}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
            className="fixed inset-0 z-40 bg-bg/95 backdrop-blur-2xl lg:hidden"
          >
            <div className="bg-grid absolute inset-0 opacity-40" aria-hidden />
            <div className="container-page relative flex h-full flex-col pb-10 pt-28">
              <ul className="flex flex-col">
                {links.map((link, i) => (
                  <motion.li
                    key={link.id}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="border-b border-line"
                  >
                    <Link
                      href={`/#${link.id}`}
                      onClick={() => setOpen(false)}
                      className="group flex items-baseline gap-4 py-4"
                    >
                      <span className="font-mono text-xs text-accent">{link.index}</span>
                      <span className="text-[clamp(1.75rem,8vw,2.5rem)] font-semibold tracking-tight transition-colors group-hover:text-accent">
                        {link.label}
                      </span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

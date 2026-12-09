"use client";

import { ArrowUp } from "lucide-react";
import Link from "next/link";

import { useI18n } from "@/i18n/provider";
import { SECTION_IDS, type SectionId } from "@/lib/sections";
import type { Profile } from "@/types/api";

import { SocialLinks } from "./SocialLinks";

export function Footer({ profile, sections = SECTION_IDS }: { profile: Profile; sections?: readonly SectionId[] }) {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-line bg-bg-2/60">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-[1.2fr_1fr_auto] md:items-start">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-[10px] border border-accent/40 bg-accent/[0.08] font-mono text-sm font-semibold text-accent">
                {profile.initials}
              </span>
              <div className="leading-tight">
                <p className="text-sm font-medium">{profile.name}</p>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  {t.footer.builtWith}
                </p>
              </div>
            </div>
            <SocialLinks profile={profile} className="mt-6" />
          </div>

          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-8 gap-y-2.5">
              {sections.map((id) => (
                <li key={id}>
                  <Link
                    href={`/#${id}`}
                    className="font-mono text-[12px] uppercase tracking-[0.1em] text-muted transition-colors hover:text-accent"
                  >
                    {t.nav[id]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="group flex items-center gap-3 self-start rounded-[10px] border border-line px-4 py-3 font-mono text-[11px] uppercase tracking-[0.12em] text-muted transition-all hover:border-accent/50 hover:text-accent"
          >
            {t.footer.backToTop}
            <ArrowUp className="size-4 transition-transform group-hover:-translate-y-0.5" />
          </button>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-line pt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {profile.name}. {t.footer.rights}
          </p>
          <p className="flex items-center gap-2.5">
            <span className="relative flex size-2">
              <span className="size-2 animate-pulse-dot rounded-full bg-accent" />
            </span>
            {t.footer.status}
          </p>
        </div>
      </div>
    </footer>
  );
}

import { Footer } from "@/components/site/Footer";
import { Navbar } from "@/components/site/Navbar";
import { PointerEffects } from "@/components/site/PointerEffects";
import { getLang } from "@/i18n/server";
import { getExperience, getSite } from "@/lib/api";
import { EMPTY_PROFILE } from "@/lib/fallback";
import { visibleSections } from "@/lib/sections";
import { tr } from "@/lib/utils";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [site, lang, experience] = await Promise.all([getSite(), getLang(), getExperience()]);
  const profile = site?.profile ?? EMPTY_PROFILE;
  const sections = visibleSections({ hasExperience: experience.length > 0 });

  return (
    <>
      <PointerEffects />
      <Navbar initials={profile.initials} name={profile.name} title={tr(profile, "title", lang)} sections={sections} />
      <main id="main" className="relative z-[2]">
        {children}
      </main>
      <Footer profile={profile} sections={sections} />
    </>
  );
}

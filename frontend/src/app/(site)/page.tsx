import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { Hero } from "@/components/sections/Hero";
import { Projects } from "@/components/sections/Projects";
import { Services } from "@/components/sections/Services";
import { Skills } from "@/components/sections/Skills";
import { getHomeData } from "@/lib/api";
import { EMPTY_PROFILE } from "@/lib/fallback";
import { sectionIndex, visibleSections } from "@/lib/sections";

export default async function HomePage() {
  const { site, projects, skills, experience, education, services } = await getHomeData();
  const sections = visibleSections({ hasExperience: experience.length > 0 });
  const profile = site?.profile ?? EMPTY_PROFILE;
  const technologies = new Set(skills.flatMap((c) => (c.skills ?? []).map((s) => s.name))).size;

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.title_en,
    email: profile.email || undefined,
    sameAs: [profile.github_url, profile.instagram_url, profile.twitter_url, profile.telegram_url].filter(Boolean),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />
      <Hero profile={profile} projectsCount={projects.length} />
      <About
        profile={profile}
        education={education}
        showEducation={site?.settings.show_education ?? true}
        stats={{ projects: projects.length, technologies }}
      />
      <Projects projects={projects} githubUrl={profile.github_url} />
      <Skills categories={skills} />
      {experience.length > 0 && <Experience items={experience} index={sectionIndex(sections, "experience")} />}
      <Services services={services} index={sectionIndex(sections, "services")} />
      <Contact profile={profile} index={sectionIndex(sections, "contact")} />
    </>
  );
}

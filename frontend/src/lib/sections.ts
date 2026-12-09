export const SECTION_IDS = ["home", "about", "projects", "skills", "experience", "services", "contact"] as const;
export type SectionId = (typeof SECTION_IDS)[number];

/** Sections shown on the home page: empty optional sections are left out of the page and the menus. */
export function visibleSections({ hasExperience }: { hasExperience: boolean }): SectionId[] {
  return SECTION_IDS.filter((id) => id !== "experience" || hasExperience);
}

/** The "01", "02" … number a section shows, matching its place in the menu. */
export function sectionIndex(sections: readonly SectionId[], id: SectionId): string {
  return String(Math.max(sections.indexOf(id), 0)).padStart(2, "0");
}

import type { Profile, SiteSettings } from "@/types/api";

/**
 * Neutral values used only for the page chrome (logo, footer) when the API is unreachable.
 * They are never presented as real content.
 */
export const EMPTY_PROFILE: Profile = {
  name: "Portfolio",
  initials: "P",
  title_uz: "Full-Stack dasturchi",
  title_en: "Full-Stack Developer",
  intro_uz: "",
  intro_en: "",
  story_uz: "",
  story_en: "",
  philosophy_uz: "",
  philosophy_en: "",
  approach_uz: "",
  approach_en: "",
  goals_uz: "",
  goals_en: "",
  interests_uz: "",
  interests_en: "",
  location_uz: "",
  location_en: "",
  timezone: "",
  years_experience: null,
  email: "",
  github_url: "",
  instagram_url: "",
  telegram_url: "",
  twitter_url: "",
  avatar: null,
  cv_file: null,
  is_available: false,
  availability_uz: "",
  availability_en: "",
  updated_at: "",
};

export const EMPTY_SETTINGS: SiteSettings = {
  seo_title_uz: "",
  seo_title_en: "",
  seo_description_uz: "",
  seo_description_en: "",
  og_image: null,
  default_language: "uz",
  site_url: "",
  show_education: true,
};

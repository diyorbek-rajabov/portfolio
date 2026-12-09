/** Types mirroring the Django REST API. Bilingual fields use the `_uz` / `_en` suffix. */

export type Lang = "uz" | "en";

export interface Profile {
  name: string;
  initials: string;
  title_uz: string;
  title_en: string;
  intro_uz: string;
  intro_en: string;
  story_uz: string;
  story_en: string;
  philosophy_uz: string;
  philosophy_en: string;
  approach_uz: string;
  approach_en: string;
  goals_uz: string;
  goals_en: string;
  interests_uz: string;
  interests_en: string;
  location_uz: string;
  location_en: string;
  timezone: string;
  years_experience: number | null;
  email: string;
  github_url: string;
  instagram_url: string;
  telegram_url: string;
  twitter_url: string;
  avatar: string | null;
  cv_file: string | null;
  is_available: boolean;
  availability_uz: string;
  availability_en: string;
  updated_at: string;
}

export interface SiteSettings {
  seo_title_uz: string;
  seo_title_en: string;
  seo_description_uz: string;
  seo_description_en: string;
  og_image: string | null;
  default_language: Lang;
  site_url: string;
  show_education: boolean;
  notify_on_message?: boolean;
  updated_at?: string;
}

export interface SiteData {
  profile: Profile;
  settings: SiteSettings;
}

export interface Technology {
  id: number;
  name: string;
  slug: string;
  icon: string;
}

export interface ProjectImage {
  id: number;
  project?: number;
  image: string;
  caption_uz: string;
  caption_en: string;
  order: number;
}

export interface ProjectSummary {
  id: number;
  slug: string;
  order: number;
  is_featured: boolean;
  year: number | null;
  title_uz: string;
  title_en: string;
  category_uz: string;
  category_en: string;
  summary_uz: string;
  summary_en: string;
  features_uz: string;
  features_en: string;
  cover_image: string | null;
  live_url: string;
  github_url: string;
  technologies: Technology[];
  images: ProjectImage[];
}

export interface ProjectNeighbour {
  slug: string;
  title_uz: string;
  title_en: string;
}

export interface ProjectDetail extends ProjectSummary {
  overview_uz: string;
  overview_en: string;
  problem_uz: string;
  problem_en: string;
  solution_uz: string;
  solution_en: string;
  features_uz: string;
  features_en: string;
  architecture_uz: string;
  architecture_en: string;
  challenges_uz: string;
  challenges_en: string;
  results_uz: string;
  results_en: string;
  role_uz: string;
  role_en: string;
  images: ProjectImage[];
  previous: ProjectNeighbour | null;
  next: ProjectNeighbour | null;
  updated_at: string;
}

export interface AdminProject extends Omit<ProjectDetail, "previous" | "next"> {
  is_published: boolean;
  created_at: string;
}

export type SkillLevel = "core" | "proficient" | "familiar";

export interface Skill {
  id: number;
  category?: number;
  name: string;
  icon: string;
  level: SkillLevel;
  is_visible?: boolean;
  order?: number;
}

export interface SkillCategory {
  id: number;
  slug: string;
  name_uz: string;
  name_en: string;
  icon: string;
  order?: number;
  skills_count?: number;
  skills?: Skill[];
}

export interface Experience {
  id: number;
  order: number;
  role_uz: string;
  role_en: string;
  company: string;
  company_url: string;
  location_uz: string;
  location_en: string;
  employment_type_uz: string;
  employment_type_en: string;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  description_uz: string;
  description_en: string;
  tags: string[];
}

export interface Education {
  id: number;
  order: number;
  institution: string;
  institution_url: string;
  degree_uz: string;
  degree_en: string;
  field_uz: string;
  field_en: string;
  start_year: number;
  end_year: number | null;
  description_uz: string;
  description_en: string;
}

export interface Service {
  id: number;
  order: number;
  title_uz: string;
  title_en: string;
  description_uz: string;
  description_en: string;
  deliverables_uz: string;
  deliverables_en: string;
  icon: string;
  is_active: boolean;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  language: string;
  ip_address: string | null;
  created_at: string;
}

export interface ActivityItem {
  id: number;
  action: "created" | "updated" | "deleted" | "received";
  entity: string;
  label: string;
  actor: string;
  created_at: string;
}

export interface DashboardData {
  stats: {
    projects: number;
    published_projects: number;
    messages: number;
    unread_messages: number;
    skills: number;
    experience: number;
    education: number;
    services: number;
  };
  recent_activity: ActivityItem[];
  recent_messages: Pick<ContactMessage, "id" | "name" | "subject" | "is_read" | "created_at">[];
}

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_superuser: boolean;
  last_login: string | null;
}

/** DRF validation error shape: field -> messages, or { detail }. */
export type ApiErrors = Record<string, string[] | string>;

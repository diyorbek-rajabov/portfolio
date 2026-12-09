import "server-only";

import type {
  Education,
  Experience,
  ProjectSummary,
  Service,
  SiteData,
  SkillCategory,
} from "@/types/api";

import { CONTENT_REVALIDATE_SECONDS, CONTENT_TAG, SERVER_API_URL } from "./config";

export class ApiUnavailableError extends Error {}

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${SERVER_API_URL}/api/public/${path}`, {
      next: { revalidate: CONTENT_REVALIDATE_SECONDS, tags: [CONTENT_TAG] },
      headers: { Accept: "application/json" },
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new ApiUnavailableError(`API ${res.status} for ${path}`);
    return (await res.json()) as T;
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[api] ${path}:`, (error as Error).message);
    }
    return null;
  }
}

export const getSite = () => getJson<SiteData>("site/");
export const getProjects = async () => (await getJson<ProjectSummary[]>("projects/")) ?? [];
export const getSkills = async () => (await getJson<SkillCategory[]>("skills/")) ?? [];
export const getExperience = async () => (await getJson<Experience[]>("experience/")) ?? [];
export const getEducation = async () => (await getJson<Education[]>("education/")) ?? [];
export const getServices = async () => (await getJson<Service[]>("services/")) ?? [];

export async function getHomeData() {
  const [site, projects, skills, experience, education, services] = await Promise.all([
    getSite(),
    getProjects(),
    getSkills(),
    getExperience(),
    getEducation(),
    getServices(),
  ]);
  return { site, projects, skills, experience, education, services };
}

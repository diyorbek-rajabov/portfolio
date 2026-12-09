import "server-only";

import { SITE_LANG } from "@/lib/config";
import type { Lang } from "@/types/api";

import { getDictionary } from "./dictionaries";


/** The public site is published in English only. */
export async function getLang(): Promise<Lang> {
  return SITE_LANG;
}

export async function getI18n() {
  const lang = await getLang();
  return { lang, t: getDictionary(lang) };
}

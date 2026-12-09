import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  // Projects live on the home page (#projects), so the site is a single URL.
  return [{ url: SITE_URL, changeFrequency: "weekly", priority: 1 }];
}

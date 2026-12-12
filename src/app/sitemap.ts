import type { MetadataRoute } from "next";
import { getNiches, getSources } from "@/lib/repo";
import { PREMIUM_PLAYBOOKS } from "@/lib/premium";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastRun =
    getSources()
      .map((source) => source.last_run_at)
      .filter((value): value is string => Boolean(value))
      .sort()
      .at(-1) ?? new Date().toISOString();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: lastRun, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/niches`, lastModified: lastRun, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/premium`, lastModified: lastRun, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/signals`, lastModified: lastRun, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/queries`, lastModified: lastRun, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/audience`, lastModified: lastRun, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/methodology`, lastModified: lastRun, changeFrequency: "monthly", priority: 0.6 }
  ];

  const nicheRoutes: MetadataRoute.Sitemap = getNiches().map((niche) => ({
    url: `${SITE_URL}/niches/${niche.id}`,
    lastModified: lastRun,
    changeFrequency: "weekly",
    priority: 0.75
  }));

  const premiumRoutes: MetadataRoute.Sitemap = PREMIUM_PLAYBOOKS.map((playbook) => ({
    url: `${SITE_URL}/premium/${playbook.slug}`,
    lastModified: playbook.updated,
    changeFrequency: "monthly",
    priority: 0.85
  }));

  return [...staticRoutes, ...nicheRoutes, ...premiumRoutes];
}

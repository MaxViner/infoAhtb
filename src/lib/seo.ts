import type { Metadata } from "next";

export const SITE_NAME = "Ахтубинск · Аналитика";

/**
 * Публичный адрес сайта. На Vercel, если `NEXT_PUBLIC_SITE_URL` не задан,
 * берём системный домен деплоя, чтобы canonical и sitemap не указывали на localhost.
 */
const ENV_SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "");

export const SITE_URL = (ENV_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

export const SITE_DESCRIPTION =
  "Аналитика аудитории, поискового спроса и бизнес-ниш Ахтубинска: мониторинг открытых источников, оценка ниш в информационных услугах и маркетинге.";

export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function buildMetadata(input: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  type?: "website" | "article";
  noindex?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
}): Metadata {
  const url = absoluteUrl(input.path);
  return {
    title: input.title,
    description: input.description,
    keywords: input.keywords,
    alternates: { canonical: input.path },
    robots: input.noindex
      ? { index: false, follow: false, nocache: true }
      : { index: true, follow: true },
    openGraph: {
      type: input.type ?? "website",
      url,
      siteName: SITE_NAME,
      locale: "ru_RU",
      title: input.title,
      description: input.description,
      ...(input.publishedTime ? { publishedTime: input.publishedTime } : {}),
      ...(input.modifiedTime ? { modifiedTime: input.modifiedTime } : {})
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description
    }
  };
}

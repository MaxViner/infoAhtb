import type { Metadata, Viewport } from "next";
import "./globals.css";
import AppShell from "@/components/app-shell";
import { JsonLd } from "@/components/json-ld";
import { isAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Ахтубинск · Аналитика бизнес-ниш и поискового спроса",
    template: "%s · Ахтубинск Аналитика"
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "Ахтубинск",
    "аналитика бизнеса",
    "бизнес-ниши Ахтубинска",
    "поисковый спрос",
    "маркетинг Ахтубинск",
    "SMM Ахтубинск",
    "продвижение Telegram-канала",
    "телеграм канал Ахтубинск",
    "исследование рынка",
    "мониторинг СМИ"
  ],
  applicationName: SITE_NAME,
  authors: [{ name: "Ахтубинск Аналитика", url: SITE_URL }],
  creator: "Ахтубинск Аналитика",
  publisher: "Ахтубинск Аналитика",
  category: "business",
  alternates: {
    types: {
      "application/rss+xml": [{ url: "/feed.xml", title: "Сигналы Ахтубинска" }]
    }
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg"
  },
  manifest: "/manifest.webmanifest",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1
    }
  },
  verification: {
    ...(process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION }
      : {}),
    ...(process.env.NEXT_PUBLIC_YANDEX_VERIFICATION
      ? { yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION }
      : {})
  },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Ахтубинск · Аналитика бизнес-ниш и поискового спроса",
    description: SITE_DESCRIPTION
  },
  twitter: {
    card: "summary_large_image",
    title: "Ахтубинск · Аналитика бизнес-ниш",
    description: SITE_DESCRIPTION
  }
};

export const viewport: Viewport = {
  themeColor: "#060a11",
  colorScheme: "dark"
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  getDb();
  const admin = await isAdmin();
  const row = getDb()
    .prepare("SELECT MAX(last_run_at) AS value FROM sources")
    .get() as { value: string | null };

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      alternateName: "Ахтубинск Аналитика",
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      inLanguage: "ru-RU",
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${SITE_URL}/signals?q={search_term_string}`
        },
        "query-input": "required name=search_term_string"
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Ахтубинск Аналитика",
      url: SITE_URL,
      logo: absoluteUrl("/icon.svg"),
      areaServed: {
        "@type": "City",
        name: "Ахтубинск",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Ахтубинск",
          addressRegion: "Астраханская область",
          addressCountry: "RU"
        }
      },
      description: SITE_DESCRIPTION
    }
  ];

  return (
    <html lang="ru">
      <body>
        <JsonLd data={structuredData} />
        <AppShell admin={admin} lastUpdated={row?.value ?? null}>
          {children}
        </AppShell>
      </body>
    </html>
  );
}

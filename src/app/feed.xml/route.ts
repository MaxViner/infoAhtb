import { getSignals } from "@/lib/repo";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toRfc822(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toUTCString();
}

export async function GET() {
  const signals = getSignals({ limit: 50 });
  const lastBuild = toRfc822(signals[0]?.published_at ?? signals[0]?.fetched_at ?? null);

  const items = signals
    .map((signal) => {
      const link = signal.url && /^https?:\/\//i.test(signal.url) ? signal.url : `${SITE_URL}/signals`;
      const pubDate = toRfc822(signal.published_at ?? signal.fetched_at);
      const description = (signal.summary ?? signal.title).replace(/\s+/g, " ").trim();
      return [
        "    <item>",
        `      <title>${escapeXml(signal.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="false">${escapeXml(`${SITE_URL}/signals#${signal.id}`)}</guid>`,
        pubDate ? `      <pubDate>${pubDate}</pubDate>` : null,
        `      <category>${escapeXml(signal.category)}</category>`,
        `      <description>${escapeXml(description)}</description>`,
        "    </item>"
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`${SITE_NAME} · Сигналы`)}</title>
    <link>${SITE_URL}/signals</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>ru-RU</language>
    <lastBuildDate>${lastBuild ?? new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "content-type": "application/rss+xml; charset=utf-8",
      "cache-control": "public, max-age=900, s-maxage=900, stale-while-revalidate=3600"
    }
  });
}

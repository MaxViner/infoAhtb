import type { FetchedItem, FetchResult, SourceRow } from "../types";

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36 AhtubinskAnalytics/1.0";

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  laquo: "«",
  raquo: "»",
  mdash: "—",
  ndash: "–",
  hellip: "…",
  copy: "©",
  reg: "®",
  deg: "°",
  rarr: "→",
  times: "×"
};

export function decodeHtml(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, num: string) => String.fromCodePoint(Number(num)))
    .replace(/&([a-z]+);/gi, (match, name: string) => ENTITIES[name.toLowerCase()] ?? match);
}

export function stripTags(value: string): string {
  return decodeHtml(value.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function pick(block: string, tags: string[]): string | null {
  for (const tag of tags) {
    const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
    if (match?.[1]) {
      const text = stripTags(match[1]);
      if (text) return text;
    }
  }
  return null;
}

function pickLink(block: string): string | null {
  const direct = block.match(/<link[^>]*>([\s\S]*?)<\/link>/i);
  if (direct?.[1] && stripTags(direct[1])) return stripTags(direct[1]);
  const href = block.match(/<link[^>]+href="([^"]+)"/i);
  if (href?.[1]) return decodeHtml(href[1]);
  const atom = block.match(/<id>([\s\S]*?)<\/id>/i);
  return atom?.[1] ? stripTags(atom[1]) : null;
}

export function parseFeed(xml: string, linkPrefix?: string, maxItems = 40): FetchedItem[] {
  const blocks = [
    ...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi),
    ...xml.matchAll(/<entry[\s>][\s\S]*?<\/entry>/gi)
  ].map((match) => match[0]);
  const items: FetchedItem[] = [];
  for (const block of blocks.slice(0, maxItems)) {
    const title = pick(block, ["title"]);
    if (!title) continue;
    let url = pickLink(block) ?? undefined;
    if (url && linkPrefix && url.startsWith("/")) url = `${linkPrefix.replace(/\/$/, "")}${url}`;
    items.push({
      title,
      url,
      summary: pick(block, ["description", "summary", "content:encoded", "content"]) ?? undefined,
      publishedAt: normalizeDate(pick(block, ["pubDate", "published", "updated", "dc:date"])),
      externalId: pick(block, ["guid", "id"]) ?? url,
      raw: block.slice(0, 4000)
    });
  }
  return items;
}

export function normalizeDate(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toISOString();
}

interface HtmlConfig {
  linkIncludes?: string | string[];
  titleIncludes?: string;
  titleExcludes?: string;
  minTitleLength?: number;
  maxItems?: number;
  baseUrl?: string;
}

export function parseHtmlLinks(
  html: string,
  sourceUrl: string,
  config: HtmlConfig = {}
): FetchedItem[] {
  const includes = config.linkIncludes
    ? Array.isArray(config.linkIncludes)
      ? config.linkIncludes
      : [config.linkIncludes]
    : [];
  const base = config.baseUrl ?? sourceUrl;
  const seen = new Set<string>();
  const items: FetchedItem[] = [];

  for (const match of html.matchAll(/<a\b([^>]*)>([\s\S]{0,400}?)<\/a>/gi)) {
    const attrs = match[1];
    const inner = match[2];
    const hrefMatch = attrs.match(/href\s*=\s*["']([^"']+)["']/i);
    if (!hrefMatch) continue;
    let href = decodeHtml(hrefMatch[1]).trim();
    if (!href || href.startsWith("#") || /^(javascript|mailto|tel):/i.test(href)) continue;
    if (includes.length && !includes.some((part) => href.includes(part))) continue;

    let url: string;
    try {
      url = new URL(href, base).toString();
    } catch {
      continue;
    }
    if (seen.has(url)) continue;

    const title = stripTags(inner);
    if (!title || title.length < (config.minTitleLength ?? 15)) continue;
    if (config.titleIncludes && !title.toLowerCase().includes(config.titleIncludes.toLowerCase())) continue;
    if (config.titleExcludes && title.toLowerCase().includes(config.titleExcludes.toLowerCase())) continue;

    seen.add(url);
    items.push({ title, url, externalId: url, summary: undefined });
    if (items.length >= (config.maxItems ?? 30)) break;
  }
  return items;
}

interface DiscoveredObject {
  title?: unknown;
  lead?: unknown;
  description?: unknown;
  summary?: unknown;
  published_at?: unknown;
  publishedAt?: unknown;
  date?: unknown;
  created_at?: unknown;
  path?: unknown;
  url?: unknown;
  id?: unknown;
  [key: string]: unknown;
}

export function parseNextData(
  html: string,
  linkPrefix: string,
  maxItems = 40
): FetchedItem[] {
  const match = html.match(
    /<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i
  );
  if (!match) return [];
  let data: unknown;
  try {
    data = JSON.parse(match[1]);
  } catch {
    return [];
  }

  const found: FetchedItem[] = [];
  const seen = new Set<string>();

  const walk = (node: unknown) => {
    if (found.length >= maxItems || node === null || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (const child of node) walk(child);
      return;
    }
    const obj = node as DiscoveredObject;
    const title = typeof obj.title === "string" ? obj.title.trim() : "";
    const date = obj.published_at ?? obj.publishedAt ?? obj.date ?? obj.created_at;
    const path = typeof obj.path === "string" ? obj.path : typeof obj.url === "string" ? obj.url : "";
    if (title.length > 12 && date && path) {
      const url = path.startsWith("http") ? path : `${linkPrefix.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
      if (!seen.has(url)) {
        seen.add(url);
        const summary = [obj.lead, obj.description, obj.summary].find(
          (value) => typeof value === "string" && value.trim().length > 0
        );
        found.push({
          title,
          url,
          externalId: obj.id ? String(obj.id) : url,
          publishedAt: normalizeDate(String(date)),
          summary: summary ? stripTags(String(summary)) : undefined,
          raw: JSON.stringify(obj).slice(0, 4000)
        });
      }
    }
    for (const value of Object.values(obj)) {
      if (value && typeof value === "object") walk(value);
    }
  };

  walk(data);
  return found;
}

function getPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((current, key) => {
    if (current && typeof current === "object") {
      return (current as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

export function parseJsonItems(
  text: string,
  sourceUrl: string,
  config: {
    itemsPath?: string;
    titleField?: string;
    urlField?: string;
    urlPrefix?: string;
    dateField?: string;
    summaryField?: string;
    maxItems?: number;
  }
): FetchedItem[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return [];
  }
  const rawItems = config.itemsPath
    ? getPath(data, config.itemsPath)
    : Array.isArray(data)
      ? data
      : getPath(data, "items");
  if (!Array.isArray(rawItems)) return [];
  const items: FetchedItem[] = [];
  for (const entry of rawItems.slice(0, config.maxItems ?? 30)) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as Record<string, unknown>;
    const title = String(obj[config.titleField ?? "title"] ?? "").trim();
    if (!title) continue;
    const rawUrl = String(obj[config.urlField ?? "url"] ?? "");
    let url: string | undefined;
    if (rawUrl) {
      if (config.urlPrefix && !/^https?:\/\//i.test(rawUrl)) {
        url = `${config.urlPrefix.replace(/\/$/, "")}/${rawUrl.replace(/^\//, "")}`;
      } else {
        try {
          url = new URL(rawUrl, sourceUrl).toString();
        } catch {
          url = rawUrl;
        }
      }
    }
    const summary = obj[config.summaryField ?? "summary"];
    items.push({
      title: stripTags(title),
      url,
      externalId: url ?? title,
      summary: summary ? stripTags(String(summary)) : undefined,
      publishedAt: normalizeDate(String(obj[config.dateField ?? "publishedAt"] ?? "")),
      raw: JSON.stringify(entry).slice(0, 3000)
    });
  }
  return items;
}

function suggestUrl(engine: string, baseUrl: string, phrase: string): string {
  if (engine === "google") {
    return `https://suggestqueries.google.com/complete/search?client=firefox&hl=ru&q=${encodeURIComponent(phrase)}`;
  }
  if (engine === "yandex") {
    return `https://suggest.yandex.ru/suggest-ff.cgi?part=${encodeURIComponent(phrase)}&uil=ru&v=4&sn=10`;
  }
  return `https://duckduckgo.com/ac/?q=${encodeURIComponent(phrase)}&kl=ru-ru`;
}

async function fetchWithTimeout(url: string, timeoutMs = 20000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html,application/xhtml+xml,application/xml,application/json;q=0.9,*/*;q=0.8",
        "Accept-Language": "ru-RU,ru;q=0.9,en;q=0.7"
      },
      redirect: "follow",
      signal: controller.signal
    });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchSuggestions(
  engine: string,
  phrases: string[]
): Promise<{ query: string; source: string }[]> {
  const results: { query: string; source: string }[] = [];
  const seen = new Set<string>();
  const sourceLabel =
    engine === "google"
      ? "Google Подсказки"
      : engine === "yandex"
        ? "Яндекс Подсказки"
        : "DuckDuckGo Подсказки";

  for (const phrase of phrases.slice(0, 15)) {
    try {
      const response = await fetchWithTimeout(suggestUrl(engine, "", phrase), 12000);
      if (!response.ok) continue;
      const text = await response.text();
      const data = JSON.parse(text) as unknown;
      let suggestions: string[] = [];
      if (engine === "ddg" && Array.isArray(data)) {
        suggestions = data
          .map((entry) => (entry && typeof entry === "object" ? String((entry as { phrase?: string }).phrase ?? "") : ""))
          .filter(Boolean);
      } else if (Array.isArray(data) && Array.isArray(data[1])) {
        suggestions = (data[1] as unknown[]).map(String);
      }
      for (const suggestion of suggestions) {
        const query = suggestion.trim().toLowerCase();
        if (!query || seen.has(query)) continue;
        seen.add(query);
        results.push({ query, source: sourceLabel });
      }
    } catch {
      // One failed phrase should not stop the rest.
    }
  }
  return results;
}

export async function fetchSource(source: SourceRow): Promise<FetchResult> {
  let config: Record<string, unknown> = {};
  try {
    config = JSON.parse(source.config || "{}") as Record<string, unknown>;
  } catch {
    config = {};
  }

  if (source.type === "manual") {
    return {
      items: [],
      message: "Ручной источник: данные загружаются через импорт или API-интеграцию."
    };
  }

  if (source.type === "suggest") {
    const phrases = Array.isArray(config.phrases)
      ? (config.phrases as unknown[]).map(String)
      : ["ахтубинск "];
    const engine = String(config.engine ?? "google");
    const queries = await fetchSuggestions(engine, phrases);
    return {
      items: [],
      queries,
      message: `Получено ${queries.length} поисковых подсказок (${engine})`
    };
  }

  const response = await fetchWithTimeout(source.url, 25000);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText}`);
  }
  const body = await response.text();

  if (source.type === "rss") {
    const items = parseFeed(body, String(config.linkPrefix ?? ""), Number(config.maxItems ?? 40));
    return { items, message: `RSS: ${items.length} записей` };
  }

  if (source.type === "nextdata") {
    const items = parseNextData(
      body,
      String(config.linkPrefix ?? new URL(source.url).origin),
      Number(config.maxItems ?? 40)
    );
    return { items, message: `__NEXT_DATA__: ${items.length} записей` };
  }

  if (source.type === "json") {
    const items = parseJsonItems(body, source.url, {
      itemsPath: config.itemsPath ? String(config.itemsPath) : undefined,
      titleField: config.titleField ? String(config.titleField) : undefined,
      urlField: config.urlField ? String(config.urlField) : undefined,
      urlPrefix: config.urlPrefix ? String(config.urlPrefix) : undefined,
      dateField: config.dateField ? String(config.dateField) : undefined,
      summaryField: config.summaryField ? String(config.summaryField) : undefined,
      maxItems: Number(config.maxItems ?? 30)
    });
    return { items, message: `JSON: ${items.length} записей` };
  }

  const items = parseHtmlLinks(body, source.url, {
    linkIncludes: config.linkIncludes as string | string[] | undefined,
    titleIncludes: config.titleIncludes ? String(config.titleIncludes) : undefined,
    titleExcludes: config.titleExcludes ? String(config.titleExcludes) : undefined,
    minTitleLength: Number(config.minTitleLength ?? 15),
    maxItems: Number(config.maxItems ?? 30),
    baseUrl: config.baseUrl ? String(config.baseUrl) : undefined
  });
  return { items, message: `HTML: ${items.length} ссылок` };
}

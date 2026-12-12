import "server-only";

import { getDb, getSetting, setSetting } from "./db";
import {
  DEFAULT_WEIGHTS,
  NICHE_SIGNAL_CLUSTER,
  clusterMeta,
  opportunityScore,
  type ScoringWeights
} from "./analytics";
import { classifyText, estimateSuggestionVolume } from "./classify";
import type {
  AudienceRow,
  NicheRow,
  QueryRow,
  SignalRow,
  SourceRow,
  SourceRunRow,
  SourceType,
  SnapshotRow
} from "./types";

function parseJson<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function getSources(): SourceRow[] {
  return getDb()
    .prepare("SELECT * FROM sources ORDER BY enabled DESC, category, name")
    .all() as unknown as SourceRow[];
}

export function getSource(id: string): SourceRow | null {
  return (
    (getDb().prepare("SELECT * FROM sources WHERE id = ?").get(id) as
      | SourceRow
      | undefined) ?? null
  );
}

export interface SourceInput {
  id?: string;
  name: string;
  type: SourceType;
  url: string;
  category: string;
  enabled: boolean;
  schedule: "hourly" | "daily" | "weekly" | "manual";
  config: string;
  notes: string;
}

function slugify(value: string): string {
  const map: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z",
    и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r",
    с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "c", ч: "ch", ш: "sh", щ: "sch",
    ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya"
  };
  return value
    .toLowerCase()
    .split("")
    .map((char) => map[char] ?? char)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function createSource(input: SourceInput): SourceRow {
  const id = input.id?.trim() || `${slugify(input.name)}-${Date.now().toString(36).slice(-4)}`;
  const ts = new Date().toISOString();
  getDb()
    .prepare(
      `INSERT INTO sources
        (id, name, type, url, category, enabled, schedule, config, notes, last_status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'never', ?, ?)`
    )
    .run(
      id,
      input.name,
      input.type,
      input.url,
      input.category,
      input.enabled ? 1 : 0,
      input.schedule,
      input.config || "{}",
      input.notes,
      ts,
      ts
    );
  return getSource(id)!;
}

export function updateSource(id: string, input: Partial<SourceInput>): SourceRow | null {
  const existing = getSource(id);
  if (!existing) return null;
  const ts = new Date().toISOString();
  getDb()
    .prepare(
      `UPDATE sources SET
        name = ?, type = ?, url = ?, category = ?, enabled = ?, schedule = ?, config = ?, notes = ?, updated_at = ?
       WHERE id = ?`
    )
    .run(
      input.name ?? existing.name,
      input.type ?? existing.type,
      input.url ?? existing.url,
      input.category ?? existing.category,
      input.enabled === undefined ? existing.enabled : input.enabled ? 1 : 0,
      input.schedule ?? existing.schedule,
      input.config ?? existing.config,
      input.notes ?? existing.notes,
      ts,
      id
    );
  return getSource(id);
}

export function deleteSource(id: string): boolean {
  const result = getDb().prepare("DELETE FROM sources WHERE id = ?").run(id);
  return Number(result.changes) > 0;
}

export function markSourceRun(
  id: string,
  status: "ok" | "error",
  message: string,
  itemsAdded: number
): void {
  getDb()
    .prepare(
      `UPDATE sources SET last_run_at = ?, last_status = ?, last_message = ?, items_count = items_count + ?, updated_at = ?
       WHERE id = ?`
    )
    .run(new Date().toISOString(), status, message.slice(0, 800), itemsAdded, new Date().toISOString(), id);
}

export function getSignals(options: {
  limit?: number;
  offset?: number;
  sourceId?: string;
  cluster?: string;
  search?: string;
  localOnly?: boolean;
} = {}): SignalRow[] {
  const { where, params } = buildSignalWhere(options);
  const sql = `SELECT * FROM signals ${
    where.length ? `WHERE ${where.join(" AND ")}` : ""
  } ORDER BY (published_at IS NULL) ASC, COALESCE(published_at, fetched_at) DESC LIMIT ? OFFSET ?`;
  return getDb()
    .prepare(sql)
    .all(...params, options.limit ?? 30, options.offset ?? 0) as unknown as SignalRow[];
}

function buildSignalWhere(options: {
  sourceId?: string;
  cluster?: string;
  search?: string;
  localOnly?: boolean;
}): { where: string[]; params: (string | number)[] } {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (options.sourceId) {
    where.push("source_id = ?");
    params.push(options.sourceId);
  }
  if (options.cluster) {
    where.push("category = ?");
    params.push(options.cluster);
  }
  if (options.search) {
    where.push("(title LIKE ? OR summary LIKE ? OR keywords LIKE ?)");
    params.push(`%${options.search}%`, `%${options.search}%`, `%${options.search}%`);
  }
  if (options.localOnly) {
    where.push("(title LIKE ? OR summary LIKE ? OR keywords LIKE ?)");
    params.push("%Ахтубин%", "%Ахтубин%", "%Ахтубин%");
  }
  return { where, params };
}

export function getSignalsCount(options: {
  sourceId?: string;
  cluster?: string;
  search?: string;
  localOnly?: boolean;
} = {}): number {
  const { where, params } = buildSignalWhere(options);
  const row = getDb()
    .prepare(
      `SELECT COUNT(*) AS count FROM signals ${
        where.length ? `WHERE ${where.join(" AND ")}` : ""
      }`
    )
    .get(...params) as { count: number } | undefined;
  return Number(row?.count ?? 0);
}

export function getSignalsCountByCluster(days = 30): { category: string; count: number }[] {
  const since = new Date(Date.now() - days * 86400000).toISOString();
  return getDb()
    .prepare(
      `SELECT category, COUNT(*) AS count FROM signals
       WHERE fetched_at >= ? GROUP BY category ORDER BY count DESC`
    )
    .all(since) as unknown as { category: string; count: number }[];
}

export function getSignalCountsBySource(): { source_id: string; count: number }[] {
  return getDb()
    .prepare("SELECT source_id, COUNT(*) AS count FROM signals GROUP BY source_id")
    .all() as unknown as { source_id: string; count: number }[];
}

export function getSignalsTotal(): number {
  const row = getDb().prepare("SELECT COUNT(*) AS count FROM signals").get() as { count: number };
  return Number(row.count);
}

export function getRuns(limit = 30, sourceId?: string): SourceRunRow[] {
  if (sourceId) {
    return getDb()
      .prepare("SELECT * FROM source_runs WHERE source_id = ? ORDER BY started_at DESC LIMIT ?")
      .all(sourceId, limit) as unknown as SourceRunRow[];
  }
  return getDb()
    .prepare("SELECT * FROM source_runs ORDER BY started_at DESC LIMIT ?")
    .all(limit) as unknown as SourceRunRow[];
}

export function getQueries(options: {
  search?: string;
  cluster?: string;
  intent?: string;
  sort?: "volume" | "growth" | "competition";
  limit?: number;
} = {}): QueryRow[] {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (options.search) {
    where.push("query LIKE ?");
    params.push(`%${options.search}%`);
  }
  if (options.cluster) {
    where.push("cluster = ?");
    params.push(options.cluster);
  }
  if (options.intent) {
    where.push("intent = ?");
    params.push(options.intent);
  }
  const order =
    options.sort === "growth"
      ? "growth DESC"
      : options.sort === "competition"
        ? "competition ASC"
        : "volume DESC";
  const limit = options.limit ? `LIMIT ${Number(options.limit)}` : "";
  return getDb()
    .prepare(
      `SELECT * FROM queries ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
       ORDER BY ${order} ${limit}`
    )
    .all(...params) as unknown as QueryRow[];
}

export function getQueryById(id: string): QueryRow | null {
  return (
    (getDb().prepare("SELECT * FROM queries WHERE id = ?").get(id) as
      | QueryRow
      | undefined) ?? null
  );
}

export function updateQuery(
  id: string,
  patch: Partial<Pick<QueryRow, "volume" | "growth" | "competition" | "cluster" | "intent" | "notes">>
): void {
  const existing = getQueryById(id);
  if (!existing) return;
  getDb()
    .prepare(
      `UPDATE queries SET volume = ?, growth = ?, competition = ?, cluster = ?, intent = ?, notes = ?, updated_at = ?
       WHERE id = ?`
    )
    .run(
      patch.volume ?? existing.volume,
      patch.growth ?? existing.growth,
      patch.competition ?? existing.competition,
      patch.cluster ?? existing.cluster,
      patch.intent ?? existing.intent,
      patch.notes ?? existing.notes,
      new Date().toISOString(),
      id
    );
}

export function upsertSuggestion(row: {
  query: string;
  source: string;
  engine: string;
}): "created" | "updated" | "skipped" {
  const query = row.query.trim();
  if (!query || query.length < 3) return "skipped";
  if (!/ахтубинск|ахтубин|ахтуб|баскунчак/i.test(query)) return "skipped";
  const db = getDb();
  const existing = db.prepare("SELECT * FROM queries WHERE query = ?").get(query) as
    | QueryRow
    | undefined;
  if (existing) {
    if (existing.confidence === "high" && existing.source.startsWith("Wordstat")) {
      return "skipped";
    }
    db.prepare(
      "UPDATE queries SET source = ?, updated_at = ? WHERE id = ?"
    ).run(row.source, new Date().toISOString(), existing.id);
    return "updated";
  }
  const cluster = classifyText(query);
  const volume = estimateSuggestionVolume(query);
  const id = `sg-${slugify(query)}-${Math.abs(hashCode(query)) % 9999}`;
  db.prepare(
    `INSERT OR IGNORE INTO queries
      (id, query, cluster, intent, volume, growth, competition, seasonality, source, confidence, notes, updated_at)
     VALUES (?, ?, ?, ?, ?, 12, 30, ?, ?, 'low', ?, ?)`
  ).run(
    id,
    query,
    cluster,
    /купить|заказать|цена|доставка|аренда|снять/i.test(query) ? "commercial" : "informational",
    volume,
    JSON.stringify([1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]),
    row.source,
    `Найдено автодополнением ${row.engine}. Частотность — оценка до импорта Wordstat.`,
    new Date().toISOString()
  );
  return "created";
}

function hashCode(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return hash;
}

export interface ImportResult {
  updated: number;
  created: number;
  skipped: number;
  errors: string[];
}

export function importQueriesCsv(text: string): ImportResult {
  const result: ImportResult = { updated: 0, created: 0, skipped: 0, errors: [] };
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length === 0) {
    result.errors.push("Файл пуст");
    return result;
  }
  if (/query|запрос/i.test(lines[0]) && /volume|частот/i.test(lines[0])) lines.shift();

  for (const [index, line] of lines.entries()) {
    const parts = line.split(/[;,\t]/).map((part) => part.trim().replace(/^"|"$/g, ""));
    if (parts.length < 2) {
      result.skipped += 1;
      continue;
    }
    const query = parts[0].toLowerCase();
    const volume = Number(parts[1].replace(/\s/g, "").replace(",", "."));
    if (!query || !Number.isFinite(volume) || volume < 0) {
      result.errors.push(`Строка ${index + 1}: не удалось прочитать частотность`);
      result.skipped += 1;
      continue;
    }
    const db = getDb();
    const existing = db.prepare("SELECT * FROM queries WHERE query = ?").get(query) as
      | QueryRow
      | undefined;
    if (existing) {
      db.prepare(
        "UPDATE queries SET volume = ?, source = 'Wordstat (импорт)', confidence = 'high', updated_at = ? WHERE id = ?"
      ).run(Math.round(volume), new Date().toISOString(), existing.id);
      result.updated += 1;
    } else {
      const cluster = classifyText(query);
      const id = `ws-${slugify(query)}-${Math.abs(hashCode(query)) % 9999}`;
      db.prepare(
        `INSERT OR IGNORE INTO queries
          (id, query, cluster, intent, volume, growth, competition, seasonality, source, confidence, notes, updated_at)
         VALUES (?, ?, ?, ?, ?, 0, 30, ?, 'Wordstat (импорт)', 'high', ?, ?)`
      ).run(
        id,
        query,
        cluster,
        /купить|заказать|цена|доставка|аренда|снять/i.test(query) ? "commercial" : "informational",
        Math.round(volume),
        JSON.stringify([1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]),
        "Частотность загружена из Wordstat",
        new Date().toISOString()
      );
      result.created += 1;
    }
  }
  return result;
}

export function getWeights(): ScoringWeights {
  const stored = getSetting<Partial<ScoringWeights>>("scoring", DEFAULT_WEIGHTS);
  return {
    demand: Number(stored.demand ?? DEFAULT_WEIGHTS.demand),
    fit: Number(stored.fit ?? DEFAULT_WEIGHTS.fit),
    margin: Number(stored.margin ?? DEFAULT_WEIGHTS.margin),
    competition: Number(stored.competition ?? DEFAULT_WEIGHTS.competition)
  };
}

export function saveWeights(weights: ScoringWeights): void {
  setSetting("scoring", weights);
}

export interface NicheView extends NicheRow {
  opportunity: number;
  servicesList: string[];
  channelsList: string[];
  risksList: string[];
  roadmapList: string[];
  queryList: QueryRow[];
  evidence: number;
  signalCluster: string;
  clusterColor: string;
}

export function getNiches(): NicheView[] {
  const weights = getWeights();
  const niches = getDb().prepare("SELECT * FROM niches").all() as unknown as NicheRow[];
  const evidenceRows = getDb()
    .prepare(
      `SELECT category, COUNT(*) AS count FROM signals
       WHERE fetched_at >= ? GROUP BY category`
    )
    .all(new Date(Date.now() - 30 * 86400000).toISOString()) as unknown as {
    category: string;
    count: number;
  }[];
  const evidenceMap = new Map(evidenceRows.map((row) => [row.category, Number(row.count)]));

  return niches
    .map((niche) => {
      const queryIds = parseJson<string[]>(niche.query_ids, []);
      const placeholders = queryIds.map(() => "?").join(",");
      const queryList = queryIds.length
        ? (getDb()
            .prepare(`SELECT * FROM queries WHERE id IN (${placeholders})`)
            .all(...queryIds) as unknown as QueryRow[])
        : [];
      return {
        ...niche,
        opportunity: opportunityScore(niche, weights),
        servicesList: parseJson<string[]>(niche.services, []),
        channelsList: parseJson<string[]>(niche.channels, []),
        risksList: parseJson<string[]>(niche.risks, []),
        roadmapList: parseJson<string[]>(niche.roadmap, []),
        queryList,
        evidence: evidenceMap.get(NICHE_SIGNAL_CLUSTER[niche.category] ?? "") ?? 0,
        signalCluster: NICHE_SIGNAL_CLUSTER[niche.category] ?? "Город и новости",
        clusterColor: clusterMeta(niche.category).color
      };
    })
    .sort((a, b) => b.opportunity - a.opportunity);
}

export function getNiche(id: string): NicheView | null {
  return getNiches().find((niche) => niche.id === id) ?? null;
}

export function getAudience(): AudienceRow[] {
  return getDb()
    .prepare("SELECT * FROM audience_segments ORDER BY sort")
    .all() as unknown as AudienceRow[];
}

export function getDemandSeries(): {
  date: string;
  label: string;
  total: number;
  clusters: Record<string, number>;
}[] {
  const rows = getDb()
    .prepare("SELECT * FROM snapshots WHERE metric = 'demand' ORDER BY date")
    .all() as unknown as SnapshotRow[];
  const byDate = new Map<string, Record<string, number>>();
  for (const row of rows) {
    const entry = byDate.get(row.date) ?? {};
    entry[row.dimension] = Number(row.value);
    byDate.set(row.date, entry);
  }
  return [...byDate.entries()].map(([date, clusters]) => {
    const d = new Date(date);
    return {
      date,
      label: d.toLocaleDateString("ru-RU", { month: "short", year: "2-digit" }),
      total: Object.values(clusters).reduce((sum, value) => sum + value, 0),
      clusters
    };
  });
}

export interface DashboardData {
  city: typeof import("./seed-data").CITY;
  totals: {
    population: number;
    onlineAudience: number;
    queryVolume: number;
    growth: number;
    commercialShare: number;
    niches: number;
    signals: number;
    sourcesEnabled: number;
    sourcesError: number;
  };
  clusters: {
    cluster: string;
    volume: number;
    growth: number;
    competition: number;
    color: string;
    short: string;
    topQuery: string;
  }[];
  topQueries: QueryRow[];
  risingQueries: QueryRow[];
  niches: NicheView[];
  series: ReturnType<typeof getDemandSeries>;
  audience: AudienceRow[];
  signals: SignalRow[];
  signalClusters: { category: string; count: number }[];
  sources: SourceRow[];
  insights: string[];
  lastUpdated: string | null;
}

export function getDashboard(): DashboardData {
  const city = getSetting("city", {
    population: 0,
    onlineAudience: 0,
    name: "Ахтубинск"
  }) as DashboardData["city"];
  const queries = getQueries();
  const clustersMap = new Map<
    string,
    { volume: number; growthSum: number; competitionSum: number; topQuery: string; topVolume: number }
  >();
  let commercialVolume = 0;
  let growthSum = 0;
  let totalVolume = 0;
  for (const query of queries) {
    const entry = clustersMap.get(query.cluster) ?? {
      volume: 0,
      growthSum: 0,
      competitionSum: 0,
      topQuery: query.query,
      topVolume: 0
    };
    entry.volume += query.volume;
    entry.growthSum += query.growth * query.volume;
    entry.competitionSum += query.competition * query.volume;
    if (query.volume > entry.topVolume) {
      entry.topVolume = query.volume;
      entry.topQuery = query.query;
    }
    clustersMap.set(query.cluster, entry);
    totalVolume += query.volume;
    growthSum += query.growth * query.volume;
    if (query.intent === "commercial" || query.intent === "transactional") {
      commercialVolume += query.volume;
    }
  }
  const clusters = [...clustersMap.entries()]
    .map(([cluster, value]) => ({
      cluster,
      volume: value.volume,
      growth: Math.round((value.growthSum / Math.max(value.volume, 1)) * 10) / 10,
      competition: Math.round((value.competitionSum / Math.max(value.volume, 1)) * 10) / 10,
      color: clusterMeta(cluster).color,
      short: clusterMeta(cluster).short,
      topQuery: value.topQuery
    }))
    .sort((a, b) => b.volume - a.volume);

  const niches = getNiches();
  const signals = getSignals({ limit: 10 });
  const sources = getSources();
  const series = getDemandSeries();
  const signalClusters = getSignalsCountByCluster(30);
  const sourcesError = sources.filter((source) => source.last_status === "error").length;
  const topRising = [...queries]
    .filter((query) => query.volume >= 90)
    .sort((a, b) => b.growth - a.growth)
    .slice(0, 8);

  const lastRun = getDb()
    .prepare("SELECT MAX(last_run_at) AS value FROM sources")
    .get() as { value: string | null };

  const leadingNiche = niches[0];
  const topCluster = clusters[0];
  const insights = [
    `Самый ёмкий кластер — «${topCluster?.cluster ?? "—"}»: ${topCluster?.volume.toLocaleString("ru-RU") ?? 0} запросов/мес, рост ${topCluster?.growth ?? 0}%.`,
    `Лучший баланс спроса и конкуренции у ниши «${leadingNiche?.name ?? "—"}» — Opportunity Score ${leadingNiche?.opportunity ?? 0}/100.`,
    `${Math.round((commercialVolume / Math.max(totalVolume, 1)) * 100)}% спроса — коммерческие и транзакционные запросы, то есть аудитория готова покупать.`,
    `Быстрее всего растёт спрос на «${topRising[0]?.query ?? "—"}» (+${topRising[0]?.growth ?? 0}% за год).`,
    sourcesError > 0
      ? `Внимание: ${sourcesError} источник(ов) с ошибкой. Проверьте раздел «Источники».`
      : `Все включённые источники работают штатно; сигналов в базе — ${getSignalsTotal()}.`
  ];

  return {
    city,
    totals: {
      population: city.population,
      onlineAudience: city.onlineAudience,
      queryVolume: totalVolume,
      growth: Math.round((growthSum / Math.max(totalVolume, 1)) * 10) / 10,
      commercialShare: Math.round((commercialVolume / Math.max(totalVolume, 1)) * 100),
      niches: niches.length,
      signals: getSignalsTotal(),
      sourcesEnabled: sources.filter((source) => source.enabled === 1).length,
      sourcesError
    },
    clusters,
    topQueries: queries.slice(0, 10),
    risingQueries: topRising,
    niches,
    series,
    audience: getAudience(),
    signals,
    signalClusters,
    sources,
    insights,
    lastUpdated: lastRun?.value ?? null
  };
}

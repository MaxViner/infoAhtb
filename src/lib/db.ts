import "server-only";

import { DatabaseSync } from "node:sqlite";
import { existsSync, mkdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { CITY, QUERY_SEED } from "./seed-data";
import { NICHE_SEED } from "./seed-niches";
import { AUDIENCE_SEED, SOURCE_SEED } from "./seed-audience-sources";
import snapshot from "./seed-snapshot.json";

const globalForDb = globalThis as unknown as {
  __ahtubinskDb?: DatabaseSync;
  __ahtubinskSeeded?: boolean;
};

/**
 * `node:sqlite` возвращает строки с null-прототипом. React/Next не умеет
 * передавать такие объекты в клиентские компоненты, поэтому приводим их
 * к обычным объектам прямо на уровне драйвера.
 */
function toPlainRow<T>(row: T): T {
  if (row && typeof row === "object" && Object.getPrototypeOf(row) === null) {
    return { ...(row as Record<string, unknown>) } as T;
  }
  return row;
}

const plainRowProxies = new WeakMap<DatabaseSync, DatabaseSync>();

function withPlainRows(db: DatabaseSync): DatabaseSync {
  const cached = plainRowProxies.get(db);
  if (cached) return cached;

  const proxy = new Proxy(db, {
    get(target, prop, receiver) {
      if (prop === "prepare") {
        return (sql: string) => {
          const statement = target.prepare(sql);
          const all = statement.all.bind(statement);
          const get = statement.get.bind(statement);
          statement.all = ((...params: Parameters<typeof all>) =>
            all(...params).map((row) => toPlainRow(row))) as typeof statement.all;
          statement.get = ((...params: Parameters<typeof get>) =>
            toPlainRow(get(...params))) as typeof statement.get;
          return statement;
        };
      }
      const value = Reflect.get(target, prop, receiver);
      return typeof value === "function" ? value.bind(target) : value;
    }
  });

  plainRowProxies.set(db, proxy);
  return proxy;
}

const SCHEMA = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS sources (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  url TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Прочее',
  enabled INTEGER NOT NULL DEFAULT 1,
  schedule TEXT NOT NULL DEFAULT 'daily',
  config TEXT NOT NULL DEFAULT '{}',
  notes TEXT NOT NULL DEFAULT '',
  last_run_at TEXT,
  last_status TEXT NOT NULL DEFAULT 'never',
  last_message TEXT,
  items_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS signals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_id TEXT NOT NULL,
  external_id TEXT,
  title TEXT NOT NULL,
  url TEXT,
  summary TEXT,
  published_at TEXT,
  fetched_at TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Прочее',
  keywords TEXT,
  sentiment REAL NOT NULL DEFAULT 0,
  hash TEXT NOT NULL UNIQUE,
  raw TEXT,
  FOREIGN KEY (source_id) REFERENCES sources(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_signals_fetched ON signals(fetched_at DESC);
CREATE INDEX IF NOT EXISTS idx_signals_source ON signals(source_id);
CREATE INDEX IF NOT EXISTS idx_signals_category ON signals(category);

CREATE TABLE IF NOT EXISTS source_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_id TEXT NOT NULL,
  started_at TEXT NOT NULL,
  finished_at TEXT,
  status TEXT NOT NULL,
  items_added INTEGER NOT NULL DEFAULT 0,
  message TEXT,
  FOREIGN KEY (source_id) REFERENCES sources(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_runs_source ON source_runs(source_id, started_at DESC);

CREATE TABLE IF NOT EXISTS queries (
  id TEXT PRIMARY KEY,
  query TEXT NOT NULL UNIQUE,
  cluster TEXT NOT NULL,
  intent TEXT NOT NULL,
  volume INTEGER NOT NULL,
  growth REAL NOT NULL,
  competition REAL NOT NULL,
  seasonality TEXT NOT NULL,
  source TEXT NOT NULL,
  confidence TEXT NOT NULL,
  notes TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS niches (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  summary TEXT NOT NULL,
  audience TEXT NOT NULL,
  demand REAL NOT NULL,
  competition REAL NOT NULL,
  margin REAL NOT NULL,
  fit REAL NOT NULL,
  investment TEXT NOT NULL,
  payback TEXT NOT NULL,
  potential INTEGER NOT NULL,
  confidence TEXT NOT NULL,
  services TEXT NOT NULL,
  channels TEXT NOT NULL,
  risks TEXT NOT NULL,
  roadmap TEXT NOT NULL,
  query_ids TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audience_segments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  share REAL NOT NULL,
  size INTEGER NOT NULL,
  age TEXT NOT NULL,
  description TEXT NOT NULL,
  interests TEXT NOT NULL,
  channels TEXT NOT NULL,
  pains TEXT NOT NULL,
  persona TEXT NOT NULL,
  sort INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS snapshots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  metric TEXT NOT NULL,
  dimension TEXT NOT NULL,
  value REAL NOT NULL,
  meta TEXT,
  UNIQUE(date, metric, dimension)
);
CREATE INDEX IF NOT EXISTS idx_snapshots_metric ON snapshots(metric, date);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS activity_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL,
  actor TEXT NOT NULL DEFAULT 'system',
  action TEXT NOT NULL,
  detail TEXT
);
`;

function nowIso() {
  return new Date().toISOString();
}

/**
 * Снапшот реальных данных (см. scripts/export-snapshot.mjs). Нужен, чтобы
 * serverless-деплой стартовал с наполненными запросами и сигналами.
 */
type SnapshotData = {
  queries: Array<{
    id: string;
    query: string;
    cluster: string;
    intent: string;
    volume: number;
    growth: number;
    competition: number;
    seasonality: string;
    source: string;
    confidence: string;
    notes: string | null;
    updated_at: string;
  }>;
  signals: Array<{
    source_id: string;
    external_id: string | null;
    title: string;
    url: string | null;
    summary: string | null;
    published_at: string | null;
    fetched_at: string;
    category: string;
    keywords: string | null;
    sentiment: number;
    hash: string;
  }>;
};

const SEED_SNAPSHOT = snapshot as unknown as SnapshotData;

function insertBaseData(db: DatabaseSync) {
  const ts = nowIso();

  const insertSource = db.prepare(`
    INSERT INTO sources
      (id, name, type, url, category, enabled, schedule, config, notes, last_status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'never', ?, ?)
  `);
  const knownSources = new Set<string>();
  for (const source of SOURCE_SEED) {
    knownSources.add(source.id);
    insertSource.run(
      source.id,
      source.name,
      source.type,
      source.url,
      source.category,
      source.enabled,
      source.schedule,
      source.config,
      source.notes,
      ts,
      ts
    );
  }

  const insertQuery = db.prepare(`
    INSERT INTO queries
      (id, query, cluster, intent, volume, growth, competition, seasonality, source, confidence, notes, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const item of QUERY_SEED) {
    insertQuery.run(
      item.id,
      item.query,
      item.cluster,
      item.intent,
      item.volume,
      item.growth,
      item.competition,
      JSON.stringify(item.seasonality),
      item.source,
      item.confidence,
      item.notes ?? null,
      ts
    );
  }

  let snapshotQueries = 0;
  const insertSnapshotQuery = db.prepare(`
    INSERT OR IGNORE INTO queries
      (id, query, cluster, intent, volume, growth, competition, seasonality, source, confidence, notes, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const item of SEED_SNAPSHOT.queries) {
    const result = insertSnapshotQuery.run(
      item.id,
      item.query,
      item.cluster,
      item.intent,
      item.volume,
      item.growth,
      item.competition,
      item.seasonality,
      item.source,
      item.confidence,
      item.notes,
      item.updated_at
    );
    if (Number(result.changes) > 0) snapshotQueries += 1;
  }

  const insertNiche = db.prepare(`
    INSERT INTO niches
      (id, name, category, summary, audience, demand, competition, margin, fit, investment, payback,
       potential, confidence, services, channels, risks, roadmap, query_ids, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const niche of NICHE_SEED) {
    insertNiche.run(
      niche.id,
      niche.name,
      niche.category,
      niche.summary,
      niche.audience,
      niche.demand,
      niche.competition,
      niche.margin,
      niche.fit,
      niche.investment,
      niche.payback,
      niche.potential,
      niche.confidence,
      JSON.stringify(niche.services),
      JSON.stringify(niche.channels),
      JSON.stringify(niche.risks),
      JSON.stringify(niche.roadmap),
      JSON.stringify(niche.queryIds),
      ts,
      ts
    );
  }

  const insertAudience = db.prepare(`
    INSERT INTO audience_segments
      (id, name, share, size, age, description, interests, channels, pains, persona, sort)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  AUDIENCE_SEED.forEach((segment, index) => {
    insertAudience.run(
      segment.id,
      segment.name,
      segment.share,
      Math.round((CITY.population * segment.share) / 100),
      segment.age,
      segment.description,
      JSON.stringify(segment.interests),
      JSON.stringify(segment.channels),
      JSON.stringify(segment.pains),
      segment.persona,
      index
    );
  });

  const insertSnapshot = db.prepare(`
    INSERT OR REPLACE INTO snapshots (date, metric, dimension, value, meta)
    VALUES (?, 'demand', ?, ?, ?)
  `);
  const clusterTotals = new Map<string, { volume: number; growth: number; seasonality: number[] }>();
  for (const item of QUERY_SEED) {
    const current = clusterTotals.get(item.cluster) ?? {
      volume: 0,
      growth: 0,
      seasonality: item.seasonality
    };
    current.volume += item.volume;
    current.growth += item.growth * item.volume;
    clusterTotals.set(item.cluster, current);
  }
  const now = new Date();
  for (const [cluster, totals] of clusterTotals) {
    const avgGrowth = totals.growth / Math.max(totals.volume, 1);
    for (let back = 11; back >= 0; back -= 1) {
      const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back, 1));
      const month = date.getUTCMonth();
      const seasonal = totals.seasonality[month] ?? 1;
      const trend = 1 + (avgGrowth / 100) * ((11 - back) / 11);
      const value = Math.round(totals.volume * seasonal * trend);
      insertSnapshot.run(
        date.toISOString().slice(0, 10),
        cluster,
        value,
        JSON.stringify({ model: "seasonal-baseline", confidence: "estimate" })
      );
    }
  }

  let snapshotSignals = 0;
  const insertSignal = db.prepare(`
    INSERT OR IGNORE INTO signals
      (source_id, external_id, title, url, summary, published_at, fetched_at, category, keywords, sentiment, hash)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const item of SEED_SNAPSHOT.signals) {
    if (!knownSources.has(item.source_id)) continue;
    const result = insertSignal.run(
      item.source_id,
      item.external_id,
      item.title,
      item.url,
      item.summary,
      item.published_at,
      item.fetched_at,
      item.category,
      item.keywords,
      item.sentiment,
      item.hash
    );
    if (Number(result.changes) > 0) snapshotSignals += 1;
  }

  const insertSetting = db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)");
  insertSetting.run("city", JSON.stringify(CITY));
  insertSetting.run("scoring", JSON.stringify({
    demand: 0.35,
    fit: 0.25,
    margin: 0.2,
    competition: 0.2
  }));
  insertSetting.run("methodology_version", "1.0");
  insertSetting.run("seeded_at", ts);

  db.prepare(
    "INSERT INTO activity_log (at, actor, action, detail) VALUES (?, 'system', 'seed', ?)"
  ).run(ts, `Загружены базовые данные: ${QUERY_SEED.length} запросов, ${NICHE_SEED.length} ниш, ${SOURCE_SEED.length} источников, снапшот: +${snapshotQueries} запросов, +${snapshotSignals} сигналов`);
}

/**
 * Одноразовые миграции контента для уже существующих баз: обновляют
 * параметры предустановленных источников, не трогая правки пользователя.
 */
function applyContentMigrations(db: DatabaseSync) {
  const row = db.prepare("SELECT value FROM settings WHERE key = 'content_version'").get() as
    | { value?: string }
    | undefined;
  let version = 0;
  if (row?.value) {
    try {
      version = Number(JSON.parse(row.value));
    } catch {
      version = 0;
    }
  }
  if (!Number.isFinite(version) || version >= 2) return;

  const ts = nowIso();
  db.prepare(
    "UPDATE sources SET url = ?, notes = ?, updated_at = ? WHERE id = 'ahtpravda' AND url = ?"
  ).run(
    "https://ahtpravda.ru/news",
    "Городская газета. Лента /news отдаёт articles в __NEXT_DATA__ (initialMatters).",
    ts,
    "https://ahtpravda.ru/feed"
  );

  db.prepare(
    `UPDATE sources SET type = 'json', url = ?, config = ?, notes = ?, updated_at = ?
     WHERE id = 'moy-ahtubinsk' AND url = ?`
  ).run(
    "https://ahtmy.ru/api/news",
    JSON.stringify({
      titleField: "title",
      urlField: "id",
      urlPrefix: "https://ahtmy.ru/news",
      dateField: "date",
      summaryField: "description",
      maxItems: 20
    }),
    "Городской портал. Публичный JSON /api/news; проект восстанавливается после атаки на хостинг.",
    ts,
    "https://ahtmy.ru/news"
  );

  db.prepare(
    `UPDATE sources SET enabled = 0, notes = ?, updated_at = ?
     WHERE id = 'adm-ahtubinsk' AND enabled = 1 AND notes = ?`
  ).run(
    "Nuxt-портал: SSR-лента пустая, API /api/front/v1 требует токен сайта (header WhoKilledKenny). Включите после настройки интеграции.",
    ts,
    "Официальная повестка, анонсы мероприятий и поддержка бизнеса."
  );

  db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('content_version', ?)").run(
    JSON.stringify(2)
  );
}

export function getDb(): DatabaseSync {
  if (globalForDb.__ahtubinskDb) return withPlainRows(globalForDb.__ahtubinskDb);

  /**
   * Локально и в Docker база лежит в `data/` (или `DATA_DIR`). На serverless
   * (Vercel) файловая система только для чтения, кроме `os.tmpdir()`, поэтому
   * база создаётся и засеивается при холодном старте функции.
   */
  const dataDir = process.env.DATA_DIR
    ? path.resolve(process.env.DATA_DIR)
    : process.env.VERCEL
      ? path.join(os.tmpdir(), "ahtubinsk-data")
      : path.join(process.cwd(), "data");
  if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });

  const file = path.join(dataDir, "ahtubinsk.db");
  const db = new DatabaseSync(file);
  db.exec(SCHEMA);

  if (!globalForDb.__ahtubinskSeeded) {
    const row = db.prepare("SELECT COUNT(*) AS count FROM sources").get() as { count: number };
    if (Number(row?.count ?? 0) === 0) {
      db.exec("BEGIN");
      try {
        insertBaseData(db);
        db.exec("COMMIT");
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    }
    globalForDb.__ahtubinskSeeded = true;
  }

  applyContentMigrations(db);

  globalForDb.__ahtubinskDb = db;
  return withPlainRows(db);
}

export function logActivity(
  action: string,
  detail: string,
  actor = "system"
): void {
  getDb()
    .prepare("INSERT INTO activity_log (at, actor, action, detail) VALUES (?, ?, ?, ?)")
    .run(nowIso(), actor, action, detail);
}

export function getSetting<T>(key: string, fallback: T): T {
  const row = getDb().prepare("SELECT value FROM settings WHERE key = ?").get(key) as
    | { value: string }
    | undefined;
  if (!row) return fallback;
  try {
    return JSON.parse(row.value) as T;
  } catch {
    return fallback;
  }
}

export function setSetting(key: string, value: unknown): void {
  getDb()
    .prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)")
    .run(key, JSON.stringify(value));
}

export function nextRunDue(schedule: string, lastRunAt: string | null): boolean {
  if (schedule === "manual") return false;
  if (!lastRunAt) return true;
  const last = new Date(lastRunAt).getTime();
  const intervals: Record<string, number> = {
    hourly: 60 * 60 * 1000,
    daily: 24 * 60 * 60 * 1000,
    weekly: 7 * 24 * 60 * 60 * 1000
  };
  return Date.now() - last >= (intervals[schedule] ?? intervals.daily);
}

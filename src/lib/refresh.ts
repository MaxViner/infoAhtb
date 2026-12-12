import "server-only";

import { createHash } from "node:crypto";
import { getDb, logActivity, nextRunDue } from "./db";
import { fetchSource } from "./sources/connectors";
import { classifyText, extractKeywords, sentimentScore } from "./classify";
import { markSourceRun, getSources, getSource, upsertSuggestion } from "./repo";
import type { SignalRow, SourceRow } from "./types";

const globalRunner = globalThis as unknown as { __ahtubinskRunning?: boolean };

export interface RefreshItemResult {
  sourceId: string;
  sourceName: string;
  status: "ok" | "error" | "skipped";
  items: number;
  queries: number;
  message: string;
  duplicates?: number;
  signals?: number;
}

export interface RefreshSummary {
  startedAt: string;
  finishedAt: string;
  results: RefreshItemResult[];
  addedSignals: number;
  addedQueries: number;
  errors: number;
}

function hashSignal(sourceId: string, externalId: string, title: string, date?: string): string {
  return createHash("sha1")
    .update(`${sourceId}|${externalId}|${title}|${date ?? ""}`)
    .digest("hex");
}

function insertSignals(source: SourceRow, items: Awaited<ReturnType<typeof fetchSource>>["items"]) {
  const db = getDb();
  const statement = db.prepare(
    `INSERT OR IGNORE INTO signals
      (source_id, external_id, title, url, summary, published_at, fetched_at, category, keywords, sentiment, hash, raw)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const fetchedAt = new Date().toISOString();
  let added = 0;
  let duplicates = 0;
  for (const item of items) {
    const text = `${item.title} ${item.summary ?? ""}`;
    const externalId = item.externalId ?? item.url ?? item.title;
    const hash = hashSignal(source.id, externalId, item.title, item.publishedAt);
    const category = item.category ?? classifyText(text);
    const keywords = item.keywords ?? extractKeywords(text);
    const result = statement.run(
      source.id,
      externalId,
      item.title.slice(0, 500),
      item.url ?? null,
      item.summary?.slice(0, 2000) ?? null,
      item.publishedAt ?? null,
      fetchedAt,
      category,
      keywords.join(", "),
      sentimentScore(text),
      hash,
      item.raw ?? null
    );
    if (Number(result.changes) > 0) added += 1;
    else duplicates += 1;
  }
  return { added, duplicates };
}

function writeRun(
  source: SourceRow,
  startedAt: string,
  status: string,
  itemsAdded: number,
  message: string
) {
  getDb()
    .prepare(
      `INSERT INTO source_runs (source_id, started_at, finished_at, status, items_added, message)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(source.id, startedAt, new Date().toISOString(), status, itemsAdded, message.slice(0, 1000));
}

function refreshSnapshots() {
  const db = getDb();
  const clusters = db
    .prepare("SELECT cluster, SUM(volume) AS volume FROM queries GROUP BY cluster")
    .all() as unknown as { cluster: string; volume: number }[];
  const now = new Date();
  const monthKey = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
    .toISOString()
    .slice(0, 10);
  const statement = db.prepare(
    `INSERT OR REPLACE INTO snapshots (date, metric, dimension, value, meta)
     VALUES (?, 'demand', ?, ?, ?)`
  );
  for (const row of clusters) {
    statement.run(
      monthKey,
      row.cluster,
      Number(row.volume),
      JSON.stringify({ model: "refresh", confidence: "mixed" })
    );
  }
}

async function runOne(source: SourceRow): Promise<RefreshItemResult> {
  const startedAt = new Date().toISOString();
  try {
    const result = await fetchSource(source);
    if (source.type === "suggest") {
      let created = 0;
      let updated = 0;
      for (const suggestion of result.queries ?? []) {
        const outcome = upsertSuggestion({
          query: suggestion.query,
          source: suggestion.source,
          engine: String(
            (() => {
              try {
                return JSON.parse(source.config).engine ?? "google";
              } catch {
                return "google";
              }
            })()
          )
        });
        if (outcome === "created") created += 1;
        if (outcome === "updated") updated += 1;
      }
      const total = (result.queries ?? []).length;
      const message = `Подсказок: ${total}; новых запросов: ${created}; обновлено: ${updated}`;
      markSourceRun(source.id, "ok", message, created);
      writeRun(source, startedAt, "ok", created, message);
      return {
        sourceId: source.id,
        sourceName: source.name,
        status: "ok",
        items: total,
        queries: created,
        message
      };
    }

    if (source.type === "manual") {
      markSourceRun(source.id, "ok", result.message ?? "Ручной источник", 0);
      writeRun(source, startedAt, "ok", 0, result.message ?? "Ручной источник");
      return {
        sourceId: source.id,
        sourceName: source.name,
        status: "ok",
        items: 0,
        queries: 0,
        message: result.message ?? "Ручной источник"
      };
    }

    const { added, duplicates } = insertSignals(source, result.items);
    const message = `${result.message ?? ""}; новых: ${added}; дублей: ${duplicates}`.replace(/^; /, "");
    markSourceRun(source.id, "ok", message, added);
    writeRun(source, startedAt, "ok", added, message);
    return {
      sourceId: source.id,
      sourceName: source.name,
      status: "ok",
      items: result.items.length,
      queries: 0,
      duplicates,
      signals: added,
      message
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    markSourceRun(source.id, "error", message, 0);
    writeRun(source, startedAt, "error", 0, message);
    return {
      sourceId: source.id,
      sourceName: source.name,
      status: "error",
      items: 0,
      queries: 0,
      message
    };
  }
}

export async function refreshSources(options: {
  sourceIds?: string[];
  onlyEnabled?: boolean;
  respectSchedule?: boolean;
  actor?: string;
} = {}): Promise<RefreshSummary> {
  if (globalRunner.__ahtubinskRunning) {
    throw new Error("Обновление уже выполняется. Попробуйте через несколько секунд.");
  }
  globalRunner.__ahtubinskRunning = true;
  const startedAt = new Date().toISOString();
  const results: RefreshItemResult[] = [];

  try {
    let sources = getSources();
    if (options.sourceIds?.length) {
      sources = sources.filter((source) => options.sourceIds!.includes(source.id));
    } else if (options.onlyEnabled !== false) {
      sources = sources.filter((source) => source.enabled === 1);
    }
    if (options.respectSchedule) {
      sources = sources.filter((source) => nextRunDue(source.schedule, source.last_run_at));
    }

    for (const source of sources) {
      results.push(await runOne(source));
    }
    refreshSnapshots();

    const summary: RefreshSummary = {
      startedAt,
      finishedAt: new Date().toISOString(),
      results,
      addedSignals: results.reduce((sum, result) => sum + (result.signals ?? 0), 0),
      addedQueries: results.reduce((sum, result) => sum + result.queries, 0),
      errors: results.filter((result) => result.status === "error").length
    };

    logActivity(
      "refresh",
      `Обновлено источников: ${results.length}; новых сигналов: ${summary.addedSignals}; новых запросов: ${summary.addedQueries}; ошибок: ${summary.errors}`,
      options.actor ?? "system"
    );

    return summary;
  } finally {
    globalRunner.__ahtubinskRunning = false;
  }
}

export async function testSource(id: string): Promise<{
  ok: boolean;
  message: string;
  items: { title: string; url?: string; publishedAt?: string; summary?: string }[];
  queries?: { query: string; source: string }[];
}> {
  const source = getSource(id);
  if (!source) {
    return { ok: false, message: "Источник не найден", items: [] };
  }
  try {
    const result = await fetchSource(source);
    return {
      ok: true,
      message: result.message ?? `Получено элементов: ${result.items.length}`,
      items: result.items.slice(0, 12).map((item) => ({
        title: item.title,
        url: item.url,
        publishedAt: item.publishedAt,
        summary: item.summary
      })),
      queries: result.queries?.slice(0, 30)
    };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : String(error),
      items: []
    };
  }
}

export function getRecentSignalsForSource(sourceId: string, limit = 5): SignalRow[] {
  return getDb()
    .prepare("SELECT * FROM signals WHERE source_id = ? ORDER BY fetched_at DESC LIMIT ?")
    .all(sourceId, limit) as unknown as SignalRow[];
}

export function getSourceById(id: string): SourceRow | null {
  return getSource(id);
}

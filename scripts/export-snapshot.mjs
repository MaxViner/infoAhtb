import { DatabaseSync } from "node:sqlite";
import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";

/**
 * Экспортирует накопленные данные из локальной SQLite в JSON-снапшот,
 * который коммитится в репозиторий. Нужен serverless-деплою (Vercel):
 * там файловая система чистая, и снапшот засеивается при холодном старте.
 *
 * Запуск: node scripts/export-snapshot.mjs
 */
const root = process.cwd();
const dbFile = path.join(root, "data", "ahtubinsk.db");
const outFile = path.join(root, "src", "lib", "seed-snapshot.json");

if (!existsSync(dbFile)) {
  console.error(`Не найдена база: ${dbFile}`);
  process.exit(1);
}

const db = new DatabaseSync(dbFile, { readOnly: true });

const queries = db
  .prepare(
    `SELECT id, query, cluster, intent, volume, growth, competition, seasonality,
            source, confidence, notes, updated_at
     FROM queries
     ORDER BY volume DESC`
  )
  .all();

const signals = db
  .prepare(
    `SELECT source_id, external_id, title, url, summary, published_at, fetched_at,
            category, keywords, sentiment, hash
     FROM signals
     ORDER BY COALESCE(published_at, fetched_at) DESC`
  )
  .all();

db.close();

const payload = { generatedAt: new Date().toISOString(), queries, signals };
writeFileSync(outFile, JSON.stringify(payload, null, 2) + "\n", "utf8");

console.log(
  `Снапшот: ${queries.length} запросов, ${signals.length} сигналов → ${path.relative(root, outFile)}`
);

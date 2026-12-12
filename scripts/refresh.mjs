/**
 * Ручной запуск обновления источников через HTTP API.
 * Использование:
 *   node scripts/refresh.mjs
 *   BASE_URL=https://city.example CRON_SECRET=... node scripts/refresh.mjs
 */
const base = process.env.BASE_URL || "http://localhost:3000";
const secret = process.env.CRON_SECRET;

const response = await fetch(`${base}/api/cron/refresh${secret ? `?secret=${encodeURIComponent(secret)}` : ""}`, {
  method: "POST"
});

const text = await response.text();
try {
  console.log(JSON.stringify(JSON.parse(text), null, 2));
} catch {
  console.log(text);
}
if (!response.ok) process.exitCode = 1;

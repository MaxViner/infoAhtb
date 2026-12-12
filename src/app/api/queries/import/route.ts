import { NextResponse } from "next/server";
import { badRequest, guardAdmin, readJson } from "@/lib/api";
import { logActivity } from "@/lib/db";
import { importQueriesCsv } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const body = await readJson<{ csv?: string }>(request);
  if (!body?.csv || typeof body.csv !== "string") return badRequest("Передайте CSV в поле csv");
  if (body.csv.length > 500_000) return badRequest("Файл слишком большой (максимум 500 КБ)");
  const result = importQueriesCsv(body.csv);
  logActivity(
    "queries.import",
    `Импорт Wordstat: обновлено ${result.updated}, добавлено ${result.created}, пропущено ${result.skipped}`,
    "admin"
  );
  return NextResponse.json({ result });
}

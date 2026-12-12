import { NextResponse } from "next/server";
import { badRequest, guardAdmin, readJson } from "@/lib/api";
import { logActivity } from "@/lib/db";
import { getQueryById, updateQuery } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const { id } = await params;
  const existing = getQueryById(id);
  if (!existing) return NextResponse.json({ error: "Запрос не найден" }, { status: 404 });

  const body = await readJson<{
    volume?: number;
    growth?: number;
    competition?: number;
    cluster?: string;
    intent?: string;
    notes?: string;
  }>(request);
  if (!body) return badRequest("Ожидается JSON");
  if (body.volume !== undefined && (!Number.isFinite(body.volume) || body.volume < 0)) return badRequest("Некорректный объём");
  if (body.growth !== undefined && !Number.isFinite(body.growth)) return badRequest("Некорректный рост");
  if (body.competition !== undefined && (!Number.isFinite(body.competition) || body.competition < 0 || body.competition > 100)) {
    return badRequest("Конкуренция должна быть от 0 до 100");
  }
  if (body.intent && !["informational", "commercial", "transactional", "navigational"].includes(body.intent)) {
    return badRequest("Неизвестный интент");
  }

  updateQuery(id, {
    ...(body.volume !== undefined ? { volume: Math.round(body.volume) } : {}),
    ...(body.growth !== undefined ? { growth: body.growth } : {}),
    ...(body.competition !== undefined ? { competition: body.competition } : {}),
    ...(body.cluster !== undefined ? { cluster: body.cluster } : {}),
    ...(body.intent !== undefined ? { intent: body.intent as typeof existing.intent } : {}),
    ...(body.notes !== undefined ? { notes: body.notes } : {})
  });
  logActivity("queries.update", `Изменён запрос «${existing.query}»`, "admin");
  return NextResponse.json({ query: getQueryById(id) });
}

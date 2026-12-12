import { NextResponse } from "next/server";
import { badRequest, guardAdmin, readJson } from "@/lib/api";
import { logActivity } from "@/lib/db";
import { deleteSource, getSource, updateSource } from "@/lib/repo";
import type { SourceType } from "@/lib/types";

export const dynamic = "force-dynamic";

const TYPES: SourceType[] = ["rss", "html", "nextdata", "json", "suggest", "manual"];
const SCHEDULES = ["hourly", "daily", "weekly", "manual"];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const { id } = await params;
  if (!getSource(id)) return NextResponse.json({ error: "Источник не найден" }, { status: 404 });

  const body = await readJson<{
    name?: string;
    type?: string;
    url?: string;
    category?: string;
    enabled?: boolean;
    schedule?: string;
    config?: string;
    notes?: string;
  }>(request);
  if (!body) return badRequest("Ожидается JSON");
  if (body.name !== undefined && body.name.trim().length < 2) return badRequest("Название слишком короткое");
  if (body.url !== undefined && !/^https?:\/\//i.test(body.url)) return badRequest("URL должен начинаться с http(s)://");
  if (body.type !== undefined && !TYPES.includes(body.type as SourceType)) return badRequest("Неизвестный тип");
  if (body.schedule !== undefined && !SCHEDULES.includes(body.schedule)) return badRequest("Неизвестное расписание");
  if (body.config !== undefined) {
    try {
      JSON.parse(body.config);
    } catch {
      return badRequest("Конфигурация должна быть валидным JSON");
    }
    if (body.config.length > 20000) return badRequest("Конфигурация слишком большая");
  }

  const source = updateSource(id, {
    ...(body.name !== undefined ? { name: body.name.trim() } : {}),
    ...(body.type !== undefined ? { type: body.type as SourceType } : {}),
    ...(body.url !== undefined ? { url: body.url.trim() } : {}),
    ...(body.category !== undefined ? { category: body.category.trim() || "Прочее" } : {}),
    ...(body.enabled !== undefined ? { enabled: body.enabled } : {}),
    ...(body.schedule !== undefined ? { schedule: body.schedule as "hourly" | "daily" | "weekly" | "manual" } : {}),
    ...(body.config !== undefined ? { config: body.config } : {}),
    ...(body.notes !== undefined ? { notes: body.notes.trim() } : {})
  });
  if (!source) return NextResponse.json({ error: "Источник не найден" }, { status: 404 });
  logActivity("source.update", `Изменён источник «${source.name}»`, "admin");
  return NextResponse.json({ source });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const { id } = await params;
  const source = getSource(id);
  if (!source) return NextResponse.json({ error: "Источник не найден" }, { status: 404 });
  deleteSource(id);
  logActivity("source.delete", `Удалён источник «${source.name}»`, "admin");
  return NextResponse.json({ ok: true });
}

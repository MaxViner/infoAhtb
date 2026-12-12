import { NextResponse } from "next/server";
import { badRequest, guardAdmin, readJson } from "@/lib/api";
import { logActivity } from "@/lib/db";
import { createSource, getSources } from "@/lib/repo";
import type { SourceType } from "@/lib/types";

export const dynamic = "force-dynamic";

const TYPES: SourceType[] = ["rss", "html", "nextdata", "json", "suggest", "manual"];
const SCHEDULES = ["hourly", "daily", "weekly", "manual"];

export async function GET() {
  const denied = await guardAdmin();
  if (denied) return denied;
  return NextResponse.json({ sources: getSources() });
}

export async function POST(request: Request) {
  const denied = await guardAdmin();
  if (denied) return denied;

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

  if (!body.name || body.name.trim().length < 2) return badRequest("Укажите название источника");
  if (!body.url || !/^https?:\/\//i.test(body.url)) return badRequest("URL должен начинаться с http(s)://");
  if (!body.type || !TYPES.includes(body.type as SourceType)) return badRequest("Неизвестный тип источника");
  if (!body.schedule || !SCHEDULES.includes(body.schedule)) return badRequest("Неизвестное расписание");
  let config = body.config?.trim() || "{}";
  try {
    JSON.parse(config);
  } catch {
    return badRequest("Конфигурация должна быть валидным JSON");
  }
  if (config.length > 20000) return badRequest("Конфигурация слишком большая");

  const source = createSource({
    name: body.name.trim(),
    type: body.type as SourceType,
    url: body.url.trim(),
    category: body.category?.trim() || "Прочее",
    enabled: body.enabled !== false,
    schedule: body.schedule as "hourly" | "daily" | "weekly" | "manual",
    config,
    notes: body.notes?.trim() || ""
  });
  logActivity("source.create", `Создан источник «${source.name}» (${source.type})`, "admin");
  return NextResponse.json({ source }, { status: 201 });
}

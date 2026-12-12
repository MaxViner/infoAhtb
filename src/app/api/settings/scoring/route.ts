import { NextResponse } from "next/server";
import { badRequest, guardAdmin, readJson } from "@/lib/api";
import { logActivity } from "@/lib/db";
import { saveWeights } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const body = await readJson<{
    demand?: number;
    fit?: number;
    margin?: number;
    competition?: number;
  }>(request);
  if (!body) return badRequest("Ожидается JSON");
  const values = [body.demand, body.fit, body.margin, body.competition].map(Number);
  if (values.some((value) => !Number.isFinite(value) || value < 0 || value > 1)) {
    return badRequest("Веса должны быть числами от 0 до 1");
  }
  if (values.reduce((sum, value) => sum + value, 0) <= 0) return badRequest("Сумма весов должна быть больше нуля");
  saveWeights({
    demand: values[0],
    fit: values[1],
    margin: values[2],
    competition: values[3]
  });
  logActivity("settings.scoring", `Веса скоринга: ${values.map((value) => value.toFixed(2)).join(" / ")}`, "admin");
  return NextResponse.json({ ok: true });
}

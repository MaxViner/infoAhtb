import { NextResponse } from "next/server";
import { refreshSources } from "@/lib/refresh";

export const dynamic = "force-dynamic";

function authorized(request: Request): boolean {
  const configured = process.env.CRON_SECRET;
  if (!configured) {
    return process.env.NODE_ENV !== "production";
  }
  const header = request.headers.get("x-cron-secret");
  const query = new URL(request.url).searchParams.get("secret");
  return header === configured || query === configured;
}

async function run(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json(
      { error: "Не задан CRON_SECRET или неверный секрет" },
      { status: 401 }
    );
  }
  try {
    const summary = await refreshSources({
      onlyEnabled: true,
      respectSchedule: true,
      actor: "cron"
    });
    return NextResponse.json({ summary });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Ошибка обновления" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  return run(request);
}

export async function POST(request: Request) {
  return run(request);
}

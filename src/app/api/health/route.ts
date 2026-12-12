import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSources, getSignalsTotal } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = getDb();
  const sources = getSources();
  const queries = db.prepare("SELECT COUNT(*) AS count FROM queries").get() as { count: number };
  const niches = db.prepare("SELECT COUNT(*) AS count FROM niches").get() as { count: number };
  const lastRun = db.prepare("SELECT MAX(last_run_at) AS value FROM sources").get() as { value: string | null };
  return NextResponse.json({
    ok: true,
    city: "Ахтубинск",
    version: "1.0.0",
    counts: {
      queries: Number(queries.count),
      niches: Number(niches.count),
      signals: getSignalsTotal(),
      sources: sources.length,
      sourcesEnabled: sources.filter((source) => source.enabled === 1).length,
      sourcesError: sources.filter((source) => source.last_status === "error").length
    },
    lastRun: lastRun.value,
    time: new Date().toISOString()
  });
}

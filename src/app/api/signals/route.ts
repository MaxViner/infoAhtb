import { NextResponse } from "next/server";
import { getSignals, getSignalsCount } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const limit = Math.min(Number(url.searchParams.get("limit") ?? 30) || 30, 200);
  const offset = Math.max(Number(url.searchParams.get("offset") ?? 0) || 0, 0);
  const filters = {
    sourceId: url.searchParams.get("source") ?? undefined,
    cluster: url.searchParams.get("cluster") ?? undefined,
    search: url.searchParams.get("q") ?? undefined,
    localOnly: url.searchParams.get("local") === "1"
  };
  const signals = getSignals({ ...filters, limit, offset });
  return NextResponse.json({
    signals,
    total: getSignalsCount(filters),
    limit,
    offset
  });
}

import { NextResponse } from "next/server";
import { csvEscape } from "@/lib/api";
import { getNiches, getQueries, getSignals, getSources } from "@/lib/repo";

export const dynamic = "force-dynamic";

function toCsv(rows: Record<string, unknown>[], columns: string[]): string {
  const head = columns.join(";");
  const body = rows
    .map((row) => columns.map((column) => csvEscape(row[column])).join(";"))
    .join("\r\n");
  return `\uFEFF${head}\r\n${body}`;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const entity = url.searchParams.get("entity") ?? "queries";
  const format = url.searchParams.get("format") ?? "csv";

  let rows: Record<string, unknown>[] = [];
  let columns: string[] = [];
  let name = entity;

  if (entity === "queries") {
    rows = getQueries() as unknown as Record<string, unknown>[];
    columns = ["id", "query", "cluster", "intent", "volume", "growth", "competition", "confidence", "source", "notes", "updated_at"];
  } else if (entity === "niches") {
    rows = getNiches() as unknown as Record<string, unknown>[];
    columns = ["id", "name", "category", "demand", "competition", "margin", "fit", "opportunity", "potential", "investment", "payback", "confidence"];
  } else if (entity === "signals") {
    rows = getSignals({ limit: 5000 }) as unknown as Record<string, unknown>[];
    columns = ["id", "source_id", "category", "title", "url", "published_at", "fetched_at", "keywords", "sentiment"];
  } else if (entity === "sources") {
    rows = getSources().map(({ config: _config, ...rest }) => rest as unknown as Record<string, unknown>);
    columns = ["id", "name", "type", "url", "category", "enabled", "schedule", "last_run_at", "last_status", "items_count", "notes"];
    name = "sources";
  } else {
    return NextResponse.json({ error: "Неизвестная сущность" }, { status: 400 });
  }

  if (format === "json") {
    return new NextResponse(JSON.stringify(rows, null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${name}.json"`
      }
    });
  }

  const csv = toCsv(rows, columns);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ahtubinsk-${name}.csv"`
    }
  });
}

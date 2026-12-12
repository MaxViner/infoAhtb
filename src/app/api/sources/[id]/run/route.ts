import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/api";
import { refreshSources } from "@/lib/refresh";
import { getSource } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const { id } = await params;
  if (!getSource(id)) return NextResponse.json({ error: "Источник не найден" }, { status: 404 });
  try {
    const summary = await refreshSources({ sourceIds: [id], actor: "admin" });
    return NextResponse.json({ result: summary.results[0], summary });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Ошибка запуска" },
      { status: 500 }
    );
  }
}

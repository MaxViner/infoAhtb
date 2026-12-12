import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/api";
import { refreshSources } from "@/lib/refresh";

export const dynamic = "force-dynamic";

export async function POST() {
  const denied = await guardAdmin();
  if (denied) return denied;
  try {
    const summary = await refreshSources({ onlyEnabled: true, actor: "admin" });
    return NextResponse.json({ summary });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Ошибка обновления" },
      { status: 500 }
    );
  }
}

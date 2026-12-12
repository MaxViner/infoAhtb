import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/api";
import { testSource } from "@/lib/refresh";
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
  const result = await testSource(id);
  return NextResponse.json({ result });
}

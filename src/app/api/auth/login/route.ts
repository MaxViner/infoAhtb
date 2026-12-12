import { NextResponse } from "next/server";
import { checkPassword, setSessionCookie } from "@/lib/auth";

export const dynamic = "force-dynamic";

const globalLimiter = globalThis as unknown as {
  __ahtbLoginAttempts?: Map<string, { count: number; reset: number }>;
};

function tooMany(ip: string): boolean {
  const map = (globalLimiter.__ahtbLoginAttempts ??= new Map());
  const now = Date.now();
  const entry = map.get(ip);
  if (!entry || entry.reset < now) {
    map.set(ip, { count: 1, reset: now + 15 * 60 * 1000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 12;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";
  if (tooMany(ip)) {
    return NextResponse.json({ error: "Слишком много попыток. Повторите через 15 минут." }, { status: 429 });
  }

  let body: { password?: string } = {};
  try {
    body = (await request.json()) as { password?: string };
  } catch {
    return NextResponse.json({ error: "Некорректный запрос" }, { status: 400 });
  }
  if (!body.password || !checkPassword(body.password)) {
    return NextResponse.json({ error: "Неверный пароль" }, { status: 401 });
  }

  await setSessionCookie();
  return NextResponse.json({ ok: true });
}

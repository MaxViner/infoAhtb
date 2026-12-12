import "server-only";

import { cookies, headers } from "next/headers";

const COOKIE = "ahtb_admin";
const DEFAULT_PASSWORD = "ahtubinsk2026";
const DEFAULT_SECRET = "ahtubinsk-analytics-demo-secret-change-me";

function password(): string {
  return process.env.ADMIN_PASSWORD || DEFAULT_PASSWORD;
}

function secret(): string {
  return process.env.AUTH_SECRET || DEFAULT_SECRET;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function key(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function createSession(): Promise<string> {
  const payload = toBase64Url(
    new TextEncoder().encode(JSON.stringify({ role: "admin", exp: Date.now() + 7 * 86400000 }))
  );
  const signature = await crypto.subtle.sign("HMAC", await key(), new TextEncoder().encode(payload));
  return `${payload}.${toBase64Url(new Uint8Array(signature))}`;
}

export async function verifySession(token: string | undefined): Promise<boolean> {
  if (!token || !token.includes(".")) return false;
  const [payload, signature] = token.split(".");
  try {
    const valid = await crypto.subtle.verify(
      "HMAC",
      await key(),
      fromBase64Url(signature) as unknown as BufferSource,
      new TextEncoder().encode(payload)
    );
    if (!valid) return false;
    const data = JSON.parse(new TextDecoder().decode(fromBase64Url(payload))) as {
      role?: string;
      exp?: number;
    };
    return data.role === "admin" && Number(data.exp ?? 0) > Date.now();
  } catch {
    return false;
  }
}

export function checkPassword(value: string): boolean {
  return value === password();
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return verifySession(store.get(COOKIE)?.value);
}

export async function setSessionCookie(): Promise<void> {
  const store = await cookies();
  const requestHeaders = await headers();
  const proto = requestHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const secure = proto === "https" || process.env.COOKIE_SECURE === "true";
  store.set(COOKIE, await createSession(), {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 7 * 86400
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}

export const AUTH_COOKIE = COOKIE;
export const DEMO_PASSWORD_HINT =
  process.env.NODE_ENV === "production" ? null : DEFAULT_PASSWORD;

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { KeyRound, Loader2, LockKeyhole, ShieldCheck } from "lucide-react";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Неверный пароль");
        return;
      }
      router.push(next.startsWith("/") ? next : "/sources");
      router.refresh();
    } catch {
      setError("Сеть недоступна");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block">
        <span className="label">Пароль администратора</span>
        <div className="relative mt-1.5">
          <LockKeyhole size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            className="input pl-9"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            autoFocus
          />
        </div>
      </label>
      {error ? <div className="rounded-lg border border-rose-300/20 bg-rose-300/5 px-3 py-2 text-[11px] text-rose-200">{error}</div> : null}
      <button className="btn btn-primary w-full" disabled={loading || !password}>
        {loading ? <Loader2 size={14} className="animate-spin" /> : <KeyRound size={14} />}
        {loading ? "Проверяем…" : "Войти"}
      </button>
      <p className="flex items-center gap-1.5 text-[10px] text-slate-500">
        <ShieldCheck size={11} /> Сессия хранится в HttpOnly-cookie и подписана HMAC.
      </p>
    </form>
  );
}

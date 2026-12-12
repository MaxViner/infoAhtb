"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RefreshCw } from "lucide-react";

export function RefreshButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function run() {
    setLoading(true);
    setMessage(null);
    try {
      const response = await fetch("/api/refresh", { method: "POST" });
      const data = (await response.json()) as {
        error?: string;
        summary?: { results: { sourceName: string; status: string; message: string }[]; addedSignals: number; addedQueries: number; errors: number };
      };
      if (!response.ok) {
        setMessage(data.error ?? "Не удалось обновить");
        return;
      }
      const summary = data.summary;
      setMessage(
        summary
          ? `Сигналов: +${summary.addedSignals}, запросов: +${summary.addedQueries}, ошибок: ${summary.errors}`
          : "Готово"
      );
      router.refresh();
    } catch {
      setMessage("Сеть недоступна");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button className={`btn ${compact ? "" : "btn-primary"}`} onClick={run} disabled={loading}>
        {loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
        {loading ? "Обновляем…" : "Обновить из источников"}
      </button>
      {message ? <span className="max-w-[280px] text-right text-[10.5px] leading-tight text-slate-400">{message}</span> : null}
    </div>
  );
}

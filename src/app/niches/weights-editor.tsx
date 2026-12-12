"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, RotateCcw, SlidersHorizontal } from "lucide-react";

type Weights = { demand: number; fit: number; margin: number; competition: number };

const DEFAULT: Weights = { demand: 0.35, fit: 0.25, margin: 0.2, competition: 0.2 };

const LABELS: Record<keyof Weights, string> = {
  demand: "Спрос",
  fit: "Соответствие аудитории",
  margin: "Маржинальность",
  competition: "Низкая конкуренция"
};

export function WeightsEditor({ initial }: { initial: Weights }) {
  const router = useRouter();
  const [weights, setWeights] = useState<Weights>(initial);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sum = Object.values(weights).reduce((total, value) => total + value, 0);

  async function save(next: Weights) {
    setLoading(true);
    setSaved(false);
    setError(null);
    try {
      const response = await fetch("/api/settings/scoring", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next)
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Ошибка сохранения");
        return;
      }
      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 2500);
    } catch {
      setError("Сеть недоступна");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card p-4 md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="label flex items-center gap-1.5"><SlidersHorizontal size={12} /> настройка модели</p>
          <h3 className="mt-1 text-[14px] font-semibold text-white">Веса Opportunity Score</h3>
          <p className="mt-1 max-w-xl text-[11px] leading-relaxed text-slate-400">
            Score = Σ(показатель × вес). Конкуренция входит как «низкая конкуренция» = 100 − конкуренция. Сумма весов
            нормализуется автоматически.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`badge ${Math.abs(sum - 1) < 0.001 ? "border-emerald-300/25 text-emerald-200" : "border-amber-300/25 text-amber-200"}`}>
            Σ {sum.toFixed(2)}
          </span>
          <button className="btn px-2.5 py-1.5 text-[11px]" onClick={() => setWeights(DEFAULT)} disabled={loading}>
            <RotateCcw size={12} /> Сброс
          </button>
          <button className="btn btn-primary px-2.5 py-1.5 text-[11px]" onClick={() => save(weights)} disabled={loading}>
            {loading ? <Loader2 size={12} className="animate-spin" /> : saved ? <Check size={12} /> : null}
            {saved ? "Сохранено" : "Применить"}
          </button>
        </div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {(Object.keys(weights) as (keyof Weights)[]).map((key) => (
          <label key={key} className="block rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2.5">
            <span className="flex items-center justify-between text-[10.5px] text-slate-400">
              {LABELS[key]}
              <span className="font-mono text-slate-300">{weights[key].toFixed(2)}</span>
            </span>
            <input
              className="mt-2 w-full accent-emerald-400"
              type="range"
              min={0}
              max={0.6}
              step={0.05}
              value={weights[key]}
              onChange={(event) => setWeights({ ...weights, [key]: Number(event.target.value) })}
            />
          </label>
        ))}
      </div>
      {error ? <p className="mt-2 text-[11px] text-rose-300">{error}</p> : null}
    </div>
  );
}

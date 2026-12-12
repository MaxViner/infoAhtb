"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownUp,
  Download,
  FileUp,
  Loader2,
  Pencil,
  Search,
  SlidersHorizontal,
  Upload,
  X
} from "lucide-react";
import { Badge, Progress } from "@/components/ui";
import { CLUSTER_META, confidenceLabel, formatNumber, intentLabel } from "@/lib/analytics";
import type { QueryRow } from "@/lib/types";

const INTENTS = [
  { value: "", label: "Все интенты" },
  { value: "informational", label: "Информационный" },
  { value: "commercial", label: "Коммерческий" },
  { value: "transactional", label: "Транзакционный" },
  { value: "navigational", label: "Навигационный" }
];

export function QueriesExplorer({ queries, admin }: { queries: QueryRow[]; admin: boolean }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [cluster, setCluster] = useState("");
  const [intent, setIntent] = useState("");
  const [sort, setSort] = useState<"volume" | "growth" | "competition">("volume");
  const [visible, setVisible] = useState(25);
  const [importOpen, setImportOpen] = useState(false);
  const [editing, setEditing] = useState<QueryRow | null>(null);

  const clusters = useMemo(() => [...new Set(queries.map((query) => query.cluster))], [queries]);
  const filtered = useMemo(() => {
    const list = queries.filter((query) => {
      if (cluster && query.cluster !== cluster) return false;
      if (intent && query.intent !== intent) return false;
      if (search && !query.query.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
    return list.sort((a, b) => {
      if (sort === "growth") return b.growth - a.growth;
      if (sort === "competition") return a.competition - b.competition;
      return b.volume - a.volume;
    });
  }, [queries, cluster, intent, search, sort]);

  const highConfidence = queries.filter((query) => query.confidence === "high").length;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="card p-4">
          <p className="label">Всего запросов</p>
          <p className="mt-1 text-[26px] font-semibold text-white">{queries.length}</p>
          <p className="text-[11px] text-slate-500">в базе семантики</p>
        </div>
        <div className="card p-4">
          <p className="label">Суммарный объём</p>
          <p className="mt-1 text-[26px] font-semibold text-white">{formatNumber(queries.reduce((sum, query) => sum + query.volume, 0))}</p>
          <p className="text-[11px] text-slate-500">запросов/мес · оценка</p>
        </div>
        <div className="card p-4">
          <p className="label">Высокая уверенность</p>
          <p className="mt-1 text-[26px] font-semibold text-white">{Math.round((highConfidence / Math.max(queries.length, 1)) * 100)}%</p>
          <p className="text-[11px] text-slate-500">{highConfidence} запросов с факт. данными</p>
        </div>
      </div>

      <div className="card p-3.5 md:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[210px] flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              className="input pl-9"
              placeholder="Найти запрос…"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setVisible(25);
              }}
            />
          </div>
          <select className="select w-auto min-w-[150px]" value={cluster} onChange={(event) => setCluster(event.target.value)}>
            <option value="">Все кластеры</option>
            {clusters.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          <select className="select w-auto min-w-[145px]" value={intent} onChange={(event) => setIntent(event.target.value)}>
            {INTENTS.map((item) => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>
          <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-black/20 p-1">
            {(["volume", "growth", "competition"] as const).map((value) => (
              <button
                key={value}
                onClick={() => setSort(value)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] transition ${sort === value ? "bg-white/10 text-white" : "text-slate-400 hover:text-white"}`}
              >
                {value === "volume" ? "Объём" : value === "growth" ? "Рост" : "Конкуренция"}
              </button>
            ))}
          </div>
          <a href="/api/export?entity=queries" className="btn text-[11.5px]" download>
            <Download size={13} /> CSV
          </a>
          {admin ? (
            <button className="btn text-[11.5px]" onClick={() => setImportOpen(true)}>
              <FileUp size={13} /> Импорт Wordstat
            </button>
          ) : null}
        </div>
        <p className="mt-2 text-[10.5px] text-slate-500">
          Найдено {filtered.length} из {queries.length}. Частотность — оценка, пока не импортирован Wordstat.
        </p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-[12px]">
            <thead className="border-b border-white/10 bg-white/[0.02] text-[9.5px] uppercase tracking-[0.14em] text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Запрос</th>
                <th className="px-3 py-3 font-medium">Кластер</th>
                <th className="px-3 py-3 text-right font-medium">Объём/мес</th>
                <th className="px-3 py-3 text-right font-medium">Рост</th>
                <th className="px-3 py-3 font-medium">Конкуренция</th>
                <th className="px-3 py-3 font-medium">Интент</th>
                <th className="px-3 py-3 font-medium">Уверенность</th>
                <th className="px-4 py-3 text-right font-medium">Действие</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, visible).map((query) => {
                const meta = CLUSTER_META[query.cluster];
                return (
                  <tr key={query.id} className="border-b border-white/5 transition hover:bg-white/[0.025]">
                    <td className="max-w-[260px] px-4 py-2.5">
                      <p className="truncate font-medium text-slate-200">{query.query}</p>
                      {query.notes ? <p className="truncate text-[10px] text-slate-500">{query.notes}</p> : null}
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[10.5px] text-slate-400">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: meta?.color ?? "#94a3b8" }} />
                        {meta?.short ?? query.cluster}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-[11.5px] text-white">{formatNumber(query.volume)}</td>
                    <td className={`px-3 py-2.5 text-right font-medium ${query.growth >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
                      {query.growth >= 0 ? "+" : ""}{query.growth}%
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <Progress value={query.competition} color={query.competition > 60 ? "#fb7185" : query.competition > 35 ? "#f5b84b" : "#33e0a1"} height={4} />
                        <span className="w-6 text-right text-[10px] text-slate-500">{Math.round(query.competition)}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="badge border-white/10 bg-white/[0.03] px-2 py-0.5 text-[9.5px] text-slate-400">{intentLabel(query.intent)}</span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={`text-[10px] ${query.confidence === "high" ? "text-emerald-300" : query.confidence === "medium" ? "text-amber-300" : "text-slate-500"}`}>
                        {confidenceLabel(query.confidence)}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      {admin ? (
                        <button className="btn px-2 py-1 text-[10px]" onClick={() => setEditing(query)}>
                          <Pencil size={11} /> Изменить
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-600">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 ? (
          <div className="px-4 py-10 text-center text-[12px] text-slate-500">Ничего не найдено. Измените фильтры.</div>
        ) : null}
        {visible < filtered.length ? (
          <div className="border-t border-white/10 p-3 text-center">
            <button className="btn text-[11.5px]" onClick={() => setVisible((value) => value + 30)}>
              Показать ещё {Math.min(30, filtered.length - visible)}
            </button>
          </div>
        ) : null}
      </div>

      {importOpen ? <ImportModal onClose={() => setImportOpen(false)} onDone={() => router.refresh()} /> : null}
      {editing ? <EditModal query={editing} onClose={() => setEditing(null)} onDone={() => router.refresh()} /> : null}
    </div>
  );
}

function ImportModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [text, setText] = useState("Запрос;Частотность\nахтубинск работа;1900\nахтубинск доставка еды;390");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function submit() {
    setLoading(true);
    setResult(null);
    try {
      const response = await fetch("/api/queries/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csv: text })
      });
      const data = (await response.json()) as {
        error?: string;
        result?: { updated: number; created: number; skipped: number; errors: string[] };
      };
      if (!response.ok) {
        setResult(data.error ?? "Ошибка импорта");
        return;
      }
      setResult(`Обновлено: ${data.result?.updated ?? 0}, добавлено: ${data.result?.created ?? 0}, пропущено: ${data.result?.skipped ?? 0}. Ошибки: ${data.result?.errors.length ?? 0}`);
      onDone();
    } catch {
      setResult("Сеть недоступна");
    } finally {
      setLoading(false);
    }
  }

  function readFile(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setText(String(reader.result ?? ""));
    reader.readAsText(file, "utf-8");
  }

  return (
    <Modal title="Импорт частотностей Wordstat" onClose={onClose}>
      <p className="text-[11.5px] leading-relaxed text-slate-400">
        Формат: <code className="rounded bg-white/10 px-1 py-0.5 text-[10.5px]">запрос;частотность</code> или CSV с
        заголовком. Совпавшие запросы получат фактическую частотность и уверенность «высокая».
      </p>
      <div className="mt-3 flex items-center gap-2">
        <button className="btn text-[11.5px]" onClick={() => fileRef.current?.click()}>
          <Upload size={13} /> Выбрать CSV
        </button>
        <input ref={fileRef} type="file" accept=".csv,.txt" className="hidden" onChange={(event) => readFile(event.target.files?.[0])} />
        <span className="text-[10.5px] text-slate-500">или вставьте текст ниже</span>
      </div>
      <textarea className="textarea mt-3 min-h-[150px] font-mono text-[11px]" value={text} onChange={(event) => setText(event.target.value)} />
      {result ? <div className="mt-2 rounded-lg border border-emerald-300/20 bg-emerald-300/5 px-3 py-2 text-[11px] text-emerald-200">{result}</div> : null}
      <div className="mt-4 flex justify-end gap-2">
        <button className="btn" onClick={onClose}>Отмена</button>
        <button className="btn btn-primary" onClick={submit} disabled={loading || !text.trim()}>
          {loading ? <Loader2 size={13} className="animate-spin" /> : <FileUp size={13} />}
          {loading ? "Импортируем…" : "Импортировать"}
        </button>
      </div>
    </Modal>
  );
}

function EditModal({ query, onClose, onDone }: { query: QueryRow; onClose: () => void; onDone: () => void }) {
  const [volume, setVolume] = useState(String(query.volume));
  const [growth, setGrowth] = useState(String(query.growth));
  const [competition, setCompetition] = useState(String(query.competition));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/queries/${query.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ volume: Number(volume), growth: Number(growth), competition: Number(competition) })
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Ошибка сохранения");
        return;
      }
      onDone();
      onClose();
    } catch {
      setError("Сеть недоступна");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal title={`Запрос: ${query.query}`} onClose={onClose}>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block">
          <span className="label">Объём/мес</span>
          <input className="input mt-1" type="number" value={volume} onChange={(event) => setVolume(event.target.value)} />
        </label>
        <label className="block">
          <span className="label">Рост, %</span>
          <input className="input mt-1" type="number" value={growth} onChange={(event) => setGrowth(event.target.value)} />
        </label>
        <label className="block">
          <span className="label">Конкуренция 0–100</span>
          <input className="input mt-1" type="number" min={0} max={100} value={competition} onChange={(event) => setCompetition(event.target.value)} />
        </label>
      </div>
      <p className="mt-3 text-[10.5px] text-slate-500">Ручное изменение помечает данные как экспертную правку. Источник: {query.source}.</p>
      {error ? <div className="mt-2 rounded-lg border border-rose-300/20 bg-rose-300/5 px-3 py-2 text-[11px] text-rose-200">{error}</div> : null}
      <div className="mt-4 flex justify-end gap-2">
        <button className="btn" onClick={onClose}>Отмена</button>
        <button className="btn btn-primary" onClick={save} disabled={loading}>
          {loading ? <Loader2 size={13} className="animate-spin" /> : null} Сохранить
        </button>
      </div>
    </Modal>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3">
      <button className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-label="Закрыть" />
      <div className="relative w-full max-w-[560px] rounded-2xl border border-white/15 bg-[#0b121d] p-4 shadow-2xl md:p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <h3 className="text-[15px] font-semibold text-white">{title}</h3>
          <button className="btn p-1.5" onClick={onClose} aria-label="Закрыть"><X size={14} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

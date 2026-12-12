"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Code2,
  Database,
  FlaskConical,
  History,
  Loader2,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Rss,
  Trash2,
  X
} from "lucide-react";
import { Badge } from "@/components/ui";
import type { SourceRow, SourceRunRow, SourceType } from "@/lib/types";
import { formatDate, relativeTime } from "@/lib/analytics";

const TYPES: { value: SourceType; label: string; hint: string; template: string }[] = [
  { value: "rss", label: "RSS / Atom", hint: "Ленты новостей и блогов", template: '{\n  "maxItems": 30,\n  "linkPrefix": ""\n}' },
  { value: "html", label: "HTML-страница", hint: "Ссылки и заголовки со страницы", template: '{\n  "linkIncludes": "/news/",\n  "minTitleLength": 20,\n  "maxItems": 25\n}' },
  { value: "nextdata", label: "__NEXT_DATA__", hint: "Next.js-сайты (JSON внутри HTML)", template: '{\n  "maxItems": 30,\n  "linkPrefix": "https://example.ru"\n}' },
  { value: "json", label: "JSON API", hint: "Готовый JSON-эндпоинт", template: '{\n  "itemsPath": "data.items",\n  "titleField": "title",\n  "urlField": "url",\n  "dateField": "publishedAt",\n  "summaryField": "summary",\n  "maxItems": 30\n}' },
  { value: "suggest", label: "Поисковые подсказки", hint: "Google / Яндекс / DDG", template: '{\n  "engine": "google",\n  "phrases": ["ахтубинск ", "ахтубинск купить "]\n}' },
  { value: "manual", label: "Ручной / API", hint: "Импорт или внешняя интеграция", template: '{}' }
];

const SCHEDULES = [
  { value: "hourly", label: "Каждый час" },
  { value: "daily", label: "Раз в день" },
  { value: "weekly", label: "Раз в неделю" },
  { value: "manual", label: "Только вручную" }
];

export function SourceManager({
  sources,
  runs,
  counts,
  admin
}: {
  sources: SourceRow[];
  runs: SourceRunRow[];
  counts: Record<string, number>;
  admin: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<SourceRow | "new" | null>(null);
  const [history, setHistory] = useState<SourceRow | null>(null);
  const [deleting, setDeleting] = useState<SourceRow | null>(null);

  async function runAll() {
    setBusy("all");
    setMessage(null);
    setError(null);
    try {
      const response = await fetch("/api/refresh", { method: "POST" });
      const data = (await response.json()) as {
        error?: string;
        summary?: { addedSignals: number; addedQueries: number; errors: number; results: { sourceName: string; status: string }[] };
      };
      if (!response.ok) {
        setError(data.error ?? "Ошибка обновления");
        return;
      }
      setMessage(`Готово: сигналов +${data.summary?.addedSignals ?? 0}, запросов +${data.summary?.addedQueries ?? 0}, ошибок ${data.summary?.errors ?? 0}.`);
      router.refresh();
    } catch {
      setError("Сеть недоступна");
    } finally {
      setBusy(null);
    }
  }

  async function runOne(source: SourceRow) {
    setBusy(source.id);
    setMessage(null);
    setError(null);
    try {
      const response = await fetch(`/api/sources/${source.id}/run`, { method: "POST" });
      const data = (await response.json()) as { error?: string; result?: { message: string; status: string; items: number; queries: number } };
      if (!response.ok) {
        setError(data.error ?? "Ошибка запуска");
        return;
      }
      setMessage(`${source.name}: ${data.result?.message ?? "готово"}`);
      router.refresh();
    } catch {
      setError("Сеть недоступна");
    } finally {
      setBusy(null);
    }
  }

  async function toggle(source: SourceRow) {
    setBusy(source.id);
    try {
      const response = await fetch(`/api/sources/${source.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: source.enabled === 0 })
      });
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error ?? "Не удалось изменить");
        return;
      }
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  async function remove() {
    if (!deleting) return;
    setBusy(deleting.id);
    try {
      const response = await fetch(`/api/sources/${deleting.id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error ?? "Не удалось удалить");
        return;
      }
      setMessage(`Источник «${deleting.name}» удалён`);
      setDeleting(null);
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  const historyRuns = useMemo(
    () => (history ? runs.filter((run) => run.source_id === history.id) : []),
    [history, runs]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {admin ? (
          <>
            <button className="btn btn-primary text-[12px]" onClick={() => setEditing("new")}>
              <Plus size={14} /> Добавить источник
            </button>
            <button className="btn text-[12px]" onClick={runAll} disabled={busy !== null}>
              {busy === "all" ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
              {busy === "all" ? "Обновляем все…" : "Обновить все"}
            </button>
          </>
        ) : (
          <div className="badge border-amber-300/25 bg-amber-300/10 text-amber-200">
            <AlertTriangle size={12} /> Только просмотр. Войдите как администратор, чтобы менять источники.
          </div>
        )}
        <span className="ml-auto text-[10.5px] text-slate-500">Всего источников: {sources.length}</span>
      </div>

      {message ? (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-300/20 bg-emerald-300/[0.06] px-3 py-2.5 text-[11.5px] text-emerald-200">
          <CheckCircle2 size={14} className="mt-0.5 shrink-0" /> {message}
        </div>
      ) : null}
      {error ? (
        <div className="flex items-start gap-2 rounded-xl border border-rose-300/20 bg-rose-300/[0.06] px-3 py-2.5 text-[11.5px] text-rose-200">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" /> {error}
        </div>
      ) : null}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-[12px]">
            <thead className="border-b border-white/10 bg-white/[0.02] text-[9px] uppercase tracking-[0.14em] text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Источник</th>
                <th className="px-3 py-3 font-medium">Тип</th>
                <th className="px-3 py-3 font-medium">Категория</th>
                <th className="px-3 py-3 font-medium">Расписание</th>
                <th className="px-3 py-3 font-medium">Последний запуск</th>
                <th className="px-3 py-3 text-right font-medium">Сигналы</th>
                <th className="px-4 py-3 text-right font-medium">Действия</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((source) => {
                const typeMeta = TYPES.find((type) => type.value === source.type);
                const isBusy = busy === source.id;
                return (
                  <tr key={source.id} className={`border-b border-white/5 transition hover:bg-white/[0.02] ${source.enabled === 0 ? "opacity-55" : ""}`}>
                    <td className="max-w-[280px] px-4 py-3">
                      <div className="flex items-start gap-2">
                        <span
                          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                            source.enabled === 0
                              ? "bg-slate-600"
                              : source.last_status === "ok"
                                ? "bg-emerald-400"
                                : source.last_status === "error"
                                  ? "bg-rose-400"
                                  : "bg-amber-400"
                          }`}
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-200">{source.name}</p>
                          <a href={source.url} target="_blank" rel="noreferrer" className="block max-w-[250px] truncate text-[10px] text-slate-500 hover:text-cyan-300">
                            {source.url || "—"}
                          </a>
                          {source.notes ? <p className="mt-0.5 line-clamp-1 text-[9.5px] text-slate-600">{source.notes}</p> : null}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.03] px-1.5 py-0.5 text-[9.5px] text-slate-400">
                        {source.type === "rss" ? <Rss size={10} /> : source.type === "json" || source.type === "nextdata" ? <Code2 size={10} /> : <Database size={10} />}
                        {typeMeta?.label ?? source.type}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-[10.5px] text-slate-400">{source.category}</td>
                    <td className="px-3 py-3 text-[10.5px] text-slate-400">
                      <span className="inline-flex items-center gap-1"><Clock3 size={10} /> {SCHEDULES.find((item) => item.value === source.schedule)?.label ?? source.schedule}</span>
                    </td>
                    <td className="max-w-[260px] px-3 py-3">
                      <p className="text-[10.5px] text-slate-400">{source.last_run_at ? relativeTime(source.last_run_at) : "не запускался"}</p>
                      <p className={`mt-0.5 line-clamp-1 text-[9.5px] ${source.last_status === "error" ? "text-rose-300" : "text-slate-600"}`}>
                        {source.last_message ?? "—"}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <span className="font-mono text-[11px] text-slate-300">{counts[source.id] ?? 0}</span>
                      <p className="text-[9px] text-slate-600">+{source.items_count} импорт</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button className="btn p-1.5" title="Запустить" onClick={() => runOne(source)} disabled={isBusy || !admin}>
                          {isBusy ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} />}
                        </button>
                        <button className="btn p-1.5" title="История" onClick={() => setHistory(source)}>
                          <History size={12} />
                        </button>
                        {admin ? (
                          <>
                            <button className="btn p-1.5" title={source.enabled ? "Отключить" : "Включить"} onClick={() => toggle(source)} disabled={isBusy}>
                              {source.enabled ? <CheckCircle2 size={12} className="text-emerald-300" /> : <AlertTriangle size={12} className="text-slate-500" />}
                            </button>
                            <button className="btn p-1.5" title="Изменить" onClick={() => setEditing(source)}>
                              <Pencil size={12} />
                            </button>
                            <button className="btn btn-danger p-1.5" title="Удалить" onClick={() => setDeleting(source)}>
                              <Trash2 size={12} />
                            </button>
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {editing ? (
        <SourceForm
          source={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => router.refresh()}
        />
      ) : null}

      {history ? (
        <Modal title={`История: ${history.name}`} onClose={() => setHistory(null)} wide>
          {historyRuns.length === 0 ? (
            <p className="text-[12px] text-slate-500">Запусков ещё не было.</p>
          ) : (
            <div className="max-h-[420px] space-y-1.5 overflow-y-auto">
              {historyRuns.map((run) => (
                <div key={run.id} className="rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[10px] font-semibold ${run.status === "ok" ? "text-emerald-300" : "text-rose-300"}`}>
                      {run.status === "ok" ? "успех" : "ошибка"}
                    </span>
                    <span className="text-[9.5px] text-slate-500">{formatDate(run.started_at, true)}</span>
                  </div>
                  <p className="mt-0.5 text-[10.5px] text-slate-400">{run.message}</p>
                  <p className="text-[9.5px] text-slate-600">добавлено: {run.items_added}</p>
                </div>
              ))}
            </div>
          )}
        </Modal>
      ) : null}

      {deleting ? (
        <Modal title="Удалить источник?" onClose={() => setDeleting(null)}>
          <p className="text-[12px] leading-relaxed text-slate-400">
            Источник «{deleting.name}» и все связанные сигналы и журналы будут удалены без возможности восстановления.
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <button className="btn" onClick={() => setDeleting(null)}>Отмена</button>
            <button className="btn btn-danger" onClick={remove} disabled={busy !== null}>
              {busy ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />} Удалить
            </button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}

function SourceForm({
  source,
  onClose,
  onSaved
}: {
  source: SourceRow | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(source?.name ?? "");
  const [type, setType] = useState<SourceType>((source?.type as SourceType) ?? "html");
  const [url, setUrl] = useState(source?.url ?? "");
  const [category, setCategory] = useState(source?.category ?? "Новости");
  const [schedule, setSchedule] = useState<SourceRow["schedule"]>(source?.schedule ?? "daily");
  const [enabled, setEnabled] = useState(source ? source.enabled === 1 : true);
  const [config, setConfig] = useState(source?.config ?? TYPES.find((item) => item.value === "html")?.template ?? "{}");
  const [notes, setNotes] = useState(source?.notes ?? "");
  const [loading, setLoading] = useState(false);
  const [testLoading, setTestLoading] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(source?.id ?? null);

  function changeType(next: SourceType) {
    setType(next);
    const template = TYPES.find((item) => item.value === next)?.template ?? "{}";
    setConfig(template);
    setTestResult(null);
  }

  async function save() {
    setError(null);
    if (!name.trim() || !url.trim()) {
      setError("Заполните название и URL");
      return;
    }
    try {
      JSON.parse(config);
    } catch {
      setError("Конфигурация должна быть валидным JSON");
      return;
    }
    setLoading(true);
    try {
      const payload = { id: source?.id, name, type, url, category, enabled, schedule, config, notes };
      const targetId = source?.id ?? savedId;
      const response = await fetch(targetId ? `/api/sources/${targetId}` : "/api/sources", {
        method: targetId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = (await response.json()) as { error?: string; source?: SourceRow };
      if (!response.ok) {
        setError(data.error ?? "Ошибка сохранения");
        return;
      }
      const nextId = data.source?.id ?? targetId ?? null;
      setSavedId(nextId);
      onSaved();
      if (source) {
        onClose();
      } else {
        setTestResult("Источник создан. Можно протестировать выборку или закрыть окно.");
      }
    } catch {
      setError("Сеть недоступна");
    } finally {
      setLoading(false);
    }
  }

  async function test() {
    if (!savedId) {
      setTestResult("Сначала сохраните источник, затем протестируйте выборку.");
      return;
    }
    setTestLoading(true);
    setTestResult(null);
    try {
      const response = await fetch(`/api/sources/${savedId}/test`, { method: "POST" });
      const data = (await response.json()) as {
        error?: string;
        result?: { ok: boolean; message: string; items: { title: string; url?: string }[]; queries?: { query: string }[] };
      };
      if (!response.ok) {
        setTestResult(data.error ?? "Ошибка теста");
        return;
      }
      const result = data.result;
      const preview = result?.items.slice(0, 4).map((item) => `• ${item.title}`).join("\n") ?? "";
      const queries = result?.queries?.slice(0, 6).map((item) => `• ${item.query}`).join("\n") ?? "";
      setTestResult(`${result?.ok ? "Успешно" : "Ошибка"}: ${result?.message ?? ""}\n${preview}\n${queries}`.trim());
    } catch {
      setTestResult("Сеть недоступна");
    } finally {
      setTestLoading(false);
    }
  }

  return (
    <Modal title={source ? `Изменить: ${source.name}` : "Новый источник"} onClose={onClose} wide>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="label">Название</span>
          <input className="input mt-1" value={name} onChange={(event) => setName(event.target.value)} placeholder="Например, Ахтубинская правда" />
        </label>
        <label className="block">
          <span className="label">URL</span>
          <input className="input mt-1" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://…" />
        </label>
        <label className="block">
          <span className="label">Тип</span>
          <select className="select mt-1" value={type} onChange={(event) => changeType(event.target.value as SourceType)}>
            {TYPES.map((item) => (
              <option key={item.value} value={item.value}>{item.label} — {item.hint}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">Категория</span>
          <input className="input mt-1" value={category} onChange={(event) => setCategory(event.target.value)} list="source-categories" />
          <datalist id="source-categories">
            {["Новости", "Официально", "Поисковый спрос", "Бизнес-среда", "Соцсети", "Туризм", "Аудитория"].map((item) => <option key={item} value={item} />)}
          </datalist>
        </label>
        <label className="block">
          <span className="label">Расписание</span>
          <select className="select mt-1" value={schedule} onChange={(event) => setSchedule(event.target.value as SourceRow["schedule"])}>
            {SCHEDULES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 pt-6 text-[12px] text-slate-300">
          <input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} className="accent-emerald-400" />
          Источник включён
        </label>
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between">
          <span className="label">Конфигурация (JSON)</span>
          <button className="text-[10px] text-slate-500 hover:text-emerald-300" onClick={() => setConfig(TYPES.find((item) => item.value === type)?.template ?? "{}")}>
            вставить шаблон
          </button>
        </div>
        <textarea className="textarea mt-1 min-h-[130px] font-mono text-[11px]" value={config} onChange={(event) => setConfig(event.target.value)} spellCheck={false} />
      </div>

      <label className="mt-3 block">
        <span className="label">Заметка</span>
        <input className="input mt-1" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Зачем нужен источник и как его проверять" />
      </label>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button className="btn text-[11.5px]" onClick={test} disabled={testLoading || loading}>
          {testLoading ? <Loader2 size={12} className="animate-spin" /> : <FlaskConical size={12} />} Тест выборки
        </button>
        <span className="text-[10px] text-slate-500">Тест работает после сохранения источника.</span>
      </div>
      {testResult ? (
        <pre className="mt-2 max-h-[160px] overflow-auto whitespace-pre-wrap rounded-lg border border-cyan-300/20 bg-cyan-300/[0.04] px-3 py-2 font-mono text-[10px] leading-relaxed text-cyan-100/80">{testResult}</pre>
      ) : null}
      {error ? <div className="mt-2 rounded-lg border border-rose-300/20 bg-rose-300/5 px-3 py-2 text-[11px] text-rose-200">{error}</div> : null}

      <div className="mt-4 flex items-center justify-between">
        <span className="text-[10px] text-slate-600">Дедупликация по хешу, классификация по 12 кластерам.</span>
        <div className="flex gap-2">
          <button className="btn" onClick={onClose}>Закрыть</button>
          <button className="btn btn-primary" onClick={save} disabled={loading}>
            {loading ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
            {loading ? "Сохраняем…" : source ? "Сохранить" : "Создать"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

function Modal({
  title,
  children,
  onClose,
  wide = false
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3">
      <button className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-label="Закрыть" />
      <div className={`relative max-h-[92vh] w-full overflow-y-auto rounded-2xl border border-white/15 bg-[#0b121d] p-4 shadow-2xl md:p-5 ${wide ? "max-w-[720px]" : "max-w-[520px]"}`}>
        <div className="mb-3 flex items-start justify-between gap-3">
          <h3 className="text-[15px] font-semibold text-white">{title}</h3>
          <button className="btn p-1.5" onClick={onClose} aria-label="Закрыть"><X size={14} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

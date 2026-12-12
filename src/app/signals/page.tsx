import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Clock3,
  Database,
  ExternalLink,
  Newspaper,
  Radio,
  RotateCcw,
  Search,
  Sparkles,
  Tag,
  TrendingUp,
  Wifi
} from "lucide-react";
import { Badge, Card, InfoNote, Progress, SectionHeader, StatCard } from "@/components/ui";
import { RefreshButton } from "@/components/refresh-button";
import { getSignals, getSignalsCount, getSignalsCountByCluster, getSignalsTotal, getSignalCountsBySource, getSources } from "@/lib/repo";
import { isAdmin } from "@/lib/auth";
import { CLUSTER_META, formatDate, formatNumber, relativeTime } from "@/lib/analytics";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Сигналы и повестка Ахтубинска",
  description:
    "Лента материалов из открытых источников Ахтубинска: новости, официальные анонсы и поисковые подсказки с фильтрами по источнику, кластеру и локальной повестке.",
  path: "/signals",
  keywords: ["новости Ахтубинска", "повестка", "мониторинг СМИ", "открытые источники", "сигналы"]
});

const PAGE_SIZE = 20;

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  return typeof value === "string" ? value : "";
}

export default async function SignalsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const q = first(params.q).trim();
  const sourceId = first(params.source);
  const cluster = first(params.cluster);
  const localOnly = first(params.local) === "1";
  const requestedPage = Math.max(1, Number(first(params.page)) || 1);

  const filters = {
    search: q || undefined,
    sourceId: sourceId || undefined,
    cluster: cluster || undefined,
    localOnly: localOnly || undefined
  };
  const total = getSignalsCount(filters);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requestedPage, pages);
  const signals = getSignals({ ...filters, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE });
  const localTotal = getSignalsCount({
    search: q || undefined,
    sourceId: sourceId || undefined,
    cluster: cluster || undefined,
    localOnly: true
  });

  const admin = await isAdmin();
  const sources = getSources();
  const sourceById = new Map(sources.map((source) => [source.id, source]));
  const sourceCounts = getSignalCountsBySource();
  const categories = getSignalsCountByCluster(36500);
  const weekCount = getSignalsCountByCluster(7).reduce((sum, row) => sum + Number(row.count), 0);
  const latest = getSignals({ limit: 1 })[0]?.fetched_at ?? null;
  const hasFilters = Boolean(q || sourceId || cluster || localOnly);
  const activeSource = sourceById.get(sourceId);
  const maxCategory = Math.max(...categories.map((row) => Number(row.count)), 1);

  function pageHref(target: number): string {
    return filterHref({ page: target });
  }

  function filterHref(overrides: { q?: string; source?: string; cluster?: string; local?: boolean; page?: number }): string {
    const nextQ = overrides.q !== undefined ? overrides.q : q;
    const nextSource = overrides.source !== undefined ? overrides.source : sourceId;
    const nextCluster = overrides.cluster !== undefined ? overrides.cluster : cluster;
    const nextLocal = overrides.local !== undefined ? overrides.local : localOnly;
    const nextPage = overrides.page ?? 1;
    const query = new URLSearchParams();
    if (nextQ) query.set("q", nextQ);
    if (nextSource) query.set("source", nextSource);
    if (nextCluster) query.set("cluster", nextCluster);
    if (nextLocal) query.set("local", "1");
    if (nextPage > 1) query.set("page", String(nextPage));
    const suffix = query.toString();
    return suffix ? `/signals?${suffix}` : "/signals";
  }

  return (
    <div className="space-y-5">
      <Card className="relative overflow-hidden p-5 md:p-6">
        <div className="pointer-events-none absolute -right-16 -top-20 h-60 w-60 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <Badge tone="mint"><Radio size={11} /> мониторинг</Badge>
            <h1 className="mt-3 text-[24px] font-semibold leading-tight tracking-tight text-white md:text-[30px]">
              Сигналы из открытых источников
            </h1>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
              Единая лента новостей, официальных анонсов и поисковых формулировок. Материалы дедуплицируются,
              классифицируются по кластерам и оцениваются по тональности. Используйте поиск и фильтры, чтобы увидеть
              повестку по конкретной нише.
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 lg:items-end">
            <div className="flex gap-2">
              <Mini icon={<Radio size={13} />} value={formatNumber(getSignalsTotal())} label="всего" />
              <Mini icon={<TrendingUp size={13} />} value={formatNumber(weekCount)} label="за 7 дней" />
              <Mini icon={<Wifi size={13} />} value={`${sourceCounts.length}`} label="источников" />
            </div>
            {admin ? <RefreshButton compact /> : null}
          </div>
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Материалов в базе"
          value={formatNumber(getSignalsTotal())}
          hint="уникальных, без дублей"
          icon={<Newspaper size={15} />}
        />
        <StatCard
          label="За последние 7 дней"
          value={formatNumber(weekCount)}
          hint="по дате публикации или сбора"
          icon={<Clock3 size={15} />}
          accent="cyan"
        />
        <StatCard
          label="Категорий"
          value={`${categories.length}`}
          hint="кластеров повестки"
          icon={<Tag size={15} />}
          accent="violet"
        />
        <StatCard
          label="Последнее поступление"
          value={latest ? relativeTime(latest) : "—"}
          hint={latest ? formatDate(latest, true) : "запустите источник"}
          icon={<Sparkles size={15} />}
          accent="amber"
        />
      </div>

      <Card className="p-4 md:p-5">
        <form className="grid gap-3 lg:grid-cols-[1fr_220px_220px_auto]" method="get">
          <label className="block">
            <span className="label mb-1 block">Поиск</span>
            <span className="relative block">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                name="q"
                defaultValue={q}
                className="input pl-9"
                placeholder="Заголовок, текст или ключевое слово…"
              />
            </span>
            <span className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-400">
              <input
                type="checkbox"
                name="local"
                value="1"
                defaultChecked={localOnly}
                className="h-3.5 w-3.5 accent-emerald-400"
              />
              Только про Ахтубинск
              {localTotal > 0 ? <span className="text-slate-500">· {localTotal}</span> : null}
            </span>
          </label>
          <label className="block">
            <span className="label mb-1 block">Источник</span>
            <select name="source" defaultValue={sourceId} className="input">
              <option value="">Все источники</option>
              {sources.map((source) => {
                const count = sourceCounts.find((row) => row.source_id === source.id);
                return (
                  <option key={source.id} value={source.id}>
                    {source.name}
                    {count ? ` · ${count.count}` : ""}
                  </option>
                );
              })}
            </select>
          </label>
          <label className="block">
            <span className="label mb-1 block">Категория</span>
            <select name="cluster" defaultValue={cluster} className="input">
              <option value="">Все категории</option>
              {categories.map((row) => (
                <option key={row.category} value={row.category}>
                  {row.category} · {row.count}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end gap-2">
            <button type="submit" className="btn btn-primary text-[12.5px]">
              <Search size={14} /> Показать
            </button>
            {hasFilters ? (
              <Link href="/signals" className="btn text-[12.5px]">
                <RotateCcw size={13} /> Сброс
              </Link>
            ) : null}
          </div>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/8 pt-3">
          <span className="label mr-1">Повестка:</span>
          {categories.slice(0, 8).map((row) => {
            const meta = CLUSTER_META[row.category];
            const active = cluster === row.category;
            return (
              <Link
                key={row.category}
                href={filterHref({ cluster: active ? "" : row.category })}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10.5px] transition ${
                  active
                    ? "border-emerald-300/30 bg-emerald-300/10 text-emerald-100"
                    : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200"
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: meta?.color ?? "#94a3b8" }} />
                {meta?.short ?? row.category}
                <span className="text-slate-500">{row.count}</span>
              </Link>
            );
          })}
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow={hasFilters ? "Результаты фильтра" : "Лента"}
            title={activeSource ? activeSource.name : localOnly ? "Только про Ахтубинск" : cluster ? cluster : "Свежие материалы"}
            description={
              hasFilters
                ? `Найдено ${formatNumber(total)} материалов${q ? ` по запросу «${q}»` : ""}${localOnly ? " · только локальная повестка" : ""}.`
                : "Сортировка по дате публикации, затем по времени сбора."
            }
            action={
              <Badge tone={total > 0 ? "mint" : "amber"}>
                <Radio size={11} /> {formatNumber(total)}
              </Badge>
            }
          />

          <div className="mt-3 space-y-2">
            {signals.length === 0 ? (
              <InfoNote tone="amber">
                <span className="flex items-start gap-2">
                  <Database size={13} className="mt-0.5 shrink-0" />
                  <span>
                    По этим условиям материалов нет.{" "}
                    {hasFilters ? (
                      <Link href="/signals" className="link">Сбросить фильтры</Link>
                    ) : (
                      <>
                        Войдите как администратор и нажмите «Обновить» в разделе{" "}
                        <Link href="/sources" className="link">«Источники»</Link>.
                      </>
                    )}
                  </span>
                </span>
              </InfoNote>
            ) : (
              signals.map((signal) => {
                const meta = CLUSTER_META[signal.category];
                const source = sourceById.get(signal.source_id);
                const sentiment =
                  signal.sentiment >= 0.25
                    ? { label: "позитив", className: "text-emerald-300", dot: "bg-emerald-400" }
                    : signal.sentiment <= -0.25
                      ? { label: "негатив", className: "text-rose-300", dot: "bg-rose-400" }
                      : { label: "нейтрально", className: "text-slate-500", dot: "bg-slate-500" };
                const keywords = (signal.keywords ?? "")
                  .split(",")
                  .map((word) => word.trim())
                  .filter(Boolean)
                  .slice(0, 5);

                const content = (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[12.5px] font-medium leading-snug text-slate-200 group-hover:text-white">
                        {signal.title}
                      </p>
                      {signal.url ? (
                        <ArrowUpRight size={13} className="mt-0.5 shrink-0 text-slate-600 group-hover:text-emerald-300" />
                      ) : null}
                    </div>
                    {signal.summary ? (
                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500">{signal.summary}</p>
                    ) : null}
                    <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] text-slate-500">
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5"
                        style={{
                          background: `${meta?.color ?? "#94a3b8"}18`,
                          color: meta?.color ?? "#94a3b8"
                        }}
                      >
                        {meta?.short ?? signal.category}
                      </span>
                      <span>{source?.name ?? signal.source_id}</span>
                      <span>·</span>
                      <span>{relativeTime(signal.published_at ?? signal.fetched_at)}</span>
                      <span className={`inline-flex items-center gap-1 ${sentiment.className}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${sentiment.dot}`} />
                        {sentiment.label}
                      </span>
                    </div>
                    {keywords.length > 0 ? (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {keywords.map((word) => (
                          <span key={word} className="rounded bg-white/5 px-1.5 py-0.5 text-[9.5px] text-slate-500">
                            {word}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </>
                );

                return signal.url ? (
                  <a
                    key={signal.id}
                    href={signal.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group block rounded-xl border border-white/8 bg-white/[0.022] px-3.5 py-3 transition hover:border-emerald-300/25 hover:bg-white/[0.04]"
                  >
                    {content}
                  </a>
                ) : (
                  <div key={signal.id} className="rounded-xl border border-white/8 bg-white/[0.022] px-3.5 py-3">
                    {content}
                  </div>
                );
              })
            )}
          </div>

          {pages > 1 ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-3">
              <span className="text-[11px] text-slate-500">
                Страница {page} из {pages} · всего {formatNumber(total)}
              </span>
              <div className="flex gap-1.5">
                {page > 1 ? (
                  <Link href={pageHref(page - 1)} className="btn px-2.5 py-1.5 text-[11.5px]">
                    <ArrowLeft size={12} /> Назад
                  </Link>
                ) : null}
                {page < pages ? (
                  <Link href={pageHref(page + 1)} className="btn px-2.5 py-1.5 text-[11.5px]">
                    Вперёд <ArrowRight size={12} />
                  </Link>
                ) : null}
              </div>
            </div>
          ) : null}
        </Card>

        <div className="space-y-5">
          <Card className="p-4 md:p-5">
            <SectionHeader
              eyebrow="Структура повестки"
              title="Распределение по категориям"
              description="Сколько материалов и какой кластер они формируют."
            />
            <div className="mt-3 space-y-2.5">
              {categories.slice(0, 8).map((row) => {
                const meta = CLUSTER_META[row.category];
                return (
                  <Link key={row.category} href={filterHref({ cluster: row.category })} className="group block">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="flex items-center gap-1.5 text-slate-300 group-hover:text-white">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: meta?.color ?? "#94a3b8" }} />
                        {meta?.short ?? row.category}
                      </span>
                      <span className="font-mono text-slate-500">{row.count}</span>
                    </div>
                    <div className="mt-1">
                      <Progress value={(Number(row.count) / maxCategory) * 100} color={meta?.color ?? "#94a3b8"} height={4} />
                    </div>
                  </Link>
                );
              })}
              {categories.length === 0 ? (
                <InfoNote>Категории появятся после первого обновления источников.</InfoNote>
              ) : null}
            </div>
          </Card>

          <Card className="p-4 md:p-5">
            <SectionHeader
              eyebrow="Источники"
              title="Кто формирует ленту"
              description="Число уникальных материалов по каждому источнику."
            />
            <div className="mt-3 space-y-1.5">
              {sources
                .filter((source) => sourceCounts.some((row) => row.source_id === source.id))
                .sort((a, b) => {
                  const countA = sourceCounts.find((row) => row.source_id === a.id)?.count ?? 0;
                  const countB = sourceCounts.find((row) => row.source_id === b.id)?.count ?? 0;
                  return Number(countB) - Number(countA);
                })
                .map((source) => {
                  const count = sourceCounts.find((row) => row.source_id === source.id)?.count ?? 0;
                  return (
                    <Link
                      key={source.id}
                      href={filterHref({ source: source.id })}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-[11px] transition ${
                        sourceId === source.id
                          ? "border-emerald-300/25 bg-emerald-300/[0.06]"
                          : "border-white/8 bg-white/[0.02] hover:border-white/15"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-slate-300">{source.name}</span>
                        <span className="block truncate text-[9.5px] text-slate-500">{source.category}</span>
                      </span>
                      <span className="shrink-0 font-mono text-slate-400">{count}</span>
                    </Link>
                  );
                })}
              {sourceCounts.length === 0 ? (
                <InfoNote>Пока нет собранных материалов. Запустите источники.</InfoNote>
              ) : null}
            </div>
            <Link href="/sources" className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-semibold text-emerald-300">
              Управление источниками <ArrowRight size={12} />
            </Link>
          </Card>

          {admin ? (
            <InfoNote tone="mint">
              <span className="flex items-start gap-2">
                <Sparkles size={13} className="mt-0.5 shrink-0" />
                <span>
                  Вы администратор: обновить ленту можно на странице{" "}
                  <Link href="/sources" className="link">«Источники»</Link> или кнопкой на дашборде.
                </span>
              </span>
            </InfoNote>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3">
        <span className="flex items-center gap-1.5 text-[11px] text-slate-400">
          <ExternalLink size={12} className="text-cyan-300" /> API:{" "}
          <code className="rounded bg-white/10 px-1 py-0.5 text-[10px]">GET /api/signals?q=…&amp;source=…&amp;limit=50</code>
        </span>
        <Link href="/methodology" className="flex items-center gap-1 text-[11.5px] font-semibold text-emerald-300">
          Как классифицируются сигналы <ArrowRight size={12} />
        </Link>
      </div>
    </div>
  );
}

function Mini({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="min-w-[86px] rounded-xl border border-white/10 bg-black/20 px-2.5 py-2 text-center">
      <span className="mx-auto flex h-6 w-6 items-center justify-center rounded-md bg-white/5 text-emerald-300">{icon}</span>
      <p className="mt-1 text-[16px] font-semibold text-white">{value}</p>
      <p className="text-[9px] uppercase tracking-wider text-slate-500">{label}</p>
    </div>
  );
}

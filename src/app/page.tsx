import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Building2,
  CalendarDays,
  Database,
  Flame,
  Gauge,
  Globe2,
  Megaphone,
  Radio,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Wifi
} from "lucide-react";
import { Badge, Card, InfoNote, Progress, ScoreRing, SectionHeader, StatCard } from "@/components/ui";
import { ClusterBars, DemandChart, InterestRadar, NicheMatrix, SeasonalityLines } from "@/components/charts";
import { RefreshButton } from "@/components/refresh-button";
import { getDashboard, getQueries } from "@/lib/repo";
import { INTEREST_ZONES, SEASONAL_EVENTS } from "@/lib/seed-data";
import { CLUSTER_META, formatDate, formatNumber, intentLabel, relativeTime } from "@/lib/analytics";
import { isAdmin } from "@/lib/auth";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Обзор рынка Ахтубинска",
  description:
    "Аудитория, поисковый спрос и перспективные бизнес-ниши Ахтубинска: дашборд с оценкой спроса, конкуренции и потенциала информационных услуг и маркетинга.",
  path: "/",
  keywords: [
    "Ахтубинск",
    "рынок Ахтубинска",
    "аналитика рынка",
    "бизнес-ниши Ахтубинска",
    "поисковый спрос",
    "аудитория города"
  ]
});

export default async function DashboardPage() {
  const data = getDashboard();
  const admin = await isAdmin();
  const queries = getQueries();

  const clusterKeys = data.clusters.slice(0, 7).map((cluster) => ({
    key: cluster.short,
    color: cluster.color
  }));
  const series = data.series.map((point) => {
    const row: Record<string, string | number> = { label: point.label };
    for (const cluster of data.clusters.slice(0, 7)) {
      row[cluster.short] = point.clusters[cluster.cluster] ?? 0;
    }
    return row;
  });

  const seasonality = buildSeasonality(queries);
  const monthNames = ["Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"];
  const seasonData = monthNames.map((month, index) => ({
    month,
    tourism: seasonality.tourism?.[index] ?? 1,
    home: seasonality.home?.[index] ?? 1,
    food: seasonality.food?.[index] ?? 1,
    business: seasonality.business?.[index] ?? 1
  }));

  const enabled = data.sources.filter((source) => source.enabled === 1);

  return (
    <div className="space-y-5">
      <section className="card relative overflow-hidden p-5 md:p-7">
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-40" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="mint">
                <Radio size={11} /> аналитический контур · 2026
              </Badge>
              <Badge tone="cyan">{data.city.region}</Badge>
              <Badge>данные: открытые + модель</Badge>
            </div>
            <h1 className="mt-4 text-[26px] font-semibold leading-[1.15] tracking-tight text-white md:text-[36px]">
              Город как рынок: спрос, аудитория и ниши
              <span className="block bg-gradient-to-r from-emerald-300 via-cyan-300 to-emerald-200 bg-clip-text text-transparent">
                для информационных услуг и маркетинга
              </span>
            </h1>
            <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-slate-400 md:text-[14px]">
              Ахтубинск — 34,9 тыс. человек, авиационный центр и сезонный туризм. Собираем сигналы из местных
              медиа и поисковых подсказок, считаем ёмкость спроса и ранжируем ниши по прозрачной формуле.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Link href="/niches" className="btn btn-primary text-[12.5px]">
                <Target size={14} /> Смотреть 15 ниш
              </Link>
              <Link href="/queries" className="btn text-[12.5px]">
                <Search size={14} /> Поисковый спрос
              </Link>
              {admin ? <RefreshButton compact /> : null}
              <span className="ml-1 text-[11px] text-slate-500">
                {data.lastUpdated ? `обновлено ${relativeTime(data.lastUpdated)}` : "демо-база, обновление не запускалось"}
              </span>
            </div>
          </div>
          <div className="grid shrink-0 grid-cols-3 gap-2.5 sm:gap-3">
            <HeroMetric label="онлайн" value={`${Math.round(data.totals.onlineAudience / 1000)}k`} hint="уник./мес" />
            <HeroMetric label="запросы" value={`${Math.round(data.totals.queryVolume / 1000)}k`} hint="в месяц" />
            <HeroMetric label="рост" value={`+${data.totals.growth}%`} hint="год к году" accent />
          </div>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Население / онлайн"
          value={formatNumber(data.totals.population)}
          unit="чел."
          hint={`${formatNumber(data.totals.onlineAudience)} онлайн · проникновение 78%`}
          icon={<Users size={15} />}
        />
        <StatCard
          label="Поисковый спрос"
          value={`${Math.round(data.totals.queryVolume / 1000)} тыс.`}
          unit="запросов/мес"
          trend={`+${data.totals.growth}%`}
          hint="оценка по 100+ запросам"
          icon={<Search size={15} />}
          accent="cyan"
        />
        <StatCard
          label="Коммерческий спрос"
          value={`${data.totals.commercialShare}%`}
          hint="готовы покупать здесь и сейчас"
          trend="transactional + commercial"
          icon={<Banknote size={15} />}
          accent="amber"
        />
        <StatCard
          label="Ниши / сигналы"
          value={`${data.totals.niches}`}
          unit="ниш"
          hint={`${formatNumber(data.totals.signals)} сигналов · ${data.totals.sourcesEnabled} источников`}
          icon={<Database size={15} />}
          accent="violet"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Динамика"
            title="Спрос по кластерам, 12 месяцев"
            description="Модель сезонности на базе текущих частотностей. Значения — запросы в месяц, оценка."
            action={<Badge tone="mint"><TrendingUp size={11} /> +{data.totals.growth}% г/г</Badge>}
          />
          <div className="mt-4">
            <DemandChart data={series} clusters={clusterKeys} />
          </div>
        </Card>

        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Зоны интересов"
            title="Что волнует город"
            description="Нормализованный индекс спроса по 10 кластерам."
          />
          <div className="mt-1">
            <InterestRadar data={INTEREST_ZONES} />
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> выше 75 — горячая зона</span>
            <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-slate-500" /> ниже 50 — узкий спрос</span>
          </div>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1.2fr]">
        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Ёмкость"
            title="Кластеры по объёму"
            description="Суммарная оценка запросов в месяц; цвет — кластер."
          />
          <div className="mt-3">
            <ClusterBars data={data.clusters.map((c) => ({ short: c.short, volume: c.volume, growth: c.growth, color: c.color }))} />
          </div>
        </Card>

        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Матрица возможностей"
            title="Ниши: спрос × конкуренция"
            description="Размер круга — потенциал выручки. Левый верхний квадрант — лучшие точки входа."
            action={<Link href="/niches" className="btn px-2.5 py-1.5 text-[11.5px]">Все ниши <ArrowRight size={12} /></Link>}
          />
          <div className="mt-2">
            <NicheMatrix
              data={data.niches.slice(0, 10).map((niche) => ({
                name: niche.name,
                competition: niche.competition,
                demand: niche.demand,
                potential: niche.potential,
                opportunity: niche.opportunity,
                color: niche.clusterColor
              }))}
            />
          </div>
        </Card>
      </div>

      <Card className="p-4 md:p-5">
        <SectionHeader
          eyebrow="Автоматические выводы"
          title="Что говорят данные"
          action={<Badge tone="cyan"><Sparkles size={11} /> генерируется из метрик</Badge>}
        />
        <div className="mt-3 grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
          {data.insights.map((insight, index) => (
            <div key={index} className="flex gap-2.5 rounded-xl border border-white/8 bg-white/[0.025] px-3.5 py-3 text-[12px] leading-relaxed text-slate-300">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-emerald-300/25 bg-emerald-300/10 text-[10px] font-semibold text-emerald-300">
                {index + 1}
              </span>
              {insight}
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-[1.15fr_1fr]">
        <Card className="overflow-hidden">
          <div className="p-4 pb-0 md:p-5 md:pb-0">
            <SectionHeader
              eyebrow="Семантика"
              title="Топ запросов по объёму"
              description="Частотность — оценка; формулировки сверяются с автодополнением."
              action={<Link href="/queries" className="btn px-2.5 py-1.5 text-[11.5px]">Все запросы <ArrowRight size={12} /></Link>}
            />
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-[12px]">
              <thead className="border-y border-white/10 text-[10px] uppercase tracking-[0.14em] text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium md:px-5">Запрос</th>
                  <th className="px-3 py-2.5 font-medium">Кластер</th>
                  <th className="px-3 py-2.5 text-right font-medium">Объём</th>
                  <th className="px-3 py-2.5 text-right font-medium">Рост</th>
                  <th className="px-4 py-2.5 text-right font-medium md:px-5">Интент</th>
                </tr>
              </thead>
              <tbody>
                {data.topQueries.slice(0, 10).map((query) => {
                  const meta = CLUSTER_META[query.cluster];
                  return (
                    <tr key={query.id} className="border-b border-white/5 transition hover:bg-white/[0.025]">
                      <td className="px-4 py-2.5 font-medium text-slate-200 md:px-5">{query.query}</td>
                      <td className="px-3 py-2.5">
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                          <span className="h-1.5 w-1.5 rounded-full" style={{ background: meta?.color ?? "#94a3b8" }} />
                          {meta?.short ?? query.cluster}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-[11.5px] text-white">{formatNumber(query.volume)}</td>
                      <td className="px-3 py-2.5 text-right">
                        <span className={query.growth >= 0 ? "text-emerald-300" : "text-rose-300"}>
                          {query.growth >= 0 ? "+" : ""}{query.growth}%
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right text-[10.5px] text-slate-500 md:px-5">{intentLabel(query.intent)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Мониторинг"
            title="Свежие сигналы"
            description="Новости, официальные анонсы и подсказки, собранные из открытых источников."
            action={<Badge tone={data.totals.sourcesError > 0 ? "amber" : "mint"}><Wifi size={11} /> {enabled.length} активных</Badge>}
          />
          <div className="mt-3 space-y-2">
            {data.signals.length === 0 ? (
              <InfoNote>
                Сигналов пока нет. Войдите как администратор и нажмите «Обновить из источников» или запустите источник в
                разделе <Link href="/sources" className="link">«Источники»</Link>.
              </InfoNote>
            ) : (
              data.signals.slice(0, 7).map((signal) => (
                <a
                  key={signal.id}
                  href={signal.url ?? "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="group block rounded-xl border border-white/8 bg-white/[0.022] px-3 py-2.5 transition hover:border-emerald-300/25 hover:bg-white/[0.04]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="line-clamp-2 text-[12px] leading-snug text-slate-200 group-hover:text-white">{signal.title}</p>
                    <ArrowUpRight size={12} className="mt-0.5 shrink-0 text-slate-600 group-hover:text-emerald-300" />
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-[10px] text-slate-500">
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5"
                      style={{ background: `${CLUSTER_META[signal.category]?.color ?? "#94a3b8"}18`, color: CLUSTER_META[signal.category]?.color ?? "#94a3b8" }}
                    >
                      {CLUSTER_META[signal.category]?.short ?? signal.category}
                    </span>
                    <span>{relativeTime(signal.published_at ?? signal.fetched_at)}</span>
                  </div>
                </a>
              ))
            )}
          </div>
          <Link href="/signals" className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-semibold text-emerald-300">
            Все сигналы <ArrowRight size={12} />
          </Link>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Сезонность"
            title="Когда рынок просыпается"
            description="Коэффициент спроса к среднему году: 1,0 — базовый уровень."
            action={<Badge><CalendarDays size={11} /> 12 месяцев</Badge>}
          />
          <div className="mt-2">
            <SeasonalityLines data={seasonData} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {SEASONAL_EVENTS.filter((_, index) => index % 2 === 0).map((event) => (
              <div key={event.month} className="rounded-lg border border-white/8 bg-white/[0.02] px-2.5 py-2">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300">{event.month}</p>
                <p className="mt-0.5 text-[11px] text-slate-300">{event.event}</p>
                <p className="mt-0.5 text-[10px] leading-tight text-slate-500">{event.note}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Инфраструктура данных"
            title="Состояние источников"
            description="Ключевые открытые источники и результат последнего запуска."
            action={<Link href="/sources" className="btn px-2.5 py-1.5 text-[11.5px]">Управление <ArrowRight size={12} /></Link>}
          />
          <div className="mt-3 space-y-1.5">
            {data.sources.slice(0, 7).map((source) => (
              <div key={source.id} className="flex items-center gap-3 rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    source.enabled === 0
                      ? "bg-slate-600"
                      : source.last_status === "ok"
                        ? "bg-emerald-400"
                        : source.last_status === "error"
                          ? "bg-rose-400"
                          : "bg-amber-400"
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] font-medium text-slate-300">{source.name}</p>
                  <p className="truncate text-[10px] text-slate-500">
                    {source.last_run_at ? `${formatDate(source.last_run_at, true)} · ${source.last_message ?? ""}` : "ещё не запускался"}
                  </p>
                </div>
                <span className="shrink-0 text-[10px] text-slate-500">{source.type}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <MiniStat label="активных" value={`${data.totals.sourcesEnabled}`} />
            <MiniStat label="сигналов" value={formatNumber(data.totals.signals)} />
            <MiniStat label="ошибок" value={`${data.totals.sourcesError}`} danger={data.totals.sourcesError > 0} />
          </div>
        </Card>
      </div>

      <Card className="relative overflow-hidden p-4 md:p-5">
        <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-amber-300/10 blur-3xl" />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <Badge tone="amber"><Sparkles size={11} /> premium</Badge>
            <h2 className="mt-2 text-[17px] font-semibold leading-tight text-white md:text-[20px]">
              Разбор ниши под запуск: конкуренты, клиенты и контакты
            </h2>
            <p className="mt-1.5 text-[12px] leading-relaxed text-slate-400">
              Углублённый playbook по SEO-услугам: кому продавать в Ахтубинске, кто уже на рынке, где брать
              публичные контакты, какие пакеты и цены использовать и что делать первые 90 дней.
            </p>
          </div>
          <Link href="/premium/seo" className="btn btn-primary shrink-0 px-3 py-2 text-[12px]">
            Открыть SEO-playbook <ArrowRight size={13} />
          </Link>
        </div>
      </Card>

      <Card className="p-4 md:p-5">
        <SectionHeader
          eyebrow="Быстрый вход"
          title="Три ниши, с которых стоит начать"
          description="Отобраны по Opportunity Score: спрос, соответствие аудитории, маржа и конкуренция."
          action={<Link href="/niches" className="btn px-2.5 py-1.5 text-[11.5px]">Все 15 <ArrowRight size={12} /></Link>}
        />
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {data.niches.slice(0, 3).map((niche, index) => (
            <Link
              key={niche.id}
              href={`/niches/${niche.id}`}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] p-4 transition hover:border-emerald-300/30 hover:bg-white/[0.045]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">#{index + 1} · {niche.category}</span>
                  <h3 className="mt-1 text-[14px] font-semibold leading-snug text-white">{niche.name}</h3>
                </div>
                <ScoreRing score={niche.opportunity} size={62} />
              </div>
              <p className="mt-2 line-clamp-3 text-[11.5px] leading-relaxed text-slate-400">{niche.summary}</p>
              <div className="mt-3 flex items-center justify-between text-[10.5px]">
                <span className="text-slate-500">потенциал</span>
                <span className="font-semibold text-emerald-300">{formatNumber(niche.potential)} ₽/мес</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-[10.5px]">
                <span className="text-slate-500">окупаемость</span>
                <span className="text-slate-300">{niche.payback}</span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1.5 text-center text-[9.5px]">
                <div className="rounded-md bg-white/5 py-1"><span className="block font-semibold text-white">{niche.demand}</span><span className="text-slate-500">спрос</span></div>
                <div className="rounded-md bg-white/5 py-1"><span className="block font-semibold text-white">{niche.competition}</span><span className="text-slate-500">конкур.</span></div>
                <div className="rounded-md bg-white/5 py-1"><span className="block font-semibold text-white">{niche.margin}</span><span className="text-slate-500">маржа</span></div>
              </div>
            </Link>
          ))}
        </div>
      </Card>

      <InfoNote tone="amber">
        <strong className="text-amber-100">Важно.</strong> Абсолютные частотности, выручка и доли аудитории — модельные
        оценки для приоритизации, а не факт. Замените оценки импортом Wordstat и данными рекламных кабинетов, затем
        проведите 10–15 интервью с местным бизнесом. Методика и формула скоринга открыты в разделе{" "}
        <Link href="/methodology" className="link">«Методология»</Link>.
      </InfoNote>
    </div>
  );
}

function HeroMetric({ label, value, hint, accent = false }: { label: string; value: string; hint: string; accent?: boolean }) {
  return (
    <div className="min-w-[86px] rounded-xl border border-white/10 bg-black/20 px-2.5 py-2 text-center backdrop-blur">
      <p className="text-[9px] uppercase tracking-[0.14em] text-slate-500">{label}</p>
      <p className={`mt-0.5 text-[19px] font-semibold ${accent ? "text-emerald-300" : "text-white"}`}>{value}</p>
      <p className="text-[9px] text-slate-500">{hint}</p>
    </div>
  );
}

function MiniStat({ label, value, danger = false }: { label: string; value: string; danger?: boolean }) {
  return (
    <div className="rounded-lg border border-white/8 bg-white/[0.02] px-2.5 py-2 text-center">
      <p className={`text-[15px] font-semibold ${danger ? "text-rose-300" : "text-white"}`}>{value}</p>
      <p className="text-[9.5px] uppercase tracking-wider text-slate-500">{label}</p>
    </div>
  );
}

function buildSeasonality(queries: ReturnType<typeof getQueries>) {
  const buckets: Record<string, { sums: number[]; count: number }> = {};
  const aliases: Record<string, string> = {
    "Туризм и отдых": "tourism",
    "Дом и ремонт": "home",
    "Еда и доставка": "food",
    "Бизнес и услуги": "business"
  };
  for (const query of queries) {
    const key = aliases[query.cluster];
    if (!key) continue;
    let values: number[] = [];
    try {
      values = JSON.parse(query.seasonality) as number[];
    } catch {
      values = [];
    }
    const bucket = (buckets[key] ??= { sums: Array(12).fill(0), count: 0 });
    for (let i = 0; i < 12; i += 1) bucket.sums[i] += values[i] ?? 1;
    bucket.count += 1;
  }
  const result: Record<string, number[]> = {};
  for (const [key, bucket] of Object.entries(buckets)) {
    result[key] = bucket.sums.map((sum) => Math.round((sum / Math.max(bucket.count, 1)) * 100) / 100);
  }
  return result;
}

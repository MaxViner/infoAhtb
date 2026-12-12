import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Search, Sparkles, TrendingUp } from "lucide-react";
import { Badge, Card, InfoNote, SectionHeader } from "@/components/ui";
import { QueriesExplorer } from "./queries-explorer";
import { getQueries } from "@/lib/repo";
import { isAdmin } from "@/lib/auth";
import { CLUSTER_META, formatNumber } from "@/lib/analytics";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Поисковый спрос в Ахтубинске",
  description:
    "Запросы, кластеры, сезонность и коммерческий интент жителей Ахтубинска: семантика для локального SEO и оценки ёмкости рынка.",
  path: "/queries",
  keywords: ["поисковый спрос", "семантика Ахтубинск", "Wordstat", "ключевые слова", "локальное SEO"]
});

export default async function QueriesPage() {
  const queries = getQueries();
  const admin = await isAdmin();
  const total = queries.reduce((sum, query) => sum + query.volume, 0);
  const clusters = [...new Set(queries.map((query) => query.cluster))]
    .map((cluster) => {
      const items = queries.filter((query) => query.cluster === cluster);
      const volume = items.reduce((sum, query) => sum + query.volume, 0);
      const growth = items.reduce((sum, query) => sum + query.growth * query.volume, 0) / Math.max(volume, 1);
      return { cluster, volume, growth, count: items.length, color: CLUSTER_META[cluster]?.color ?? "#94a3b8" };
    })
    .sort((a, b) => b.volume - a.volume);
  const rising = [...queries].sort((a, b) => b.growth - a.growth).slice(0, 7);

  return (
    <div className="space-y-5">
      <Card className="relative overflow-hidden p-5 md:p-6">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-violet-400/10 blur-3xl" />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <Badge tone="violet"><Search size={11} /> семантика города</Badge>
            <h1 className="mt-3 text-[24px] font-semibold leading-tight tracking-tight text-white md:text-[30px]">
              О чём спрашивает город
            </h1>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
              {queries.length} запросов в 12 кластерах. Оценка спроса — {formatNumber(total)} обращений в месяц.
              Коммерческий и транзакционный интент — основа для услуг и рекламы.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/niches" className="btn btn-primary text-[12px]">Ниши по спросу <ArrowRight size={13} /></Link>
            <a href="/api/export?entity=queries" className="btn text-[12px]" download>Скачать CSV</a>
          </div>
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
        <Card className="p-4 md:p-5">
          <SectionHeader eyebrow="Структура" title="Кластеры спроса" description="Доля в общем объёме и средний рост." />
          <div className="mt-4 space-y-2.5">
            {clusters.map((cluster) => (
              <div key={cluster.cluster}>
                <div className="flex items-center justify-between gap-2 text-[11.5px]">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <span className="h-2 w-2 rounded-full" style={{ background: cluster.color }} />
                    {cluster.cluster}
                    <span className="text-[9.5px] text-slate-600">{cluster.count} запросов</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="font-mono text-slate-300">{formatNumber(cluster.volume)}</span>
                    <span className={cluster.growth >= 0 ? "text-emerald-300" : "text-rose-300"}>{cluster.growth >= 0 ? "+" : ""}{Math.round(cluster.growth)}%</span>
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full" style={{ width: `${(cluster.volume / total) * 100}%`, background: cluster.color }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Тренды"
            title="Быстрорастущие запросы"
            description="Рост год к году, только запросы с заметным объёмом."
            action={<Badge tone="mint"><TrendingUp size={11} /> драйверы</Badge>}
          />
          <div className="mt-3 space-y-1.5">
            {rising.map((query, index) => (
              <div key={query.id} className="flex items-center gap-2.5 rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2">
                <span className="w-4 text-center text-[10px] font-semibold text-slate-600">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] text-slate-200">{query.query}</p>
                  <p className="text-[9.5px] text-slate-500">{query.cluster} · {formatNumber(query.volume)}/мес</p>
                </div>
                <span className="text-[11.5px] font-semibold text-emerald-300">+{query.growth}%</span>
                <ArrowUpRight size={12} className="text-slate-600" />
              </div>
            ))}
          </div>
          <InfoNote tone="mint">
            <Sparkles size={12} className="mr-1 inline text-emerald-300" />
            Самые быстрые точки роста — доставка, маркетплейсы, SMM и онлайн-услуги. Это подтверждает спрос на цифровые
            компетенции внутри города.
          </InfoNote>
        </Card>
      </div>

      <QueriesExplorer queries={queries} admin={admin} />

      <InfoNote tone="amber">
        Частотности — модельная оценка до импорта Wordstat. Формулировки запросов пополняются автодополнением Google,
        Яндекса и DuckDuckGo. Для принятия инвестиционных решений проверьте топ-20 запросов в рекламном кабинете.
      </InfoNote>
    </div>
  );
}

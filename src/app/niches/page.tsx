import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Crosshair, Gem, Target, TrendingUp } from "lucide-react";
import { Badge, Card, InfoNote, SectionHeader } from "@/components/ui";
import { NicheExplorer } from "./niche-explorer";
import { WeightsEditor } from "./weights-editor";
import { getNiches, getWeights } from "@/lib/repo";
import { isAdmin } from "@/lib/auth";
import { formatNumber } from "@/lib/analytics";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Бизнес-ниши Ахтубинска",
  description:
    "15 перспективных ниш в информационных услугах и маркетинге Ахтубинска: спрос, конкуренция, маржинальность, инвестиции и план запуска на 90 дней.",
  path: "/niches",
  keywords: ["бизнес-ниши Ахтубинска", "идеи бизнеса", "информационные услуги", "маркетинг", "оценка ниши"]
});

export default async function NichesPage() {
  const niches = getNiches();
  const admin = await isAdmin();
  const weights = getWeights();
  const best = niches[0];
  const totalPotential = niches.reduce((sum, niche) => sum + niche.potential, 0);
  const lowCompetition = niches.filter((niche) => niche.competition <= 25).length;

  return (
    <div className="space-y-5">
      <Card className="relative overflow-hidden p-5 md:p-6">
        <div className="pointer-events-none absolute -right-16 -top-24 h-60 w-60 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <Badge tone="mint"><Target size={11} /> возможности рынка</Badge>
            <h1 className="mt-3 text-[24px] font-semibold leading-tight tracking-tight text-white md:text-[30px]">
              15 ниш, отобранных по данным
            </h1>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
              Фокус — информационные услуги и маркетинг: медиа, SMM, локальное SEO, сайты, performance, автоматизация,
              контент и образование. Каждая ниша оценена по спросу, конкуренции, марже и соответствию аудитории.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-center">
              <p className="text-[9px] uppercase tracking-wider text-slate-500">лучший score</p>
              <p className="text-[18px] font-semibold text-emerald-300">{best?.opportunity ?? 0}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-center">
              <p className="text-[9px] uppercase tracking-wider text-slate-500">низкая конкур.</p>
              <p className="text-[18px] font-semibold text-cyan-300">{lowCompetition}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-center">
              <p className="text-[9px] uppercase tracking-wider text-slate-500">потенциал</p>
              <p className="text-[18px] font-semibold text-white">{formatNumber(totalPotential / 1000)}k ₽</p>
            </div>
          </div>
        </div>
      </Card>

      {admin ? <WeightsEditor initial={weights} /> : null}

      <Card className="p-4 md:p-5">
        <SectionHeader
          eyebrow="Приоритизация"
          title={best ? `Точка входа №1: ${best.name}` : "Матрица ниш"}
          description={best ? best.summary : undefined}
          action={
            best ? (
              <Link href={`/niches/${best.id}`} className="btn btn-primary text-[12px]">
                План запуска <ArrowRight size={13} />
              </Link>
            ) : null
          }
        />
        {best ? (
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <Mini icon={<TrendingUp size={13} />} label="Спрос" value={`${best.demand}/100`} hint="высокий и устойчивый" />
            <Mini icon={<Crosshair size={13} />} label="Конкуренция" value={`${best.competition}/100`} hint="локальных игроков мало" />
            <Mini icon={<Gem size={13} />} label="Маржа" value={`${best.margin}/100`} hint="услуги, не товары" />
            <Mini icon={<Target size={13} />} label="Окупаемость" value={best.payback} hint={`инвестиции: ${best.investment}`} />
          </div>
        ) : null}
      </Card>

      <NicheExplorer niches={niches} />

      <InfoNote tone="mint">
        <strong className="text-emerald-100">Стратегия входа.</strong> Начните с одной услуги с фиксированной ценой
        (например, «карточка в картах + 10 отзывов»), соберите 3 кейса и только потом расширяйтесь в комплексный
        маркетинг. Для города 35 тыс. человек важнее глубина проникновения, чем ширина портфеля.
      </InfoNote>
    </div>
  );
}

function Mini({
  icon,
  label,
  value,
  hint
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.025] px-3 py-2.5">
      <p className="flex items-center gap-1.5 text-[9px] uppercase tracking-wider text-slate-500">
        <span className="text-emerald-300">{icon}</span> {label}
      </p>
      <p className="mt-1 text-[16px] font-semibold text-white">{value}</p>
      <p className="mt-0.5 text-[10px] leading-tight text-slate-500">{hint}</p>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  BarChart3,
  BookOpenCheck,
  Building2,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Compass,
  Crown,
  Database,
  ExternalLink,
  FileSearch,
  Gem,
  Handshake,
  Layers,
  MapPin,
  Megaphone,
  PhoneCall,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users
} from "lucide-react";
import { Badge, Card, InfoNote, Progress, SectionHeader, StatCard } from "@/components/ui";
import { JsonLd } from "@/components/json-ld";
import { PREMIUM_PLAYBOOKS, getPremiumPlaybook } from "@/lib/premium";
import { SITE_URL, absoluteUrl, buildMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return PREMIUM_PLAYBOOKS.map((playbook) => ({ slug: playbook.slug }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const playbook = getPremiumPlaybook(slug);
  if (!playbook) {
    return buildMetadata({
      title: "Разбор не найден",
      description: "Запрошенный premium-разбор не найден.",
      path: `/premium/${slug}`,
      noindex: true
    });
  }
  return buildMetadata({
    title: `${playbook.title} в Ахтубинске: premium-разбор`,
    description: playbook.summary,
    path: `/premium/${playbook.slug}`,
    keywords: playbook.keywords
  });
}

const CONFIDENCE_LABEL = {
  high: "высокая",
  medium: "средняя",
  low: "гипотеза"
} as const;

export default async function PremiumPlaybookPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const playbook = getPremiumPlaybook(slug);
  if (!playbook) notFound();

  const pageUrl = absoluteUrl(`/premium/${playbook.slug}`);

  return (
    <div className="space-y-5">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Главная", item: absoluteUrl("/") },
              { "@type": "ListItem", position: 2, name: "Premium", item: absoluteUrl("/premium") },
              { "@type": "ListItem", position: 3, name: playbook.title, item: pageUrl }
            ]
          },
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: `${playbook.title} в Ахтубинске`,
            serviceType: playbook.title,
            description: playbook.summary,
            url: pageUrl,
            areaServed: { "@type": "City", name: "Ахтубинск" },
            provider: { "@type": "Organization", name: "Ахтубинск Аналитика", url: SITE_URL },
            offers: playbook.packages.map((item) => ({
              "@type": "Offer",
              name: item.name,
              priceCurrency: "RUB",
              description: `${item.price} · ${item.outcome}`
            }))
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: playbook.faq.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: { "@type": "Answer", text: item.answer }
            }))
          }
        ]}
      />

      <Link href="/premium" className="inline-flex items-center gap-1.5 text-[12px] text-slate-400 transition hover:text-emerald-300">
        <ArrowLeft size={13} /> Все premium-разборы
      </Link>

      <Card className="relative overflow-hidden p-5 md:p-6">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-amber-300/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="amber"><Crown size={11} /> premium</Badge>
              <Badge tone="mint"><Search size={11} /> {playbook.tagline}</Badge>
              <Badge tone={playbook.confidence === "high" ? "mint" : playbook.confidence === "medium" ? "cyan" : "amber"}>
                уверенность: {CONFIDENCE_LABEL[playbook.confidence]}
              </Badge>
            </div>
            <h1 className="mt-3 text-[25px] font-semibold leading-tight tracking-tight text-white md:text-[33px]">
              {playbook.h1}
            </h1>
            <p className="mt-2.5 max-w-2xl text-[13px] leading-relaxed text-slate-400">{playbook.summary}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-slate-500">
              <span className="inline-flex items-center gap-1"><Clock3 size={11} /> обновлено {playbook.updated}</span>
              <span className="inline-flex items-center gap-1"><MapPin size={11} /> Ахтубинск и район</span>
              <span className="inline-flex items-center gap-1"><ShieldCheck size={11} /> только публичные данные</span>
            </div>
          </div>
          <div className="grid shrink-0 grid-cols-2 gap-2 lg:max-w-[300px]">
            {playbook.heroStats.map((stat) => (
              <div key={stat.label} className="rounded-xl border border-white/10 bg-black/20 px-3 py-2.5">
                <p className="text-[9px] uppercase tracking-[0.14em] text-slate-500">{stat.label}</p>
                <p className="mt-0.5 text-[13px] font-semibold text-emerald-200">{stat.value}</p>
                <p className="mt-0.5 text-[9.5px] leading-snug text-slate-500">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Клиентские сегменты" value={`${playbook.segments.length}`} hint="кому продавать" icon={<Users size={15} />} />
        <StatCard label="Конкуренты" value={`${playbook.competitors.length}`} hint="типы игроков" icon={<Building2 size={15} />} accent="cyan" />
        <StatCard label="Пакеты услуг" value={`${playbook.packages.length}`} hint="от аудита до сопровождения" icon={<Layers size={15} />} accent="violet" />
        <StatCard label="План запуска" value={playbook.planLabel ?? "90 дней"} hint={`${playbook.roadmap.length} этапов с метриками`} icon={<Rocket size={15} />} accent="amber" />
      </div>

      <Card className="p-4 md:p-5">
        <SectionHeader
          eyebrow="Рынок"
          title="Главное о нише"
          description="Тезисы, которые определяют стратегию запуска. Оценки требуют проверки на месте."
          action={<Badge tone="mint"><BarChart3 size={11} /> анализ</Badge>}
        />
        <div className="mt-3 grid gap-3 lg:grid-cols-[1.35fr_1fr]">
          <div className="space-y-2">
            {playbook.market.thesis.map((item) => (
              <div key={item} className="flex items-start gap-2.5 rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2.5">
                <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-emerald-300" />
                <p className="text-[11.5px] leading-relaxed text-slate-300">{item}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {playbook.market.signals.map((signal) => (
              <div key={signal.label} className="rounded-xl border border-white/8 bg-black/20 p-3">
                <p className="text-[9px] uppercase tracking-[0.14em] text-slate-500">{signal.label}</p>
                <p className="mt-0.5 text-[13px] font-semibold text-white">{signal.value}</p>
                <p className="mt-0.5 text-[10px] leading-snug text-slate-500">{signal.note}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <p className="label">Кластеры спроса</p>
          <div className="mt-2 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {playbook.market.demandClusters.map((cluster) => (
              <div key={cluster.cluster} className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[11.5px] font-semibold text-slate-200">{cluster.cluster}</p>
                  <span className={`rounded-full px-1.5 py-0.5 text-[9px] ${
                    cluster.priority === "высокий"
                      ? "bg-emerald-300/10 text-emerald-200"
                      : "bg-amber-300/10 text-amber-200"
                  }`}>
                    {cluster.priority}
                  </span>
                </div>
                <p className="mt-1 text-[10px] leading-relaxed text-slate-500">{cluster.examples}</p>
                <p className="mt-1 text-[9.5px] text-cyan-300/80">интент: {cluster.intent}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <Card className="p-4 md:p-5">
        <SectionHeader
          eyebrow="Позиционирование"
          title="За что вам будут платить"
          description={playbook.positioning.note ?? "Оффер должен опираться на боль клиента и локальный контекст, а не на список инструментов."}
          action={<Badge><Compass size={11} /> стратегия</Badge>}
        />
        <div className="mt-3 grid gap-3 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-xl border border-emerald-300/20 bg-emerald-300/[0.05] p-3.5">
            <p className="text-[9px] uppercase tracking-[0.14em] text-emerald-200/70">Для кого</p>
            <p className="mt-1 text-[12px] leading-relaxed text-slate-200">{playbook.positioning.forWhom}</p>
            <p className="mt-3 text-[9px] uppercase tracking-[0.14em] text-emerald-200/70">Обещание</p>
            <p className="mt-1 text-[12px] leading-relaxed text-slate-200">{playbook.positioning.promise}</p>
          </div>
          <div className="space-y-2">
            <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
              <p className="label">Преимущества</p>
              <ul className="mt-1.5 space-y-1">
                {playbook.positioning.wedge.map((item) => (
                  <li key={item} className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-slate-400">
                    <CheckCircle2 size={11} className="mt-0.5 shrink-0 text-emerald-300" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-rose-300/20 bg-rose-300/[0.04] p-3">
              <p className="text-[9px] uppercase tracking-[0.14em] text-rose-200/70">Кому не подходит</p>
              <ul className="mt-1.5 space-y-1">
                {playbook.positioning.notFor.map((item) => (
                  <li key={item} className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-slate-400">
                    <AlertTriangle size={11} className="mt-0.5 shrink-0 text-rose-300" /> {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Card>

      {playbook.beginnerPath && (
        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="С нуля"
            title="Маршрут входа в нишу: 8 этапов"
            description="Для человека без опыта: что делать по порядку, какой результат должен получиться и какую ошибку чаще всего совершают на этом шаге."
            action={<Badge tone="mint"><Compass size={11} /> пошагово</Badge>}
          />
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {playbook.beginnerPath.map((stage, index) => (
              <div key={stage.stage} className="relative rounded-2xl border border-white/8 bg-white/[0.025] p-3.5">
                <span className="absolute right-3 top-3 text-[24px] font-semibold leading-none text-white/5">{index + 1}</span>
                <p className="text-[12.5px] font-semibold text-slate-100">{stage.stage}</p>
                <p className="mt-0.5 text-[9.5px] uppercase tracking-[0.12em] text-cyan-300">{stage.duration}</p>
                <p className="mt-1.5 text-[10.5px] leading-relaxed text-slate-400">
                  <span className="text-slate-500">Цель:</span> {stage.goal}
                </p>
                <ul className="mt-2 space-y-1">
                  {stage.steps.map((step) => (
                    <li key={step} className="flex items-start gap-1.5 text-[10px] leading-relaxed text-slate-400">
                      <CheckCircle2 size={10} className="mt-0.5 shrink-0 text-emerald-300" /> {step}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 rounded-lg bg-emerald-300/[0.06] px-2 py-1.5 text-[9.5px] leading-relaxed text-emerald-200/80">
                  Результат: {stage.result}
                </p>
                <p className="mt-1.5 rounded-lg bg-rose-300/[0.05] px-2 py-1.5 text-[9.5px] leading-relaxed text-rose-200/70">
                  Ошибка: {stage.mistake}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {playbook.firstDays && (
        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Первые две недели"
            title="Что делать каждый день"
            description="Конкретный план на 14 дней, если вы начинаете с нуля и ещё не работали в SMM."
            action={<Badge tone="amber"><Clock3 size={11} /> 14 дней</Badge>}
          />
          <div className="mt-4 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {playbook.firstDays.map((day) => (
              <div key={day.day} className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[11px] font-semibold text-slate-200">{day.day}</p>
                  <span className="text-[9px] uppercase tracking-[0.12em] text-cyan-300/80">{day.focus}</span>
                </div>
                <ul className="mt-1.5 space-y-0.5">
                  {day.tasks.map((task) => (
                    <li key={task} className="text-[10px] leading-relaxed text-slate-400">• {task}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card className="p-4 md:p-5">
        <SectionHeader
          eyebrow="Конкуренты"
          title="Кто уже на рынке и где слабые места"
          description="Карта типовых игроков. Названия и наблюдения требуют проверки: рынок меняется, часть предложений может быть неактуальна."
          action={<Badge tone="amber"><Target size={11} /> {playbook.competitors.length} типов</Badge>}
        />
        <div className="mt-4 space-y-3">
          {playbook.competitors.map((competitor) => (
            <div key={competitor.name} className="rounded-2xl border border-white/8 bg-white/[0.02] p-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-[13px] font-semibold text-slate-100">{competitor.name}</p>
                  <p className="mt-0.5 text-[10px] text-slate-500">{competitor.type} · {competitor.where}</p>
                </div>
                <Badge>{competitor.type}</Badge>
              </div>
              <div className="mt-2.5 grid gap-2 md:grid-cols-2 xl:grid-cols-4">
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-emerald-300/80">Сильные стороны</p>
                  <ul className="mt-1 space-y-0.5">
                    {competitor.strengths.map((item) => (
                      <li key={item} className="text-[10.5px] leading-snug text-slate-400">+ {item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-rose-300/80">Слабые стороны</p>
                  <ul className="mt-1 space-y-0.5">
                    {competitor.weaknesses.map((item) => (
                      <li key={item} className="text-[10.5px] leading-snug text-slate-400">− {item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-cyan-300/80">Ваше преимущество</p>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-slate-400">{competitor.ourEdge}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-slate-500">Источник</p>
                  <p className="mt-1 text-[9.5px] leading-relaxed text-slate-500">{competitor.source}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-4 md:p-5">
        <SectionHeader
          eyebrow="Клиенты"
          title="Кому продавать в первую очередь"
          description="Сегменты с разной скоростью сделки и бюджетом. Начинайте с тех, у кого боль очевидна и есть деньги."
          action={<Badge tone="mint"><Users size={11} /> {playbook.segments.length} сегментов</Badge>}
        />
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {playbook.segments.map((segment, index) => (
            <div key={segment.name} className="rounded-2xl border border-white/8 bg-white/[0.02] p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-300/10 text-[10px] font-semibold text-emerald-300">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-[12.5px] font-semibold text-slate-100">{segment.name}</p>
                    <p className="mt-0.5 text-[10px] text-slate-500">{segment.examples}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-white/5 px-1.5 py-0.5 text-[9px] text-slate-400">{segment.budget}</span>
              </div>
              <p className="mt-2 text-[10.5px] leading-relaxed text-slate-400"><span className="text-slate-500">Боль:</span> {segment.pain}</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-slate-400"><span className="text-slate-500">ЛПР:</span> {segment.decisionMaker}</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-emerald-200/80"><span className="text-slate-500">Вход:</span> {segment.entryOffer}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {segment.channels.map((channel) => (
                  <span key={channel} className="rounded bg-white/5 px-1.5 py-0.5 text-[9px] text-slate-500">{channel}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-4 md:p-5">
        <SectionHeader
          eyebrow="Упаковка"
          title="Пакеты и ориентиры по цене"
          description="Модельные диапазоны для малого города. Итог зависит от ниши, конкуренции и объёма работ."
          action={<Badge tone="amber"><CircleDollarSign size={11} /> модель</Badge>}
        />
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {playbook.packages.map((item) => (
            <div key={item.name} className="rounded-2xl border border-white/8 bg-white/[0.02] p-3.5">
              <p className="text-[12.5px] font-semibold text-slate-100">{item.name}</p>
              <p className="mt-0.5 text-[15px] font-semibold text-emerald-300">{item.price}</p>
              <p className="mt-0.5 text-[9.5px] text-slate-500">{item.duration} · маржа {item.margin}</p>
              <ul className="mt-2 space-y-1">
                {item.includes.map((point) => (
                  <li key={point} className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-slate-400">
                    <CheckCircle2 size={10} className="mt-0.5 shrink-0 text-emerald-300" /> {point}
                  </li>
                ))}
              </ul>
              <p className="mt-2 rounded-lg bg-emerald-300/[0.06] px-2 py-1.5 text-[9.5px] leading-relaxed text-emerald-200/80">
                Результат: {item.outcome}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {(playbook.toolkit || playbook.metrics) && (
        <div className="grid gap-5 xl:grid-cols-2">
          {playbook.toolkit && (
            <Card className="p-4 md:p-5">
              <SectionHeader
                eyebrow="Инструменты"
                title="Минимальный набор для старта"
                description="Без этого не обойтись в первый месяц. Всё остальное можно добавить позже."
                action={<Badge tone="mint"><Layers size={11} /> {playbook.toolkit.length}</Badge>}
              />
              <div className="mt-3 space-y-2">
                {playbook.toolkit.map((tool) => (
                  <div key={tool.name} className="flex items-start justify-between gap-3 rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2.5">
                    <div>
                      <p className="text-[11px] font-semibold text-slate-200">{tool.name}</p>
                      <p className="mt-0.5 text-[10px] leading-relaxed text-slate-400">{tool.purpose}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-white/5 px-1.5 py-0.5 text-[9px] text-slate-400">{tool.price}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}
          {playbook.metrics && (
            <Card className="p-4 md:p-5">
              <SectionHeader
                eyebrow="Метрики"
                title="Что считать с первого дня"
                description="Показывайте клиенту не лайки, а путь от просмотра до заявки. Ориентиры — для малого города."
                action={<Badge tone="cyan"><BarChart3 size={11} /> {playbook.metrics.length}</Badge>}
              />
              <div className="mt-3 space-y-2">
                {playbook.metrics.map((metric) => (
                  <div key={metric.name} className="rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-[11px] font-semibold text-slate-200">{metric.name}</p>
                      <span className="shrink-0 rounded-full bg-emerald-300/10 px-1.5 py-0.5 text-[9px] text-emerald-200">{metric.benchmark}</span>
                    </div>
                    <p className="mt-0.5 font-mono text-[9.5px] text-cyan-300/80">{metric.formula}</p>
                    <p className="mt-0.5 text-[9.5px] leading-relaxed text-slate-500">{metric.note}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      <Card className="p-4 md:p-5">
        <SectionHeader
          eyebrow="База клиентов"
          title="Где брать компании и контакты легально"
          description="Используйте только публичные бизнес-данные. Фиксируйте источник и дату проверки — это защищает от ошибок и претензий."
          action={<Badge tone="mint"><Database size={11} /> open data</Badge>}
        />
        <div className="mt-4 grid gap-3 lg:grid-cols-[1.1fr_1fr]">
          <div className="space-y-2">
            {playbook.prospectSources.map((source) => (
              <div key={source.name} className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[11.5px] font-semibold text-slate-200">{source.name}</p>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-0.5 text-[9.5px] text-cyan-300 hover:text-cyan-200"
                  >
                    открыть <ExternalLink size={9} />
                  </a>
                </div>
                <p className="mt-1 text-[10px] leading-relaxed text-slate-400">{source.what}</p>
                <p className="mt-1 text-[9.5px] leading-relaxed text-slate-500">{source.legal}</p>
              </div>
            ))}
          </div>
          <div>
            <div className="overflow-x-auto rounded-xl border border-white/8">
              <table className="w-full min-w-[520px] text-left text-[10.5px]">
                <thead className="bg-white/[0.03] text-[9px] uppercase tracking-[0.12em] text-slate-500">
                  <tr>
                    <th className="px-3 py-2">Поле карточки</th>
                    <th className="px-3 py-2">Источник</th>
                    <th className="px-3 py-2">Правило</th>
                  </tr>
                </thead>
                <tbody>
                  {playbook.prospectProfile.map((row) => (
                    <tr key={row.field} className="border-t border-white/8">
                      <td className="px-3 py-2 font-medium text-slate-300">{row.field}</td>
                      <td className="px-3 py-2 text-slate-400">{row.source}</td>
                      <td className="px-3 py-2 text-slate-500">{row.rule}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <InfoNote tone="amber">
              <span className="flex items-start gap-2">
                <ShieldCheck size={13} className="mt-0.5 shrink-0" />
                <span>
                  Не собирайте личные телефоны, адреса проживания и данные родственников. Для холодных контактов
                  используйте публичные бизнес-каналы и соблюдайте правила площадок и 152-ФЗ.
                </span>
              </span>
            </InfoNote>
          </div>
        </div>
      </Card>

      <Card className="p-4 md:p-5">
        <SectionHeader
          eyebrow="Продажи"
          title="Сценарий первого контакта"
          description="Четыре шага от персонализированного аудита до сопровождения. Говорите о деньгах и заявках, а не о «позициях»."
          action={<Badge tone="mint"><Megaphone size={11} /> outreach</Badge>}
        />
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {playbook.outreach.map((step) => (
            <div key={step.step} className="rounded-2xl border border-white/8 bg-white/[0.02] p-3.5">
              <p className="text-[12px] font-semibold text-slate-100">{step.step}</p>
              <p className="mt-0.5 text-[10px] text-cyan-300/80">Цель: {step.goal}</p>
              <p className="mt-2 rounded-lg border border-white/8 bg-black/20 px-2.5 py-2 text-[10.5px] leading-relaxed text-slate-300">
                {step.script}
              </p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-4 md:p-5">
        <SectionHeader
          eyebrow="Запуск"
          title={`План запуска: ${playbook.planLabel ?? "90 дней"}`}
          description={`${playbook.roadmap.length} этапов с конкретными действиями и метрикой перехода.`}
          action={<Badge tone="mint"><Rocket size={11} /> пошагово</Badge>}
        />
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {playbook.roadmap.map((step, index) => (
            <div key={step.period} className="relative rounded-2xl border border-white/8 bg-white/[0.025] p-3.5">
              <span className="absolute right-3 top-3 text-[24px] font-semibold leading-none text-white/5">{index + 1}</span>
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-cyan-300">{step.period}</p>
              <p className="mt-1 text-[12px] font-semibold text-slate-200">{step.goal}</p>
              <ul className="mt-2 space-y-1">
                {step.actions.map((action) => (
                  <li key={action} className="flex items-start gap-1.5 text-[10px] leading-relaxed text-slate-400">
                    <CheckCircle2 size={10} className="mt-0.5 shrink-0 text-emerald-300" /> {action}
                  </li>
                ))}
              </ul>
              <p className="mt-2 rounded-lg bg-white/5 px-2 py-1 text-[9.5px] text-slate-400">
                Метрика: {step.metric}
              </p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-[1.1fr_1fr]">
        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Экономика"
            title="Модель дохода и расходов"
            description="Ориентиры для запуска без офиса и штата. Не прогноз и не гарантия."
            action={<Badge tone="amber"><Banknote size={11} /> оценки</Badge>}
          />
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {playbook.economics.map((item) => (
              <div key={item.label} className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
                <p className="text-[9px] uppercase tracking-[0.12em] text-slate-500">{item.label}</p>
                <p className="mt-0.5 text-[14px] font-semibold text-emerald-200">{item.value}</p>
                <p className="mt-0.5 text-[9.5px] leading-snug text-slate-500">{item.note}</p>
              </div>
            ))}
          </div>
          <div className="mt-3">
            <p className="label">Структура выручки на 90-й день</p>
            <div className="mt-2 space-y-2">
              {(playbook.revenueMix ?? [
                { label: "Локальное SEO", value: 55, color: "#33e0a1" },
                { label: "Сайты и лендинги", value: 25, color: "#35d6ec" },
                { label: "Контент и автоматизация", value: 20, color: "#a78bfa" }
              ]).map((line) => (
                <ProgressLine key={line.label} label={line.label} value={line.value} color={line.color} />
              ))}
            </div>
          </div>
        </Card>

        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Риски"
            title="Что может пойти не так"
            description="Заранее определите, как снижаете каждый риск."
            action={<Badge tone="amber"><AlertTriangle size={11} /> {playbook.risks.length}</Badge>}
          />
          <div className="mt-3 space-y-2">
            {playbook.risks.map((item) => (
              <div key={item.risk} className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
                <p className="text-[11px] font-semibold text-rose-200/90">{item.risk}</p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-slate-400">{item.mitigation}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {playbook.mistakes && (
        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Ошибки"
            title="На чём новички теряют деньги и клиентов"
            description="Каждый пункт — реальная причина, по которой проект закрывают через месяц. Сверяйтесь перед стартом."
            action={<Badge tone="amber"><AlertTriangle size={11} /> {playbook.mistakes.length}</Badge>}
          />
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            {playbook.mistakes.map((item) => (
              <div key={item.mistake} className="rounded-xl border border-rose-300/15 bg-rose-300/[0.03] p-3">
                <p className="text-[11px] font-semibold text-rose-200/90">{item.mistake}</p>
                <p className="mt-1 text-[10px] leading-relaxed text-slate-500">Почему: {item.why}</p>
                <p className="mt-1 text-[10px] leading-relaxed text-emerald-200/80">Как избежать: {item.fix}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card className="p-4 md:p-5">
        <SectionHeader
          eyebrow="Чек-лист"
          title="Готовность к запуску"
          description="Отметьте пункты перед первым платным проектом."
          action={<Badge tone="mint"><BookOpenCheck size={11} /> {playbook.checklist.length} пунктов</Badge>}
        />
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {playbook.checklist.map((item, index) => (
            <div key={item} className="flex items-start gap-2 rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-emerald-300/25 bg-emerald-300/10 text-[9px] font-semibold text-emerald-300">
                {index + 1}
              </span>
              <span className="text-[10.5px] leading-relaxed text-slate-400">{item}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-4 md:p-5">
        <SectionHeader
          eyebrow="Вопросы"
          title="Частые вопросы о нише"
          description="Короткие ответы для клиентов и для собственной проверки гипотез."
        />
        <div className="mt-3 space-y-2">
          {playbook.faq.map((item) => (
            <details key={item.question} className="group rounded-xl border border-white/8 bg-white/[0.02] px-3.5 py-3">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[11.5px] font-semibold text-slate-200">
                {item.question}
                <span className="text-slate-500 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 text-[10.5px] leading-relaxed text-slate-400">{item.answer}</p>
            </details>
          ))}
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300/20 bg-emerald-300/[0.05] px-4 py-3">
        <span className="flex items-center gap-1.5 text-[11px] text-emerald-100/80">
          <Sparkles size={12} className="text-emerald-300" /> Нужен разбор под ваш бизнес или другая ниша?
        </span>
        <div className="flex flex-wrap gap-2">
          <Link href="/premium" className="btn px-2.5 py-1.5 text-[11.5px]">
            <ArrowLeft size={12} /> Все разборы
          </Link>
          <Link href="/niches" className="btn btn-primary px-2.5 py-1.5 text-[11.5px]">
            <Target size={12} /> Оценить ниши
          </Link>
        </div>
      </div>

      <p className="text-[9.5px] leading-relaxed text-slate-600">
        Premium-разбор носит информационный характер, не является публичной офертой и не гарантирует доход.
        Цены, контакты и требования площадок проверяйте перед началом работы. Данные о компаниях — только из
        открытых источников; персональные данные не используются.
      </p>
    </div>
  );
}

function ProgressLine({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-2 text-[10.5px]">
        <span className="text-slate-400">{label}</span>
        <span className="font-mono text-slate-500">{value}%</span>
      </div>
      <div className="mt-1">
        <Progress value={value} color={color} height={4} />
      </div>
    </div>
  );
}

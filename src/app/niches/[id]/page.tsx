import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  CalendarCheck,
  CheckCircle2,
  CircleAlert,
  Crosshair,
  Gem,
  Lightbulb,
  Megaphone,
  Radio,
  Rocket,
  ShieldCheck,
  Target,
  Users
} from "lucide-react";
import { Badge, Card, InfoNote, Progress, ScoreRing, SectionHeader } from "@/components/ui";
import { JsonLd } from "@/components/json-ld";
import { getNiche, getNiches, getSignals } from "@/lib/repo";
import { formatDate, formatNumber, relativeTime } from "@/lib/analytics";
import { isAdmin } from "@/lib/auth";
import { SITE_URL, absoluteUrl, buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const niche = getNiche(id);
  if (!niche) {
    return buildMetadata({
      title: "Ниша не найдена",
      description: "Запрошенная бизнес-ниша не найдена.",
      path: `/niches/${id}`,
      noindex: true
    });
  }
  return buildMetadata({
    title: `${niche.name}: бизнес-ниша Ахтубинска`,
    description: niche.summary,
    path: `/niches/${niche.id}`,
    keywords: [niche.name, niche.category, "Ахтубинск", "бизнес-ниша", "информационные услуги", "маркетинг"]
  });
}

const COMPETITORS: Record<string, string[]> = {
  Медиа: ["«Ахтубинская правда»", "«Мой Ахтубинск»", "Городские VK-паблики и чаты"],
  SMM: ["Фрилансеры из Волгограда/Астрахани", "Федеральные SMM-платформы", "Студенты и родственники «на подработке»"],
  SEO: ["Федеральные SEO-студии", "Фрилансеры с биржах", "Никто системно не ведёт карточки локально"],
  Разработка: ["Конструкторы сайтов", "Удалённые веб-студии", "Местные мастера-одиночки"],
  "E-commerce": ["Федеральные агентства маркетплейсов", "Селлеры своими силами", "Агрегаторы из Москвы"],
  Продакшн: ["Фотографы-любители", "Волгоградские продакшны", "Контент своими силами"],
  Performance: ["Фрилансеры-таргетологи", "Агентства из областных центров", "Самозанятые маркетологи"],
  Автоматизация: ["Интеграторы из Астрахани", "Франшизы CRM", "Настройщики с Авито"],
  Образование: ["Федеральные онлайн-школы", "Школьные учителя", "Репетиторы-одиночки"],
  Туризм: ["Агрегаторы бронирования", "Турбазы с собственным сайтом", "Туроператоры из Волгограда"],
  События: ["ДК и администрация", "Частные ведущие", "Стихийные городские ярмарки"],
  HR: ["Кадровые агентства", "hh.ru и Авито", "HR-отдел своими силами"],
  АПК: ["Перекупщики", "Рынки и ярмарки", "Фермеры без digital-каналов"],
  Сервисы: ["Авито", "Самостоятельные мастера", "Сарафан и чаты домов"],
  Агентство: ["Разрозненные фрилансеры", "Агентства из областных центров", "Никто не закрывает полный цикл"]
};

export default async function NicheDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const niche = getNiche(id);
  if (!niche) notFound();
  const all = getNiches();
  const index = all.findIndex((item) => item.id === niche.id);
  const next = all[(index + 1) % all.length];
  const signals = getSignals({ cluster: niche.signalCluster, limit: 5 });
  const admin = await isAdmin();

  const steps = [
    { period: "0–30 дней", focus: "Проверка спроса", text: niche.roadmapList[0] ?? "Провести интервью и собрать предложение." },
    { period: "31–60 дней", focus: "Первые продажи", text: niche.roadmapList[1] ?? "Запустить пилот с 2–3 клиентами." },
    { period: "61–90 дней", focus: "Упаковка и кейсы", text: niche.roadmapList[2] ?? "Собрать кейс и опубликовать результаты." },
    { period: "90+ дней", focus: "Масштабирование", text: niche.roadmapList[3] ?? "Повысить чек и выйти за пределы города." }
  ];

  return (
    <div className="space-y-5">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Главная", item: absoluteUrl("/") },
              { "@type": "ListItem", position: 2, name: "Бизнес-ниши", item: absoluteUrl("/niches") },
              {
                "@type": "ListItem",
                position: 3,
                name: niche.name,
                item: absoluteUrl(`/niches/${niche.id}`)
              }
            ]
          },
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: niche.name,
            serviceType: niche.category,
            description: niche.summary,
            url: absoluteUrl(`/niches/${niche.id}`),
            areaServed: { "@type": "City", name: "Ахтубинск" },
            provider: { "@type": "Organization", name: "Ахтубинск Аналитика", url: SITE_URL },
            offers: {
              "@type": "Offer",
              priceCurrency: "RUB",
              description: `Оценка потенциала: ${formatNumber(niche.potential)} ₽ в месяц`
            }
          }
        ]}
      />
      <Link href="/niches" className="inline-flex items-center gap-1.5 text-[12px] text-slate-400 transition hover:text-emerald-300">
        <ArrowLeft size={13} /> Все ниши
      </Link>

      <Card className="relative overflow-hidden p-5 md:p-6">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="mint"><Target size={11} /> {niche.category}</Badge>
              <Badge tone={niche.confidence === "high" ? "mint" : niche.confidence === "medium" ? "cyan" : "amber"}>
                уверенность: {niche.confidence === "high" ? "высокая" : niche.confidence === "medium" ? "средняя" : "гипотеза"}
              </Badge>
              {niche.evidence > 0 ? <Badge tone="violet"><Radio size={11} /> {niche.evidence} сигналов за 30 дней</Badge> : null}
            </div>
            <h1 className="mt-3 text-[25px] font-semibold leading-tight tracking-tight text-white md:text-[32px]">{niche.name}</h1>
            <p className="mt-2.5 max-w-2xl text-[13px] leading-relaxed text-slate-400">{niche.summary}</p>
            <p className="mt-3 flex items-start gap-2 text-[11.5px] text-slate-400">
              <Users size={13} className="mt-0.5 shrink-0 text-cyan-300" />
              <span><span className="text-slate-500">Для кого:</span> {niche.audience}</span>
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-4 rounded-2xl border border-white/10 bg-black/20 p-4">
            <ScoreRing score={niche.opportunity} size={92} label="score" />
            <div className="space-y-1.5 text-[10.5px]">
              <p className="flex items-center justify-between gap-6"><span className="text-slate-500">Спрос</span><span className="font-semibold text-emerald-300">{niche.demand}/100</span></p>
              <p className="flex items-center justify-between gap-6"><span className="text-slate-500">Конкуренция</span><span className="font-semibold text-rose-300">{niche.competition}/100</span></p>
              <p className="flex items-center justify-between gap-6"><span className="text-slate-500">Маржа</span><span className="font-semibold text-cyan-300">{niche.margin}/100</span></p>
              <p className="flex items-center justify-between gap-6"><span className="text-slate-500">Fit</span><span className="font-semibold text-violet-300">{niche.fit}/100</span></p>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={<Banknote size={15} />} label="Потенциал выручки" value={`${formatNumber(niche.potential)} ₽`} hint="оценка в месяц на зрелой стадии" />
        <MetricCard icon={<Gem size={15} />} label="Инвестиции" value={niche.investment} hint="минимальный жизнеспособный запуск" />
        <MetricCard icon={<CalendarCheck size={15} />} label="Окупаемость" value={niche.payback} hint="при 3–5 платящих клиентах" />
        <MetricCard icon={<Crosshair size={15} />} label="Конкуренция" value={niche.competition <= 20 ? "Низкая" : niche.competition <= 35 ? "Умеренная" : "Заметная"} hint="локальные + удалённые игроки" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
        <Card className="p-4 md:p-5">
          <SectionHeader eyebrow="Продукт" title="Что продавать" description="Услуги, которые формируют пакет и повторяющиеся платежи." />
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {niche.servicesList.map((service) => (
              <div key={service} className="flex items-start gap-2 rounded-xl border border-white/8 bg-white/[0.025] px-3 py-2.5">
                <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-emerald-300" />
                <span className="text-[11.5px] leading-snug text-slate-300">{service}</span>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <p className="label">Каналы привлечения</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {niche.channelsList.map((channel) => (
                <Badge key={channel}>{channel}</Badge>
              ))}
            </div>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
              <p className="label">Экономика</p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                Средний чек: {niche.category === "Медиа" ? "5–20 тыс. ₽ за интеграцию" : niche.category === "Образование" ? "3–8 тыс. ₽/мес за ученика" : "15–50 тыс. ₽/мес за клиента"}.
                Целевой минимум: 5–8 клиентов для выхода на {formatNumber(niche.potential)} ₽/мес.
              </p>
            </div>
            <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
              <p className="label">Метрики</p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                Лиды, стоимость лида, конверсия в сделку, LTV, retention. Для контента — охваты и возвраты; для карт —
                звонки и маршруты.
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4 md:p-5">
          <SectionHeader eyebrow="Скоринг" title="Из чего складывается оценка" description="Прозрачная формула; веса настраиваются администратором." />
          <div className="mt-4 space-y-3">
            <ScoreBar label="Спрос и объём запросов" value={niche.demand} color="#33e0a1" weight="35%" />
            <ScoreBar label="Соответствие аудитории" value={niche.fit} color="#a78bfa" weight="25%" />
            <ScoreBar label="Маржинальность" value={niche.margin} color="#35d6ec" weight="20%" />
            <ScoreBar label="Низкая конкуренция" value={100 - niche.competition} color="#f5b84b" weight="20%" />
          </div>
          <div className="mt-4 rounded-xl border border-emerald-300/20 bg-emerald-300/[0.06] px-3 py-2.5">
            <p className="text-[10px] uppercase tracking-wider text-emerald-200/70">Итоговый Opportunity Score</p>
            <p className="mt-0.5 text-[26px] font-semibold text-emerald-300">{niche.opportunity}<span className="text-[13px] text-emerald-200/50">/100</span></p>
          </div>
          {admin ? (
            <Link href="/niches" className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-emerald-300">
              Изменить веса <ArrowRight size={11} />
            </Link>
          ) : null}
        </Card>
      </div>

      <Card className="p-4 md:p-5">
        <SectionHeader
          eyebrow="Запуск"
          title="План на 90 дней"
          description="Минимальный путь от гипотезы до первых денег."
          action={<Badge tone="mint"><Rocket size={11} /> пошагово</Badge>}
        />
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {steps.map((step, index) => (
            <div key={step.period} className="relative rounded-xl border border-white/8 bg-white/[0.025] p-3.5">
              <span className="absolute right-3 top-3 text-[24px] font-semibold leading-none text-white/5">{index + 1}</span>
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-cyan-300">{step.period}</p>
              <p className="mt-1 text-[12px] font-semibold text-slate-200">{step.focus}</p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">{step.text}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-[1.15fr_1fr]">
        <Card className="p-4 md:p-5">
          <SectionHeader eyebrow="Спрос" title="Связанные запросы" description="Из чего складывается входящий интерес к нише." />
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[420px] text-left text-[11.5px]">
              <thead className="border-b border-white/10 text-[9px] uppercase tracking-[0.14em] text-slate-500">
                <tr>
                  <th className="py-2 font-medium">Запрос</th>
                  <th className="py-2 text-right font-medium">Объём</th>
                  <th className="py-2 text-right font-medium">Рост</th>
                  <th className="py-2 text-right font-medium">Конкур.</th>
                </tr>
              </thead>
              <tbody>
                {niche.queryList.map((query) => (
                  <tr key={query.id} className="border-b border-white/5">
                    <td className="py-2 pr-2 text-slate-300">{query.query}</td>
                    <td className="py-2 text-right font-mono text-slate-300">{formatNumber(query.volume)}</td>
                    <td className="py-2 text-right text-emerald-300">+{query.growth}%</td>
                    <td className="py-2 text-right text-slate-400">{Math.round(query.competition)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[10px] text-slate-500">Суммарный объём связанных запросов: {formatNumber(niche.queryList.reduce((sum, query) => sum + query.volume, 0))}/мес.</p>
        </Card>

        <Card className="p-4 md:p-5">
          <SectionHeader eyebrow="Риски" title="Что может пойти не так" description="Честный список ограничений ниши." />
          <div className="mt-3 space-y-2">
            {niche.risksList.map((risk) => (
              <div key={risk} className="flex items-start gap-2 rounded-lg border border-amber-300/15 bg-amber-300/[0.04] px-3 py-2.5">
                <CircleAlert size={13} className="mt-0.5 shrink-0 text-amber-300" />
                <span className="text-[11px] leading-snug text-amber-100/70">{risk}</span>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <p className="label">Кто уже играет</p>
            <ul className="mt-2 space-y-1.5">
              {(COMPETITORS[niche.category] ?? ["Локальные игроки", "Удалённые агентства"]).map((competitor) => (
                <li key={competitor} className="flex items-center gap-2 text-[11px] text-slate-400">
                  <span className="h-1 w-1 rounded-full bg-slate-600" /> {competitor}
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      {signals.length > 0 ? (
        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Сигналы"
            title="Что происходит в этом кластере"
            description={`Свежие материалы из открытых источников: ${niche.signalCluster}.`}
          />
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            {signals.map((signal) => (
              <a
                key={signal.id}
                href={signal.url ?? "#"}
                target="_blank"
                rel="noreferrer"
                className="group rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2.5 transition hover:border-emerald-300/25"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[11.5px] leading-snug text-slate-300 group-hover:text-white">{signal.title}</p>
                  <ArrowUpRight size={12} className="mt-0.5 shrink-0 text-slate-600 group-hover:text-emerald-300" />
                </div>
                <p className="mt-1 text-[9.5px] text-slate-500">{formatDate(signal.published_at ?? signal.fetched_at)} · {relativeTime(signal.fetched_at)}</p>
              </a>
            ))}
          </div>
        </Card>
      ) : null}

      <InfoNote tone="mint">
        <strong className="text-emerald-100">Следующий шаг.</strong> Проверьте нишу дешёвым тестом: 3 интервью с
        владельцами бизнеса, лендинг на 1 день и 3–5 тыс. ₽ на локальную рекламу. Если есть 5+ заявок — запускайте
        производство. <Link href="/methodology" className="link">Как мы считаем</Link>
      </InfoNote>

      <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3">
        <span className="text-[11px] text-slate-500">Следующая ниша по рейтингу</span>
        <Link href={`/niches/${next.id}`} className="flex items-center gap-1.5 text-[12px] font-semibold text-emerald-300">
          {next.name} <ArrowRight size={13} />
        </Link>
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value, hint }: { icon: React.ReactNode; label: string; value: string; hint: string }) {
  return (
    <div className="card card-hover p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="label">{label}</p>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-300/20 bg-emerald-300/10 text-emerald-300">{icon}</span>
      </div>
      <p className="mt-2 text-[17px] font-semibold leading-tight text-white">{value}</p>
      <p className="mt-1 text-[10px] leading-tight text-slate-500">{hint}</p>
    </div>
  );
}

function ScoreBar({ label, value, color, weight }: { label: string; value: number; color: string; weight: string }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[10.5px]">
        <span className="text-slate-400">{label} <span className="text-slate-600">· {weight}</span></span>
        <span className="font-semibold text-slate-300">{Math.round(value)}</span>
      </div>
      <div className="mt-1">
        <Progress value={value} color={color} height={5} />
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Baby,
  BriefcaseBusiness,
  Car,
  CheckCircle2,
  CircleDollarSign,
  Compass,
  HeartHandshake,
  Home,
  MapPin,
  MessageCircle,
  Search,
  ShoppingBasket,
  Smartphone,
  Sparkles,
  Users,
  Wifi
} from "lucide-react";
import { Badge, Card, InfoNote, Progress, SectionHeader, StatCard } from "@/components/ui";
import { AgeBars, ChannelDonut } from "@/components/charts";
import { getAudience } from "@/lib/repo";
import { AGE_DISTRIBUTION, CITY, DIGITAL_CHANNELS } from "@/lib/seed-data";
import { formatNumber } from "@/lib/analytics";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Аудитория Ахтубинска",
  description:
    "Сегменты, возрастная структура, цифровые каналы и поведение аудитории Ахтубинска: кому и через какие площадки продавать услуги.",
  path: "/audience",
  keywords: ["аудитория Ахтубинска", "население Ахтубинска", "цифровые каналы", "сегменты потребителей", "маркетинг"]
});

const INTEREST_ICONS: Record<string, React.ReactNode> = {
  "Семья и дети": <Baby size={13} />,
  "Дом и ремонт": <Home size={13} />,
  Здоровье: <HeartHandshake size={13} />,
  "Еда и доставка": <ShoppingBasket size={13} />,
  Образование: <BriefcaseBusiness size={13} />,
  Недвижимость: <Home size={13} />,
  Авто: <Car size={13} />,
  Туризм: <Compass size={13} />,
  Работа: <BriefcaseBusiness size={13} />,
  Развлечения: <Sparkles size={13} />,
  Красота: <HeartHandshake size={13} />,
  Покупки: <ShoppingBasket size={13} />,
  Финансы: <CircleDollarSign size={13} />,
  "Город и новости": <MapPin size={13} />,
  Госуслуги: <CheckCircle2 size={13} />,
  Досуг: <Sparkles size={13} />,
  Транспорт: <Car size={13} />,
  Реклама: <Sparkles size={13} />,
  Логистика: <Car size={13} />,
  Жильё: <Home size={13} />,
  Интернет: <Wifi size={13} />,
  Рыбалка: <Compass size={13} />
};

const JOURNEY = [
  {
    step: "1. Узнаёт",
    title: "VK, Telegram, сарафан",
    text: "Городские паблики и чаты — главный вход. Люди доверяют знакомым и комментариям больше, чем рекламе.",
    icon: MessageCircle
  },
  {
    step: "2. Сравнивает",
    title: "Яндекс, карты, 2ГИС",
    text: "Проверяет рейтинг, фото, цены и отзывы. Пустая карточка = потерянный клиент ещё до звонка.",
    icon: Search
  },
  {
    step: "3. Спрашивает",
    title: "WhatsApp и звонок",
    text: "Хочет быстрый ответ и понятную цену. Медленная реакция — главная причина ухода к конкуренту.",
    icon: Smartphone
  },
  {
    step: "4. Возвращается",
    title: "Программа и сервис",
    text: "Повторные продажи дешевле. Работают напоминания, бонусы и контент между визитами.",
    icon: HeartHandshake
  }
];

const RECOMMENDATIONS = [
  {
    title: "Стройте доверие, а не охваты",
    text: "Показывайте реальные лица, процессы и отзывы. Для города 35 тыс. человек репутация важнее креатива.",
    icon: HeartHandshake
  },
  {
    title: "Закрывайте путь до звонка",
    text: "Карточка в Яндекс Картах и 2ГИС, актуальные цены, кнопка WhatsApp и ответ в течение 15 минут.",
    icon: MapPin
  },
  {
    title: "Говорите на языке сегмента",
    text: "Семьям — безопасность и удобство, военным — надёжность и время, молодёжи — скорость и цена.",
    icon: Users
  },
  {
    title: "Учитывайте сезон",
    text: "Туризм и ремонт — лето, обучение — август–сентябрь, доставка — ноябрь–декабрь. Планируйте бюджет заранее.",
    icon: Compass
  }
];

export default function AudiencePage() {
  const audience = getAudience();
  const totalPeople = audience.reduce((sum, segment) => sum + Number(segment.size), 0);

  return (
    <div className="space-y-5">
      <Card className="relative overflow-hidden p-5 md:p-6">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <Badge tone="cyan"><Users size={11} /> демография и поведение</Badge>
            <h1 className="mt-3 text-[24px] font-semibold leading-tight tracking-tight text-white md:text-[30px]">
              Восемь сегментов, один город
            </h1>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
              Аудитория Ахтубинска неоднородна: семьи, военные и сотрудники ГЛИЦ, молодёжь, дачники, пенсионеры,
              предприниматели и сезонные туристы. Для каждого — свои каналы, боли и триггеры покупки.
            </p>
          </div>
          <div className="flex gap-2.5">
            <MiniMetric icon={<Users size={14} />} value={formatNumber(CITY.population)} label="население" />
            <MiniMetric icon={<Wifi size={14} />} value="78%" label="онлайн" />
            <MiniMetric icon={<Smartphone size={14} />} value="86%" label="смартфоны" />
          </div>
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Онлайн-аудитория" value={formatNumber(CITY.onlineAudience)} unit="чел./мес" hint="уникальные пользователи" icon={<Wifi size={15} />} />
        <StatCard label="Ядро спроса" value="25–45" unit="лет" hint="семьи и специалисты" icon={<Users size={15} />} accent="cyan" />
        <StatCard label="Главный канал" value="VK" hint="38% цифрового внимания" icon={<MessageCircle size={15} />} accent="violet" />
        <StatCard label="Вторая соцсеть" value="Telegram" hint="24% и быстрый рост" icon={<Smartphone size={15} />} accent="amber" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.1fr_1fr]">
        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Возраст"
            title="Возрастная структура"
            description="Оценка по профилю малых городов Астраханской области; уточняется данными соцсетей."
            action={<Badge><Users size={11} /> 34 873 чел.</Badge>}
          />
          <div className="mt-3">
            <AgeBars data={AGE_DISTRIBUTION} />
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 text-center text-[10px]">
            <div className="rounded-lg bg-white/[0.03] py-2"><span className="block text-[14px] font-semibold text-emerald-300">0–24</span><span className="text-slate-500">28% · молодёжь</span></div>
            <div className="rounded-lg bg-white/[0.03] py-2"><span className="block text-[14px] font-semibold text-cyan-300">25–44</span><span className="text-slate-500">31% · ядро</span></div>
            <div className="rounded-lg bg-white/[0.03] py-2"><span className="block text-[14px] font-semibold text-amber-300">45+</span><span className="text-slate-500">41% · опыт</span></div>
          </div>
        </Card>

        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Каналы"
            title="Где живёт внимание"
            description="Доли цифрового внимания — экспертная оценка для приоритизации бюджета."
          />
          <div className="mt-1">
            <ChannelDonut data={DIGITAL_CHANNELS} />
          </div>
          <div className="mt-1 space-y-1.5">
            {DIGITAL_CHANNELS.slice(0, 4).map((channel) => (
              <div key={channel.name} className="flex items-center gap-2 text-[10.5px]">
                <span className="w-[92px] shrink-0 text-slate-400">{channel.name}</span>
                <Progress value={channel.share * (100 / 38)} color="#35d6ec" height={4} />
                <span className="w-7 text-right font-mono text-slate-300">{channel.share}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-4 md:p-5">
        <SectionHeader
          eyebrow="Сегменты"
          title="Кто принимает решения"
          description={`${audience.length} сегментов · суммарно ${formatNumber(totalPeople)} человек в контуре города.`}
          action={<Badge tone="mint"><Sparkles size={11} /> персона-ориентировано</Badge>}
        />
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {audience.map((segment) => {
            const interests = parseJson(segment.interests);
            const channels = parseJson(segment.channels);
            const pains = parseJson(segment.pains);
            return (
              <div key={segment.id} className="card card-hover p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[14px] font-semibold text-white">{segment.name}</h3>
                      <Badge tone="cyan">{segment.age}</Badge>
                    </div>
                    <p className="mt-1 text-[10.5px] text-slate-500">{formatNumber(segment.size)} чел. · {segment.share}% населения</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[22px] font-semibold text-emerald-300">{segment.share}%</span>
                  </div>
                </div>
                <div className="mt-2.5">
                  <Progress value={segment.share * 3} color="#33e0a1" height={5} />
                </div>
                <p className="mt-3 text-[11.5px] leading-relaxed text-slate-400">{segment.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {interests.slice(0, 5).map((interest) => (
                    <span key={interest} className="inline-flex items-center gap-1 rounded-md border border-white/8 bg-white/[0.03] px-2 py-1 text-[10px] text-slate-300">
                      {INTEREST_ICONS[interest] ?? <Compass size={12} />}
                      {interest}
                    </span>
                  ))}
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <div className="rounded-lg bg-white/[0.025] px-2.5 py-2">
                    <p className="text-[9px] uppercase tracking-wider text-slate-500">Каналы</p>
                    <p className="mt-0.5 text-[10.5px] leading-snug text-slate-300">{channels.join(" · ")}</p>
                  </div>
                  <div className="rounded-lg bg-white/[0.025] px-2.5 py-2">
                    <p className="text-[9px] uppercase tracking-wider text-slate-500">Боли</p>
                    <p className="mt-0.5 text-[10.5px] leading-snug text-slate-300">{pains.slice(0, 2).join(" · ")}</p>
                  </div>
                </div>
                <blockquote className="mt-3 border-l-2 border-emerald-300/40 pl-3 text-[11px] italic leading-relaxed text-slate-400">
                  {segment.persona}
                </blockquote>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-[1.15fr_1fr]">
        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Путь клиента"
            title="Как покупают в Ахтубинске"
            description="Четыре шага от первого касания до повторной покупки."
          />
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {JOURNEY.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.step} className="rounded-xl border border-white/8 bg-white/[0.025] p-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-cyan-300/20 bg-cyan-300/10 text-cyan-300">
                      <Icon size={13} />
                    </span>
                    <div>
                      <p className="text-[9px] uppercase tracking-wider text-slate-500">{step.step}</p>
                      <p className="text-[11.5px] font-semibold text-slate-200">{step.title}</p>
                    </div>
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-slate-400">{step.text}</p>
                </div>
              );
            })}
          </div>
          <InfoNote tone="mint">
            <strong className="text-emerald-100">Практика.</strong> Для города критичны отзывы и скорость ответа:
            карточка с 20+ отзывами и ответом за 15 минут часто важнее, чем бюджет на таргет.
          </InfoNote>
        </Card>

        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Выводы"
            title="Что делать бизнесу"
            description="Приоритеты для информационных и маркетинговых услуг."
          />
          <div className="mt-4 space-y-2.5">
            {RECOMMENDATIONS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex gap-2.5 rounded-xl border border-white/8 bg-white/[0.025] px-3 py-2.5">
                  <span className="mt-0.5 text-emerald-300"><Icon size={14} /></span>
                  <div>
                    <p className="text-[11.5px] font-semibold text-slate-200">{item.title}</p>
                    <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-400">{item.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <Link href="/niches" className="mt-4 inline-flex items-center gap-1 text-[12px] font-semibold text-emerald-300">
            Перейти к нишам <ArrowRight size={13} />
          </Link>
        </Card>
      </div>

      <InfoNote>
        Сегменты и доли — рабочая гипотеза. Для точной настройки используйте данные VK Ads и Яндекс Аудиторий,
        опросы в городских чатах и интервью. Численность — Росстат/Википедия, 2025.
      </InfoNote>
    </div>
  );
}

function MiniMetric({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="min-w-[88px] rounded-xl border border-white/10 bg-black/20 px-2.5 py-2 text-center">
      <span className="mx-auto flex h-6 w-6 items-center justify-center rounded-md bg-white/5 text-cyan-300">{icon}</span>
      <p className="mt-1 text-[16px] font-semibold text-white">{value}</p>
      <p className="text-[9px] uppercase tracking-wider text-slate-500">{label}</p>
    </div>
  );
}

function parseJson(value: string): string[] {
  try {
    return JSON.parse(value) as string[];
  } catch {
    return [];
  }
}

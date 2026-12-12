import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  Building2,
  CheckCircle2,
  Clock3,
  Compass,
  Crown,
  FileSearch,
  Gem,
  Handshake,
  PhoneCall,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users
} from "lucide-react";
import { Badge, Card, InfoNote, SectionHeader, StatCard } from "@/components/ui";
import { PREMIUM_PLAYBOOKS } from "@/lib/premium";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Premium-разборы бизнес-ниш Ахтубинска",
  description:
    "Premium-разборы ниш для запуска бизнеса в Ахтубинске: конкуренты, потенциальные клиенты, публичные контакты, упаковка услуг, экономика и план на 90 дней. Первый выпуск — SEO-услуги.",
  path: "/premium",
  keywords: [
    "premium разбор ниши",
    "бизнес-ниша Ахтубинск",
    "SEO Ахтубинск",
    "анализ конкурентов",
    "запуск бизнеса с нуля",
    "потенциальные клиенты"
  ]
});

const INSIDE = [
  {
    icon: <Search size={15} />,
    title: "Анализ конкурентов",
    text: "Кто уже работает в нише, чем силён, где слаб и за счёт чего вы можете забрать долю."
  },
  {
    icon: <Users size={15} />,
    title: "Клиентские сегменты",
    text: "Кому продавать, кто принимает решение, какой бюджет и какой первый оффер предложить."
  },
  {
    icon: <PhoneCall size={15} />,
    title: "Публичные контакты",
    text: "Где брать телефоны, сайты и соцсети легально: ЕГРЮЛ, карты, 2ГИС, Авито, VK."
  },
  {
    icon: <Gem size={15} />,
    title: "Упаковка и цены",
    text: "Пакеты услуг, состав работ, ориентиры по чеку и марже без иллюзий о «лёгких деньгах»."
  },
  {
    icon: <Compass size={15} />,
    title: "План на 90 дней",
    text: "Пошаговый запуск: проверка спроса, пилоты, первые кейсы, продукт и масштабирование."
  },
  {
    icon: <ShieldCheck size={15} />,
    title: "Этика и право",
    text: "Только публичные бизнес-данные, 152-ФЗ, правила площадок и защита от серых схем."
  }
];

const UPCOMING = [
  {
    title: "SMM и контент для локального бизнеса",
    text: "Ведение соцсетей, съёмка, контент-план и работа с отзывами для малого города.",
    icon: <Sparkles size={15} />,
    status: "в разработке"
  },
  {
    title: "Локальные медиа и реклама",
    text: "Модель городского медиа: аудитория, рекламодатели, партнёрства и монетизация.",
    icon: <Building2 size={15} />,
    status: "в разработке"
  },
  {
    title: "Маркетплейсы и e-commerce",
    text: "Запуск продаж на маркетплейсах и локальном сайте: ассортимент, логистика, экономика.",
    icon: <TrendingUp size={15} />,
    status: "в разработке"
  },
  {
    title: "Автоматизация и CRM для услуг",
    text: "Внедрение заявок, мессенджеров и аналитики для сервисного бизнеса.",
    icon: <Target size={15} />,
    status: "в разработке"
  }
];

export default function PremiumPage() {
  const playbooks = PREMIUM_PLAYBOOKS;

  return (
    <div className="space-y-5">
      <Card className="relative overflow-hidden p-5 md:p-6">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-amber-300/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-52 w-52 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="amber"><Crown size={11} /> premium</Badge>
              <Badge tone="mint"><BookOpenCheck size={11} /> практические разборы</Badge>
            </div>
            <h1 className="mt-3 text-[26px] font-semibold leading-tight tracking-tight text-white md:text-[34px]">
              Premium-разборы ниш: от идеи до первых клиентов
            </h1>
            <p className="mt-2.5 max-w-2xl text-[13px] leading-relaxed text-slate-400">
              Углублённые материалы для запуска бизнеса в Ахтубинске и районе. Внутри — конкуренты, сегменты
              клиентов, публичные источники контактов, упаковка услуг, экономика и пошаговый план на 90 дней.
              Начинаем с SEO-услуг: это ниша с низким порогом входа и понятным спросом.
            </p>
          </div>
          <div className="grid shrink-0 grid-cols-2 gap-2">
            <Mini icon={<Gem size={13} />} value={`${playbooks.length}`} label="playbook" />
            <Mini icon={<Clock3 size={13} />} value="90" label="дней до старта" />
            <Mini icon={<Users size={13} />} value="8" label="сегментов" />
            <Mini icon={<ShieldCheck size={13} />} value="open" label="данные" />
          </div>
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Формат"
          value="Playbook"
          hint="анализ + действия + шаблоны"
          icon={<BookOpenCheck size={15} />}
        />
        <StatCard
          label="Первый выпуск"
          value="SEO"
          hint="локальное продвижение и сайты"
          icon={<Search size={15} />}
          accent="cyan"
        />
        <StatCard
          label="Горизонт запуска"
          value="90 дней"
          hint="от проверки спроса до кейса"
          icon={<Clock3 size={15} />}
          accent="violet"
        />
        <StatCard
          label="Данные"
          value="только public"
          hint="реестры, карты, сайты"
          icon={<ShieldCheck size={15} />}
          accent="amber"
        />
      </div>

      <Card className="p-4 md:p-5">
        <SectionHeader
          eyebrow="Доступные выпуски"
          title="С чего начать"
          description="Каждый playbook — самостоятельный продукт: можно запускать нишу, не собирая исследование с нуля."
          action={<Badge tone="mint"><Sparkles size={11} /> обновлено 12.12.2026</Badge>}
        />
        <div className="mt-4 grid gap-3 lg:grid-cols-[1.25fr_1fr]">
          {playbooks.map((playbook) => (
            <Link
              key={playbook.slug}
              href={`/premium/${playbook.slug}`}
              className="group relative overflow-hidden rounded-2xl border border-emerald-300/20 bg-gradient-to-br from-emerald-300/[0.08] via-white/[0.02] to-transparent p-4 transition hover:border-emerald-300/35 md:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Badge tone="mint"><Search size={11} /> {playbook.title}</Badge>
                  <h2 className="mt-3 text-[20px] font-semibold leading-tight text-white md:text-[24px]">
                    {playbook.h1}
                  </h2>
                  <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-slate-400">{playbook.summary}</p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-300/25 bg-emerald-300/10 text-emerald-300">
                  <ArrowRight size={18} className="transition group-hover:translate-x-0.5" />
                </span>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {playbook.heroStats.slice(0, 4).map((stat) => (
                  <div key={stat.label} className="rounded-xl border border-white/8 bg-black/20 px-3 py-2">
                    <p className="text-[9px] uppercase tracking-[0.14em] text-slate-500">{stat.label}</p>
                    <p className="mt-0.5 text-[13px] font-semibold text-emerald-200">{stat.value}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {playbook.keywords.slice(0, 4).map((keyword) => (
                  <span key={keyword} className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-slate-400">
                    {keyword}
                  </span>
                ))}
              </div>
              <p className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-semibold text-emerald-300">
                Открыть разбор <ArrowRight size={12} />
              </p>
            </Link>
          ))}

          <Card className="p-4 md:p-5">
            <SectionHeader
              eyebrow="Что внутри"
              title="Шесть блоков каждого разбора"
              description="Не теория, а рабочие артефакты для запуска."
            />
            <div className="mt-3 space-y-2">
              {INSIDE.slice(0, 6).map((item) => (
                <div key={item.title} className="flex items-start gap-2.5 rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2.5">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/5 text-emerald-300">
                    {item.icon}
                  </span>
                  <span>
                    <span className="block text-[11.5px] font-semibold text-slate-200">{item.title}</span>
                    <span className="block text-[10.5px] leading-relaxed text-slate-500">{item.text}</span>
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Скоро"
            title="Следующие выпуски"
            description="Очередь формируется по спросу и обратной связи. Можно предложить свою нишу."
            action={<Badge><Clock3 size={11} /> 2027</Badge>}
          />
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {UPCOMING.map((item) => (
              <div key={item.title} className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white/5 text-cyan-300">{item.icon}</span>
                  <span className="rounded-full border border-amber-300/20 bg-amber-300/[0.07] px-2 py-0.5 text-[9px] text-amber-200">
                    {item.status}
                  </span>
                </div>
                <p className="mt-2 text-[12px] font-semibold text-slate-200">{item.title}</p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-slate-500">{item.text}</p>
              </div>
            ))}
          </div>
          <InfoNote tone="mint">
            <span className="flex items-start gap-2">
              <Handshake size={13} className="mt-0.5 shrink-0" />
              <span>
                Нужен разбор другой ниши или индивидуальный аудит под ваш бизнес? Форма заявки и индивидуальные
                разборы появятся в следующем обновлении сервиса.
              </span>
            </span>
          </InfoNote>
        </Card>

        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Принципы"
            title="Как мы работаем с данными"
            description="Premium-разбор — это аналитика, а не база персональных данных."
          />
          <div className="mt-3 space-y-2.5">
            <Principle
              icon={<FileSearch size={13} />}
              title="Только открытые источники"
              text="ЕГРЮЛ/ЕГРИП, карты, 2ГИС, сайты, Авито, VK. У каждого поля фиксируем источник и дату проверки."
            />
            <Principle
              icon={<ShieldCheck size={13} />}
              title="Бизнес-контакты, не личные данные"
              text="Телефоны и email — только те, что компания опубликовала сама. Личные номера, адреса проживания и семьи не собираем."
            />
            <Principle
              icon={<CheckCircle2 size={13} />}
              title="Оценки отделены от фактов"
              text="Бюджеты, выручка и конверсия — модельные диапазоны с указанием уверенности. Факты требуют проверки."
            />
            <Principle
              icon={<Compass size={13} />}
              title="Польза для клиента"
              text="Цель разбора — помочь предпринимателю принять решение, а не продать ему «волшебную таблетку»."
            />
          </div>
          <div className="mt-4 rounded-xl border border-cyan-300/20 bg-cyan-300/[0.05] px-3 py-2.5 text-[10.5px] leading-relaxed text-cyan-100/70">
            Материалы носят информационный характер и не являются публичной офертой. Перед запуском проверяйте
            актуальность цен, контактов и требований площадок.
          </div>
        </Card>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3">
        <span className="flex items-center gap-1.5 text-[11px] text-slate-400">
          <Sparkles size={12} className="text-amber-300" /> Premium-разборы — часть аналитического сервиса. Индивидуальные консультации планируются отдельным продуктом.
        </span>
        <Link href="/premium/seo" className="flex items-center gap-1 text-[11.5px] font-semibold text-emerald-300">
          Начать с SEO-ниши <ArrowRight size={12} />
        </Link>
      </div>
    </div>
  );
}

function Mini({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/20 px-2.5 py-2 text-center">
      <span className="mx-auto flex h-6 w-6 items-center justify-center rounded-md bg-white/5 text-amber-300">{icon}</span>
      <p className="mt-1 text-[15px] font-semibold text-white">{value}</p>
      <p className="text-[9px] uppercase tracking-wider text-slate-500">{label}</p>
    </div>
  );
}

function Principle({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/5 text-emerald-300">{icon}</span>
      <span>
        <span className="block text-[11.5px] font-semibold text-slate-200">{title}</span>
        <span className="block text-[10.5px] leading-relaxed text-slate-500">{text}</span>
      </span>
    </div>
  );
}

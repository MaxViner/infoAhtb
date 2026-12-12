import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Braces,
  Cloud,
  Database,
  Gauge,
  GitBranch,
  Layers,
  Lock,
  MapPinned,
  Server,
  Sigma,
  Workflow
} from "lucide-react";
import { Badge, Card, InfoNote, SectionHeader } from "@/components/ui";
import { METHODOLOGY } from "@/lib/analytics";
import { getSources } from "@/lib/repo";
import { CITY } from "@/lib/seed-data";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Методология анализа",
  description:
    "Источники, формула скоринга и ограничения аналитической модели Ахтубинска: как считаются спрос, конкуренция и потенциал ниш.",
  path: "/methodology",
  keywords: ["методология анализа", "оценка ниш", "формула скоринга", "открытые данные", "Ахтубинск"]
});

const ARCHITECTURE = [
  {
    icon: <Database size={15} />,
    title: "Слой данных",
    text: "SQLite (node:sqlite) по умолчанию. Таблицы sources, signals, queries, niches, snapshots, runs. Репозиторий изолирован — переключение на PostgreSQL не меняет UI.",
    tone: "text-cyan-300"
  },
  {
    icon: <Workflow size={15} />,
    title: "Слой сбора",
    text: "Адаптеры RSS, HTML, __NEXT_DATA__, JSON и поисковых подсказок. Единый интерфейс FetchResult, дедупликация по SHA-1 и классификация по словарю.",
    tone: "text-emerald-300"
  },
  {
    icon: <Sigma size={15} />,
    title: "Аналитический слой",
    text: "Нормализация спроса, сезонные коэффициенты, Opportunity Score, сравнение с конкуренцией, генерация выводов и срезов по сегментам.",
    tone: "text-violet-300"
  },
  {
    icon: <Layers size={15} />,
    title: "Презентация и API",
    text: "Next.js App Router, серверные компоненты, REST API, CSV/JSON-экспорт. Дашборд, аудитория, запросы, ниши, источники.",
    tone: "text-amber-300"
  }
];

const SCALE_PATH = [
  {
    step: "Сейчас",
    title: "Один город · SQLite",
    text: "Мгновенный запуск, нулевая инфраструктура, все данные локально. Подходит для пилота и демонстрации."
  },
  {
    step: "Шаг 2",
    title: "PostgreSQL + очередь",
    text: "Добавить city_id, вынести сбор в worker (BullMQ / pg-boss), запускать адаптеры параллельно с ретраями и лимитами."
  },
  {
    step: "Шаг 3",
    title: "Мультигород и роли",
    text: "Тенанты по городам, роли admin/analyst/viewer, аудит-лог, SSO. Единый справочник ниш и бенчмарков."
  },
  {
    step: "Шаг 4",
    title: "Продукт",
    text: "Платные отчёты, API для агентств, алерты по нишам, интеграции Wordstat/2ГИС/рекламных кабинетов, white-label."
  }
];

export default function MethodologyPage() {
  const sources = getSources();

  return (
    <div className="space-y-5">
      <Card className="relative overflow-hidden p-5 md:p-6">
        <div className="pointer-events-none absolute -right-16 -top-24 h-60 w-60 rounded-full bg-violet-400/10 blur-3xl" />
        <div className="relative">
          <Badge tone="violet"><BookOpen size={11} /> открытая методика</Badge>
          <h1 className="mt-3 text-[24px] font-semibold leading-tight tracking-tight text-white md:text-[30px]">
            Как устроены цифры
          </h1>
          <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-slate-400">
            Мы разделяем факты, оценки и гипотезы. Факты — население, география, источники и собранные сигналы.
            Оценки — частотности, доли каналов и потенциал выручки. Гипотезы — сценарии запуска ниш. У каждой цифры
            есть источник и уровень уверенности.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge><MapPinned size={11} /> {CITY.name}, {CITY.region}</Badge>
            <Badge><Database size={11} /> {sources.length} источников</Badge>
            <Badge tone="mint"><Gauge size={11} /> модель v1.0</Badge>
          </div>
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-[1.15fr_1fr]">
        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Формула"
            title="Opportunity Score"
            description="Единая метрика для приоритизации ниш. Входит в диапазон 0–100."
          />
          <div className="mt-4 rounded-2xl border border-emerald-300/20 bg-emerald-300/[0.05] p-4 font-mono text-[12px] leading-relaxed text-emerald-100/85">
            Score = 0.35 × Спрос<br />
            <span className="pl-[72px]">+ 0.25 × Fit аудитории</span><br />
            <span className="pl-[72px]">+ 0.20 × Маржинальность</span><br />
            <span className="pl-[72px]">+ 0.20 × (100 − Конкуренция)</span>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Factor title="Спрос" text="Объём и рост связанных запросов, частота сигналов, сезонность." />
            <Factor title="Fit" text="Совпадение с платёжеспособными сегментами и локальными компетенциями." />
            <Factor title="Маржа" text="Доля добавленной стоимости в услуге, возможность абонентской модели." />
            <Factor title="Конкуренция" text="Локальные игроки, удалённые агентства, барьеры входа." />
          </div>
          <p className="mt-3 text-[10.5px] text-slate-500">
            Веса меняются в разделе «Ниши» под администратором. Сумма нормализуется автоматически.
          </p>
        </Card>

        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Данные"
            title="Демографический контур"
            description="Численность и цифровое проникновение."
          />
          <div className="mt-3 space-y-2.5">
            <Row label="Население" value={`${CITY.population.toLocaleString("ru-RU")} чел. (${CITY.populationYear})`} />
            <Row label="Площадь" value={`${CITY.areaKm2} км²`} />
            <Row label="Расстояние" value={`${CITY.distanceToAstrakhan} км до Астрахани · ${CITY.distanceToVolgograd} км до Волгограда`} />
            <Row label="Онлайн-аудитория" value={`${CITY.onlineAudience.toLocaleString("ru-RU")} чел./мес (78%)`} />
            <Row label="Смартфоны" value="86% взрослого населения" />
            <Row label="Ключевой работодатель" value="ГЛИЦ им. В. П. Чкалова" />
          </div>
          <InfoNote tone="amber">
            <span className="flex items-start gap-1.5"><AlertTriangle size={12} className="mt-0.5 shrink-0" />
              Демография — факт; проникновение интернета и объём спроса — модельные оценки. Обновите их данными
              рекламных кабинетов и Wordstat.
            </span>
          </InfoNote>
        </Card>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {METHODOLOGY.versions.map((item, index) => (
          <Card key={item.title} className="p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-cyan-300/20 bg-cyan-300/10 text-[11px] font-semibold text-cyan-300">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-[12.5px] font-semibold text-white">{item.title}</h3>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{item.text}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-4 md:p-5">
        <SectionHeader
          eyebrow="Источники"
          title="Что подключено сейчас"
          description="Открытые данные с явным статусом. Управление — в разделе «Источники»."
          action={<Link href="/sources" className="btn px-2.5 py-1.5 text-[11.5px]">Управление <ArrowRight size={12} /></Link>}
        />
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[11px]">
            <thead className="border-b border-white/10 text-[9px] uppercase tracking-[0.14em] text-slate-500">
              <tr>
                <th className="py-2 pr-3 font-medium">Источник</th>
                <th className="py-2 pr-3 font-medium">Тип</th>
                <th className="py-2 pr-3 font-medium">Категория</th>
                <th className="py-2 pr-3 font-medium">Расписание</th>
                <th className="py-2 pr-3 font-medium">Статус</th>
                <th className="py-2 font-medium">Ссылка</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((source) => (
                <tr key={source.id} className="border-b border-white/5">
                  <td className="py-2 pr-3 text-slate-300">{source.name}</td>
                  <td className="py-2 pr-3 text-slate-500">{source.type}</td>
                  <td className="py-2 pr-3 text-slate-500">{source.category}</td>
                  <td className="py-2 pr-3 text-slate-500">{source.schedule}</td>
                  <td className="py-2 pr-3">
                    <span className={source.enabled === 0 ? "text-slate-600" : source.last_status === "error" ? "text-rose-300" : "text-emerald-300"}>
                      {source.enabled === 0 ? "выключен" : source.last_status === "error" ? "ошибка" : "активен"}
                    </span>
                  </td>
                  <td className="max-w-[230px] truncate py-2">
                    <a href={source.url} target="_blank" rel="noreferrer" className="text-slate-500 hover:text-cyan-300">{source.url}</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="p-4 md:p-5">
        <SectionHeader
          eyebrow="Архитектура"
          title="Как система масштабируется"
          description="Слои разделены, чтобы добавлять города и источники без переписывания дашборда."
        />
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {ARCHITECTURE.map((layer) => (
            <div key={layer.title} className="rounded-xl border border-white/8 bg-white/[0.025] p-3.5">
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 ${layer.tone}`}>{layer.icon}</span>
              <h3 className="mt-2 text-[12px] font-semibold text-white">{layer.title}</h3>
              <p className="mt-1 text-[10.5px] leading-relaxed text-slate-400">{layer.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-2 md:grid-cols-2 xl:grid-cols-4">
          {SCALE_PATH.map((stage, index) => (
            <div key={stage.step} className="relative rounded-xl border border-white/8 bg-white/[0.02] p-3.5">
              <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-cyan-300">{stage.step}</span>
              <h4 className="mt-1 text-[11.5px] font-semibold text-slate-200">{stage.title}</h4>
              <p className="mt-1 text-[10px] leading-relaxed text-slate-400">{stage.text}</p>
              {index < SCALE_PATH.length - 1 ? <ArrowRight size={12} className="absolute -right-2 top-1/2 hidden text-slate-700 xl:block" /> : null}
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="API"
            title="Интеграции и автоматизация"
            description="Все операции доступны по HTTP; запись защищена сессией."
          />
          <div className="mt-3 space-y-1.5 font-mono text-[10.5px]">
            <ApiRow method="GET" path="/api/health" note="статус, счётчики, последнее обновление" />
            <ApiRow method="GET" path="/api/signals?q=…&limit=20&offset=0" note="лента сигналов: поиск, фильтры, пагинация" />
            <ApiRow method="GET" path="/api/export?entity=queries" note="CSV/JSON экспорт" />
            <ApiRow method="POST" path="/api/sources" note="создать источник (admin)" />
            <ApiRow method="POST" path="/api/sources/:id/run" note="запустить источник (admin)" />
            <ApiRow method="POST" path="/api/refresh" note="обновить все включённые (admin)" />
            <ApiRow method="POST" path="/api/cron/refresh" note="по расписанию, x-cron-secret" />
          </div>
          <div className="mt-3 rounded-xl border border-white/8 bg-black/25 p-3">
            <p className="mb-1.5 text-[9px] uppercase tracking-wider text-slate-500">Пример cron</p>
            <pre className="overflow-x-auto text-[9.5px] leading-relaxed text-emerald-200/80">{`curl -X POST https://your-domain/api/cron/refresh \\
  -H "x-cron-secret: $CRON_SECRET"`}</pre>
          </div>
        </Card>

        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Границы"
            title="Чего эти данные не показывают"
            description="Ограничения важнее красивых цифр."
          />
          <ul className="mt-3 space-y-2">
            {[
              "Абсолютные частотности и выручка — оценки, а не бухгалтерская отчётность.",
              "Конкуренция частично удалённая: агентства Волгограда и Астрахани видны не полностью.",
              "Соцсети и мессенджеры закрыты: доли каналов — гипотеза до получения кабинетных данных.",
              "Малые города дают высокую статистическую погрешность: 10% выборки меняют картину.",
              "Сигналы классифицируются по словарю: возможны ложные срабатывания, проверяйте вручную."
            ].map((item) => (
              <li key={item} className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-400">
                <AlertTriangle size={12} className="mt-0.5 shrink-0 text-amber-300" /> {item}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="p-4 md:p-5">
        <SectionHeader
          eyebrow="Безопасность"
          title="Перед публикацией"
          description="Демо-настройки рассчитаны на локальный запуск."
        />
        <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          <Security icon={<Lock size={13} />} title="Смените пароль" text="ADMIN_PASSWORD и AUTH_SECRET в .env. Не оставляйте демо-пароль." />
          <Security icon={<Server size={13} />} title="Ограничьте cron" text="CRON_SECRET обязателен в production. Вызов без секрета вернёт 401." />
          <Security icon={<Cloud size={13} />} title="Бэкапы БД" text="data/ahtubinsk.db + WAL. Для мультигорода — управляемый PostgreSQL." />
          <Security icon={<GitBranch size={13} />} title="Версионирование" text="Фиксируйте methodology_version при изменении формулы или источников." />
        </div>
      </Card>

      <InfoNote>
        <span className="flex items-start gap-2">
          <Activity size={13} className="mt-0.5 shrink-0 text-emerald-300" />
          <span>
            Вопросы по методике и развитию: добавьте новый источник через{" "}
            <Link href="/sources" className="link">раздел «Источники»</Link> или расширьте адаптеры в{" "}
            <code className="rounded bg-white/10 px-1 py-0.5 text-[10px]">src/lib/sources/connectors.ts</code>. Архитектура
            и API описаны на этой странице.
          </span>
        </span>
      </InfoNote>
    </div>
  );
}

function Factor({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-lg border border-white/8 bg-white/[0.02] px-2.5 py-2">
      <p className="text-[10.5px] font-semibold text-slate-200">{title}</p>
      <p className="mt-0.5 text-[9.5px] leading-relaxed text-slate-500">{text}</p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-white/5 pb-2 text-[11px]">
      <span className="text-slate-500">{label}</span>
      <span className="text-right text-slate-300">{value}</span>
    </div>
  );
}

function ApiRow({ method, path, note }: { method: string; path: string; note: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-white/5 bg-white/[0.02] px-2.5 py-1.5">
      <span className={`w-9 shrink-0 text-[9px] font-semibold ${method === "GET" ? "text-cyan-300" : "text-emerald-300"}`}>{method}</span>
      <span className="shrink-0 text-slate-300">{path}</span>
      <span className="ml-auto truncate text-right text-[9px] text-slate-600">{note}</span>
    </div>
  );
}

function Security({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.025] p-3">
      <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-200">
        <span className="text-emerald-300">{icon}</span> {title}
      </span>
      <p className="mt-1 text-[10px] leading-relaxed text-slate-400">{text}</p>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Code2,
  Database,
  Globe2,
  KeyRound,
  Radio,
  RefreshCw,
  Rss,
  Search,
  ShieldCheck,
  Sparkles
} from "lucide-react";
import { Badge, Card, InfoNote, SectionHeader, StatCard } from "@/components/ui";
import { SourceManager } from "./source-manager";
import { getRuns, getSignalCountsBySource, getSignalsTotal, getSources } from "@/lib/repo";
import { isAdmin } from "@/lib/auth";
import { formatNumber } from "@/lib/analytics";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Источники данных",
  description: "Управление открытыми источниками и расписанием обновлений",
  path: "/sources",
  noindex: true
});

const TYPE_GUIDE = [
  { icon: <Rss size={13} />, title: "RSS / Atom", text: "Стандартные новостные ленты. Укажите URL, при необходимости — префикс ссылок." },
  { icon: <Globe2 size={13} />, title: "HTML-страница", text: "Извлекает заголовки и ссылки по фильтру href. Подходит для официальных сайтов без API." },
  { icon: <Code2 size={13} />, title: "__NEXT_DATA__", text: "Для Next.js-сайтов: читает JSON внутри страницы. Так работает «Ахтубинская правда»." },
  { icon: <Database size={13} />, title: "JSON API", text: "Укажите путь к массиву и поля. Подключайте 2ГИС, агрегаторы и внутренние API." },
  { icon: <Search size={13} />, title: "Поисковые подсказки", text: "Google, Яндекс и DuckDuckGo. Пополняют семантику реальными формулировками спроса." },
  { icon: <KeyRound size={13} />, title: "Ручной / API", text: "Wordstat, Авито, 2ГИС и закрытые кабинеты: импорт CSV или интеграция по ключу." }
];

export default async function SourcesPage() {
  const sources = getSources();
  const runs = getRuns(120);
  const counts = Object.fromEntries(getSignalCountsBySource().map((row) => [row.source_id, Number(row.count)]));
  const admin = await isAdmin();
  const enabled = sources.filter((source) => source.enabled === 1);
  const errors = sources.filter((source) => source.last_status === "error").length;
  const lastRun = sources
    .map((source) => source.last_run_at)
    .filter((value): value is string => Boolean(value))
    .sort()
    .at(-1);

  return (
    <div className="space-y-5">
      <Card className="relative overflow-hidden p-5 md:p-6">
        <div className="pointer-events-none absolute -right-16 -top-20 h-60 w-60 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <Badge tone="cyan"><Database size={11} /> data pipeline</Badge>
            <h1 className="mt-3 text-[24px] font-semibold leading-tight tracking-tight text-white md:text-[30px]">
              Источники, расписание и журнал
            </h1>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
              Добавляйте RSS, HTML-страницы, JSON API и поисковые подсказки. Каждый запуск дедуплицирует материалы,
              классифицирует их по 12 кластерам и обновляет дашборд. Ошибки видны в журнале.
            </p>
          </div>
          <div className="flex gap-2">
            <Mini icon={<Radio size={13} />} value={`${enabled.length}`} label="активных" />
            <Mini icon={<CheckCircle2 size={13} />} value={`${formatNumber(getSignalsTotal())}`} label="сигналов" />
            <Mini icon={<AlertTriangle size={13} />} value={`${errors}`} label="ошибок" danger={errors > 0} />
          </div>
        </div>
      </Card>

      {!admin ? (
        <div className="card flex flex-wrap items-center justify-between gap-3 border-amber-300/20 bg-amber-300/[0.04] p-4">
          <div className="flex items-start gap-2.5">
            <ShieldCheck size={16} className="mt-0.5 text-amber-300" />
            <div>
              <p className="text-[12px] font-semibold text-amber-100">Режим просмотра</p>
              <p className="text-[11px] text-amber-100/60">Войдите, чтобы добавлять, изменять, тестировать и запускать источники.</p>
            </div>
          </div>
          <Link href="/login?next=/sources" className="btn btn-primary text-[12px]">
            <KeyRound size={13} /> Войти как администратор
          </Link>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Всего источников" value={`${sources.length}`} hint={`${enabled.length} включено`} icon={<Database size={15} />} />
        <StatCard label="Сигналов в базе" value={formatNumber(getSignalsTotal())} hint="уникальных материалов" icon={<Radio size={15} />} accent="cyan" />
        <StatCard label="Последнее обновление" value={lastRun ? new Date(lastRun).toLocaleDateString("ru-RU", { day: "2-digit", month: "short" }) : "—"} hint={lastRun ? new Date(lastRun).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }) : "запустите вручную"} icon={<Clock3 size={15} />} accent="violet" />
        <StatCard label="Ошибки" value={`${errors}`} hint="требуют проверки" icon={<AlertTriangle size={15} />} accent="amber" />
      </div>

      <SourceManager sources={sources} runs={runs} counts={counts} admin={admin} />

      <div className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Типы подключений"
            title="Что можно добавить"
            description="Система расширяется новыми адаптерами без изменения дашборда."
          />
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {TYPE_GUIDE.map((item) => (
              <div key={item.title} className="rounded-xl border border-white/8 bg-white/[0.025] p-3">
                <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-200">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md border border-cyan-300/20 bg-cyan-300/10 text-cyan-300">{item.icon}</span>
                  {item.title}
                </p>
                <p className="mt-1.5 text-[10.5px] leading-relaxed text-slate-400">{item.text}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4 md:p-5">
          <SectionHeader
            eyebrow="Автоматизация"
            title="Запуск по расписанию"
            description="Встроенный планировщик хоста или внешний cron."
          />
          <div className="mt-3 space-y-2.5">
            <div className="rounded-xl border border-white/8 bg-white/[0.025] p-3">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300"><CalendarClock size={12} /> Внешний cron</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-slate-400">
                Вызовите <code className="rounded bg-white/10 px-1 py-0.5 text-[10px]">POST /api/cron/refresh</code> с
                заголовком <code className="rounded bg-white/10 px-1 py-0.5 text-[10px]">x-cron-secret</code>. Запускаются
                только источники, у которых подошло расписание.
              </p>
            </div>
            <div className="rounded-xl border border-white/8 bg-white/[0.025] p-3">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-300"><RefreshCw size={12} /> Вручную</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-slate-400">
                Кнопка «Обновить все» на этой странице или отдельный запуск в строке источника. Результат пишется в
                журнал с числом новых записей и ошибками.
              </p>
            </div>
            <div className="rounded-xl border border-white/8 bg-white/[0.025] p-3">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-violet-300"><Code2 size={12} /> Масштабирование</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-slate-400">
                Репозиторий и адаптеры изолированы. Для нескольких городов добавьте измерение <code className="rounded bg-white/10 px-1 py-0.5 text-[10px]">city_id</code> и
                вынесите БД в PostgreSQL — интерфейс и API останутся прежними.
              </p>
            </div>
          </div>
          <InfoNote tone="amber">
            <span className="flex items-start gap-1.5"><AlertTriangle size={12} className="mt-0.5 shrink-0" />
              Уважайте правила площадок и robots.txt. VK, Авито и 2ГИС лучше подключать через официальные API и ключи,
              а не парсингом.
            </span>
          </InfoNote>
        </Card>
      </div>

      <Card className="p-4 md:p-5">
        <SectionHeader
          eyebrow="Журнал"
          title="Последние запуски"
          description="Единый лог по всем источникам: время, статус, число добавленных материалов."
          action={<Badge><CalendarClock size={11} /> {runs.length} записей</Badge>}
        />
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-[11px]">
            <thead className="border-b border-white/10 text-[9px] uppercase tracking-[0.14em] text-slate-500">
              <tr>
                <th className="py-2 pr-3 font-medium">Время</th>
                <th className="py-2 pr-3 font-medium">Источник</th>
                <th className="py-2 pr-3 font-medium">Статус</th>
                <th className="py-2 pr-3 text-right font-medium">Добавлено</th>
                <th className="py-2 font-medium">Сообщение</th>
              </tr>
            </thead>
            <tbody>
              {runs.slice(0, 25).map((run) => {
                const source = sources.find((item) => item.id === run.source_id);
                return (
                  <tr key={run.id} className="border-b border-white/5">
                    <td className="whitespace-nowrap py-2 pr-3 text-slate-500">{new Date(run.started_at).toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</td>
                    <td className="max-w-[190px] truncate py-2 pr-3 text-slate-300">{source?.name ?? run.source_id}</td>
                    <td className="py-2 pr-3">
                      <span className={run.status === "ok" ? "text-emerald-300" : "text-rose-300"}>{run.status === "ok" ? "успех" : "ошибка"}</span>
                    </td>
                    <td className="py-2 pr-3 text-right font-mono text-slate-300">{run.items_added}</td>
                    <td className="max-w-[360px] truncate py-2 text-slate-500">{run.message ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {runs.length === 0 ? (
          <p className="py-6 text-center text-[11.5px] text-slate-500">Запусков ещё не было. Нажмите «Обновить все».</p>
        ) : null}
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3">
        <span className="flex items-center gap-1.5 text-[11px] text-slate-400">
          <Sparkles size={12} className="text-emerald-300" /> Нужен новый адаптер под площадку? Добавьте его в
          <code className="rounded bg-white/10 px-1 py-0.5 text-[10px]">src/lib/sources/connectors.ts</code>.
        </span>
        <Link href="/methodology" className="flex items-center gap-1 text-[11.5px] font-semibold text-emerald-300">
          Методология <ArrowRight size={12} />
        </Link>
      </div>
    </div>
  );
}

function Mini({ icon, value, label, danger = false }: { icon: React.ReactNode; value: string; label: string; danger?: boolean }) {
  return (
    <div className="min-w-[86px] rounded-xl border border-white/10 bg-black/20 px-2.5 py-2 text-center">
      <span className="mx-auto flex h-6 w-6 items-center justify-center rounded-md bg-white/5 text-cyan-300">{icon}</span>
      <p className={`mt-1 text-[16px] font-semibold ${danger ? "text-rose-300" : "text-white"}`}>{value}</p>
      <p className="text-[9px] uppercase tracking-wider text-slate-500">{label}</p>
    </div>
  );
}

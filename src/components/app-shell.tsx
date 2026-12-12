"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Building2,
  Compass,
  Database,
  Gem,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Radar,
  Radio,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  X
} from "lucide-react";

const NAV = [
  { href: "/", label: "Обзор", icon: LayoutDashboard, hint: "Главный дашборд" },
  { href: "/audience", label: "Аудитория", icon: Users, hint: "Сегменты и каналы" },
  { href: "/queries", label: "Поисковый спрос", icon: Search, hint: "Запросы и кластеры" },
  { href: "/niches", label: "Бизнес-ниши", icon: Target, hint: "Оценка возможностей" },
  { href: "/premium", label: "Premium", icon: Gem, hint: "Разборы под запуск" },
  { href: "/signals", label: "Сигналы", icon: Radio, hint: "Лента мониторинга" },
  { href: "/sources", label: "Источники", icon: Database, hint: "Мониторинг и обновления" },
  { href: "/methodology", label: "Методология", icon: BookOpen, hint: "Данные и формулы" }
];

function pageTitle(pathname: string): { title: string; subtitle: string } {
  if (pathname === "/") return { title: "Обзор рынка", subtitle: "Информационные услуги и маркетинг · Ахтубинск" };
  if (pathname.startsWith("/audience")) return { title: "Аудитория", subtitle: "Кто живёт в городе и как принимает решения" };
  if (pathname.startsWith("/queries")) return { title: "Поисковый спрос", subtitle: "Запросы, кластеры и сезонность" };
  if (pathname.startsWith("/niches")) return { title: "Бизнес-ниши", subtitle: "Возможности, скоринг и план запуска" };
  if (pathname.startsWith("/premium")) return { title: "Premium-разборы", subtitle: "Конкуренты, клиенты и запуск под ключ" };
  if (pathname.startsWith("/signals")) return { title: "Сигналы", subtitle: "Лента материалов из открытых источников" };
  if (pathname.startsWith("/sources")) return { title: "Источники данных", subtitle: "Открытые данные, расписание и журнал обновлений" };
  if (pathname.startsWith("/methodology")) return { title: "Методология", subtitle: "Как считаются оценки и где их границы" };
  if (pathname.startsWith("/login")) return { title: "Вход администратора", subtitle: "Управление источниками и данными" };
  return { title: "Ахтубинск · Аналитика", subtitle: "Мониторинг бизнес-среды" };
}

export default function AppShell({
  children,
  admin,
  lastUpdated
}: {
  children: React.ReactNode;
  admin: boolean;
  lastUpdated: string | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const meta = pageTitle(pathname);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  async function logout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const nav = (
    <nav className="flex flex-1 flex-col gap-1">
      <p className="label mb-2 px-3">Навигация</p>
      {NAV.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`group flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition ${
              active
                ? "border-emerald-300/25 bg-emerald-300/10 text-emerald-100"
                : "border-transparent text-slate-300 hover:border-white/10 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Icon size={17} className={active ? "text-emerald-300" : "text-slate-500 group-hover:text-slate-300"} />
            <span className="flex-1 font-medium">{item.label}</span>
            {active ? <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> : null}
          </Link>
        );
      })}

      <div className="mt-6 rounded-2xl border border-white/10 bg-gradient-to-br from-emerald-300/[0.09] to-cyan-300/[0.04] p-3.5">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-200">
          <Sparkles size={13} />
          Быстрый вывод
        </div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-slate-300">
          Локальный SMM и карточки в картах — лучший вход в рынок: низкая конкуренция и понятная окупаемость.
        </p>
        <Link href="/niches/smm-local" className="mt-2.5 inline-flex items-center gap-1 text-[12px] font-semibold text-emerald-300">
          Смотреть нишу <ArrowUpRight size={12} />
        </Link>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[268px] flex-col border-r border-white/10 bg-[#070c14]/85 px-4 py-5 backdrop-blur-xl lg:flex">
        <Brand />
        <div className="mt-7 flex-1 overflow-y-auto no-scrollbar">{nav}</div>
        <SidebarFooter admin={admin} lastUpdated={lastUpdated} onLogout={logout} loggingOut={loggingOut} />
      </aside>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Закрыть меню"
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[290px] flex-col border-r border-white/10 bg-[#070c14] px-4 py-5">
            <div className="flex items-center justify-between">
              <Brand />
              <button className="btn p-2" onClick={() => setOpen(false)} aria-label="Закрыть">
                <X size={16} />
              </button>
            </div>
            <div className="mt-7 flex-1 overflow-y-auto">{nav}</div>
            <SidebarFooter admin={admin} lastUpdated={lastUpdated} onLogout={logout} loggingOut={loggingOut} />
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-[268px]">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060a11]/75 backdrop-blur-xl">
          <div className="flex items-center gap-3 px-4 py-3.5 md:px-6 lg:px-8">
            <button className="btn p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Открыть меню">
              <Menu size={17} />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-[17px] font-semibold tracking-tight text-white md:text-[19px]">{meta.title}</h1>
                <span className="hidden rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-400 sm:inline">
                  live
                </span>
              </div>
              <p className="truncate text-[12px] text-slate-500">{meta.subtitle}</p>
            </div>
            <div className="hidden items-center gap-2 md:flex">
              <div className="badge text-slate-300">
                <Building2 size={12} className="text-cyan-300" />
                Ахтубинск · 34 873 чел.
              </div>
              {admin ? (
                <span className="badge border-emerald-300/25 bg-emerald-300/10 text-emerald-200">
                  <ShieldCheck size={12} /> Админ
                </span>
              ) : (
                <Link href="/login" className="badge text-slate-300 transition hover:border-emerald-300/30 hover:text-emerald-200">
                  <LogIn size={12} /> Войти
                </Link>
              )}
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1560px] px-4 py-6 md:px-6 lg:px-8">{children}</main>
        <footer className="mx-auto max-w-[1560px] px-4 pb-8 pt-2 text-[11px] leading-relaxed text-slate-600 md:px-6 lg:px-8">
          <div className="flex flex-col gap-1 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <span>Ахтубинск · Аналитика бизнес-ниш · демо-версия {new Date().getFullYear()}</span>
            <span>Оценки не являются гарантией выручки. Проверяйте гипотезы интервью и тестовыми кампаниями.</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-3">
      <span className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-300/30 bg-emerald-300/10">
        <Compass size={20} className="text-emerald-300" />
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-cyan-300 live-dot" />
      </span>
      <span>
        <span className="block text-[15px] font-semibold tracking-tight text-white">Ахтубинск</span>
        <span className="block text-[10.5px] font-medium uppercase tracking-[0.18em] text-slate-500">market intelligence</span>
      </span>
    </Link>
  );
}

function SidebarFooter({
  admin,
  lastUpdated,
  onLogout,
  loggingOut
}: {
  admin: boolean;
  lastUpdated: string | null;
  onLogout: () => void;
  loggingOut: boolean;
}) {
  return (
    <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
      <div className="flex items-center justify-between text-[11px] text-slate-500">
        <span className="flex items-center gap-1.5">
          <Activity size={11} className="text-emerald-400" />
          Данные
        </span>
        <span>{lastUpdated ? new Date(lastUpdated).toLocaleDateString("ru-RU") : "демо-база"}</span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[11px] text-slate-500">
          <Radar size={11} /> v1.0
        </span>
        {admin ? (
          <button className="btn px-2 py-1 text-[11px]" onClick={onLogout} disabled={loggingOut}>
            <LogOut size={11} /> {loggingOut ? "Выход…" : "Выйти"}
          </button>
        ) : (
          <Link href="/login" className="btn px-2 py-1 text-[11px]">
            <LogIn size={11} /> Админ
          </Link>
        )}
      </div>
    </div>
  );
}

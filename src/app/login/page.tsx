import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Compass, Database, ShieldCheck } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { LoginForm } from "./login-form";
import { DEMO_PASSWORD_HINT, isAdmin } from "@/lib/auth";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Вход администратора",
  description: "Служебный вход для управления источниками и данными сервиса.",
  path: "/login",
  noindex: true
});

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  if (await isAdmin()) redirect(params.next ?? "/sources");
  const next = params.next && params.next.startsWith("/") ? params.next : "/sources";

  return (
    <div className="mx-auto flex max-w-[900px] flex-col gap-5 py-4 md:py-10">
      <Link href="/" className="inline-flex items-center gap-1.5 text-[12px] text-slate-400 transition hover:text-emerald-300">
        <ArrowLeft size={13} /> На дашборд
      </Link>
      <div className="grid gap-5 md:grid-cols-[1.1fr_1fr]">
        <Card className="relative overflow-hidden p-5 md:p-6">
          <div className="pointer-events-none absolute -left-20 -top-24 h-60 w-60 rounded-full bg-emerald-400/10 blur-3xl" />
          <div className="relative">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-300/30 bg-emerald-300/10">
              <Compass size={22} className="text-emerald-300" />
            </span>
            <h1 className="mt-4 text-[24px] font-semibold leading-tight tracking-tight text-white">
              Управление данными города
            </h1>
            <p className="mt-2 text-[12.5px] leading-relaxed text-slate-400">
              Административный доступ нужен для добавления и изменения источников, запуска обновлений, импорта
              Wordstat и настройки весов скоринга.
            </p>
            <div className="mt-4 space-y-2">
              <Feature icon={<Database size={13} />} text="CRUD источников: RSS, HTML, JSON, __NEXT_DATA__, подсказки" />
              <Feature icon={<ShieldCheck size={13} />} text="Запись в API защищена подписанной сессией" />
              <Feature icon={<Compass size={13} />} text="Изменения сразу отражаются на дашборде" />
            </div>
          </div>
        </Card>

        <Card className="p-5 md:p-6">
          <Badge tone="mint">admin only</Badge>
          <h2 className="mt-3 text-[18px] font-semibold text-white">Вход</h2>
          <p className="mt-1 text-[11.5px] text-slate-500">Введите пароль из переменной окружения ADMIN_PASSWORD.</p>
          <div className="mt-4">
            <LoginForm next={next} />
          </div>
          {DEMO_PASSWORD_HINT ? (
            <div className="mt-4 rounded-xl border border-cyan-300/20 bg-cyan-300/[0.05] px-3 py-2.5 text-[11px] text-cyan-100/70">
              Демо-пароль: <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-cyan-200">{DEMO_PASSWORD_HINT}</code>.
              Задайте свой через <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[10px]">ADMIN_PASSWORD</code> и{" "}
              <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[10px]">AUTH_SECRET</code> перед публикацией.
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
}

function Feature({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-start gap-2 text-[11px] text-slate-400">
      <span className="mt-0.5 text-emerald-300">{icon}</span>
      {text}
    </div>
  );
}

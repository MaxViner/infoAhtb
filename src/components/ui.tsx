import type { ReactNode } from "react";

export function Card({
  children,
  className = ""
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`card ${className}`}>{children}</div>;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  className = ""
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-start justify-between gap-3 ${className}`}>
      <div className="min-w-0">
        {eyebrow ? <p className="label mb-1">{eyebrow}</p> : null}
        <h2 className="text-[16px] font-semibold tracking-tight text-white md:text-[18px]">{title}</h2>
        {description ? <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-slate-400">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  label,
  value,
  unit,
  hint,
  icon,
  accent = "mint",
  trend
}: {
  label: string;
  value: string;
  unit?: string;
  hint?: string;
  icon?: ReactNode;
  accent?: "mint" | "cyan" | "amber" | "violet";
  trend?: string;
}) {
  const accents: Record<string, string> = {
    mint: "text-emerald-300 border-emerald-300/20 bg-emerald-300/10",
    cyan: "text-cyan-300 border-cyan-300/20 bg-cyan-300/10",
    amber: "text-amber-300 border-amber-300/20 bg-amber-300/10",
    violet: "text-violet-300 border-violet-300/20 bg-violet-300/10"
  };
  return (
    <div className="card card-hover p-4 md:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="label">{label}</p>
        {icon ? <span className={`flex h-8 w-8 items-center justify-center rounded-lg border ${accents[accent]}`}>{icon}</span> : null}
      </div>
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="text-[26px] font-semibold tracking-tight text-white md:text-[30px]">{value}</span>
        {unit ? <span className="text-[12px] text-slate-400">{unit}</span> : null}
      </div>
      <div className="mt-1.5 flex items-center gap-2 text-[11.5px] text-slate-500">
        {trend ? <span className="font-semibold text-emerald-300">{trend}</span> : null}
        {hint ? <span>{hint}</span> : null}
      </div>
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className = ""
}: {
  children: ReactNode;
  tone?: "neutral" | "mint" | "cyan" | "amber" | "rose" | "violet";
  className?: string;
}) {
  const tones: Record<string, string> = {
    neutral: "border-white/10 bg-white/5 text-slate-300",
    mint: "border-emerald-300/25 bg-emerald-300/10 text-emerald-200",
    cyan: "border-cyan-300/25 bg-cyan-300/10 text-cyan-200",
    amber: "border-amber-300/25 bg-amber-300/10 text-amber-200",
    rose: "border-rose-300/25 bg-rose-300/10 text-rose-200",
    violet: "border-violet-300/25 bg-violet-300/10 text-violet-200"
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function ScoreRing({
  score,
  size = 74,
  label
}: {
  score: number;
  size?: number;
  label?: string;
}) {
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(100, Math.max(0, score)) / 100);
  const color = score >= 75 ? "#33e0a1" : score >= 60 ? "#35d6ec" : score >= 45 ? "#f5b84b" : "#94a3b8";
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="rgba(148,163,184,0.16)" strokeWidth="6" fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute flex flex-col items-center">
        <span className="text-[16px] font-semibold leading-none text-white">{Math.round(score)}</span>
        {label ? <span className="mt-0.5 text-[8.5px] uppercase tracking-wider text-slate-500">{label}</span> : null}
      </span>
    </div>
  );
}

export function Progress({
  value,
  color = "#33e0a1",
  height = 6
}: {
  value: number;
  color?: string;
  height?: number;
}) {
  return (
    <div className="w-full overflow-hidden rounded-full bg-white/10" style={{ height }}>
      <div
        className="h-full rounded-full transition-all"
        style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color }}
      />
    </div>
  );
}

export function InfoNote({
  children,
  tone = "neutral"
}: {
  children: ReactNode;
  tone?: "neutral" | "mint" | "amber";
}) {
  const tones: Record<string, string> = {
    neutral: "border-white/10 bg-white/[0.03] text-slate-400",
    mint: "border-emerald-300/20 bg-emerald-300/[0.06] text-emerald-100/80",
    amber: "border-amber-300/20 bg-amber-300/[0.06] text-amber-100/80"
  };
  return <div className={`rounded-xl border px-3.5 py-3 text-[12px] leading-relaxed ${tones[tone]}`}>{children}</div>;
}

export function ExportLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="btn text-[12px]" download>
      {children}
    </a>
  );
}

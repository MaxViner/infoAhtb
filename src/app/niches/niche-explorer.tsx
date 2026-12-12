"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Filter, SlidersHorizontal, Sparkles } from "lucide-react";
import { Badge, ScoreRing } from "@/components/ui";
import { formatNumber } from "@/lib/analytics";
import type { NicheView } from "@/lib/repo";

export function NicheExplorer({ niches }: { niches: NicheView[] }) {
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<"opportunity" | "potential" | "demand" | "competition">("opportunity");
  const categories = useMemo(() => [...new Set(niches.map((niche) => niche.category))], [niches]);

  const filtered = useMemo(() => {
    return niches
      .filter((niche) => !category || niche.category === category)
      .sort((a, b) => {
        if (sort === "potential") return b.potential - a.potential;
        if (sort === "demand") return b.demand - a.demand;
        if (sort === "competition") return a.competition - b.competition;
        return b.opportunity - a.opportunity;
      });
  }, [niches, category, sort]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
          <Filter size={13} /> Фильтр:
        </div>
        <button
          className={`badge transition ${category === "" ? "border-emerald-300/30 bg-emerald-300/10 text-emerald-200" : "text-slate-400 hover:text-white"}`}
          onClick={() => setCategory("")}
        >
          Все · {niches.length}
        </button>
        {categories.map((item) => (
          <button
            key={item}
            className={`badge transition ${category === item ? "border-emerald-300/30 bg-emerald-300/10 text-emerald-200" : "text-slate-400 hover:text-white"}`}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-1 rounded-xl border border-white/10 bg-black/20 p-1">
          <SlidersHorizontal size={12} className="ml-1.5 text-slate-500" />
          {(
            [
              ["opportunity", "Score"],
              ["potential", "Потенциал"],
              ["demand", "Спрос"],
              ["competition", "Низкая конкур."]
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              className={`rounded-lg px-2.5 py-1.5 text-[10.5px] transition ${sort === value ? "bg-white/10 text-white" : "text-slate-400 hover:text-white"}`}
              onClick={() => setSort(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((niche, index) => (
          <Link
            key={niche.id}
            href={`/niches/${niche.id}`}
            className="card card-hover group relative overflow-hidden p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-slate-500">#{index + 1} · {niche.category}</span>
                  <Badge tone={niche.confidence === "high" ? "mint" : niche.confidence === "medium" ? "cyan" : "amber"} className="px-1.5 py-0.5 text-[9px]">
                    {niche.confidence === "high" ? "высокая уверенность" : niche.confidence === "medium" ? "средняя" : "гипотеза"}
                  </Badge>
                </div>
                <h3 className="mt-1.5 text-[14px] font-semibold leading-snug text-white group-hover:text-emerald-100">{niche.name}</h3>
              </div>
              <ScoreRing score={niche.opportunity} size={64} label="score" />
            </div>

            <p className="mt-2.5 line-clamp-3 text-[11.5px] leading-relaxed text-slate-400">{niche.summary}</p>

            <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
              <Metric label="спрос" value={niche.demand} tone="text-emerald-300" />
              <Metric label="конкур." value={niche.competition} tone="text-rose-300" />
              <Metric label="маржа" value={niche.margin} tone="text-cyan-300" />
            </div>

            <div className="mt-3 flex items-end justify-between border-t border-white/8 pt-2.5">
              <div>
                <p className="text-[9px] uppercase tracking-wider text-slate-500">потенциал</p>
                <p className="text-[13px] font-semibold text-emerald-300">{formatNumber(niche.potential)} ₽/мес</p>
              </div>
              <div className="text-right">
                <p className="text-[9px] uppercase tracking-wider text-slate-500">окупаемость</p>
                <p className="text-[11px] text-slate-300">{niche.payback}</p>
              </div>
              <ArrowUpRight size={14} className="text-slate-600 group-hover:text-emerald-300" />
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-[12px] text-slate-500">В этой категории пока нет ниш.</div>
      ) : null}

      <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3 text-[11.5px] text-slate-400">
        <span className="flex items-center gap-1.5"><Sparkles size={12} className="text-emerald-300" /> Score пересчитывается при изменении весов и данных.</span>
        <Link href="/methodology" className="flex items-center gap-1 font-semibold text-emerald-300">
          Формула <ArrowRight size={12} />
        </Link>
      </div>
    </div>
  );
}

function Metric({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="rounded-lg bg-white/[0.04] py-1.5">
      <p className={`text-[13px] font-semibold ${tone}`}>{Math.round(value)}</p>
      <p className="text-[8.5px] uppercase tracking-wider text-slate-500">{label}</p>
    </div>
  );
}

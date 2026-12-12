"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis
} from "recharts";

const AXIS = "#7d8ea6";
const GRID = "rgba(148,163,184,0.12)";

type TipPayload = {
  name?: string;
  value?: number | string;
  color?: string;
  payload?: Record<string, unknown>;
};

function ChartTip({
  active,
  payload,
  label,
  suffix = ""
}: {
  active?: boolean;
  payload?: TipPayload[];
  label?: string | number;
  suffix?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/15 bg-[#0b121d]/95 px-3 py-2 shadow-2xl backdrop-blur">
      {label !== undefined ? <p className="mb-1.5 text-[11px] font-semibold text-slate-300">{label}</p> : null}
      <div className="space-y-1">
        {payload.slice(0, 8).map((entry, index) => (
          <div key={`${entry.name}-${index}`} className="flex items-center justify-between gap-4 text-[11.5px]">
            <span className="flex items-center gap-1.5 text-slate-400">
              <span className="h-2 w-2 rounded-full" style={{ background: entry.color }} />
              {entry.name}
            </span>
            <span className="font-semibold text-white">
              {typeof entry.value === "number"
                ? new Intl.NumberFormat("ru-RU").format(Math.round(entry.value))
                : entry.value}
              {suffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DemandChart({
  data,
  clusters
}: {
  data: Record<string, string | number>[];
  clusters: { key: string; color: string }[];
}) {
  return (
    <div className="h-[290px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            {clusters.map((cluster) => (
              <linearGradient key={cluster.key} id={`grad-${cluster.key.replace(/\W/g, "")}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={cluster.color} stopOpacity={0.32} />
                <stop offset="100%" stopColor={cluster.color} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="label" tick={{ fill: AXIS, fontSize: 10 }} axisLine={false} tickLine={false} minTickGap={18} />
          <YAxis tick={{ fill: AXIS, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(value: number) => `${Math.round(value / 1000)}k`} />
          <Tooltip content={<ChartTip />} cursor={{ stroke: "rgba(255,255,255,0.15)" }} />
          <Legend
            verticalAlign="top"
            height={32}
            formatter={(value: string) => <span style={{ color: "#8ea0b8", fontSize: 11 }}>{value}</span>}
            iconType="circle"
            iconSize={7}
          />
          {clusters.map((cluster) => (
            <Area
              key={cluster.key}
              type="monotone"
              dataKey={cluster.key}
              name={cluster.key}
              stroke={cluster.color}
              strokeWidth={1.8}
              fill={`url(#grad-${cluster.key.replace(/\W/g, "")})`}
              dot={false}
              activeDot={{ r: 3 }}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ClusterBars({
  data
}: {
  data: { short: string; volume: number; growth: number; color: string }[];
}) {
  return (
    <div className="h-[330px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={GRID} horizontal={false} />
          <XAxis type="number" tick={{ fill: AXIS, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(value: number) => `${Math.round(value / 1000)}k`} />
          <YAxis type="category" dataKey="short" width={92} tick={{ fill: "#b6c2d4", fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip content={<ChartTip suffix=" / мес" />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
          <Bar dataKey="volume" name="Запросы" radius={[0, 5, 5, 0]} barSize={13}>
            {data.map((entry) => (
              <Cell key={entry.short} fill={entry.color} fillOpacity={0.82} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function InterestRadar({
  data
}: {
  data: { zone: string; demand: number }[];
}) {
  return (
    <div className="h-[330px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="72%">
          <PolarGrid stroke="rgba(148,163,184,0.16)" />
          <PolarAngleAxis dataKey="zone" tick={{ fill: "#93a4bb", fontSize: 9.5 }} />
          <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#5f7088", fontSize: 8 }} axisLine={false} />
          <Radar name="Спрос" dataKey="demand" stroke="#33e0a1" fill="#33e0a1" fillOpacity={0.28} strokeWidth={1.6} />
          <Tooltip content={<ChartTip />} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function NicheMatrix({
  data
}: {
  data: {
    name: string;
    competition: number;
    demand: number;
    potential: number;
    opportunity: number;
    color: string;
  }[];
}) {
  return (
    <div className="h-[340px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 10, right: 14, bottom: 18, left: -8 }}>
          <CartesianGrid stroke={GRID} />
          <XAxis
            type="number"
            dataKey="competition"
            name="Конкуренция"
            domain={[0, 100]}
            tick={{ fill: AXIS, fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            label={{ value: "Конкуренция →", position: "insideBottom", offset: -8, fill: AXIS, fontSize: 10 }}
          />
          <YAxis
            type="number"
            dataKey="demand"
            name="Спрос"
            domain={[0, 100]}
            tick={{ fill: AXIS, fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            label={{ value: "Спрос →", angle: -90, position: "insideLeft", fill: AXIS, fontSize: 10 }}
          />
          <ZAxis type="number" dataKey="potential" range={[80, 520]} />
          <ReferenceLine x={50} stroke="rgba(148,163,184,0.25)" strokeDasharray="4 4" />
          <ReferenceLine y={65} stroke="rgba(148,163,184,0.25)" strokeDasharray="4 4" />
          <Tooltip
            cursor={{ strokeDasharray: "4 4" }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const point = payload[0]?.payload as
                | { name: string; demand: number; competition: number; potential: number; opportunity: number }
                | undefined;
              if (!point) return null;
              return (
                <div className="max-w-[260px] rounded-xl border border-white/15 bg-[#0b121d]/95 px-3 py-2 shadow-2xl">
                  <p className="text-[12px] font-semibold text-white">{point.name}</p>
                  <p className="mt-1 text-[11px] text-slate-400">Спрос: {point.demand} · Конкуренция: {point.competition}</p>
                  <p className="text-[11px] text-emerald-300">Потенциал: {new Intl.NumberFormat("ru-RU").format(point.potential)} ₽/мес</p>
                  <p className="text-[11px] text-cyan-300">Score: {point.opportunity}/100</p>
                </div>
              );
            }}
          />
          <Scatter data={data} name="Ниши">
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} fillOpacity={0.78} stroke={entry.color} />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ChannelDonut({ data }: { data: { name: string; share: number }[] }) {
  const colors = ["#33e0a1", "#35d6ec", "#f5b84b", "#a78bfa", "#fb7185", "#60a5fa"];
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="share" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={3} stroke="none">
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          <Tooltip content={<ChartTip suffix="%" />} />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            iconSize={7}
            formatter={(value: string) => <span style={{ color: "#93a4bb", fontSize: 10.5 }}>{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AgeBars({ data }: { data: { group: string; share: number }[] }) {
  return (
    <div className="h-[220px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="group" tick={{ fill: AXIS, fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: AXIS, fontSize: 10 }} axisLine={false} tickLine={false} unit="%" />
          <Tooltip content={<ChartTip suffix="%" />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
          <Bar dataKey="share" name="Доля" fill="#35d6ec" radius={[5, 5, 0, 0]} barSize={26} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SeasonalityLines({
  data
}: {
  data: { month: string; tourism: number; home: number; food: number; business: number }[];
}) {
  const lines = [
    { key: "tourism", name: "Туризм", color: "#2dd4bf" },
    { key: "home", name: "Дом и ремонт", color: "#f97316" },
    { key: "food", name: "Еда", color: "#fb7185" },
    { key: "business", name: "Бизнес-услуги", color: "#e879f9" }
  ] as const;
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 10, left: -14, bottom: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="month" tick={{ fill: AXIS, fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: AXIS, fontSize: 10 }} axisLine={false} tickLine={false} domain={[0.4, 2]} tickFormatter={(v: number) => `${v}×`} />
          <Tooltip content={<ChartTip />} />
          <Legend iconType="circle" iconSize={7} formatter={(value: string) => <span style={{ color: "#8ea0b8", fontSize: 10.5 }}>{value}</span>} />
          {lines.map((line) => (
            <Line key={line.key} type="monotone" dataKey={line.key} name={line.name} stroke={line.color} strokeWidth={1.8} dot={false} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

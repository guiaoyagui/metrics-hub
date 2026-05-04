import { useMemo, useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DAILY_SERIES, formatCompact, formatUsd } from "../../utils/mockData";
import { cn } from "../../utils/cn";

const METRIC_LABEL = { profit: "Lucro", ftds: "FTDs", registrations: "Registros" };
const RANGE_LABEL = { "7": "1S", "14": "2S", "30": "1M" };

export function EvolutionChart() {
  const [metric, setMetric] = useState("profit");
  const [range, setRange] = useState("30");

  const data = useMemo(() => {
    const slice = DAILY_SERIES.slice(-Number(range));
    return slice.map((d) => ({
      date: d.date,
      label: new Date(d.date).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }),
      value: d[metric],
    }));
  }, [metric, range]);

  const isMoney = metric === "profit";
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground">Evolução Diária</h3>
          <p className="text-xs text-muted-foreground">
            Total no período:{" "}
            <span className="font-semibold text-foreground">
              {isMoney ? formatUsd(total) : formatCompact(total)}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-full border border-border bg-background p-0.5">
            {Object.keys(METRIC_LABEL).map((m) => (
              <button key={m} type="button" onClick={() => setMetric(m)}
                className={cn("rounded-full px-3 py-1 text-xs font-medium transition-colors",
                  metric === m ? "bg-gradient-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
                {METRIC_LABEL[m]}
              </button>
            ))}
          </div>
          <div className="flex rounded-full border border-border bg-background p-0.5">
            {Object.keys(RANGE_LABEL).map((r) => (
              <button key={r} type="button" onClick={() => setRange(r)}
                className={cn("rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
                  range === r ? "bg-foreground/10 text-foreground" : "text-muted-foreground hover:text-foreground")}>
                {RANGE_LABEL[r]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="oklch(0.62 0.22 22)" stopOpacity={0.55} />
                <stop offset="100%" stopColor="oklch(0.62 0.22 22)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="label" stroke="oklch(0.55 0.01 0)" fontSize={11} tickLine={false} axisLine={false} minTickGap={24} />
            <YAxis stroke="oklch(0.55 0.01 0)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => formatCompact(v)} />
            <Tooltip
              cursor={{ stroke: "oklch(0.62 0.22 22)", strokeWidth: 1, strokeDasharray: "4 4" }}
              contentStyle={{ background: "oklch(0.18 0.005 0)", border: "1px solid oklch(1 0 0 / 0.1)", borderRadius: 12, fontSize: 12, color: "oklch(0.97 0.005 0)" }}
              formatter={(v) => [isMoney ? formatUsd(v) : v.toLocaleString("pt-BR"), METRIC_LABEL[metric]]}
              labelStyle={{ color: "oklch(0.7 0.01 0)" }}
            />
            <Area type="monotone" dataKey="value" stroke="oklch(0.65 0.23 22)" strokeWidth={2.5} fill="url(#profitGradient)"
              activeDot={{ r: 5, fill: "oklch(0.65 0.23 22)", stroke: "white", strokeWidth: 2 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

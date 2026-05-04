import { Eye } from "lucide-react";
import { Line, LineChart, ResponsiveContainer } from "recharts";
import { WATCHLIST, formatUsd } from "../../utils/mockData";
import { cn } from "../../utils/cn";

export function WatchlistPanel() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <Eye className="h-3.5 w-3.5" />
        </div>
        <h3 className="text-sm font-semibold text-foreground">Watchlist</h3>
      </div>
      <ul className="space-y-2">
        {WATCHLIST.map((a) => {
          const data = a.sparkline.map((v, i) => ({ i, v }));
          const positive = a.changePct >= 0;
          return (
            <li key={a.id} className="flex items-center gap-3 rounded-xl bg-background/40 px-3 py-2.5">
              <div className="flex flex-1 flex-col leading-tight">
                <span className="text-sm font-semibold text-foreground">{a.name}</span>
                <span className="text-[11px] text-muted-foreground">{a.country} · {a.dealType}</span>
              </div>
              <div className="h-8 w-20">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data}>
                    <Line type="monotone" dataKey="v"
                      stroke={positive ? "oklch(0.7 0.16 155)" : "oklch(0.62 0.22 22)"}
                      strokeWidth={1.8} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="flex w-20 flex-col items-end leading-tight">
                <span className="text-xs font-bold text-foreground">{formatUsd(a.profitUsd)}</span>
                <span className={cn("text-[10px] font-semibold", positive ? "text-success" : "text-destructive")}>
                  {positive ? "+" : ""}{a.changePct.toFixed(1)}%
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

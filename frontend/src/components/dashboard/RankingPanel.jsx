import { useState } from "react";
import { Crown, Sparkles } from "lucide-react";
import { TOP_WHALES, NEW_TALENTS, formatUsd } from "../../utils/mockData";
import { cn } from "../../utils/cn";

export function RankingPanel() {
  const [tab, setTab] = useState("whales");
  const list = tab === "whales" ? TOP_WHALES : NEW_TALENTS;

  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setTab("whales")}
          className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
            tab === "whales" ? "bg-gradient-primary text-primary-foreground" : "bg-background text-muted-foreground hover:text-foreground")}>
          <Crown className="h-3.5 w-3.5" /> Baleias (Top Lucro)
        </button>
        <button type="button" onClick={() => setTab("talents")}
          className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
            tab === "talents" ? "bg-foreground/10 text-foreground" : "bg-background text-muted-foreground hover:text-foreground")}>
          <Sparkles className="h-3.5 w-3.5" /> Novos Talentos
        </button>
      </div>

      <ul className="mt-4 space-y-2">
        {list.map((a, i) => (
          <li key={a.id} className="flex items-center gap-3 rounded-xl border border-transparent bg-background/40 px-3 py-2.5 transition-colors hover:border-primary/30">
            <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
              i === 0 ? "bg-gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
              {i + 1}
            </span>
            <div className="flex flex-1 flex-col leading-tight">
              <span className="text-sm font-semibold text-foreground">{a.name}</span>
              <span className="text-[11px] text-muted-foreground">{a.ftds} FTDs · {a.country}</span>
            </div>
            <div className="flex flex-col items-end leading-tight">
              <span className="text-sm font-bold text-success">{formatUsd(a.profitUsd)}</span>
              <span className={cn("text-[10px] font-medium", a.changePct >= 0 ? "text-success" : "text-destructive")}>
                {a.changePct >= 0 ? "+" : ""}{a.changePct.toFixed(1)}%
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

import { TrendingDown, TrendingUp } from "lucide-react";
import { TOP_WHALES, formatUsd } from "../../utils/mockData";
import { cn } from "../../utils/cn";

// 1. Altere aqui para receber a prop { onSeeAll }
export function MiniPortfolio({ onSeeAll }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Top Afiliados</h3>
          <p className="text-[11px] text-muted-foreground">Maiores geradores de lucro neste período</p>
        </div>
        
        {/* 2. Adicione o onClick={onSeeAll} aqui no botão */}
        <button 
          type="button" 
          onClick={onSeeAll}
          className="text-xs font-medium text-primary hover:text-primary-glow transition-colors"
        >
          Ver todos →
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {TOP_WHALES.map((a) => {
          const positive = a.changePct >= 0;
          const initials = a.name.split(" ").map((p) => p[0]).slice(0, 2).join("");
          return (
            <div key={a.id} className="group rounded-xl border border-border bg-background/50 p-3 transition-colors hover:border-primary/40">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary text-xs font-bold text-primary-foreground">
                  {initials}
                </div>
                <div className="flex min-w-0 flex-col leading-tight">
                  <span className="truncate text-xs font-semibold text-foreground">{a.name}</span>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{a.country}</span>
                </div>
              </div>
              <div className="mt-3 flex items-end justify-between">
                <span className="text-sm font-bold text-foreground">{formatUsd(a.profitUsd)}</span>
                <span className={cn("inline-flex items-center gap-0.5 text-[10px] font-semibold", positive ? "text-success" : "text-destructive")}>
                  {positive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                  {Math.abs(a.changePct).toFixed(1)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
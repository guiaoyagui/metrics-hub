import { useMemo, useState } from "react";
import { Crown, Sparkles, Calendar } from "lucide-react";
import { formatUsd, formatCompact } from "../../utils/mockData";
import { cn } from "../../utils/cn";

// METRIC_CONFIG define como os dados das planilhas serão exibidos no ranking
const METRIC_CONFIG = {
  GGR: { label: "Top GGR", icon: Crown, key: "GGR", suffix: "Faturamento" },
  FTDs: { label: "Top FTDs", icon: Sparkles, key: "FTDs", suffix: "Conversão" },
};

export function RankingPanel({ data: rows = [] }) {
  const [tab, setTab] = useState("GGR");

  // Ordenamos os meses pelo valor da métrica selecionada (GGR ou FTDs)
  const rankedMonths = useMemo(() => {
    // Filtramos apenas meses que já possuem dados (valor > 0)
    return [...rows]
      .filter(m => (Number(m[tab]) || 0) > 0)
      .sort((a, b) => (Number(b[tab]) || 0) - (Number(a[tab]) || 0));
  }, [rows, tab]);

  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {Object.keys(METRIC_CONFIG).map((key) => {
            const Icon = METRIC_CONFIG[key].icon;
            const isActive = tab === key;
            return (
              <button 
                key={key} 
                type="button" 
                onClick={() => setTab(key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                  isActive 
                    ? "bg-gradient-primary text-primary-foreground" 
                    : "bg-background text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-3.5 w-3.5" /> {METRIC_CONFIG[key].label}
              </button>
            );
          })}
        </div>
      </div>

      <ul className="mt-4 space-y-2">
        {rankedMonths.length > 0 ? (
          rankedMonths.map((m, i) => {
            const val = Number(m[tab]) || 0;
            const isMoney = tab === "GGR";
            
            return (
              <li 
                key={m.month} 
                className="flex items-center gap-3 rounded-xl border border-transparent bg-background/40 px-3 py-2.5 transition-colors hover:border-primary/30"
              >
                {/* Posição no Ranking */}
                <span className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold",
                  i === 0 ? "bg-gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                )}>
                  {i + 1}º
                </span>

                {/* Informações do Mês[cite: 1, 2] */}
                <div className="flex flex-1 flex-col leading-tight">
                  <span className="text-sm font-semibold text-foreground">{m.month}</span>
                  <span className="text-[11px] text-muted-foreground">
                    Performance de {METRIC_CONFIG[tab].suffix}
                  </span>
                </div>

                {/* Valores Reais das Planilhas */}
                <div className="flex flex-col items-end leading-tight">
                  <span className="text-sm font-bold text-success">
                    {isMoney ? formatUsd(val) : formatCompact(val)}
                  </span>
                  <span className="text-[10px] font-medium text-muted-foreground">
                    {tab === "GGR" ? `${m.FTDs} FTDs` : "Novos Dep."}
                  </span>
                </div>
              </li>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center py-8 opacity-40">
            <Calendar className="h-8 w-8 mb-2" />
            <p className="text-xs">Nenhum dado para este ano</p>
          </div>
        )}
      </ul>
    </div>
  );
}
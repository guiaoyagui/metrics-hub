import { cn } from "../../utils/cn";

export function KpiCard({ title, value, delta, trend, icon: Icon, comparisonLabel }) {
  return (
    <div className="bg-[#1a1a1a] p-6 rounded-2xl border border-white/5 flex flex-col gap-4">
      {/* HEADER: Título e Ícone */}
      <div className="flex items-center justify-between">
        <span className="text-sm[10px] font-bold text-muted-foreground uppercase tracking-widest">
          {title}
        </span>
        <div className="p-1 rounded-lg bg-emerald-400/5">
          {Icon && <Icon className="h-4 w-4 text-white/40" />}
        </div>
      </div>
      
      {/* CONTEÚDO: Valor e Variação */}
      <div>
        <div className="text-2xl font-bold text-white tracking-tight">
          {value}
        </div>
        
        <div className="flex items-center gap-2 mt-2">
          <span className={cn(
            "text-[10px] font-black flex items-center gap-1",
            trend === 'up' ? 'text-emerald-400' : 'text-red-400'
          )}>
            {trend === 'up' ? '▲' : '▼'} {delta}%
          </span>
          
          <span className="text-white/20 text-[10px] uppercase font-bold">
            {comparisonLabel || "vs ano anterior"}
          </span>
        </div>
      </div>
    </div>
  );
}
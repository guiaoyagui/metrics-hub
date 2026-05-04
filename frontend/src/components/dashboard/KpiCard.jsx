import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "../../utils/cn";

export function KpiCard({ label, value, delta, icon: Icon, highlight }) {
  const positive = (delta ?? 0) >= 0;
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-border bg-surface p-5 transition-all hover:border-primary/40 hover:shadow-card",
        highlight && "border-primary/30 shadow-glow",
      )}
    >
      {highlight && (
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-primary/15 blur-3xl" />
      )}
      <div className="relative flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
          <span className={cn("text-3xl font-bold tracking-tight", highlight ? "text-gradient-primary" : "text-foreground")}>
            {value}
          </span>
        </div>
        <div className={cn(
          "flex h-10 w-10 items-center justify-center rounded-xl",
          highlight ? "bg-gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground",
        )}>
          {Icon && <Icon className="h-5 w-5" />}
        </div>
      </div>
      {typeof delta === "number" && (
        <div className="relative mt-4 flex items-center gap-1.5">
          <span className={cn(
            "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold",
            positive ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive",
          )}>
            {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {Math.abs(delta).toFixed(1)}%
          </span>
          <span className="text-xs text-muted-foreground">vs. período anterior</span>
        </div>
      )}
    </div>
  );
}

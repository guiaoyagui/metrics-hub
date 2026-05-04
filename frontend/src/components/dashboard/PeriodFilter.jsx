import { useState } from "react";
import { cn } from "../../utils/cn";

const PRESETS = [
  { id: "today", label: "Hoje" },
  { id: "7d", label: "7D" },
  { id: "30d", label: "30D" },
  { id: "month", label: "Mês" },
];

export function PeriodFilter() {
  const [active, setActive] = useState("month");
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-border bg-surface p-1">
      {PRESETS.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => setActive(p.id)}
          className={cn(
            "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
            active === p.id ? "bg-gradient-primary text-primary-foreground shadow-glow" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}

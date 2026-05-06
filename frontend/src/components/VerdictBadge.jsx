// src/components/VerdictBadge.jsx
import { cn } from "../utils/cn";

export default function VerdictBadge({ verdict }) {
  // Define as cores baseadas no veredito
  const colors = {
    "Bom": "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    "Regular": "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    "Ruim": "bg-red-500/10 text-red-400 border-red-500/20",
    "Excelente": "bg-blue-500/10 text-blue-400 border-blue-500/20"
  };

  // Se vier um veredito desconhecido, usa um tom neutro
  const defaultColor = "bg-white/5 text-white/40 border-white/10";
  const badgeColor = colors[verdict] || defaultColor;

  return (
    <span className={cn(
      "px-2.5 py-1 rounded-md border text-[10px] font-bold uppercase tracking-widest flex items-center gap-1",
      badgeColor
    )}>
      {verdict || "Analisando"}
    </span>
  );
}
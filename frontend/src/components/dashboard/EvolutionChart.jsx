import { useMemo } from "react";
import { 
  ResponsiveContainer, 
  LineChart, Line, 
  BarChart, Bar, 
  XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend 
} from "recharts";

export function EvolutionChart({ 
  data = [], 
  selectedYears = [2026], 
  metric = "FTDs", 
  mode = "single", 
  splitMetrics = [], // Nova prop para o modo "categories"
  type = "line" 
}) {
  const months = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  
  const yearConfigs = {
    2023: { color: "#10b981" },
    2024: { color: "#3b82f6" },
    2025: { color: "#f59e0b" },
    2026: { color: "#f87171" },
  };

  // Cores personalizadas para as categorias
  const categoryConfigs = {
    "Cassino": { color: "#8b5cf6" }, // Roxo
    "Esporte": { color: "#10b981" }, // Verde
    "Híbrido": { color: "#f59e0b" }, // Amarelo
  };

  const currencyFmt = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0 
  });

  const isCurrencyMetric = ["Depósitos", "Retiradas", "GGR", "NGR", "MediaFTD"].includes(metric);

  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];

    return months.map((month) => {
      const entry = { name: month };
      
      if (mode === "comparison") {
        selectedYears.forEach(year => {
          const row = data.find(r => r.Mês === month && parseInt(r.Ano) === year);
          if (metric === "MediaFTD") {
             entry[year] = (row && row.FTDs > 0) ? Number((row.Depósitos / row.FTDs).toFixed(2)) : null;
          } else {
             entry[year] = row ? Number(row[metric]) : null;
          }
        });
      } else if (mode === "categories") {
        // MODO NOVO: Puxa várias categorias para um único ano (o mais recente selecionado)
        const targetYear = selectedYears[selectedYears.length - 1];
        const row = data.find(r => r.Mês === month && parseInt(r.Ano) === targetYear);
        
        splitMetrics.forEach(cat => {
          // Garante que se não tiver dados na planilha, fica 0 para não quebrar o gráfico
          entry[cat] = row ? Number(row[cat] || 0) : null; 
        });
      } else {
        const targetYear = selectedYears[selectedYears.length - 1];
        const row = data.find(r => r.Mês === month && parseInt(r.Ano) === targetYear);
        entry.value = row ? Number(row[metric]) : 0;
      }
      
      return entry;
    });
  }, [data, selectedYears, metric, mode, splitMetrics]);

  if (chartData.length === 0) {
    return <div className="h-full flex items-center justify-center text-white/10 uppercase text-[10px] tracking-widest">Aguardando dados...</div>;
  }

  const ChartComponent = type === "bar" ? BarChart : LineChart;

  // Custom Legend Component para manter o design limpo
  const CustomLegend = ({ payload }) => (
    <div className="flex justify-start gap-4 mt-6 ml-4">
      {payload.map((entry, index) => (
        <div key={`item-${index}`} className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-[11px] font-bold text-white/60 uppercase">{entry.value}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="w-full h-full min-h-[250px] pb-6" style={{ minWidth: 0, minHeight: 0 }}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
        <ChartComponent data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
          <XAxis dataKey="name" stroke="#ffffff30" fontSize={11} tickLine={false} axisLine={false} dy={10} />
          <YAxis 
            stroke="#ffffff30" 
            fontSize={11} 
            tickLine={false} 
            axisLine={false} 
            tickFormatter={(value) => {
              const formatted = value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value;
              return isCurrencyMetric ? `$${formatted}` : formatted;
            }}
          />
          <Tooltip 
            contentStyle={{ background: '#0d1117', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '12px', color: '#fff' }}
            formatter={(value) => [isCurrencyMetric ? currencyFmt.format(value) : value.toLocaleString('pt-BR'), ""]}
            cursor={{ fill: '#ffffff05' }}
          />
          
          {mode === "comparison" && (
            <>
              <Legend verticalAlign="bottom" height={40} content={<CustomLegend />} />
              {selectedYears.map((year) => (
                type === "bar" ? (
                  <Bar key={year} dataKey={year} fill={yearConfigs[year]?.color || "#fff"} radius={[4, 4, 0, 0]} barSize={selectedYears.length > 2 ? 8 : 12} />
                ) : (
                  <Line key={year} type="monotone" dataKey={year} stroke={yearConfigs[year]?.color || "#fff"} strokeWidth={year === 2026 ? 4 : 2} dot={{ r: 3, fill: yearConfigs[year]?.color || "#fff", strokeWidth: 0 }} activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }} connectNulls />
                )
              ))}
            </>
          )}

          {mode === "categories" && (
            <>
              <Legend verticalAlign="bottom" height={40} content={<CustomLegend />} />
              {splitMetrics.map((cat) => (
                type === "bar" ? (
                  <Bar key={cat} dataKey={cat} fill={categoryConfigs[cat]?.color || "#3b82f6"} radius={[4, 4, 0, 0]} barSize={12} />
                ) : (
                  <Line key={cat} type="monotone" dataKey={cat} stroke={categoryConfigs[cat]?.color || "#3b82f6"} strokeWidth={3} dot={{ r: 3, strokeWidth: 0 }} activeDot={{ r: 5, strokeWidth: 2 }} connectNulls />
                )
              ))}
            </>
          )}

          {mode === "single" && (
            type === "bar" ? (
              <Bar dataKey="value" fill="#f87171" radius={[4, 4, 0, 0]} barSize={20} />
            ) : (
              <Line type="monotone" dataKey="value" stroke="#f87171" strokeWidth={3} dot={{ r: 4, fill: '#f87171', strokeWidth: 0 }} />
            )
          )}
        </ChartComponent>
      </ResponsiveContainer>
    </div>
  );
}
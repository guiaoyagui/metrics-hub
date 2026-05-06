import { useState, useMemo } from "react";
import { UserPlus, Wallet, BarChart3, TrendingUp, Users } from "lucide-react";
import { KpiCard } from "../components/dashboard/KpiCard";
import { EvolutionChart } from "../components/dashboard/EvolutionChart";
import { cn } from "../utils/cn";

const TABS = [
  { id: "FTDs", label: "FTDs", icon: UserPlus },
  { id: "Depósitos", label: "Depósitos", icon: BarChart3 },
  { id: "Retiradas", label: "Retiradas", icon: Wallet },
  { id: "GGR", label: "GGR", icon: TrendingUp },
  { id: "NGR", label: "NGR", icon: TrendingUp },
  { id: "Afiliados", label: "Afiliados Ativos", icon: Users },
];

const MONTHS_LABELS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const MONTHS_FULL = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

export default function Overview({ rows = [] }) {
  const [activeSubTab, setActiveSubTab] = useState("FTDs");
  const [selectedYears, setSelectedYears] = useState([2026]);

  const toggleYear = (year) => {
    setSelectedYears(prev => 
      prev.includes(year) 
        ? (prev.length > 1 ? prev.filter(y => y !== year) : prev)
        : [...prev, year].sort()
    );
  };

  // --- LÓGICA DE CÁLCULOS DINÂMICOS ---
  const { kpis, tableData } = useMemo(() => {
    const currentRows = rows.filter(row => selectedYears.includes(parseInt(row.Ano)));
    const prevYears = selectedYears.map(y => y - 1);
    const prevRows = rows.filter(row => prevYears.includes(parseInt(row.Ano)));

    const getTotal = (data, key) => data.reduce((acc, row) => acc + (Number(row[key]) || 0), 0);

    const totalFtds = getTotal(currentRows, "FTDs");
    const totalDepositos = getTotal(currentRows, "Depósitos");
    const totalRetiradas = getTotal(currentRows, "Retiradas");
    const totalAfiliados = getTotal(currentRows, "Afiliados");
    const totalGGR = getTotal(currentRows, "GGR");

    const prevFtds = getTotal(prevRows, "FTDs");
    const prevDeps = getTotal(prevRows, "Depósitos");
    const prevRets = getTotal(prevRows, "Retiradas");
    const prevAfil = getTotal(prevRows, "Afiliados");
    const prevGGR = getTotal(prevRows, "GGR");

    const calcDelta = (curr, prev) => {
      if (prev === 0) return "0.0";
      const diff = ((curr - prev) / prev) * 100;
      return `${diff > 0 ? '+' : ''}${diff.toFixed(1)}`;
    };

    const moneyFmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

    const comparisonLabel = selectedYears.length > 1 
      ? `VS PERÍODO ANTERIOR` 
      : `VS ${selectedYears[0] - 1}`;

    const kpiCards = [
      {
        title: "FTDS TOTAL",
        value: totalFtds.toLocaleString('pt-BR'),
        icon: UserPlus,
        delta: calcDelta(totalFtds, prevFtds),
        comparisonLabel, 
        trend: totalFtds >= prevFtds ? "up" : "down"
      },
      {
        title: "FTD RECEITA",
        value: moneyFmt.format(totalGGR),
        icon: TrendingUp,
        delta: calcDelta(totalGGR, prevGGR),
        comparisonLabel,
        trend: totalGGR >= prevGGR ? "up" : "down"
      },
      {
        title: "DEPÓSITOS",
        value: moneyFmt.format(totalDepositos),
        icon: BarChart3,
        delta: calcDelta(totalDepositos, prevDeps),
        comparisonLabel,
        trend: totalDepositos >= prevDeps ? "up" : "down"
      },
      {
        title: "RETIRADAS",
        value: moneyFmt.format(totalRetiradas),
        icon: Wallet,
        delta: calcDelta(totalRetiradas, prevRets),
        comparisonLabel,
        trend: totalRetiradas >= prevRets ? "down" : "up"
      },
      {
        title: "AFILIADOS ATIVOS",
        value: totalAfiliados.toLocaleString('pt-BR'),
        icon: Users,
        delta: calcDelta(totalAfiliados, prevAfil),
        comparisonLabel,
        trend: totalAfiliados >= prevAfil ? "up" : "down"
      }
    ];

    const tableRows = MONTHS_LABELS.map((mesLabel, idx) => {
      const getVal = (year) => rows.find(r => r.Mês === mesLabel && r.Ano === year)?.FTDs || 0;
      const latestYear = Math.max(...selectedYears);
      const yoy = getVal(latestYear - 1) > 0 
        ? (((getVal(latestYear) - getVal(latestYear - 1)) / getVal(latestYear - 1)) * 100).toFixed(1) 
        : "0.0";

      return {
        nome: MONTHS_FULL[idx],
        v23: getVal(2023),
        v24: getVal(2024),
        v25: getVal(2025),
        v26: getVal(2026),
        yoy: `${parseFloat(yoy) > 0 ? '+' : ''}${yoy}%`
      };
    });

    return { kpis: kpiCards, tableData: tableRows };
  }, [rows, selectedYears]);

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-8 animate-fade-in">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Dashboard Analítico — <span className="text-primary">Performance Geral</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-1">Dados consolidados · FTDs, Depósitos, Retiradas, Apostas e Afiliados</p>
        </div>

        <div className="flex items-center gap-2">
          {[2023, 2024, 2025, 2026].map(year => (
            <button
              key={year}
              onClick={() => toggleYear(year)}
              className={cn(
                "px-5 py-2 rounded-lg border text-xs font-bold transition-all",
                selectedYears.includes(year) 
                  ? "bg-primary border-primary text-white shadow-[0_0_15px_#10b981]" 
                  : "bg-[#0d1117] border-white/10 text-white/40 hover:text-white"
              )}
            >
              {year}
            </button>
          ))}
        </div>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpis.map((kpi, idx) => (
          <KpiCard key={idx} {...kpi} />
        ))}
      </section>

      <div className="flex items-center gap-2 border-b border-white/5 pb-0">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id)}
            className={cn(
              "flex items-center gap-2 px-8 py-4 text-sm font-medium transition-all border-b-2 relative -bottom-[1px]",
              activeSubTab === tab.id 
                ? "border-primary text-white bg-white/5 rounded-t-xl" 
                : "border-transparent text-muted-foreground hover:text-white"
            )}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-8">
        {/* Layout ABA FTDs */}
        {activeSubTab === "FTDs" && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-white/5 bg-[#141414] p-8">
              <header className="mb-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Quantidade de FTDs por mês</h3>
                <p className="text-[10px] text-muted-foreground uppercase mt-1">Comparativo anual · novos depositantes</p>
              </header>
              <div className="h-[300px] w-full">
                <EvolutionChart data={rows} selectedYears={selectedYears} metric="FTDs" mode="comparison" type="line" />
              </div>
            </div>
            <div className="rounded-2xl border border-white/5 bg-[#141414] p-8">
              <header className="mb-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Valor total de FTDs ($)</h3>
                <p className="text-[10px] text-muted-foreground uppercase mt-1">Receita gerada por primeiros depósitos</p>
              </header>
              <div className="h-[300px] w-full">
                <EvolutionChart data={rows} selectedYears={selectedYears} metric="Depósitos" mode="comparison" type="line" />
              </div>
            </div>
          </div>
        )}

        {/* Layout ABA Depósitos */}
        {activeSubTab === "Depósitos" && (
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-white/5 bg-[#141414] p-8">
                <header className="mb-6">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Quantidade de depósitos por mês</h3>
                  <p className="text-[10px] text-muted-foreground uppercase mt-1">Total de transações de depósito</p>
                </header>
                <div className="h-[300px] w-full">
                  <EvolutionChart data={rows} selectedYears={selectedYears} metric="FTDs" mode="comparison" type="bar" /> 
                </div>
              </div>
              <div className="rounded-2xl border border-white/5 bg-[#141414] p-8">
                <header className="mb-6">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Volume de depósitos ($)</h3>
                  <p className="text-[10px] text-muted-foreground uppercase mt-1">Valor total depositado por mês</p>
                </header>
                <div className="h-[300px] w-full">
                  <EvolutionChart data={rows} selectedYears={selectedYears} metric="Depósitos" mode="comparison" type="bar" />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/5 bg-[#141414] p-8">
              <header className="mb-8">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Média de depósito por FTD ($)</h3>
                <p className="text-[10px] text-muted-foreground uppercase mt-1">Ticket médio — primeiros depósitos vs redepósitos</p>
              </header>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div className="h-[250px]">
                   <p className="text-[10px] text-muted-foreground mb-4 uppercase font-bold text-center">Média FTD</p>
                   <EvolutionChart data={rows} selectedYears={selectedYears} metric="MediaFTD" mode="comparison" type="line" />
                </div>
                <div className="h-[250px]">
                   <p className="text-[10px] text-muted-foreground mb-4 uppercase font-bold text-center">Média Redepósito</p>
                   <EvolutionChart data={rows} selectedYears={selectedYears} mode="comparison" type="line" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Layout ABA Retiradas */}
        {activeSubTab === "Retiradas" && (
          <div className="rounded-2xl border border-white/5 bg-[#141414] p-8">
            <header className="mb-6">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Volume de retiradas ($)</h3>
              <p className="text-[10px] text-muted-foreground uppercase mt-1">Valor total sacado por mês · comparativo anual</p>
            </header>
            <div className="h-[400px] w-full">
              <EvolutionChart data={rows} selectedYears={selectedYears} metric="Retiradas" mode="comparison" type="bar" />
            </div>
          </div>
        )}

        {/* Layout ABA Afiliados */}
        {activeSubTab === "Afiliados" && (
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-white/5 bg-[#141414] p-8">
                <header className="mb-6">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Afiliados ativos por mês</h3>
                  <p className="text-[10px] text-muted-foreground uppercase mt-1">Comparativo anual</p>
                </header>
                <div className="h-[300px] w-full">
                  <EvolutionChart data={rows} selectedYears={selectedYears} metric="Afiliados" mode="comparison" type="line" />
                </div>
              </div>
              <div className="rounded-2xl border border-white/5 bg-[#141414] p-8">
                <header className="mb-6">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Comissão paga a afiliados</h3>
                  <p className="text-[10px] text-muted-foreground uppercase mt-1">Total acumulado por período</p>
                </header>
                <div className="h-[300px] w-full">
                  <EvolutionChart data={rows} selectedYears={selectedYears} metric="GGR" mode="comparison" type="bar" />
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-white/5 bg-[#141414] p-8">
              <header className="mb-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Afiliados por tipo — Esporte vs Cassino</h3>
                <p className="text-[10px] text-muted-foreground uppercase mt-1">Distribuição histórica por categoria</p>
              </header>
              <div className="h-[350px] w-full">
                <EvolutionChart 
  data={rows} 
  selectedYears={selectedYears} 
  mode="categories" 
  splitMetrics={["Cassino", "Esporte"]} 
  type="bar" 
/>
              </div>
            </div>
          </div>
        )}

        {/* Layout para as demais abas */}
        {activeSubTab !== "FTDs" && activeSubTab !== "Depósitos" && activeSubTab !== "Retiradas" && activeSubTab !== "Afiliados" && (
          <div className="rounded-2xl border border-white/5 bg-[#141414] p-8">
            <h3 className="text-sm font-bold text-white mb-8 uppercase tracking-wider">
              Evolução Mensal: {activeSubTab}
            </h3>
            <div className="h-[350px] w-full">
              <EvolutionChart 
                data={rows} 
                selectedYears={selectedYears} 
                metric={activeSubTab} 
                mode={selectedYears.length > 1 ? "comparison" : "single"} 
                type="line" 
              />
            </div>
          </div>
        )}
        
        {/* Tabela de Dados */}
        <div className="rounded-2xl border border-white/5 bg-[#141414] p-8">
          <header className="mb-8 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white uppercase tracking-wider">Tabela de Dados</h3>
              <p className="text-xs text-muted-foreground uppercase tracking-widest mt-1">Consolidado Mensal</p>
            </div>
            <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter">
              Filtro Ativo: {activeSubTab}
            </div>
          </header>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-separate border-spacing-y-2">
              <thead className="text-muted-foreground font-bold uppercase text-[10px] tracking-widest">
                <tr>
                  <th className="pb-4 px-4">Mês</th>
                  <th className="pb-4 px-4 text-right">Qtd 2023</th>
                  <th className="pb-4 px-4 text-right">Qtd 2024</th>
                  <th className="pb-4 px-4 text-right">Qtd 2025</th>
                  <th className="pb-4 px-4 text-right text-white border-b-2 border-primary/50">Qtd 2026</th>
                  <th className="pb-4 px-4 text-right text-primary">YoY %</th>
                </tr>
              </thead>
              <tbody className="text-white/80">
                {tableData.map((row) => (
                  <tr key={row.nome} className="bg-transparent hover:bg-white/[0.03] transition-colors group">
                    <td className="py-4 px-4 rounded-l-xl font-semibold">{row.nome}</td>
                    <td className="py-4 px-4 text-right text-white/40 italic">{row.v23.toLocaleString('pt-BR')}</td>
                    <td className="py-4 px-4 text-right text-white/40 italic">{row.v24.toLocaleString('pt-BR')}</td>
                    <td className="py-4 px-4 text-right text-white/40 italic">{row.v25.toLocaleString('pt-BR')}</td>
                    <td className="py-4 px-4 text-right text-white font-bold">{row.v26.toLocaleString('pt-BR')}</td>
                    <td className="py-4 px-4 text-right rounded-r-xl">
                      <span className={cn(
                        "px-2 py-1 rounded text-[10px] font-black",
                        parseFloat(row.yoy) >= 0 ? "bg-emerald-500/20 text-emerald-400" : "bg-primary text-white"
                      )}>
                        {row.yoy}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
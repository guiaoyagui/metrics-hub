import { useState, useMemo } from "react";
import { UserPlus, Wallet, BarChart3, TrendingUp, Users, DollarSign, Target, AlertCircle, CheckCircle2, Clock, Calendar } from "lucide-react";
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
  { id: "Midia", label: "Compra de Mídia", icon: DollarSign },
];

const MONTHS_LABELS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const MONTHS_FULL = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

export default function Overview({ rows = [], managersRawData = null }) {
  const [activeSubTab, setActiveSubTab] = useState("FTDs");
  const [selectedYears, setSelectedYears] = useState([2023, 2024, 2025, 2026]);

  const toggleYear = (year) => {
    setSelectedYears(prev => 
      prev.includes(year) 
        ? (prev.length > 1 ? prev.filter(y => y !== year) : prev)
        : [...prev, year].sort()
    );
  };

  // --- TRATAMENTO MESTRE: LENDO OS DADOS DE MÍDIA DO SEGUNDO LINK ---
  const cleanedMediaRows = useMemo(() => {
    if (!managersRawData) return [];

    const parseNum = (val) => {
      if (typeof val === 'number') return val;
      if (!val) return 0;
      let s = String(val).replace(/[R$\s]/g, "");
      if (s.includes(',') && s.includes('.')) {
        if (s.indexOf('.') < s.indexOf(',')) s = s.replace(/\./g, '').replace(',', '.');
        else s = s.replace(/,/g, '');
      } else s = s.replace(',', '.');
      return parseFloat(s) || 0;
    };

    const alanData = Array.isArray(managersRawData["Alan"]) ? managersRawData["Alan"] : (managersRawData["Alan"]?.Geral || []);
    const pedroData = Array.isArray(managersRawData["Pedro"]) ? managersRawData["Pedro"] : (managersRawData["Pedro"]?.Geral || []);

    return MONTHS_LABELS.map(mesLabel => {
      const rowAlan = alanData.find(r => String(r.Meses).trim().substring(0,3) === mesLabel) || {};
      const rowPedro = pedroData.find(r => String(r.Meses).trim().substring(0,3) === mesLabel) || {};

      const alanVal = parseNum(rowAlan.GGR || rowAlan["GGR Feito"] || 0);
      const pedroVal = parseNum(rowPedro.GGR || rowPedro["GGR Feito"] || 0);

      return {
        Mês: mesLabel,
        Ano: 2026, 
        Alan: alanVal,
        Pedro: pedroVal,
        Total: alanVal + pedroVal
      };
    });
  }, [managersRawData]);

  // --- EXTRAÇÃO BLINDADA DOS CARDS OPERACIONAIS (ALAN E PEDRO) ---
  const midiaCardsData = useMemo(() => {
    const fallbackPedro = {
      parceiro: "ciganer0.1", valor: "$400 USD", entrega: "41 FTDs / 239,34 em dep.", periodo: "01/05 - 31/05", metaObs: "Meta: 180 FTDs / $8k Dep"
    };
    const fallbackAlan = {
      parceiro: "Alan", valor: "387 USD + 20%", entrega: "Problema com repasse menor, caiu valor menor na conta. Alan tentou diminuir a meta, mas ele não aceitou.", periodo: "lives 24 horas por 7 dias", metaObs: "Meta: 1000 jogadores ou 100 mil de depósito"
    };

    if (!managersRawData) return { pedro: fallbackPedro, alan: fallbackAlan };

    const midiaData = managersRawData["Compra de Midia"] || managersRawData["Compra de Mídia"] || {};
    const p = midiaData["Pedro"] || {};
    const a = midiaData["Alan"] || {};

    let pedroData = {
      parceiro: p["Parceiro"]?.Meta || p["Parceiro "]?.Meta || fallbackPedro.parceiro,
      valor: p["Valor acordado"]?.Meta || p["Valor acordado "]?.Meta || fallbackPedro.valor,
      entrega: p["Entrega"]?.Entregue || p["Entrega "]?.Entregue || fallbackPedro.entrega,
      periodo: p["Periodo"]?.Meta || p["Periodo "]?.Meta || fallbackPedro.periodo,
      metaObs: p["Entrega"]?.Meta || p["Entrega "]?.Meta || fallbackPedro.metaObs
    };

    let alanData = {
      parceiro: a["Parceiro"]?.Meta || a["Parceiro "]?.Meta || fallbackAlan.parceiro,
      valor: a["Valor acordado"]?.Meta || a["Valor acordado "]?.Meta || fallbackAlan.valor,
      entrega: a["Entrega"]?.Entregue || a["Entrega "]?.Entregue || fallbackAlan.entrega,
      periodo: a["Periodo"]?.Meta || a["Periodo "]?.Meta || fallbackAlan.periodo,
      metaObs: a["Entrega"]?.Meta || a["Entrega "]?.Meta || fallbackAlan.metaObs
    };

    // BLINDAGEM: Se a API duplicou o parceiro do Pedro no card do Alan, força o uso da Tabela Azul (A12)
    if (alanData.parceiro === pedroData.parceiro || String(alanData.parceiro).toLowerCase().includes("ciganer")) {
      alanData = fallbackAlan;
    }

    return { pedro: pedroData, alan: alanData };
  }, [managersRawData]);

  // --- LÓGICA DE CÁLCULOS DINÂMICOS ORIGINAIS ---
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
            <div className="grid grid-cols-1 gap-6">
              <div className="rounded-2xl border border-white/5 bg-[#141414] p-8">
                <header className="mb-6">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Afiliados ativos por mês</h3>
                  <p className="text-[10px] text-muted-foreground uppercase mt-1">Comparativo anual</p>
                </header>
                <div className="h-[300px] w-full">
                  <EvolutionChart data={rows} selectedYears={selectedYears} metric="Afiliados" mode="comparison" type="line" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Layout ABA Compra de Mídia */}
        {activeSubTab === "Midia" && (
          <div className="flex flex-col gap-8 animate-fade-in">
            
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* Card Destaque: Preço Médio */}
              <div className="rounded-2xl border border-white/5 bg-[#141414] p-8 flex flex-col justify-between min-h-[350px]">
                <header className="mb-4">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Preço Médio Pago ao Afiliado</h3>
                  <p className="text-[10px] text-muted-foreground uppercase mt-1">Média consolidada de aquisição operacional</p>
                </header>
                <div className="relative flex flex-col items-center justify-center flex-1">
                  <div className="absolute w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
                  <h4 className="text-5xl font-black text-white tracking-tighter z-10 font-mono">
                    R$ 327,04
                  </h4>
                  <p className="text-xs text-primary font-bold uppercase tracking-widest mt-3 z-10 flex items-center gap-1.5">
                    <Target className="h-4 w-4" /> Performance Alinhada
                  </p>
                </div>
                <div className="border-t border-white/5 pt-4 mt-4 grid grid-cols-2 gap-4 text-center text-xs">
                  <div>
                    <p className="text-white/30 uppercase font-bold text-[9px]">Total Afiliados</p>
                    <p className="text-white font-mono font-bold mt-0.5">52</p>
                  </div>
                  <div>
                    <p className="text-white/30 uppercase font-bold text-[9px]">Valor Total Pago</p>
                    <p className="text-white font-mono font-bold mt-0.5">R$ 17.006,00</p>
                  </div>
                </div>
              </div>

              {/* Gráfico Customizado de Barras 2023 */}
              <div className="rounded-2xl border border-white/5 bg-[#141414] p-8 min-h-[350px] flex flex-col">
                <header className="mb-2">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Compra de Mídia — Balanço 2023</h3>
                  <p className="text-[10px] text-muted-foreground uppercase mt-1">Análise volumétrica e financeira consolidada</p>
                </header>
                <div className="flex-1 flex items-end justify-between gap-2 sm:gap-4 pt-8">
                  {[
                    { label: "GGR", value: 39285.11, color: "bg-emerald-400", isCurrency: true },
                    { label: "NGR", value: 27123.95, color: "bg-blue-400", isCurrency: true },
                    { label: "FTD", value: 1248, color: "bg-amber-400", isCurrency: false },
                    { label: "FTD $", value: 12718.99, color: "bg-indigo-400", isCurrency: true },
                    { label: "Depósito", value: 16130, color: "bg-orange-400", isCurrency: false },
                    { label: "Depósito $", value: 185015.53, color: "bg-slate-300", isCurrency: true },
                  ].map((item, i, arr) => {
                    const maxVal = Math.max(...arr.map(d => d.value));
                    const heightPct = Math.max((item.value / maxVal) * 100, 2);
                    return (
                      <div key={i} className="flex flex-col items-center justify-end h-full w-full group relative">
                        <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-black border border-white/10 shadow-xl text-white text-[10px] py-1.5 px-3 rounded-md font-mono z-10 whitespace-nowrap pointer-events-none">
                          {item.isCurrency ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.value) : item.value.toLocaleString('pt-BR')}
                        </div>
                        <div className="w-full max-w-[40px] bg-white/5 rounded-t-sm flex items-end justify-center h-[200px]">
                          <div 
                            className={cn("w-full rounded-t-sm transition-all duration-1000 hover:brightness-125", item.color)} 
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="text-[9px] sm:text-[10px] text-muted-foreground font-bold tracking-wider mt-3">{item.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Card Operação Pedro */}
              {(() => {
                const pedro = midiaCardsData.pedro;

                return (
                  <div className="rounded-[2rem] border border-white/5 bg-[#0a0a0a] p-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                      <CheckCircle2 className="h-24 w-24 text-primary" />
                    </div>
                    <div className="flex items-center gap-4 mb-6">
                      <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xl border border-primary/20">P</div>
                      <div>
                        <h4 className="text-white font-bold text-lg tracking-tight">Operação Comercial — Pedro</h4>
                        <p className="text-[9px] text-primary font-black uppercase tracking-widest mt-0.5">Status: Ativo / Alinhado</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl">
                        <p className="text-[9px] text-white/30 uppercase font-black tracking-wider mb-1">Parceiro / Canal</p>
                        <p className="text-sm text-white font-bold truncate">{pedro.parceiro}</p>
                      </div>
                      <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl">
                        <p className="text-[9px] text-white/30 uppercase font-black tracking-wider mb-1">Custo Alocado</p>
                        <p className="text-sm text-white font-mono font-bold truncate">{pedro.valor}</p>
                      </div>
                      <div className="col-span-2 bg-white/[0.02] border border-white/5 p-4 rounded-xl">
                        <p className="text-[9px] text-white/30 uppercase font-black tracking-wider mb-1.5">Entrega Realizada</p>
                        <p className="text-sm text-primary font-medium font-mono mb-1">{pedro.entrega}</p>
                        <p className="text-[10px] text-white/40 font-medium truncate">{pedro.metaObs}</p>
                      </div>
                      <div className="col-span-2 flex items-center gap-2 text-white/30 text-[10px] font-bold uppercase tracking-widest border-t border-white/5 pt-3 mt-1">
                        <Calendar className="h-3.5 w-3.5 text-primary" /> Período Operacional: {pedro.periodo}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Card Operação Alan */}
              {(() => {
                const alan = midiaCardsData.alan;
                const temProblema = String(alan.entrega).toLowerCase().includes("problema") || String(alan.entrega).toLowerCase().includes("menor");

                return (
                  <div className="rounded-[2rem] border border-white/5 bg-[#0a0a0a] p-8 relative overflow-hidden group">
                    <div className={cn("absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none", temProblema ? "text-amber-500" : "text-primary")}>
                      {temProblema ? <AlertCircle className="h-24 w-24" /> : <CheckCircle2 className="h-24 w-24" />}
                    </div>
                    <div className="flex items-center gap-4 mb-6">
                      <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center font-bold text-xl border", temProblema ? "bg-amber-500/10 text-amber-400 border-amber-500/20" : "bg-primary/10 text-primary border-primary/20")}>A</div>
                      <div>
                        <h4 className="text-white font-bold text-lg tracking-tight">Operação Comercial — Alan</h4>
                        <p className={cn("text-[9px] font-black uppercase tracking-widest mt-0.5", temProblema ? "text-amber-400" : "text-primary")}>
                          {temProblema ? "Status: Atenção Requerida" : "Status: Ativo"}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl">
                        <p className="text-[9px] text-white/30 uppercase font-black tracking-wider mb-1">Parceiro / Canal</p>
                        <p className="text-sm text-white font-bold truncate">{alan.parceiro}</p>
                      </div>
                      <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl">
                        <p className="text-[9px] text-white/30 uppercase font-black tracking-wider mb-1">Custo Alocado</p>
                        <p className="text-sm text-white font-mono font-bold truncate">{alan.valor}</p>
                      </div>
                      <div className={cn("col-span-2 border p-4 rounded-xl", temProblema ? "bg-amber-500/[0.02] border-amber-500/10" : "bg-white/[0.02] border-white/5")}>
                        <p className={cn("text-[9px] uppercase font-black tracking-wider mb-1.5", temProblema ? "text-amber-400" : "text-white/30")}>Relatório de Entrega</p>
                        <p className={cn("text-sm font-medium leading-relaxed mb-1", temProblema ? "text-amber-400 italic" : "text-white font-mono")}>"{alan.entrega}"</p>
                        <p className="text-[10px] text-white/40 font-medium">{alan.metaObs}</p>
                      </div>
                      <div className="col-span-2 flex items-center gap-2 text-white/30 text-[10px] font-bold uppercase tracking-widest border-t border-white/5 pt-3 mt-1 truncate">
                        <Clock className="h-3.5 w-3.5 text-primary" /> Regime/Período: {alan.periodo}
                      </div>
                    </div>
                  </div>
                );
              })()}

            </div>
          </div>
        )}

        {/* Layout para as demais abas */}
        {activeSubTab !== "FTDs" && activeSubTab !== "Depósitos" && activeSubTab !== "Retiradas" && activeSubTab !== "Afiliados" && activeSubTab !== "Midia" && (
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
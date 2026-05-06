import { useEffect, useState } from "react";
// 1. Unificamos todos os ícones em um único import do lucide-react
import { 
  ArrowLeft, Calendar, TrendingUp, User, Mail, Phone, 
  MessageCircle, Wallet, History, Tag, Users, DollarSign, 
  Filter, RefreshCw, UserPlus, BarChart3 
} from "lucide-react";

// 2. Componentes novos
import { KpiCard } from "../components/dashboard/KpiCard";
import { EvolutionChart } from "../components/dashboard/EvolutionChart";
import VerdictBadge from "../components/VerdictBadge";

// 3. Utilitários (Mantenha se você ainda usa essas funções)
import { calculateKpis } from "../utils/metrics";
import { getAffiliateVerdict } from "../utils/verdict";
import { cn } from "../utils/cn";

export default function AffiliateDetails({ affiliate, onBack, isDarkMode }) {
  const [activeTab, setActiveTab] = useState("overview"); 
  const [exchangeRate, setExchangeRate] = useState(5.50); 
  const [dateRange, setDateRange] = useState({ from: "2026-01-01", to: "2026-05-05" });

  const verdict = getAffiliateVerdict ? getAffiliateVerdict(affiliate) : "Bom";

  const formatMoney = (valueInUSD) => {
    const value = (Number(valueInUSD) || 0) * exchangeRate;
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  return (
    <div className="flex flex-col gap-8 animate-fade-in text-white">
      
      {/* CABEÇALHO */}
      <header className="flex flex-col xl:flex-row gap-6 justify-between items-start xl:items-end">
        <div className="flex flex-col gap-4">
          <button onClick={onBack} className="flex items-center gap-2 text-white/40 hover:text-primary transition-colors text-xs font-bold uppercase tracking-widest">
            <ArrowLeft size={16} /> Voltar para lista
          </button>
          
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
              {affiliate["Affiliate username"] || affiliate.name}
              <VerdictBadge verdict={verdict} />
            </h1>
            
            <div className="flex flex-wrap items-center gap-4 mt-3 text-white/40">
              <span className="flex items-center gap-1 text-xs font-medium">
                <User size={14} className="text-primary"/> {affiliate.fullName || "Afiliado SeguroPlay"}
              </span>
              
              <div className="flex items-center gap-2 p-1 rounded-xl border border-white/5 bg-white/[0.02]">
                <Calendar size={14} className="text-primary ml-2"/>
                <input type="date" value={dateRange.from} onChange={(e) => setDateRange({...dateRange, from: e.target.value})} className="bg-transparent text-[10px] font-bold text-white outline-none cursor-pointer uppercase" />
                <span className="text-[10px] font-bold opacity-20">ATÉ</span>
                <input type="date" value={dateRange.to} onChange={(e) => setDateRange({...dateRange, to: e.target.value})} className="bg-transparent text-[10px] font-bold text-white outline-none cursor-pointer uppercase" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="p-4 rounded-2xl border border-white/5 bg-white/[0.02] min-w-[160px]">
            <div className="text-[10px] font-bold text-white/20 uppercase mb-1">Saldo a Pagar</div>
            <div className="text-xl font-bold text-white">{formatMoney(affiliate.balance || 0)}</div>
          </div>
        </div>
      </header>

      {/* ABAS */}
      <div className="flex items-center gap-2 border-b border-white/5 pb-0">
        <button onClick={() => setActiveTab('overview')} className={cn("px-8 py-4 text-sm font-medium transition-all border-b-2 relative -bottom-[1px]", activeTab === 'overview' ? "border-primary text-white bg-white/5 rounded-t-xl" : "border-transparent text-white/40 hover:text-white")}>Visão Geral</button>
        <button onClick={() => setActiveTab('players')} className={cn("px-8 py-4 text-sm font-medium transition-all border-b-2 relative -bottom-[1px]", activeTab === 'players' ? "border-primary text-white bg-white/5 rounded-t-xl" : "border-transparent text-white/40 hover:text-white")}>Relatório de Registros</button>
      </div>

      {/* CONTEÚDO */}
      {activeTab === 'overview' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard title="FTDS TOTAL" value={affiliate.ftds || "0"} delta="+1.9" trend="up" icon={UserPlus} comparisonLabel="no período" />
            <KpiCard title="FTD RECEITA" value={formatMoney(affiliate.ggr || 0)} delta="+3.2" trend="up" icon={TrendingUp} comparisonLabel="no período" />
            <KpiCard title="DEPÓSITOS" value={formatMoney(affiliate.deposits || 0)} delta="+4.7" trend="up" icon={BarChart3} comparisonLabel="no período" />
            <KpiCard title="RETIRADAS" value={formatMoney(affiliate.withdrawals || 0)} delta="+5.1" trend="down" icon={Wallet} comparisonLabel="no período" />
          </div>

          <div className="rounded-2xl border border-white/5 bg-[#0d1117] p-8">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-8">Evolução Mensal do Afiliado</h3>
            <div className="h-[350px]">
              <EvolutionChart metric="FTDs" mode="single" selectedYears={[2026]} />
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/5 bg-[#0d1117] p-8">
           <p className="text-white/40 text-sm italic">O relatório detalhado de registros será carregado aqui...</p>
        </div>
      )}
    </div>
  );
}
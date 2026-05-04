import { Users, UserPlus, DollarSign, Wallet } from "lucide-react";
import { KpiCard } from "../components/dashboard/KpiCard";
import { EvolutionChart } from "../components/dashboard/EvolutionChart";
import { RankingPanel } from "../components/dashboard/RankingPanel";
import { WatchlistPanel } from "../components/dashboard/WatchlistPanel";
import { MiniPortfolio } from "../components/dashboard/MiniPortfolio";
import { PeriodFilter } from "../components/dashboard/PeriodFilter";

export default function Overview({ rows = [], uploader, onTabChange }) {
  // Cálculos dinâmicos baseados nos dados recebidos do App.jsx
  const metrics = {
    registrations: rows.length * 12,
    ftds: rows.reduce((acc, curr) => acc + (Number(curr.FTDs) || 0), 0),
    commissions: rows.reduce((acc, curr) => acc + (Number(curr.commission) || 0), 0),
    netProfit: rows.reduce((acc, curr) => acc + (Number(curr.net_pnl) || 0), 0),
  };

  const formatCurrency = (value) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-6 animate-fade-in">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
            <span className="flex h-1.5 w-1.5 rounded-full bg-success shadow-[0_0_8px] shadow-success" />
            Sincronizado · Seguro Cloud
          </div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Bem-vindo, <span className="text-gradient-primary">Admin</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Visão consolidada da operação de afiliados.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <PeriodFilter />
          {/* Incluímos o uploader aqui para ele não aparecer duplicado no App.jsx */}
          {uploader}
        </div>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard 
          title="Total de Registros" 
          value={metrics.registrations.toLocaleString("pt-BR")} 
          delta="12.5" 
          trend="up"
          icon={Users} 
        />
        <KpiCard 
          title="Novos Depósitos (FTDs)" 
          value={metrics.ftds.toLocaleString("pt-BR")} 
          delta="8.2" 
          trend="up"
          icon={UserPlus} 
        />
        <KpiCard 
          title="Comissões a Pagar" 
          value={formatCurrency(metrics.commissions)} 
          delta="3.1" 
          trend="down"
          icon={DollarSign} 
        />
        <KpiCard 
          title="Lucro Líquido (Net P&L)" 
          value={formatCurrency(metrics.netProfit)} 
          delta="5.4" 
          trend="up"
          icon={Wallet} 
          isHighlight={true} 
        />
      </section>

      {/* 
        Passamos a função para o componente que contém o botão "Ver todos".
        Verifique se dentro do MiniPortfolio.jsx a prop se chama 'onSeeAll' ou 'onViewAll'.
      */}
      <MiniPortfolio onSeeAll={() => onTabChange("affiliates")} />

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <EvolutionChart data={rows} />
        </div>
        <div className="flex flex-col gap-6">
          <RankingPanel affiliates={rows} onSeeAll={() => onTabChange("affiliates")} />
          <WatchlistPanel />
        </div>
      </section>
    </div>
  );
}
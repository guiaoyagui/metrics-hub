import { useMemo, useState } from "react";
import { ArrowDownUp, Filter, Users, BarChart3, UserPlus, DollarSign } from "lucide-react";
import { KpiCard } from "../components/dashboard/KpiCard";
import { PeriodFilter } from "../components/dashboard/PeriodFilter";
import { AFFILIATES, STATUS_LABEL, TOTAL_FTDS, TOTAL_PROFIT, TOTAL_REGS, formatUsd } from "../utils/mockData";
import { cn } from "../utils/cn";

const STATUS_STYLE = {
  active: "bg-success/15 text-success",
  attention: "bg-warning/15 text-warning",
  "no-traffic": "bg-muted text-muted-foreground",
};

function FilterSelect({ label, options, value, onChange }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/20">
        <option value="all">Todos</option>
        {options.map((o) => (<option key={o} value={o}>{o}</option>))}
      </select>
    </label>
  );
}

function SortHeader({ label, k, sortKey, sortDir, onSort, className }) {
  const active = sortKey === k;
  return (
    <th className={cn("px-4 py-3", className)}>
      <button type="button" onClick={() => onSort(k)}
        className={cn("inline-flex items-center gap-1 transition-colors hover:text-foreground", active && "text-primary")}>
        {label}
        <ArrowDownUp className={cn("h-3 w-3", active && (sortDir === "asc" ? "rotate-180" : ""))} />
      </button>
    </th>
  );
}

export default function Affiliates() {
  const [manager, setManager] = useState("all");
  const [status, setStatus] = useState("all");
  const [country, setCountry] = useState("all");
  const [deal, setDeal] = useState("all");
  const [sortKey, setSortKey] = useState("profitUsd");
  const [sortDir, setSortDir] = useState("desc");

  const managers = useMemo(() => [...new Set(AFFILIATES.map((a) => a.manager))], []);
  const countries = useMemo(() => [...new Set(AFFILIATES.map((a) => a.country))], []);
  const deals = useMemo(() => [...new Set(AFFILIATES.map((a) => a.dealType))], []);

  const filtered = useMemo(() => {
    return AFFILIATES.filter((a) =>
      (manager === "all" || a.manager === manager) &&
      (status === "all" || a.status === status) &&
      (country === "all" || a.country === country) &&
      (deal === "all" || a.dealType === deal),
    ).sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      const av = a[sortKey], bv = b[sortKey];
      if (typeof av === "string") return av.localeCompare(bv) * dir;
      return (av - bv) * dir;
    });
  }, [manager, status, country, deal, sortKey, sortDir]);

  const toggleSort = (k) => {
    if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(k); setSortDir("desc"); }
  };

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Operação</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground md:text-4xl">Afiliados</h1>
          <p className="mt-1 text-sm text-muted-foreground">Gerencie performance, status e comissões dos seus parceiros.</p>
        </div>
        <PeriodFilter />
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Afiliados Listados" value={filtered.length.toString()} icon={Users} />
        <KpiCard label="Total Registros" value={TOTAL_REGS.toLocaleString("pt-BR")} icon={BarChart3} />
        <KpiCard label="Total FTDs" value={TOTAL_FTDS.toLocaleString("pt-BR")} icon={UserPlus} />
        <KpiCard label="Total Lucro" value={formatUsd(TOTAL_PROFIT)} icon={DollarSign} highlight />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="rounded-2xl border border-border bg-surface p-5">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-primary text-primary-foreground">
              <Filter className="h-3.5 w-3.5" />
            </div>
            <h2 className="text-sm font-semibold text-foreground">Filtros</h2>
          </div>
          <div className="flex flex-col gap-4">
            <FilterSelect label="Gerente" options={managers} value={manager} onChange={setManager} />
            <FilterSelect label="Status" options={Object.values(STATUS_LABEL)}
              value={status === "all" ? "all" : STATUS_LABEL[status]}
              onChange={(v) => {
                if (v === "all") return setStatus("all");
                const key = Object.keys(STATUS_LABEL).find((k) => STATUS_LABEL[k] === v);
                setStatus(key ?? "all");
              }} />
            <FilterSelect label="País" options={countries} value={country} onChange={setCountry} />
            <FilterSelect label="Tipo de Acordo" options={deals} value={deal} onChange={setDeal} />
          </div>
          <div className="mt-5 rounded-lg border border-border bg-background/50 px-3 py-2 text-center text-xs text-muted-foreground">
            Mostrando <span className="font-bold text-foreground">{filtered.length}</span> afiliados
          </div>
        </aside>

        <div className="overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-background/50 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <SortHeader label="Afiliado" k="name" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} className="text-left" />
                  <th className="px-4 py-3 text-left">Status</th>
                  <SortHeader label="Regs" k="registrations" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} className="text-right" />
                  <SortHeader label="FTDs" k="ftds" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} className="text-right" />
                  <SortHeader label="Lucro (USD)" k="profitUsd" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} className="text-right" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => (
                  <tr key={a.id} className="border-b border-border last:border-0 transition-colors hover:bg-primary/5">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-xs font-bold text-foreground">
                          {a.name.split(" ").map((p) => p[0]).slice(0, 2).join("")}
                        </div>
                        <div className="flex flex-col leading-tight">
                          <span className="font-semibold text-foreground">{a.name}</span>
                          <span className="text-[11px] text-muted-foreground">{a.manager} · {a.dealType}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold", STATUS_STYLE[a.status])}>
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {STATUS_LABEL[a.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-foreground">{a.registrations}</td>
                    <td className="px-4 py-3 text-right text-foreground">{a.ftds}</td>
                    <td className="px-4 py-3 text-right font-bold text-success">{formatUsd(a.profitUsd)}</td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-12 text-center text-sm text-muted-foreground">
                    Nenhum afiliado encontrado com os filtros atuais.
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}

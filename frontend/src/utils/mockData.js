// Mock data para o dashboard de afiliados.
const NAMES = [
  "Carla Dias", "Elena Rose", "Diego Souza", "Bruno Silva", "Marina Costa",
  "Lucas Almeida", "Sofia Lima", "Rafael Mendes", "Patricia Reis", "Tiago Barros",
];
const MANAGERS = ["Ricardo M.", "Ana P.", "João V."];
const COUNTRIES = ["BR", "PT", "MX", "AR", "CL"];
const DEALS = ["CPA", "RevShare", "Hybrid"];

function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
function spark(rand, base) {
  const arr = []; let v = base;
  for (let i = 0; i < 14; i++) {
    v = Math.max(0, v + (rand() - 0.45) * base * 0.25);
    arr.push(Math.round(v));
  }
  return arr;
}

export const AFFILIATES = NAMES.map((name, i) => {
  const rand = seeded(i + 7);
  const profit = Math.round(5200 - i * 410 + rand() * 380);
  const status = i < 3 ? "active" : i < 6 ? "attention" : "no-traffic";
  return {
    id: `aff-${i + 1}`,
    name,
    manager: MANAGERS[i % MANAGERS.length],
    country: COUNTRIES[i % COUNTRIES.length],
    dealType: DEALS[i % DEALS.length],
    status,
    registrations: status === "no-traffic" ? 0 : Math.round(40 + rand() * 220),
    ftds: status === "no-traffic" ? 0 : Math.round(8 + rand() * 60),
    profitUsd: profit,
    changePct: Math.round((rand() * 24 - 8) * 10) / 10,
    sparkline: spark(rand, profit / 12),
  };
});

export const TOTAL_PROFIT = AFFILIATES.reduce((s, a) => s + a.profitUsd, 0);
export const TOTAL_REGS = AFFILIATES.reduce((s, a) => s + a.registrations, 0);
export const TOTAL_FTDS = AFFILIATES.reduce((s, a) => s + a.ftds, 0);

export const DAILY_SERIES = Array.from({ length: 30 }, (_, i) => {
  const rand = seeded(i + 99);
  const day = new Date();
  day.setDate(day.getDate() - (29 - i));
  const trend = 600 + i * 28;
  const noise = (rand() - 0.4) * 320;
  const profit = Math.max(120, Math.round(trend + noise));
  return {
    date: day.toISOString().slice(0, 10),
    profit,
    ftds: Math.round(profit / 80 + rand() * 6),
    registrations: Math.round(profit / 18 + rand() * 18),
  };
});

export const KPIS = {
  registrations: TOTAL_REGS,
  ftds: TOTAL_FTDS,
  commissions: TOTAL_PROFIT,
  netProfit: Math.round(TOTAL_PROFIT * 0.78),
  registrationsDelta: 12.4,
  ftdsDelta: 8.1,
  commissionsDelta: 5.7,
  netProfitDelta: 9.3,
};

export const TOP_WHALES = [...AFFILIATES].sort((a, b) => b.profitUsd - a.profitUsd).slice(0, 5);
export const NEW_TALENTS = [...AFFILIATES].sort((a, b) => b.changePct - a.changePct).slice(0, 5);
export const WATCHLIST = AFFILIATES.slice(0, 4);

export const STATUS_LABEL = {
  active: "Ativo",
  attention: "Atenção",
  "no-traffic": "Sem Tráfego",
};

export function formatUsd(n) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}
export function formatBrl(n) {
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}
export function formatCompact(n) {
  return Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

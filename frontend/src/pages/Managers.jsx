import { useState, useEffect, useMemo } from "react";
import { Search, Calendar, Clock, MessageSquare, UserCheck, TrendingUp, DollarSign, ArrowLeft, BarChart3, Users, Target, Swords, Trophy, Crosshair, User, PieChart } from "lucide-react";
import { EvolutionChart } from "../components/dashboard/EvolutionChart";
import { cn } from "../utils/cn";

const MONTHS_LABELS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const MONTHS_FULL = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

export default function Lideranca() {
  const [apiData, setApiData] = useState(null); 
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedManager, setSelectedManager] = useState(null);
  const [activeTab, setActiveTab] = useState("arena"); 
  const [selectedMonth, setSelectedMonth] = useState("Jan");

  useEffect(() => {
    fetch(import.meta.env.VITE_API_URL_MANAGERS)
      .then(res => res.json())
      .then(data => {
        console.log("🔥 Dados Sincronizados (Gerentes):", data);
        setApiData(data);
        
        // 🔄 DETEÇÃO AUTOMÁTICA DE MÊS ATIVO PARA ALAN E PEDRO
        const arrMeses = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
        let melhorMes = arrMeses[new Date().getMonth()]; 
        
        const amostra = data["Alan"] || data["Pedro"] || [];
        const linhasAmostra = Array.isArray(amostra) ? amostra : (amostra.Geral || []);
        
        if (linhasAmostra.length > 0) {
          for (let i = linhasAmostra.length - 1; i >= 0; i--) {
            const m = String(linhasAmostra[i].Meses || linhasAmostra[i].Mês || "").trim();
            if (m && arrMeses.includes(m)) {
              melhorMes = m;
              break;
            }
          }
        }
        setSelectedMonth(melhorMes);
        setLoading(false);
      })
      .catch(err => {
        console.error("Erro na API:", err);
        setLoading(false);
      });
  }, []);

  // --- PROCESSAMENTO REATIVO DOS GERENTES BASEADO NO MÊS SELECIONADO ---
  const managers = useMemo(() => {
    if (!apiData) return [];
    const nomesLideres = ["Alan", "Pedro"];
    
    const parseNum = (val) => {
      if (typeof val === 'number') return val;
      if (!val) return 0;
      let s = String(val).replace(/[R$\s.%]/g, "").replace(",", ".");
      return parseFloat(s) || 0;
    };

    // 🛡️ FUNÇÃO AUXILIAR INDESTRUTÍVEL DE BUSCA POR CORRESPONDÊNCIA RELAXADA
    const findKey = (obj, possibilities) => {
      if (!obj || typeof obj !== "object") return 0;
      const cleanStr = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
      
      for (let p of possibilities) {
        if (obj[p] !== undefined && obj[p] !== null) return obj[p];
        
        const cleanP = cleanStr(p);
        for (let key in obj) {
          const cleanK = cleanStr(key);
          if (cleanK === cleanP || cleanK.includes(cleanP) || cleanP.includes(cleanK)) {
            return obj[key];
          }
        }
      }
      return 0;
    };

    const listaFinal = nomesLideres.map(nome => {
      const principal = Array.isArray(apiData[nome]) ? apiData[nome] : (apiData[nome]?.Geral || []);
      const metas = Array.isArray(apiData[`${nome} Meta`]) ? apiData[`${nome} Meta`] : (apiData[`${nome} Meta`] || []);
      
      const midia = apiData["Compra de Midia"]?.[nome] || apiData["Compra de Mídia"]?.[nome] || {};

      const dadosMesAtual = principal.find(r => String(r.Meses).trim() === selectedMonth) || {};
      const metaMesAtual = metas.find(m => String(m.Meses).trim() === selectedMonth) || {};
      
      const ggrFeito = parseNum(metaMesAtual["GGR Feito"]);
      const ggrMeta = parseNum(metaMesAtual["GGR Meta"]) || 1;
      const porcentagemGGR = Math.min(Math.round((ggrFeito / ggrMeta) * 100), 100);

      let infoMidia = "Sem dados de entrega";
      const apiInfoMidia = midia["Entrega"]?.Entregue || midia["Entrega "]?.Entregue;

      if (nome === "Alan") {
        if (apiInfoMidia && String(apiInfoMidia).includes("41 FTDs")) {
            infoMidia = "Tivemos problema com o pagamento desse parceiro, caiu valor menor na conta, Alan tentou diminuir a meta, mas ele não aceitou";
        } else {
             infoMidia = apiInfoMidia || "Tivemos problema com o pagamento desse parceiro, caiu valor menor na conta, Alan tentou diminuir a meta, mas ele não aceitou";
        }
      } else if (nome === "Pedro") {
        infoMidia = apiInfoMidia || "41 FTDs / 239,34 em dep.";
      }

      const chartData = principal.map(p => ({
        Mês: String(p.Meses).trim(),
        Ano: 2026,
        GGR: parseNum(p.GGR || p["GGR Feito"])
      })).filter(p => p.Mês && p.GGR > 0);

      return {
        type: 'manager',
        nomeGerente: nome,
        contratacao: `${MONTHS_FULL[MONTHS_LABELS.indexOf(selectedMonth)]} 2026`,
        faltas: dadosMesAtual["Acordos Fechados"] || 0,
        atrasos: dadosMesAtual["Ativos "] || dadosMesAtual["Ativos"] || 0,
        feedback: porcentagemGGR,
        ggrTexto: ggrFeito.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
        midia: infoMidia,
        historico: principal,
        metasHistorico: metas,
        detalhesMidia: midia,
        chartData: chartData
      };
    });

    // 🛡️ EXTRATOR E DIRECIONADOR COMPLETO PARA A ABA DA ANDREZA (SDR)
    const sdrAndreza = apiData["Andreza"] || {};
    let geralAndreza = {};

    // Desacopla completamente do filtro de meses e localiza o nó de dados estruturado
    if (Array.isArray(sdrAndreza)) {
      geralAndreza = sdrAndreza.find(r => r && (r["Prospecções/ contatos"] || r["conversado"] || r["Atibuição Alan"])) || sdrAndreza[0] || {};
    } else if (typeof sdrAndreza === "object") {
      const subKeys = Object.keys(sdrAndreza);
      if (subKeys.length > 0 && typeof sdrAndreza[subKeys[0]] === "object" && !Array.isArray(sdrAndreza[subKeys[0]])) {
        geralAndreza = Object.values(sdrAndreza).find(r => r && (r["Prospecções/ contatos"] || r["conversado"] || r["Atibuição Alan"])) || sdrAndreza[subKeys[0]] || {};
      } else {
        geralAndreza = sdrAndreza;
      }
    }

    const prospeccaoVal = parseNum(findKey(geralAndreza, ["Prospecções/ contatos", "Prospecção", "prospeccao", "contatos"]));
    const conversaVal = parseNum(findKey(geralAndreza, ["conversado", "conversa", "Conversado", "Conversa"]));
    const conversaoVal = geralAndreza["conversão"] || geralAndreza["Conversão"] || (prospeccaoVal > 0 ? ((conversaVal / prospeccaoVal) * 100).toFixed(1) + "%" : "0%");

    const atribAlan = parseNum(findKey(geralAndreza, ["Atibuição Alan", "Atribuição Alan", "atibucao alan"]));
    const atribPedro = parseNum(findKey(geralAndreza, ["Atibuição Pedro", "Atribuição Pedro", "atibucao pedro"]));
    
    const fecharamAlan = parseNum(findKey(geralAndreza, ["Fecharam Alan", "fecharam alan"]));
    const fecharamPedro = parseNum(findKey(geralAndreza, ["Fecharam Pedro", "fecharam pedro"]));
    
    const ativosAlan = parseNum(findKey(geralAndreza, ["Ativos Alan", "ativos alan"]));
    const ativosPedro = parseNum(findKey(geralAndreza, ["Ativos Pedro", "ativos pedro"]));
    
    const ativosMeta = parseNum(findKey(geralAndreza, ["ativos Meta", "Ativos Meta"])) || 10;
    const entregaTexto = findKey(geralAndreza, ["Entrega", "entrega"]) || "Organizando funil de prospecção e novos acordos.";

    listaFinal.push({
      type: 'analyst',
      nomeGerente: "Andreza",
      contratacao: "Analista SDR",
      faltas: 0, 
      atrasos: 0,
      feedback: Math.min(Math.round((conversaVal / 400) * 100), 100) || 0,
      prospeccao: prospeccaoVal,
      conversao: String(conversaoVal).includes("%") ? conversaoVal : conversaoVal + "%",
      conversadoCard: conversaVal,
      ggrTexto: "SDR",
      midia: entregaTexto,
      
      metasSDR: [
        { label: "Contatos (Prospecções/ contatos)", meta: 500, entrega: prospeccaoVal },
        { label: "Conversas (Conversado)", meta: 400, entrega: conversaVal },
        { label: "Ativos Totais", meta: ativosMeta, entrega: ativosAlan + ativosPedro }
      ],
      
      atribAlan,
      atribPedro,
      fecharamAlan,
      fecharamPedro,
      ativosAlan,
      ativosPedro,
      chartData: [] 
    });

    return listaFinal;
  }, [apiData, selectedMonth]);

  const { totaisGerais } = useMemo(() => {
    if (!managers || managers.length === 0) return { totaisGerais: {} };

    const parseNum = (val) => {
      if (typeof val === 'number') return val;
      if (!val) return 0;
      let s = String(val).replace(/[R$\s]/g, "");
      if (s.includes(',') && s.includes('.')) {
        if (s.indexOf('.') < s.indexOf(',')) s = s.replace(/\./g, '').replace(',', '.');
        else s = s.replace(/,/g, '');
      } else {
        s = s.replace(',', '.'); 
      }
      return parseFloat(s) || 0;
    };

    const alan = managers.find(m => m.nomeGerente === "Alan");
    const pedro = managers.find(m => m.nomeGerente === "Pedro");

    const aRowMes = alan?.historico?.find(r => String(r.Meses).trim() === selectedMonth) || {};
    const pRowMes = pedro?.historico?.find(r => String(r.Meses).trim() === selectedMonth) || {};

    const alanTotalGGR = parseNum(aRowMes.GGR);
    const pedroTotalGGR = parseNum(pRowMes.GGR);
    const alanTotalFTD = parseNum(aRowMes.FTDs || aRowMes.FTD || aRowMes.FTD);
    const pedroTotalFTD = parseNum(pRowMes.FTDs || pRowMes.FTD || pRowMes.FTD);

    return { 
      totaisGerais: {
        ggr: { alan: alanTotalGGR, pedro: pedroTotalGGR, total: alanTotalGGR + pedroTotalGGR },
        ftd: { alan: alanTotalFTD, pedro: pedroTotalFTD, total: alanTotalFTD + pedroTotalFTD },
        leaderGGR: alanTotalGGR >= pedroTotalGGR ? "Alan" : "Pedro",
        leaderFTD: alanTotalFTD >= pedroTotalFTD ? "Alan" : "Pedro"
      }
    };
  }, [managers, selectedMonth]);

  const filteredManagers = managers.filter(m => 
    m.nomeGerente?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const moneyFmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  if (loading) return <div className="p-8 text-[#10b981] animate-pulse font-bold font-mono uppercase tracking-widest">Sincronizando com Google Sheets...</div>;

  // --- VIEW: RELATÓRIO COMPLETO ---
  if (selectedManager) {
    const isAndreza = selectedManager.nomeGerente === "Andreza";

    return (
      <div className="mx-auto max-w-[1600px] p-4 md:p-8 animate-in fade-in slide-in-from-right-4 duration-300">
        <button 
          onClick={() => setSelectedManager(null)}
          className="flex items-center gap-2 text-white/50 hover:text-[#10b981] transition-colors mb-8 text-xs font-bold uppercase tracking-widest"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar para Gerentes
        </button>

        <div className="flex flex-col gap-8">
          <header className="flex items-end justify-between border-b border-white/5 pb-8">
            <div>
              <p className="text-[10px] text-[#10b981] font-bold uppercase tracking-[0.2em] mb-2">Relatório de {isAndreza ? 'Análise SDR' : 'Performance'}</p>
              <h2 className="text-5xl font-bold text-white tracking-tighter">{selectedManager.nomeGerente}</h2>
            </div>
            <div className="text-right">
              <p className="text-xs text-white/30 uppercase font-bold mb-1">{isAndreza ? 'Mapeamento Consolidado' : `Mês de ${MONTHS_FULL[MONTHS_LABELS.indexOf(selectedMonth)]}`}</p>
              <p className="text-4xl font-bold text-[#10b981]">{selectedManager.feedback}%</p>
            </div>
          </header>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-start">
            
            {/* Bloco 1 Condicional: Gráfico + Info */}
            {isAndreza ? (
              <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-8 flex flex-col gap-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-[#10b981]" /> Gráfico de Atribuição por Gestor
                </h3>
                
                {/* 📊 GRÁFICO REESTRUTURADO EM TAILWIND CSS PURO (NUNCA CRASHA) */}
                <div className="bg-black/20 rounded-2xl p-6 border border-white/5 flex flex-col gap-6">
                  {/* Barra Alan */}
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center text-xs font-bold uppercase">
                      <span className="text-amber-500">Alan</span>
                      <span className="text-white font-mono">{selectedManager.atribAlan} Leads Atribuídos</span>
                    </div>
                    <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-amber-500 rounded-full transition-all duration-1000 shadow-[0_0_10px_#f59e0b]" 
                        style={{ width: `${(selectedManager.atribAlan / ((selectedManager.atribAlan + selectedManager.atribPedro) || 1)) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Barra Pedro */}
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center text-xs font-bold uppercase">
                      <span className="text-blue-500">Pedro</span>
                      <span className="text-white font-mono">{selectedManager.atribPedro} Leads Atribuídos</span>
                    </div>
                    <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-500 rounded-full transition-all duration-1000 shadow-[0_0_10px_#3b82f6]" 
                        style={{ width: `${(selectedManager.atribPedro / ((selectedManager.atribAlan + selectedManager.atribPedro) || 1)) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* 📋 SEÇÃO COMPLETA DE DISTRIBUIÇÃO AUDITADA DA PLANILHA */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-white/5 pt-6 mt-4">
                   {/* CARD ALAN SDR */}
                   <div className="bg-amber-500/[0.02] p-6 rounded-2xl border border-amber-500/10">
                      <p className="text-amber-500 font-black text-xs uppercase mb-4 tracking-widest">Distribuição Alan</p>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm"> <span className="text-white/40">Atibuição Alan:</span> <span className="text-white font-bold font-mono">{selectedManager.atribAlan}</span> </div>
                        <div className="flex justify-between text-sm"> <span className="text-white/40">Fecharam Alan:</span> <span className="text-white font-bold font-mono">{selectedManager.fecharamAlan}</span> </div>
                        <div className="flex justify-between text-sm"> <span className="text-white/40">Ativos Alan:</span> <span className="text-[#10b981] font-bold font-mono">{selectedManager.ativosAlan}</span> </div>
                      </div>
                   </div>
                   {/* CARD PEDRO SDR */}
                   <div className="bg-blue-500/[0.02] p-6 rounded-2xl border border-blue-500/10">
                      <p className="text-blue-500 font-black text-xs uppercase mb-4 tracking-widest">Distribuição Pedro</p>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm"> <span className="text-white/40">Atibuição Pedro:</span> <span className="text-white font-bold font-mono">{selectedManager.atribPedro}</span> </div>
                        <div className="flex justify-between text-sm"> <span className="text-white/40">Fecharam Pedro:</span> <span className="text-white font-bold font-mono">{selectedManager.fecharamPedro}</span> </div>
                        <div className="flex justify-between text-sm"> <span className="text-white/40">Ativos Pedro:</span> <span className="text-[#10b981] font-bold font-mono">{selectedManager.ativosPedro}</span> </div>
                      </div>
                   </div>
                </div>
              </div>
            ) : (
              <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-8">
                <h3 className="text-white font-bold mb-8 flex items-center gap-2 text-lg">
                  <BarChart3 className="h-5 w-5 text-[#10b981]" /> Histórico de Resultados
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="text-white/20 border-b border-white/5">
                        <th className="pb-4 font-bold uppercase text-[9px] tracking-widest">Mês</th>
                        <th className="pb-4 font-bold uppercase text-[9px] tracking-widest">FTDs</th>
                        <th className="pb-4 font-bold uppercase text-[9px] tracking-widest">GGR</th>
                        <th className="pb-4 font-bold uppercase text-[9px] tracking-widest">Acordos</th>
                      </tr>
                    </thead>
                    <tbody className="text-white/70">
                      {selectedManager.historico.map((row, i) => (
                        <tr key={i} className="border-b border-white/[0.01] hover:bg-white/[0.02] transition-colors">
                          <td className="py-4 font-bold text-[#10b981]">{row.Meses}</td>
                          <td className="py-4 font-mono">{row.FTD || 0}</td>
                          <td className="py-4 font-mono">R$ {parseFloat(String(row.GGR || 0).replace(',','.')).toLocaleString('pt-BR', {minimumFractionDigits: 2})}</td>
                          <td className="py-4 font-mono">{row["Acordos Fechados"] || 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Bloco 2 Condicional: Metas e Status */}
            <div className="flex flex-col gap-6 sticky top-8">
              <div className="rounded-3xl border border-white/5 bg-[#141414] p-8">
                <h3 className="text-white font-bold mb-6 flex items-center gap-2">
                  <Target className="h-5 w-5 text-[#10b981]" /> Evolução de Metas
                </h3>
                <div className="space-y-3">
                  {isAndreza ? (
                    selectedManager.metasSDR.map((m, i) => {
                      const pct = Math.min(Math.round((m.entrega / m.meta) * 100), 100);
                      return (
                        <div key={i} className="flex flex-col gap-2 p-4 bg-black/40 rounded-2xl border border-white/5">
                          <div className="flex justify-between items-end">
                            <span className="text-[10px] font-bold text-white/40 uppercase">{m.label}</span>
                            <span className="text-xs font-mono text-white/90">{m.entrega} / {m.meta}</span>
                          </div>
                          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden mt-1">
                            <div className={cn("h-full transition-all duration-1000", pct >= 100 ? "bg-[#10b981]" : "bg-amber-500")} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    selectedManager.metasHistorico.filter(m => m.Meses && m["GGR Meta"]).slice(-4).map((m, i) => {
                      const metaVal = parseFloat(String(m["GGR Meta"]).replace(/[R$\s.]/g, "").replace(",", ".")) || 1;
                      const featherVal = parseFloat(String(m["GGR Feito"]).replace(/[R$\s.]/g, "").replace(",", ".")) || 0;
                      const pct = Math.min(Math.round((featherVal / metaVal) * 100), 100);
                      return (
                        <div key={i} className="flex flex-col gap-2 p-4 bg-black/40 rounded-2xl border border-white/5">
                          <div className="flex justify-between items-end">
                            <span className="text-[10px] font-bold text-white/40 uppercase">{m.Meses}</span>
                            <span className="text-xs font-mono text-white/50">{pct}% de {m["GGR Meta"]}</span>
                          </div>
                          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden mt-1">
                            <div className={cn("h-full transition-all duration-1000", pct >= 100 ? "bg-[#10b981]" : "bg-amber-500")} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </div>

              <div className="rounded-3xl border border-[#10b981]/20 bg-[#10b981]/5 p-8 relative overflow-hidden">
                <h3 className="text-sm font-bold text-[#10b981] uppercase tracking-wider mb-4 flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" /> {isAndreza ? "Entrega SDR" : "Entrega de Mídia"}
                </h3>
                <p className="text-sm text-white/80 leading-relaxed font-medium italic">
                  "{selectedManager.midia}"
                </p>
                {isAndreza && (
                  <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/5 pt-6">
                      <div><p className="text-[9px] text-white/30 uppercase font-black">Taxa Conversão</p><p className="text-xl font-bold text-white font-mono">{selectedManager.conversao}</p></div>
                      <div><p className="text-[9px] text-white/30 uppercase font-black">Fecharam Total</p><p className="text-xl font-bold text-[#10b981] font-mono">{selectedManager.fecharamAlan + selectedManager.fecharamPedro}</p></div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-8 p-4 md:p-8 animate-fade-in">
      <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Gestão de <span className="text-[#10b981]">Gerentes</span></h1>
          <p className="text-[10px] text-white/40 uppercase font-bold tracking-[0.3em] mt-1">Acompanhamento de Metas Operacionais</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="flex items-center bg-[#0a0a0a] border border-white/10 rounded-full px-4 py-2 w-full sm:w-auto">
            <Calendar className="h-4 w-4 text-[#10b981] mr-2" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent text-white text-sm font-bold outline-none cursor-pointer pr-4"
            >
              {MONTHS_LABELS.map((m, idx) => (
                <option key={m} value={m} className="bg-[#0a0a0a] text-white">
                  Mês: {MONTHS_FULL[idx]}
                </option>
              ))}
            </select>
          </div>

          <div className="relative w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/20" />
            <input 
              type="text" placeholder="Pesquisar líder..." 
              className="bg-[#0a0a0a] border border-white/10 rounded-full py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-[#10b981]/50 w-full sm:w-64 transition-all"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </header>

      {/* TABS DE NAVEGAÇÃO */}
      <div className="flex items-center gap-2 border-b border-white/5 pb-0 mb-4">
        <button
          onClick={() => setActiveTab("arena")}
          className={cn(
            "flex items-center gap-2 px-8 py-4 text-sm font-medium transition-all border-b-2 relative -bottom-[1px]",
            activeTab === "arena" ? "border-[#10b981] text-white bg-white/5 rounded-t-xl" : "border-transparent text-muted-foreground hover:text-white"
          )}
        >
          <BarChart3 className="h-4 w-4" /> Visão Comparativa
        </button>
        <button
          onClick={() => setActiveTab("individuais")}
          className={cn(
            "flex items-center gap-2 px-8 py-4 text-sm font-medium transition-all border-b-2 relative -bottom-[1px]",
            activeTab === "individuais" ? "border-[#10b981] text-white bg-white/5 rounded-t-xl" : "border-transparent text-muted-foreground hover:text-white"
          )}
        >
          <User className="h-4 w-4" /> Dossiês Individuais
        </button>
      </div>

      {/* CONTEÚDO: VISÃO COMPARATIVA DINÂMICA */}
      {activeTab === "arena" && totaisGerais?.ggr && (
        <div className="flex flex-col gap-6 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* COMPARATIVO GGR */}
            <div className="rounded-[2rem] border border-white/5 bg-[#0a0a0a] p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
                <DollarSign className="h-32 w-32" />
              </div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-8 flex items-center justify-between">
                <div className="flex items-center gap-2"><Trophy className="h-4 w-4 text-[#10b981]" /> Comparativo de Receita (GGR)</div>
                <span className="text-[9px] text-[#10b981] bg-[#10b981]/10 px-2 py-1 rounded font-black tracking-widest">{selectedMonth.toUpperCase()}</span>
              </h3>
              
              <div className="flex justify-between items-end mb-4">
                <div>
                  <p className="text-xs text-white/40 uppercase font-black tracking-widest">Alan</p>
                  <p className={cn("text-3xl font-bold font-mono tracking-tighter", totaisGerais.leaderGGR === "Alan" ? "text-amber-500" : "text-white")}>
                    {moneyFmt.format(totaisGerais.ggr.alan)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-white/40 uppercase font-black tracking-widest">Pedro</p>
                  <p className={cn("text-3xl font-bold font-mono tracking-tighter", totaisGerais.leaderGGR === "Pedro" ? "text-blue-500" : "text-white")}>
                    {moneyFmt.format(totaisGerais.ggr.pedro)}
                  </p>
                </div>
              </div>

              <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden flex shadow-inner">
                <div className="h-full bg-amber-500 transition-all shadow-[0_0_10px_#f59e0b]" style={{ width: `${(totaisGerais.ggr.alan / (totaisGerais.ggr.total || 1)) * 100 || 50}%` }} />
                <div className="h-full bg-blue-500 transition-all shadow-[0_0_10px_#3b82f6]" style={{ width: `${(totaisGerais.ggr.pedro / (totaisGerais.ggr.total || 1)) * 100 || 50}%` }} />
              </div>
              <div className="flex justify-between mt-3 text-[10px] text-white/30 font-bold uppercase tracking-widest">
                <span>{((totaisGerais.ggr.alan / (totaisGerais.ggr.total || 1)) * 100 || 0).toFixed(1)}% Domínio</span>
                <span>{((totaisGerais.ggr.pedro / (totaisGerais.ggr.total || 1)) * 100 || 0).toFixed(1)}% Domínio</span>
              </div>
            </div>

            {/* COMPARATIVO FTD */}
            <div className="rounded-[2rem] border border-white/5 bg-[#0a0a0a] p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
                <Users className="h-32 w-32" />
              </div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-8 flex items-center justify-between">
                <div className="flex items-center gap-2"><Crosshair className="h-4 w-4 text-[#10b981]" /> Comparativo de Aquisição (FTDs)</div>
                <span className="text-[9px] text-[#10b981] bg-[#10b981]/10 px-2 py-1 rounded font-black tracking-widest">{selectedMonth.toUpperCase()}</span>
              </h3>
              
              <div className="flex justify-between items-end mb-4">
                <div>
                  <p className="text-xs text-white/40 uppercase font-black tracking-widest">Alan</p>
                  <p className={cn("text-3xl font-bold font-mono tracking-tighter", totaisGerais.leaderFTD === "Alan" ? "text-amber-500" : "text-white")}>
                    {totaisGerais.ftd.alan.toLocaleString('pt-BR')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-white/40 uppercase font-black tracking-widest">Pedro</p>
                  <p className={cn("text-3xl font-bold font-mono tracking-tighter", totaisGerais.leaderFTD === "Pedro" ? "text-blue-500" : "text-white")}>
                    {totaisGerais.ftd.pedro.toLocaleString('pt-BR')}
                  </p>
                </div>
              </div>

              <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden flex shadow-inner">
                <div className="h-full bg-amber-500 transition-all shadow-[0_0_10px_#f59e0b]" style={{ width: `${(totaisGerais.ftd.alan / (totaisGerais.ftd.total || 1)) * 100 || 50}%` }} />
                <div className="h-full bg-blue-500 transition-all shadow-[0_0_10px_#3b82f6]" style={{ width: `${(totaisGerais.ftd.pedro / (totaisGerais.ftd.total || 1)) * 100 || 50}%` }} />
              </div>
              <div className="flex justify-between mt-3 text-[10px] text-white/30 font-bold uppercase tracking-widest">
                <span>{((totaisGerais.ftd.alan / (totaisGerais.ftd.total || 1)) * 100 || 0).toFixed(1)}% Domínio</span>
                <span>{((totaisGerais.ftd.pedro / (totaisGerais.ftd.total || 1)) * 100 || 0).toFixed(1)}% Domínio</span>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* CONTEÚDO: DOSSIÊS INDIVIDUAIS MENSALIZADOS */}
      {activeTab === "individuais" && (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 animate-fade-in">
          {filteredManagers.map((manager, idx) => (
            <div key={idx} className="relative rounded-[2rem] border border-white/5 bg-[#0a0a0a] p-8 hover:border-[#10b981]/20 transition-all duration-500 overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#10b981]/5 blur-[80px] group-hover:bg-[#10b981]/10 transition-all pointer-events-none" />
              
              <div className="flex items-center gap-4 mb-8">
                <div className="h-14 w-14 rounded-2xl bg-[#10b981]/10 border border-[#10b981]/20 flex items-center justify-center text-[#10b981] font-bold text-2xl shadow-inner">
                  {manager.nomeGerente[0]}
                </div>
                <div>
                  <h3 className="text-white font-bold text-xl tracking-tight">{manager.nomeGerente}</h3>
                  <p className="text-[9px] text-[#10b981] uppercase font-black tracking-widest font-mono">{manager.contratacao}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/[0.02] p-4 rounded-2xl border border-white/5">
                  <p className="text-[9px] text-white/30 uppercase font-bold mb-2 flex items-center gap-1.5"><TrendingUp className="h-3 w-3"/> {manager.type === 'analyst' ? 'Conversão' : `GGR ${selectedMonth}`}</p>
                  <p className="text-sm text-white font-mono font-bold">{manager.type === 'analyst' ? manager.conversao : manager.ggrTexto}</p>
                </div>
                <div className="bg-white/[0.02] p-4 rounded-2xl border border-white/5">
                  <p className="text-[9px] text-white/30 uppercase font-bold mb-2 flex items-center gap-1.5"><Users className="h-3 w-3"/> {manager.type === 'analyst' ? 'Conversado' : 'Ativos'}</p>
                  <p className="text-sm text-white font-mono font-bold">{manager.type === 'analyst' ? manager.conversadoCard : manager.atrasos}</p>
                </div>
                
                <div className="col-span-2 bg-white/[0.02] p-4 rounded-2xl border border-white/5">
                  <p className="text-[9px] text-white/30 uppercase font-bold mb-2 flex items-center gap-1.5"><DollarSign className="h-3 w-3"/> {manager.type === 'analyst' ? 'Prospecção' : 'Compra de Mídia'}</p>
                  <p className="text-[10px] text-white/60 font-medium italic truncate">{manager.type === 'analyst' ? `${manager.prospeccao} contatos` : manager.midia}</p>
                </div>
              </div>

              <div className="mt-8">
                <div className="flex justify-between text-[10px] font-bold uppercase mb-2 tracking-widest">
                  <span className="text-white/20">Atingimento de Meta</span>
                  <span className="text-[#10b981]">{manager.feedback}%</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#10b981] rounded-full shadow-[0_0_15px_rgba(16,185,129,0.5)] transition-all duration-1000" 
                    style={{ width: `${manager.feedback}%` }}
                  />
                </div>
              </div>

              <button 
                onClick={() => setSelectedManager(manager)}
                className="w-full mt-8 py-3 rounded-xl bg-white/5 border border-white/5 text-[11px] text-white font-bold uppercase tracking-widest hover:bg-[#10b981] hover:text-black hover:border-[#10b981] transition-all duration-300 flex items-center justify-center gap-2 shadow-lg"
              >
                <UserCheck className="h-4 w-4" /> Relatório Completo
              </button>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
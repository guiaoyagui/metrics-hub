import { useState, useEffect } from "react";
import Layout from "./layout/Layout";
import Overview from "./pages/Overview";
import AffiliatesPage from "./pages/AffiliatesPage";
import AffiliateDetails from "./pages/AffiliateDetails";
import { fetchDashboardData } from "./services/api";
import LoadingScreen from "./components/ui/LoadingScreen";

export default function App() {
  // --- ESTADOS DE NAVEGAÇÃO ---
  const [activePage, setActivePage] = useState("overview"); // 'overview' ou 'affiliates'
  const [selectedAffiliate, setSelectedAffiliate] = useState(null); // Para ver detalhes de um afiliado

  // --- SEUS ESTADOS ORIGINAIS ---
  const [selectedYear, setSelectedYear] = useState(2026);
  const [data, setData] = useState([]); 
  const [loading, setLoading] = useState(true);

  // --- SUA LÓGICA DE CARREGAMENTO ORIGINAL ---
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const mainData = await fetchDashboardData('planilha_principal');
        console.log("DADOS REAIS DA PLANILHA:", mainData[0]);
        setData(mainData); 
      } catch (error) {
        console.error("Erro na integração Seguro Cloud:", error);
      } finally {
        // Adicionado um pequeno delay para a animação de loading ser apreciada
        setTimeout(() => {
          setLoading(false);
        }, 1200);
      }
    }
    loadData();
  }, []);

  // Função para mudar de página e resetar estados internos
  const handleNavigate = (page) => {
    setActivePage(page);
    setSelectedAffiliate(null);
  };

  // --- LÓGICA DE LOADING SCREEN ---
  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <Layout activePage={activePage} onNavigate={handleNavigate}>
      {/* 
          LÓGICA DE RENDERIZAÇÃO DINÂMICA:
          1. Se a página for 'overview', mostra o dashboard.
          2. Se for 'affiliates', verifica se existe um afiliado selecionado.
             - Se sim, mostra o AffiliateDetails.
             - Se não, mostra a lista de AffiliatesPage.
      */}
      {activePage === "overview" ? (
        <Overview 
          rows={data} 
          loading={loading} 
          selectedYear={selectedYear} 
          onYearChange={(y) => setSelectedYear(y)}
        />
      ) : (
        selectedAffiliate ? (
          <AffiliateDetails 
            affiliate={selectedAffiliate} 
            onBack={() => setSelectedAffiliate(null)} 
          />
        ) : (
          <AffiliatesPage 
            onSelectAffiliate={(affiliate) => setSelectedAffiliate(affiliate)} 
          />
        )
      )}
    </Layout>
  );
}
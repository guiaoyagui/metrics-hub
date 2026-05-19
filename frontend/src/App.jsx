import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Layout from "./layout/Layout";
import Overview from "./pages/Overview";
import AffiliatesPage from "./pages/AffiliatesPage";
import AffiliateDetails from "./pages/AffiliateDetails";
import Managers from './pages/Managers';
import { fetchDashboardData } from "./services/api";
import LoadingScreen from "./components/ui/LoadingScreen";

export default function App() {
  const location = useLocation();

  // --- CONTROLE DE ROTA ---
  let activePage = "overview";
  if (location.pathname === "/afiliados") activePage = "affiliates";
  if (location.pathname === "/gerentes") activePage = "managers";

  // --- ESTADOS ---
  const [selectedAffiliate, setSelectedAffiliate] = useState(null); 
  const [selectedYear, setSelectedYear] = useState(2026);
  const [data, setData] = useState([]); // Dados da Visão Geral
  const [managersRawData, setManagersRawData] = useState(null); // CACHE DA LIDERANÇA
  const [loading, setLoading] = useState(true);
  const [primaryRawData, setPrimaryRawData] = useState(null); // NOVO

  // --- LÓGICA DE CARREGAMENTO CENTRALIZADA (OTIMIZADA) ---
  useEffect(() => {
    async function loadAllData() {
      setLoading(true);
      try {
        // Carrega as duas fontes de dados simultaneamente para ganhar tempo
const [mainResponse, managersResponse] = await Promise.all([
  fetch(`${import.meta.env.VITE_API_URL}/api/dashboard?tipo=planilha_principal`).then(res => res.json()),
  fetch(import.meta.env.VITE_API_URL_MANAGERS).then(res => res.json())
]);

setData(mainResponse.data ?? []);         // linhas mensais
setPrimaryRawData(mainResponse);          // objeto completo com compraDeMidia
        setManagersRawData(managersResponse); // Guarda os dados dos gerentes no "bolso" (cache)
        
      } catch (error) {
        console.error("Erro na integração Seguro Cloud:", error);
      } finally {
        // Mantendo o seu delay original de 1.2s para a animação da LoadingScreen
        setTimeout(() => {
          setLoading(false);
        }, 1200);
      }
    }
    loadAllData();
  }, []);

  // Limpa o zoom do afiliado ao trocar de página
  useEffect(() => {
    setSelectedAffiliate(null);
  }, [location.pathname]);

  if (loading) {
    return <LoadingScreen />;
  }

  // --- RENDERIZAÇÃO ---
  const renderContent = () => {
    switch (activePage) {
      case "managers":
        // Passamos o rawData que já foi carregado no início. 
        // Agora o componente Managers não precisa mais fazer fetch!
        return <Managers rawData={managersRawData} />;
        
      case "affiliates":
        if (selectedAffiliate) {
          return <AffiliateDetails affiliate={selectedAffiliate} onBack={() => setSelectedAffiliate(null)} />;
        }
        return <AffiliatesPage onSelectAffiliate={(affiliate) => setSelectedAffiliate(affiliate)} />;
        
      case "overview":
      default:
return (
  <Overview 
    rows={data} 
    managersRawData={managersRawData}
    primaryRawData={primaryRawData}
    loading={loading} 
    selectedYear={selectedYear} 
    onYearChange={(y) => setSelectedYear(y)}
  />
);
    }
  };

  return (
    <Layout activePage={activePage}>
      {renderContent()}
    </Layout>
  );
}
import { useState, useEffect } from "react";
import Layout from "./layout/Layout";
// Caminhos corrigidos para a pasta 'pages' conforme sua imagem
import Overview from "./pages/Overview"; 
import Affiliates from "./pages/Affiliates";
// FileUploader agora encontrado corretamente em 'components'
import FileUploader from "./components/FileUploader"; 
import { getAffiliates } from "./services/affiliateService";

export default function App() {
  const [rows, setRows] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        const data = await getAffiliates();
        const safeData = data || []; 

        const normalized = safeData.map(item => ({
          ...item,
          "Affiliate username": item.name || "Sem Nome",
          "FTDs": item.ftds || 0,
          commission: item.commission || 0,
          net_pnl: item.net_pnl || (item.commission ? item.commission * 0.8 : 0)
        }));
        
        setRows(normalized);
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
        setRows([]); 
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const renderContent = () => {
    if (activeTab === "overview") return <Overview rows={rows} />;
    if (activeTab === "affiliates") return <Affiliates rows={rows} />;
  };

// Substitua o retorno do seu App.jsx por este:
return (
  <Layout activeTab={activeTab} onTabChange={setActiveTab}>
    <main className="min-h-[600px]">
      {loading ? (
        <div className="flex flex-col items-center justify-center h-[400px] gap-4">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-muted-foreground animate-pulse font-medium">Sincronizando com Seguro Cloud...</p>
        </div>
      ) : (
        // Passamos o FileUploader e os dados para o conteúdo
        activeTab === "overview" ? (
          <Overview 
            rows={rows} 
            onTabChange={setActiveTab}
            uploader={<FileUploader onLoad={(data) => setRows(data)} />} 
          />
        ) : (
          <Affiliates rows={rows} />
        )
      )}
    </main>
  </Layout>
);
}
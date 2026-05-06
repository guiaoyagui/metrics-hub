import * as mock from '../utils/mockData';

// Puxa a URL da Vercel ou do ambiente local
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Função auxiliar para lidar com o fetch de forma padronizada
const fetchData = async (tipo) => {
  try {
    const url = API_URL.includes('script.google.com') 
      ? `${API_URL}?tipo=${tipo}` 
      : `${API_URL}/api/${tipo}`;

    const response = await fetch(url);
    if (!response.ok) throw new Error(`Erro: ${response.status}`);
    
    const json = await response.json();
    
    // Retorna os dados se existirem, caso contrário retorna o mock como fallback
    return json.data || json || [];
  } catch (error) {
    console.error(`Erro ao buscar ${tipo}, usando dados mock:`, error);
    // Em caso de erro na rede, ele ainda retorna o mock para o site não quebrar
    return mock[`mock${tipo.charAt(0).toUpperCase() + tipo.slice(1)}`] || [];
  }
};

export const getAffiliates = async () => {
  return await fetchData('affiliates');
};

export const getFinancialData = async () => {
  return await fetchData('financialData');
};

export const getKpis = async () => {
  return await fetchData('kpis');
};
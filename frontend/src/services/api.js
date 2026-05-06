// src/services/api.js
import { transformSheetData } from '../utils/dataTransformers';

// No Vercel, o VITE_API_URL será a sua URL do Google (terminando em /exec)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const fetchDashboardData = async (tipo) => {
  try {
    // AJUSTE AQUI: O Apps Script recebe o parâmetro direto na URL principal
    // Se for localhost, ele mantém o padrão. Se for a URL do Google, ele usa o formato correto.
    const url = API_URL.includes('script.google.com') 
      ? `${API_URL}?tipo=${tipo}` 
      : `${API_URL}/api/dashboard?tipo=${tipo}`;

    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Erro na rede: ${response.status}`);
    }

    const json = await response.json();
    
    // O Apps Script geralmente retorna o array direto ou dentro de um objeto.
    // Mantive sua lógica de verificar json.data para manter compatibilidade.
    if (json.data && json.data.length > 0) {
      return json.data; 
    }
    
    // Caso o Apps Script retorne o array diretamente (comum em implementações simples)
    if (Array.isArray(json)) {
      return json;
    }
    
    return [];
  } catch (error) {
    console.error(`Erro ao carregar ${tipo}:`, error);
    return [];
  }
};
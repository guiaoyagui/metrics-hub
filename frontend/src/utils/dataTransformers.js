// src/utils/dataTransformers.js

export const transformSheetData = (rows, columnName) => {
  // Estrutura inicial padrão para evitar o erro de 'undefined'
  const years = { 
    2023: Array(12).fill(0), 
    2024: Array(12).fill(0), 
    2025: Array(12).fill(0), 
    2026: Array(12).fill(0) 
  };

  if (!rows || !Array.isArray(rows) || rows.length === 0) {
    return years;
  }

  const monthMap = { 
    'Jan': 0, 'Fev': 1, 'Mar': 2, 'Abr': 3, 'Mai': 4, 'Jun': 5, 
    'Jul': 6, 'Ago': 7, 'Set': 8, 'Out': 9, 'Nov': 10, 'Dez': 11 
  };

  rows.forEach(row => {
    const year = parseInt(row.Ano);
    const monthIdx = monthMap[row.Mês];
    
    // Só preenche se o ano existir no nosso objeto e o mês for válido
    if (years[year] && monthIdx !== undefined) {
      const val = parseFloat(String(row[columnName] || 0).replace(/[^\d.-]/g, ''));
      years[year][monthIdx] = isNaN(val) ? 0 : val;
    }
  });

  return years;
};

// Exportamos com o nome que o Overview.jsx espera
export const transformDashboardData = (rows) => ({
  ftdQty: transformSheetData(rows, 'FTDs'),
  depVal: transformSheetData(rows, 'Depósitos'),
  ret: transformSheetData(rows, 'Retiradas'),
});
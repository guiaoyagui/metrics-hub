export const parseDashboardCSV = (csvText) => {
  const lines = csvText.split('\n');
  const headers = lines[0].split(','); // Geralmente os anos ou nomes das colunas
  const data = [];

  for (let i = 1; i < lines.length; i++) {
    const currentLine = lines[i].split(',');
    if (currentLine.length > 1) {
      data.push(currentLine);
    }
  }
  return { headers, data };
};

// Função específica para formatar os anos para o gráfico
export const formatDataForChart = (csvData, yearColumnIndex) => {
  return csvData.data.map(row => parseFloat(row[yearColumnIndex]) || 0);
};
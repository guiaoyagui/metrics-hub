// frontend/src/services/affiliateService.js
import * as mock from '../utils/mockData';

// Simula um pequeno atraso de rede
const delay = (ms) => new Promise(res => setTimeout(res, ms));

export const getAffiliates = async () => {
  await delay(400); 
  return mock.mockAffiliates;
};

export const getFinancialData = async () => {
  await delay(400);
  return mock.mockFinancialData;
};

export const getKpis = async () => {
  await delay(400);
  return mock.mockKpis;
};
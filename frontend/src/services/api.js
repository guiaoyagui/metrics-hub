export const api = {
  get: async (endpoint) => {
    console.log(`Simulando GET para ${endpoint}`);
    return { data: [] }; // Retorno neutro
  }
};
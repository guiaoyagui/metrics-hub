import express from 'express';
import axios from 'axios';
import cors from 'cors';
import 'dotenv/config'; // Forma simplificada de carregar o .env em ES Modules

// ==========================================================
// 🔍 TESTE DO .ENV (Isso vai aparecer no terminal do Node.js)
// ==========================================================
console.log("=== TESTE DE VARIÁVEIS DE AMBIENTE ===");
console.log("URL do Apps Script:", process.env.APPS_SCRIPT_URL ? "✅ ENCONTROU A URL" : "❌ NÃO ENCONTROU");
console.log("Porta do Servidor:", process.env.PORT ? `✅ ENCONTROU: ${process.env.PORT}` : "⚠️ NÃO ENCONTROU (Vai usar a 3001 padrão)");
console.log("==========================================================");

const app = express();
app.use(cors());

// A URL que você configurou no seu .env do backend
const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL;

app.get('/api/dashboard', async (req, res) => {
  const { tipo } = req.query;

  try {
    if (!APPS_SCRIPT_URL) {
      throw new Error("APPS_SCRIPT_URL não definida no .env");
    }

    // O backend faz a chamada para o Google Apps Script
    const response = await axios.get(`${APPS_SCRIPT_URL}?tipo=${tipo}`);
    
    // Retorna os dados para o seu frontend React
    res.json(response.data);
  } catch (error) {
    console.error("Erro ao buscar dados do Google Sheets:", error);
    res.status(500).json({ 
      error: "Erro interno ao processar dados",
      details: error.message 
    });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Servidor Seguro Cloud rodando na porta ${PORT}`);
});
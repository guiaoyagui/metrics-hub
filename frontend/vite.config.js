import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'url'; // Adicione isso
import path from 'path';

// Pega o caminho do diretório atual de forma compatível com ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // Opcional: Garante que o build vá para a pasta 'dist' (padrão da Vercel)
  build: {
    outDir: 'dist',
  }
});
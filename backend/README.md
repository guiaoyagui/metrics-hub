# 🚀 Seguro Affiliate - API Engine

O **Seguro Affiliate** é o motor central de processamento e inteligência do ecossistema de afiliados **SeguroPlay**. Esta API foi projetada para oferecer alta performance, automação de leads e rastreamento de métricas em tempo real, seguindo os padrões de design "Dark Premium" e "Urban Night" do projeto.

---

## 🛠 Tech Stack de Elite

Para garantir a escalabilidade e a segurança exigidas pelo ecossistema, o backend foi construído com:

*   **Runtime**: Node.js
*   **Linguagem**: TypeScript (Tipagem estática e segurança)
*   **Framework**: Express
*   **Integrações**: Seguro Cloud Sync & LeadFlow Pro
*   **Autenticação**: JWT (JSON Web Tokens)

---

## 📋 Pré-requisitos

*   **Node.js**: v18.0.0 ou superior
*   **Gerenciador de Pacotes**: npm ou yarn

---

## ⚙️ Instalação e Inicialização

1.  **Clone o repositório e acesse a pasta do backend:**
    ```bash
    cd backend
    ```

2.  **Instale as dependências:**
    ```bash
    npm install
    ```

3.  **Configure as Variáveis de Ambiente:**
    Crie um arquivo `.env` na raiz da pasta `backend` seguindo o modelo:
    ```env
    PORT=3001
    DATABASE_URL="sua_conexao_db"
    JWT_SECRET="seu_segredo_premium"
    CLOUD_SYNC_KEY="chave_seguro_cloud"
    ```

4.  **Inicie em ambiente de desenvolvimento:**
    ```bash
    npm run dev
    ```

---

## 📡 Endpoints Principais (v1)

A API segue os princípios REST para garantir uma integração fluida com o frontend em React.

| Método | Endpoint | Função |
| :--- | :--- | :--- |
| `GET` | `/api/v1/kpis` | Retorna métricas consolidadas (FTDs, Registros, Net P&L). |
| `GET` | `/api/v1/affiliates` | Listagem completa de afiliados com filtros avançados. |
| `POST` | `/api/v1/import` | Processamento de arquivos CSV para automação de leads. |
| `GET` | `/api/v1/evolution` | Dados para o gráfico de evolução diária. |

---

## 🏗 Estrutura do Projeto
```text
backend/
├── src/
│   ├── controllers/    # Manipuladores de requisições
│   ├── services/       # Regras de negócio e lógica de comissões
│   ├── routes/         # Definição das rotas da API
│   ├── models/         # Definição de tipos e interfaces (TS)
│   └── server.ts       # Ponto de entrada da aplicação
├── .env.example        # Exemplo de configuração de ambiente
└── tsconfig.json       # Configurações do compilador TypeScript
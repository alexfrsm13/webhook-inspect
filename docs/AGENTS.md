# 🤖 AGENTS.md — Contexto para Agentes de IA

> **Este documento é o ponto de entrada para qualquer agente de IA** que precise compreender, modificar ou estender o projeto **Webhook Inspect**.

---

## Visão Geral do Projeto

**Webhook Inspect** é uma aplicação full-stack para **capturar, inspecionar e debugar requisições de Webhooks em tempo real**. Pense nela como um "Postman reverso" — em vez de enviar requisições, ela **recebe** requisições HTTP de terceiros, armazena-as e permite visualizá-las em uma interface web. Além disso, conta com integração de IA para geração automática de código para handlers de webhook.

### Propósito Principal

Desenvolvedores que integram serviços como Stripe, GitHub, Twilio, etc., precisam debugar os Webhooks que esses serviços enviam. O Webhook Inspect fornece:

1. Uma URL de **captura** (`/capture/*`) para receber qualquer requisição HTTP
2. Uma **API REST** para consultar e listar, além de **gerar handlers de webhooks completos em TypeScript via IA** 
3. Uma **interface web** para visualizar o método, headers, body e metadados de cada webhook

---

## Arquitetura — Monorepo com 2 Workspaces

```
webhook-inspect/
├── api/          → Backend (Fastify + PostgreSQL + AI SDK / Gemini)
├── web/          → Frontend (React + Vite + TanStack)
├── docs/         → Documentação do projeto
├── package.json  → Workspace root (pnpm workspaces)
└── pnpm-workspace.yaml
```

| Workspace | Stack Principal                                  | Porta Padrão |
| --------- | ------------------------------------------------ | ------------ |
| `api`     | Fastify 5, Drizzle ORM, PostgreSQL 17, Zod 4, AI SDK | `3333`   |
| `web`     | React 19, Vite 8, TailwindCSS 4, TanStack Router | `5173`       |

---

## 📚 Documentação Obrigatória

Antes de realizar qualquer alteração, **leia os seguintes documentos**:

| Documento                    | Conteúdo                                                                                           |
| ---------------------------- | -------------------------------------------------------------------------------------------------- |
| [`docs/prd.md`](./prd.md)   | Product Requirements Document — funcionalidades, rotas do frontend, links da API e documentação    |
| [`docs/sdd.md`](./sdd.md)   | System Design Document — stack tecnológica detalhada, endpoints da API com schemas de request/response |

---

## Convenções e Padrões

### Código

- **Linguagem**: TypeScript (strict mode) em ambos os workspaces
- **Linter/Formatter**: Biome (v2.4.9) — sem Prettier/ESLint
- **Estilo de código**:
  - Aspas simples (`'single quotes'`)
  - Sem ponto-e-vírgula (`semicolons: asNeeded`)
  - Trailing commas em todos os lugares
  - Indentação com espaços (2 espaços)
  - Organização automática de imports ativada

### API

- Todas as rotas da API ficam em `api/src/routes/`, cada arquivo exporta um plugin Fastify do tipo `FastifyPluginAsyncZod`
- Validação de entrada e saída feita com **Zod** via `fastify-type-provider-zod`
- Integração com Gemini hospedada usando `@ai-sdk/google` (`gemini-2.5-pro`)
- Schemas de resposta são derivados do schema do banco via `drizzle-zod` (`createSelectSchema`)
- Path aliases: `@/*` → `./src/*`

### Frontend

- Roteamento via **TanStack Router** (nested routes em `web/src/routes/`)
- State server via **TanStack React Query**
- Requisições HTTP complementares usando **Axios**
- Estilização com **TailwindCSS v4** + `tailwind-merge` + `tailwind-variants`
- Componentes baseados em classes puras, Radix UI e lucide-react (theme estético similar a `webhook.cool`)
- Tema dark com paleta customizada
- Fontes: Geist (corpo), JetBrains Mono (código)

### Banco de Dados

- **PostgreSQL 17** via Docker (`api/docker-compose.yml`)
- ORM: **Drizzle ORM** com casing `snake_case`
- Migrations em `api/src/db/migrations/`
- Schema definido em `api/src/db/schema/`
- IDs gerados com **UUIDv7** (ordináveis cronologicamente)

---

## Estrutura de Diretórios Detalhada

### API (`api/`)

```
api/
├── src/
│   ├── server.ts              → Entry point (configura Fastify, CORS, Swagger, rotas)
│   ├── env/
│   │   └── index.ts           → Validação de variáveis de ambiente com Zod (inclui GOOGLE_GENERATIVE_AI_API_KEY)
│   ├── db/
│   │   ├── index.ts           → Conexão com PostgreSQL via Drizzle
│   │   ├── schema/
│   │   │   ├── index.ts       → Barrel export dos schemas
│   │   │   └── webhooks.ts    → Schema da tabela `webhooks`
│   │   ├── migrations/        → SQL migrations
│   │   └── seed.ts            → Seed com dados fake de Stripe via Faker.js
│   └── routes/
│       ├── list-webhooks.ts   → GET /api/webhooks (paginação por cursor)
│       ├── get-webhook.ts     → GET /api/webhooks/:id
│       ├── delete-webhook.ts  → DELETE /api/webhooks/:id
│       ├── generate-handler.ts→ POST /api/generate (Gerador de TS Type & Handler via Gemini 2.5 Pro)
│       └── capture-webhook.ts → ALL /capture/* (captura qualquer HTTP method)
├── docker-compose.yml         → PostgreSQL 17 local
├── drizzle.config.ts          → Configuração do Drizzle Kit
├── biome.json                 → Configuração de linting/formatting
└── .env                       → Variáveis de ambiente
```

### Frontend (`web/`)

```
web/
├── src/
│   ├── main.tsx               → Entry point (cria o router)
│   ├── index.css              → Tema global (TailwindCSS v4 + tokens custom)
│   ├── routeTree.gen.ts       → Gerado pelo TanStack Router
│   ├── routes/
│   │   ├── __root.tsx         → Root layout (Sidebar persitente)
│   │   ├── index.tsx          → Index state ("Select a webhook")
│   │   └── webhooks.$id.tsx   → Detalhes do webhook selecionado
│   └── components/
│       ├── sidebar.tsx            
│       ├── webhooks-list.tsx      
│       ├── webhook-details.tsx    
│       ├── error-state.tsx
│       ├── skeletons/             → Fallbacks pro React Suspense
│       └── ui/
│           ├── badge.tsx          
│           ├── checkbox.tsx       
│           ├── code-block.tsx     
│           └── icon-button.tsx    
├── vite.config.ts             
└── biome.json                 
```

---

## Como Executar Localmente

### Pré-requisitos

- **Node.js** ≥ 24
- **pnpm** ≥ 10.33
- **Docker** (para PostgreSQL)
- **Gemini API Key** (para IA)

### Passo a Passo

```bash
# 1. Instalar dependências
pnpm install

# 2. Configurar os arquivos .env (`api/.env`)
# Preencha seu DATABASE_URL e sua GOOGLE_GENERATIVE_AI_API_KEY.

# 3. Subir o PostgreSQL via Docker
cd api && docker compose up -d

# 4. Rodar as migrations
pnpm db:migrate

# 5. Opcional: Popular banco via seed (Mocks de Stripe)
pnpm db:seed

# 6. Iniciar a API em dev mode
pnpm dev

# 7. Em outro processo/terminal, iniciar a Interface
cd web && pnpm dev
```

### URLs em Desenvolvimento

| Serviço          | URL                            |
| ---------------- | ------------------------------ |
| API              | `http://localhost:3333`        |
| Documentação API | `http://localhost:3333/docs`   |
| Frontend         | `http://localhost:5173`        |
| Drizzle Studio   | via `pnpm db:studio` na `api` |

---

## Variáveis de Ambiente

### API (`api/.env`)

| Variável                        | Descrição                                 | Valor Padrão                                         | Obigatória |
| ------------------------------- | ----------------------------------------- | ---------------------------------------------------- | ---------- |
| `NODE_ENV`                      | Ambiente de execução                      | `development`                                        | Não        |
| `PORT`                          | Porta HTTP                                | `3333`                                               | Não        |
| `DATABASE_URL`                  | Conexão com PostgreSQL                    | `postgresql://docker:docker@localhost:5432/webhooks`  | Sim        |
| `GOOGLE_GENERATIVE_AI_API_KEY`  | Chave de API do Google/Gemini             | -                                                    | Sim        |

---

## Scripts Disponíveis

### API (`api/package.json`)

| Script          | Comando                                  | Descrição                        |
| --------------- | ---------------------------------------- | -------------------------------- |
| `dev`           | `tsx watch --env-file=.env src/server.ts`| Backend em dev (HMR)             |
| `start`         | `node dist/server.js`                    | Backend build                    |
| `format`        | `biome format --write`                   | Formatação                       |
| `db:generate`   | `drizzle-kit generate --name`            | DB migrations                    |
| `db:migrate`    | `drizzle-kit migrate`                    | Run migrations                   |
| `db:studio`     | `drizzle-kit studio`                     | Interface do BD                  |
| `db:seed`       | `tsx --env-file=.env src/db/seed.ts`     | Popula webhooks                  |

### Frontend (`web/package.json`)

| Script  | Comando                     | Descrição                        |
| ------- | --------------------------- | -------------------------------- |
| `dev`   | `vite`                      | Frontend (modo dev)              |
| `build` | `tsc -b && vite build`      | Types checkers e build produção  |

---

## Dicas para Agentes

1. **Sempre valide os schemas Zod** e retorne tipagens corretas tanto no frontend como no Fastify.
2. **Não modifique `routeTree.gen.ts`** — é recriado sempre que um arquivo muda no diretório `routes/`.
3. Use o `axios` nas mutações complexas caso preferir no lugar do `fetch` genérico. 
4. Os handlers de webhooks que a aplicação gera usam inteligência artificial (Gemini) e fazem inferência cruzada das schemas unidas e passadas pro system prompt via `/api/generate`.
5. **IDs no Postgres são UUIDv7** que garantem inserções sequenciais cronológicas no banco (ideal para paginação simples).

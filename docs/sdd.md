# 🏗️ SDD — System Design Document

## Webhook Inspect

**Versão:** 1.1.0  
**Autor:** Alex Fernando  
**Última atualização:** Março 2026

---

## 1. Stack Tecnológica

### 1.1 Infraestrutura Básica

| Componente        | Tecnologia                 | Versão    | Propósito                           |
| ----------------- | -------------------------- | --------- | ----------------------------------- |
| Package Manager   | pnpm                       | ≥ 10.33   | Gerenciamento workspaces            |
| Monorepo          | pnpm workspaces            | -         | Multi-projeto (api / web)           |
| Linguagem         | TypeScript                 | ~5.9.3    | Tipos cross-stack                   |
| Banco de Dados    | PostgreSQL                 | 17        | Armazenamento via Docker (Compose)  |

### 1.2 Backend (`api/`)

| Componente         | Tecnologia                   | Versão   | Propósito                                    |
| ------------------ | ---------------------------- | -------- | -------------------------------------------- |
| Framework HTTP     | Fastify                      | ^5.8.4   | Engine de Servidor Node de alta performance  |
| ORM                | Drizzle ORM                  | ^0.45.1  | Acesso SQL Type Safe & Migrations            |
| Validação          | Zod + fastify-type-prov-zod  | ^4.3.6   | Garantir dados de in e out estritamente tipados |
| GenAI SDK / Models | Vercel AI SDK + Google       | ^3+      | API Unificada de Modelagem (Gemini 2.5 Pro)  |
| OpenAPI Docs       | fastify-swagger + Scalar     | ^9+      | Self-hosted interface API view               |
| Utilities          | pg, uuidv7, dotenv, faker    | váriadas | Drivers e geradores mocks de evento Stripe   |

### 1.3 Frontend (`web/`)

| Componente         | Tecnologia                  | Versão     | Propósito                                  |
| ------------------ | --------------------------- | ---------- | ------------------------------------------ |
| Visual Components  | React                       | ^19.2.4    | Lib base client                            |
| Framework Dev      | Vite                        | ^8.0.1     | Bundler de projeto ultra-rápido            |
| Routing            | TanStack Router             | ^1.168.7   | Geração automática de Router via file tree |
| Query Manager      | TanStack React Query        | ^5.95.2    | Ferramenta global de Data Fetch e Cache    |
| HTTP Client        | Axios                       | ^1.14.0    | Simplificador global de HTTP               |
| Code Viewing       | Shiki                       | ^4.0.2     | Parsing e highlighting universal de code block |
| Styling Base       | TailwindCSS                 | ^4.2.2     | Motor CSS 4 (Theme directive based)          |
| Styling Utilities  | tw-merge, tailwind-variants | -          | Combina e mescla estilizamentos complexos  |
| Base UI Libs       | Radix UI (Dialog, Checkbox) | ^1+        | Componentes headless 100% de acessibilidade  |

---

## 2. Arquitetura do Sistema

```
                      (HTTP Wildcard POST/PUT/GET)
                      --------------------------►
 [ Serviços Externos ]                          [ API FASTIFY Server ]
 (Stripe/Github, etc)                           |    (Port 3333)     |
                                                |                    |
                                                ▼                    ▼
                                          [PostgreSQL 17]      [LLM Gemini 2.5]
 [ Client User (React) ]                        ▲                    ▲
 |   (Port 5173)       |                        |                    |
 | - Axions Tanstack   | -----------------------+--------------------+
 | - UI Components     |   (REST GET / DELETE)  |  (REST AI PARSER)
 -----------------------
```

---

## 3. Endpoints da API

Abaixo a especificação central. Todos são rigidamente tipados no Swagger via Zod. O frontend deduz esses tipos através da tipagem providenciada ou reescrevendo clients.

### 3.1 `GET /api/webhooks` — Listar Paginada
**Cursor Pagination Baseado em UUIDv7**
- `limit` - Quantia.
- `cursor` - UUID chave partindo do ponto decrescente referencial em busca sequêncial da base.
- **Response `200`**: Arrays de `webhooks` e um `nextCursor` key.

### 3.2 `GET /api/webhooks/:id` — Recuperar Info
**Detalhe Absoluto do Payload Interceptado**
- Path Params: `id` (uuidv7 char text ID)
- **Response `200`**: Documento unificado. Traz os objects `headers` e `body` em seu exato schema não modificado.

### 3.3 `DELETE /api/webhooks/:id` — Remoção Single
**Ação Destrutiva**
- Retorna `204 No Content`.

### 3.4 `POST /api/generate` — Code Generation (IA)
Gera arquivos de sistema TypeScript baseado no JSON dos ID's enviados.
- **Request Body**:
  ```json
  { "webhookIds": ["0196f1a...", "019448..."] }
  ```
- **Processamento Backend**: 
  Conecta com PG DB para extrair corpos/payloads literais dos ids referidos. Combina os eventos, cria o `System Prompt` contendo exigências sobre Zod, Typos inferred e criação de funções de chave com base nesses Payloads, e empurra no LLM. Retorna `code`.
- **Response `201`**:
  ```json
  { "code": "import { z } from 'zod'; \n const StripeBaseEvent = ..." }
  ```

### 3.5 `ALL /capture/*`
Um interceptor passivo. Recebe, extrai IP (`request.ip`), header strings, methods e raw text body e joga no PostgreSQL usando ID sequencial (`id()` custom). 

---

## 4. Integração de IA (AI SDK + GEMINI)

O sistema optou usar recursos avançados da **Vercel AI SDK**, operante a nível servidor.
**Motivadores Tecnológicos**:
- O `google('gemini-2.5-pro')` possui 1M a 2M token-logic window context e capacidade analítica extrema para derivar tipos complexos recursivos num log string gigante (inúmeros payloads webhook em fileira).
- Evita escrever um AST tree parser manual em code-logic base, pois a rede resolve e escreve puramente strings.
- **Escalabilidade**: Amanhã, se for desejado trocar `google('gemini-2.5-pro')` para `openai('gpt-4o')`, só a factory precisará de adaptação no route (se muito). 

---

## 5. Front End Design Decisions Integradas

### 5.1 Nested Layout e Route Tree
O `Tanstack Router` mudou o paradigma para ser "Route Based Component Fetch". Em `__root.tsx`, o layout tem Split/Panels do `react-resizable-panels`. A lista fica sempre ancorada e o Outlet dinâmico rende:
1. `index.tsx`: Component null referenciando aviso "Select webhook".
2. `webhooks.$id.tsx`: Wrapper usando `<Suspense timeout>` pro `<WebhookDetails>` componente principal, mantendo UX incrivelmente rápida e state isolado do ID via cache hit do React Query.

### 5.2 Estética Custom 
Foco do UX em paletas "zinco". As scrollbars foram personalizadas nativamente no global CSS para não sobrepor telas. Os loading blocks (Skeletons) têm animação pulse sombrios. Formatos estritos inspirados no estilo Vercel / Webhook.Cool. 

---

## 6. Model Data e Tipo TypeScript Reversos
O banco injeta Drizzle Tables. A biblioteca `drizzle-zod` garante que o que o Drizzle ORM sabe sobre a tabela `webhooks` resulte na mesma variável `z.object` que o Endpoint Fastify exigirá pra tipar, blindando o ecossistema. Tipagem de listagem e de response de um único model é dividida organicamente, isolando campos confidenciais ou irrelevantes à busca rápida. 

O arquivo .env principal carrega o schema via:
```typescript
const envSchema = z.object({
  DATABASE_URL: z.url(),
  GOOGLE_GENERATIVE_AI_API_KEY: z.string(), // Nova obrigatoriedade em prod/dev.
})
```

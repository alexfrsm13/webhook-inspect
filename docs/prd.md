# 📋 PRD — Product Requirements Document

## Webhook Inspect

**Versão:** 1.1.0  
**Autor:** Alex Fernando  
**Última atualização:** Março 2026

---

## 1. Resumo do Produto

**Webhook Inspect** é uma ferramenta de desenvolvimento que permite **capturar, armazenar e inspecionar requisições HTTP (webhooks)** recebidas de serviços externos em tempo real. E, como diferencial, a ferramenta possui capacidade nativa baseada em IA (via LLMs) para ler payloads variados e gerar **handlers TypeScript robustos com schemas e validadores Zod** de forma automática.

O produto resolve um problema comum enfrentado por desenvolvedores ao integrar APIs de terceiros que enviam webhooks: a dificuldade não apenas de visualizar e debugar os envios, mas de construir rapidamente a tipagem e os controllers seguros para tratá-los no próprio projeto de integração.

---

## 2. Problema

Ao integrar serviços que enviam webhooks (Stripe, GitHub, Shopify, Clerk), desenvolvedores sofrem com:

- **Falta de visibilidade**: Impossível enxergar localmente os payloads em tempo real sem expor portas (ngrok).
- **Trabalho braçal repetitivo**: Analisar dezenas de eventos diferentes num JSON para criar tipagens consistentes ou models TypeScript, escrever cases e switchs e criar validações estritas (`Zod`/`Joi`) pra previnir erros nas assinaturas.
- **Dificuldade de depuração e debug**.

---

## 3. Solução

O Webhook Inspect resolve esses gargalos com:

1. **URL de Captura Universal**: Endpoint que intercepta e persiste completamente as conexões vindas do exterior.
2. **Interface Rica (Web)**: Painel split com modo escuro avançado (inspirado em estética developer/webhook.cool).
3. **Escrita via IA**: Selecione 1 ou múltiplos Webhooks idênticos/diferentes e gere imediatamente o código servidor TypeScript + Zod schema infalível baseado nesses payloads via integrações com o modelo Gemini 2.5 Pro.
4. **Pronto para Equipe**: API estável com documentação exposta.

---

## 4. Usuários-Alvo

- Desenvolvedores Full-stack e Backend que estão conectando infraestruturas a seus próprios microsserviços.
- Tech Leads e Arquitétos escrevendo boilerplate de integração e validadores.
- Profissionais de testes (QA) simulando integrações baseadas em eventos assíncronos.

---

## 5. Funcionalidades

### 5.1 Captura de Webhooks

| Requisito                                   | Status |
| ------------------------------------------- | ------ |
| Aceitar qualquer método HTTP e registrar pathname   | ✅     |
| Capturar headers completos, body validado e IPs     | ✅     |
| Content-Type detection e metadata de tráfego        | ✅     |
| Criação de identificadores sequenciais (UUIDv7)     | ✅     |

### 5.2 Consulta e Ações sobre os Webhooks

| Requisito                                    | Status |
| -------------------------------------------- | ------ |
| Listar webhooks com paginação por cursor     | ✅     |
| Excluir webhooks unitários e específicos     | ✅     |
| Navegar via parâmetros de link e rotas aninhadas | ✅ |

### 5.3 Interface Web

| Requisito                                    | Status |
| -------------------------------------------- | ------ |
| Tema dark e design estetizado profissionalmente     | ✅     |
| Painel responsivo que expõe status code, body, IP, timestamps e tabelas kv (key-value) das origens de requisição | ✅ |
| Componentes com Skeleton de carregamento (Suspense) | ✅ |
| Exibição do payload num bloco de código syntax-highlight | ✅ |
| Sidebar iterável com scroll styles e checkboxes      | ✅ |

### 5.4 Geração Baseada em Conteúdo (GenAI)

| Requisito                                    | Status |
| -------------------------------------------- | ------ |
| Multiseleção de webhooks no frontend                 | ✅     |
| Envio de múltiplos requests em batch para o endpoint da IA | ✅   |
| Interação assíncrona com Gemini e streaming das schemas de validação usando o pacote Zod  | ✅ |

### 5.5 Documentação

| Requisito                                    | Status |
| -------------------------------------------- | ------ |
| Documentação Open API gerada do zod               | ✅ |
| Interface client interativa exposta via @Scalar     | ✅ |

---

## 6. Rotas do Frontend (Nested Tanstack Router)

| Rota              | Componente Associado                 | Descrição                                                 |
| ----------------- | ------------------------------------ | --------------------------------------------------------- |
| `/__root`         | _Root Layout (Sidebar + Outlet)_     | Define a base de toda aplicação e injeta cache providers  |
| `/`               | Index/Blank State                    | Exibido se ninguém clicou no webhook (Aviso de seleção)   |
| `/webhooks/$id`   | Webhook Details + Error State Handlers | Traz as infos brutas detalhadas de 1 registro em suspensão|

---

## 7. Rotas da API

### Base URL: `http://localhost:3333`

### 7.1 Endpoints do Sistema

| Método   | Rota                | Descrição                              | Tag        |
| -------- | ------------------- | -------------------------------------- | ---------- |
| `GET`    | `/api/webhooks`     | Lista paginada webhooks recebidos       | Webhooks   |
| `GET`    | `/api/webhooks/:id` | Visualizar informações detalhadas       | Webhooks   |
| `DELETE` | `/api/webhooks/:id` | Destrói webhook base                    | Webhooks   |
| `POST`   | `/api/generate`     | Dispara LLM que gera schemas Typescript baseado nos event bodies mandados arrayId | Webhooks |

### 7.2 Endpoints Externos e Documentação

| Método    | Rota          | Descrição                                            | Tag       |
| --------- | ------------- | ---------------------------------------------------- | --------- |
| `ALL (*)` | `/capture/*`  | Wildcard interceptor para plataformas terceiras      | External  |
| `GET`     | `/docs`       | Endereço estático interno portando o OpenAPI (Scalar)| Docs      |

---

## 8. Tabelas e Storage

### Tabela `webhooks`

Mapeia propriedades essenciais extraídas antes da descaracterização do Fastify para salvamento no PG v17:

- `id`: char pk.
- `method`, `pathname`, `ip`, `status_code`, `content_type`, `content_length`
- `query_params` e `headers` (colunas nativas em JSONB)
- `body`
- `created_at`

---

## 9. Seed de Dados

Um mock engenhoso está em `api/src/db/seed.ts`. Rodá-lo dispara falsos webhooks baseados no ecossistema do **Stripe**, gerando desde events falsos (como `payment_intent.created`, `invoice.paid`) contendo Headers idênticos aos de produção (como assinaturas `stripe-signature` reais formatadas). Tudo alimentado com chaves sintéticas via `Faker.js`.

---

## 10. Requisitos Não-Funcionais

- **AI Agnosticism Parcial**: Usa o package `@ai-sdk/google` (Vercel AI SDK), permitindo futuramente uma migração do Gemini para OpenAI / Anthropic sem refazer arquitetura de prompts.
- **Zero-Layout-Shift**: A interface protege quebras visuais usando Fallbacks React Suspense no route detail carregando dinamicamente.

---

## 11. Roadmap Futuro (Backlog)

- [ ] Filtro por método HTTP ou Path na lista (SideBar).
- [ ] Ferramenta de disparo via WebSocket (Re-enviar Webhook Capturado localmente no PC).
- [ ] Geração da Tipagem em Go Lang, Rust Lang, e Python.
- [ ] Compartilhamento com Token Temporário (exposição externa limitada).

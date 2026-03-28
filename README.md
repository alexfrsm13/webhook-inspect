# Webhook Inspect ⚡

![Cover Design Prototype Placeholder](https://via.placeholder.com/1200x400/0f0f11/FFFFFF?text=Webhook+Inspect)

**Webhook Inspect** é a ferramenta definitiva construída para que desenvolvedores parem de blindar códigos no escuro. Intercepte eventos, examine payloads webhook vindo de serviços externos na hora, e gere seus _Tipos Typescript de Backend_ de forma passiva com o poder da Inteligência artificial e Zod Validation Models.

Desenvolvido inteiramente para produtividade severa.

---

## 🚀 Principais Recursos da Ferramenta

* **Intercepção Global** - Basta disparar para `/capture/*` com qualquer method / verb e content-type; sua aplicação guarda instantaneamente o request com IP, Header, Paths, Metadata, etc.
* **Inspeção Estética em Tempo Real** - Um UI Split Panel refinando logs pesados num bloco Shiki lindamente estruturado, dark-theme ultra-fino otimizado e re-trabalhado (`Tailwind V4`), ideal até as madrugadas. 
* **Gerador de TS Type & Handlers via GenAI (Gemini 2.5 Pro)** - Em vez de ler JSONs absurdamente imensos (ex: Faturas e Checkout Subscriptions do Stripe), clique nos Webhooks, envie p/ IA diretamente na interface, e ela cuspirá um arquivo Typado Zod Validado com inferências exclusivas pronto pro servidor final de seu produto! 
* **Infraestrutura Profunda**:
  * React 19, Vite 8, TanStack Router + React Query e Radix Headless Ui.
  * Node.js Fastify, PostgreSQL 17, Drizzle e SDK AI unificados num ecossistema monorepo (`web/` e `api/`).
* **OpenAPI Ready**: Navegue pelo Scalar Client interativo de forma embutida na plataforma para inspecionar que URLs exatas usar ao acionar scripts paralelos.

---

## 📦 Primeiros Passos e Configuração Local (Setup)

### Componentes de Rede:
* **Node.js** ^24
* **pnpm** ^10
* **Docker / Docker Compose** (para PostgreSQL Nativo).
* **Gemini Chave**: A account gratuita do Google é o suficiente.

### Instalação

**1.** Clone O Código e instale depedências da raiz do Workspace local

```bash
git clone <remote-url> -b main
cd webhook-inspect
pnpm install
```

**2.** Monte o arquivo `.env` do backend (`api/.env`) contendo suas chaves necessárias. Baseie-se no `.env.example`. Você **vai precisar** do seu token da google gemini aqui (`GOOGLE_GENERATIVE_AI_API_KEY`).

**3.** Suba o Servidor Postgres e popule base:
```bash
cd api
docker compose up -d
pnpm db:migrate
# Preencha a base com Webhooks fictícios do Stripe já preparados para você se divertir!
pnpm db:seed
```

**4.** Execute (Num processo da Esquerda pro backend, Noutro na direita pro frontend!)
```bash
# Processo 1
cd api && pnpm dev

# Processo 2
cd web && pnpm dev
```

Pronto. O projeto de Frontend está de pé escutando no `localhost:5173` e a infraestrutura local em `localhost:3333`. (O Interceptador passivo é exposto em `http://localhost:3333/capture/MEU-NOME-AQUI`).

---

## 🛠️ O que os desenvolvedores vão amar (Stack Detalhado)

Esta base serve não só como plataforma operacional final de webhook sandbox, mas como base formidável de "Template" em tecnologias agressivas modernas.

- Backend foi feito livre do ecossistema Next.js/Nest para privilegiar picos de alto nível de requisição concorrencial (`Fastify` com `zod-type-provider`). 
- ID em Banco de Dados adotado com `UUIDv7`, ou seja: **os IDs são tempo-dependentes**. Nada de colunas criadas só pra "Ordenar Listagem" prejudicando complexidades e indexadores do BD. Aqui basta indexar o UUID por ordem descrescente.
- React utiliza o `Tanstack nested route tree`. Os fallbacks de tela funcionam como encanto sem congelar Sidebar nas travadas de carregamento pesadas simuladas na internet.

<br />

---
_Criado como iniciativa open-source por Alex Fernando no período de inovação experimental das LLM tools._

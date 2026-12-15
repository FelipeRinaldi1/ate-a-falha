# Até a Falha

Plataforma web para acompanhamento completo de **treinos de musculação**, **nutrição** e **evolução corporal**. Centraliza planejamento de fichas, registro de sessões em tempo real, diário alimentar com metas em `g/kg`, acompanhamento histórico de medidas, notificações e compartilhamento por link/QR Code.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Mantine](https://img.shields.io/badge/Mantine-339AF0?style=for-the-badge&logo=mantine&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)

## Funcionalidades

- **Treinos (`/workout`)**: criação e edição de fichas (`A`–`F`), execução em tempo real de séries/cargas/reps, histórico de sessões (`WorkoutLog`), catálogo de exercícios e compartilhamento via código/QR Code.
- **Nutrição (`/nutrition`)**: metas calóricas e de macros (inclusive por `g/kg`), diário alimentar diário, ingestão de água, catálogo TACO, criação de alimentos personalizados e compartilhamento de dietas.
- **Perfil e Métricas (`/profile`)**: cálculo automático de IMC, TMB e GET (escala PAL da FAO), histórico de medições e gráficos de evolução corporal.
- **Notificações**: alertas no aplicativo e lembretes automáticos para refeições planejadas no horário.

## Estrutura do Monorepo

```text
ate-a-falha/
├── apps/
│   ├── api/        # API REST (Express + TypeScript)
│   └── web/        # Frontend (React + Vite + Mantine UI)
├── packages/
│   ├── database/   # Prisma schema, migrations e seeds (PostgreSQL 18)
│   └── shared/     # Schemas Zod, cálculos de domínio e tipo Result
├── pipeline/       # ETL Python (bronze -> silver -> gold) via Docker
├── e2e/            # Testes ponta a ponta (Playwright)
└── docs/           # Arquitetura, runbook, manual e ADRs
```

## Como Rodar Localmente

### Pré-requisitos

- **Node.js 22+** (com workspaces npm)
- **Docker** e **Docker Compose**

### Passo a passo

1. **Instale as dependências na raiz:**

```bash
npm install
```

2. **Configure os arquivos de ambiente a partir dos exemplos:**

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

> Em desenvolvimento local com o PostgreSQL no Docker e a API rodando na sua máquina, use `localhost` em `DATABASE_URL` e `DIRECT_URL` no `apps/api/.env`, mantendo `PORT=3333` e `CORS_ORIGIN="http://localhost:3000"` (cookies com `withCredentials` não funcionam com `CORS_ORIGIN=*`).

3. **Suba o banco, aplique as migrations e rode o seed:**

```bash
npm run db:up
npm run db:migrate
npm run db:seed
```

Contas demo criadas pelo seed:

- `demo@ateafalha.com.br` / `Senha123!` (Perfil principal — Hipertrofia / Plano ABC)
- `banca@ateafalha.com.br` / `Senha123!` (Perfil secundário — Manutenção / Plano AB, ideal para testar compartilhamento)

4. **Inicie a API e o Frontend:**

```bash
npm run dev:api   # Terminal 1 (http://localhost:3333)
npm run dev:web   # Terminal 2 (http://localhost:3000)
```

## Scripts Principais

| Comando | Descrição |
| --- | --- |
| `npm run dev:api` | Sobe o PostgreSQL e inicia a API em modo watch |
| `npm run dev:web` | Inicia o frontend web com Vite |
| `npm run db:migrate` | Aplica as migrations pendentes do Prisma |
| `npm run db:seed` | Popula catálogos (TACO/exercícios) e usuário demo |
| `npm run build` | Gera o Prisma Client e compila todos os workspaces |
| `npm run lint` | Executa o ESLint nos workspaces |
| `npm run test:unit` | Executa os testes unitários (`shared` e `web`) |
| `npm test` | Executa testes unitários, de integração e performance (`shared`, `web` e `api`) |
| `npm run test:e2e` | Executa a suíte ponta a ponta com Playwright |
| `npm run data:pipeline` | Executa o pipeline Python de tratamento de dados |

## Documentação

A documentação técnica e as decisões de arquitetura ficam em [`docs/`](docs/README.md):

- [Visão geral da arquitetura](docs/architecture.md)
- [Guia de operação (testes, pipeline e deploy)](docs/operations.md)
- [Decisões de Arquitetura (ADRs)](docs/adr/)
- [Manual do usuário](docs/manual-do-usuario.md)

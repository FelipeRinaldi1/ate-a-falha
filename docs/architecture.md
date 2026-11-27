# Arquitetura

O **Até a Falha** é um monorepo npm em TypeScript dividido em aplicações (`apps/`) e pacotes compartilhados (`packages/`), além de um pipeline auxiliar em Python (`pipeline/`) e testes E2E (`e2e/`).

## Mapa do Sistema

```mermaid
flowchart LR
    Web["apps/web\nReact + Vite + Mantine"] -->|HTTP + Cookie JWT| API["apps/api\nExpress + TypeScript"]
    Web -.->|Zod + Cálculos| Shared["packages/shared\nSchemas, Logic, Result"]
    API -.->|Zod + Cálculos| Shared
    API -->|Prisma + pg Pool| DBPkg["packages/database\nPrisma Client + Migrations"]
    DBPkg --> PG[("PostgreSQL 18")]
    Pipeline["pipeline/\nPython ETL"] -->|data/gold/*.json| DBPkg
```

## Responsabilidades dos Workspaces

- **`apps/web`**: SPA React organizada por domínio em `src/features/` (`user`, `workout`, `nutrition`, `notification`). Usa TanStack React Query para cache/sincronização e Axios (`withCredentials: true`) para falar com a API.
- **`apps/api`**: API REST sob `/api/v1` dividida por módulo (`user`, `workout`, `nutrition`, `notification`, `share`). Cada módulo segue `router → controller → service → repository`. Também serve imagens estáticas dos exercícios em `/api/v1/assets/exercises`.
- **`packages/shared`**: contratos Zod, padrão `Result`/`AppError`, `validateData` e lógica pura de domínio (`BodyMetricLogic`, `NutritionLogic`, `ShareLogic`).
- **`packages/database`**: `schema.prisma`, migrations, seeds, instância do `PrismaClient` (`@prisma/adapter-pg`) e wrapper `safeCall`.

## Fluxo de uma Requisição

1. Uma feature em `apps/web` dispara uma query/mutation via `axiosInstance` enviando o cookie de sessão.
2. A requisição entra em `apps/api/src/app.ts` passando por `pinoHttp`, `helmet`, `cors`, `apiRateLimiter`, `express.json()` e `cookieParser()`.
3. Rotas privadas passam por `ensureAuthenticated`, que valida o JWT (cookie `token` ou header `Authorization: Bearer`) e injeta `req.user`.
4. O controller valida a entrada com Zod (`@ate-a-falha/shared`) e chama o service, que aplica regras de negócio e acessa o banco pelo repository (`safeCall`).
5. Falhas retornam `Result.failure(AppError)` e são traduzidas em resposta JSON padronizada pelo `globalErrorHandler`.

> Para entender **por que** cada escolha acima foi feita, consulte os [ADRs](adr/).

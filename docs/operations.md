# Guia de Operação

Referência prática para rodar testes, processar dados iniciais e publicar o sistema.

## Variáveis de Ambiente

- **API (`apps/api/.env`)**: baseado em `apps/api/.env.example`. Em dev local com Postgres no Docker e API nativa, use `localhost:5432` em `DATABASE_URL` e `DIRECT_URL`, `PORT=3333` e `CORS_ORIGIN="http://localhost:3000"`.
- **Testes da API (`apps/api/.env.test`)**: aponta para o banco `ate_a_falha_test` com `LOG_LEVEL=silent`.
- **Frontend (`apps/web/.env`)**: baseado em `apps/web/.env.example` (`VITE_API_URL="http://localhost:3333/api/v1"`).

## Testes

| Suíte | Comando | Pré-requisito |
| --- | --- | --- |
| Unitários (`shared` + `web`) | `npm run test:unit` | Nenhum (roda offline) |
| Integração + Performance (`api`) | `npm run test -w @ate-a-falha/api -- --run` | PostgreSQL rodando com migrations aplicadas em `ate_a_falha_test` |
| Todos (unit + api) | `npm test` | PostgreSQL rodando |
| Ponta a ponta (`e2e/`) | `npm run test:e2e` | Banco, API e Web acessíveis (ver `playwright.config.ts`) |

## Pipeline de Dados (TACO e Exercícios)

Os arquivos em `data/` seguem três camadas: `bronze/` (bruto, ex: `taco.bronze.xlsx`), `silver/` (intermediário) e `gold/` (`taco.gold.json` e `exercises.gold.json` consumidos pelos seeds).

O serviço `pipeline` (Python 3.12) fica sob o profile `tools` no `docker-compose.yml` e converte imagens para WebP além de gerar os JSONs `gold`:

```bash
docker compose --profile tools run --rm pipeline
```

## Deploy e Produção

- **Frontend (Vercel)**: configurado em `apps/web/vercel.json`. Defina `VITE_API_URL` apontando para a API publicada.
- **API e Banco (Render / PostgreSQL gerenciado)**:
  - Build na raiz: `npm run build` (gera Prisma Client e compila todos os workspaces).
  - Start: `npm start` (`node dist/server.js`).
  - **SSL do PostgreSQL**: em `NODE_ENV=production`, `packages/database/src/client.ts` habilita SSL com `rejectUnauthorized: false` por padrão. Para verificação estrita de certificado, defina `DATABASE_SSL_REJECT_UNAUTHORIZED=true`.
  - **Health check**: `GET /health` e `GET /api/v1/health` executam `SELECT 1` no PostgreSQL.
  - **Assets de exercícios**: defina `ASSETS_EXERCISES_PATH` se o diretório `public/exercises` não estiver no caminho padrão do servidor.

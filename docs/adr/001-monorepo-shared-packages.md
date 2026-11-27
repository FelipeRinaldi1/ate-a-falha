# ADR-001: Monorepo npm com pacotes compartilhados

- **Status:** Aceito
- **Data:** 2026-08-14

## Contexto
Frontend (`apps/web`) e backend (`apps/api`) precisam validar os mesmos formulários/payloads e executar os mesmos cálculos de IMC, TMB, TDEE e macros. Duplicar essa lógica gera divergência de regras e retrabalho.

## Decisão
Adotar monorepo com npm workspaces contendo `@ate-a-falha/shared` (schemas Zod, cálculos puros e `Result`) e `@ate-a-falha/database` (Prisma Client, migrations e seeds).

## Alternativas consideradas
- Repositórios separados com pacote publicado no npm — sobrecarga de versionamento para um único time.
- Duplicar tipos e cálculos no front e no back — alto risco de regras divergentes.

## Consequências
- **Positivas:** fonte única de verdade para contratos e regras de negócio; refactors seguros com TypeScript.
- **Trade-offs:** exige `npm run build` respeitando a ordem dos workspaces (`database`/`shared` antes dos `apps`).

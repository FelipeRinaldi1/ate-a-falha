# ADR-007: Organização híbrida de testes por nível

- **Status:** Aceito
- **Data:** 2026-11-27

## Contexto
Testes unitários, de integração/performance e E2E têm escopos e dependências diferentes. Colocar tudo em um projeto separado dificulta refactors; misturar E2E dentro das apps quebra a separação de workspaces.

## Decisão
Adotar organização por nível: unitários colocated (`*.spec.ts(x)`) em `packages/shared` e `apps/web`; integração e performance em `apps/api/src/modules/<domínio>/tests/`; E2E dedicado na raiz em `e2e/specs/*.e2e.ts`.

## Alternativas consideradas
- Projeto único de testes na raiz — aumenta drift entre código e testes unitários.

## Consequências
- **Positivas:** testes unitários evoluem junto ao código; E2E testa o stack completo de forma independente.
- **Trade-offs:** `tsconfig.json` precisa excluir `*.spec.ts` e `*.test.ts` do build de produção.

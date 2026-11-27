# Documentação — Até a Falha

Documentação enxuta focada no que o código sozinho não explica: **visão geral**, **operação** e **decisões de arquitetura (ADRs)**.

## Guias

- [Arquitetura](architecture.md): mapa do monorepo, camadas da API/Web e fluxo de requisição.
- [Operação](operations.md): testes (unitários, integração, performance e E2E), pipeline de dados e deploy.
- [Manual do usuário](manual-do-usuario.md): guia funcional das telas de treino, nutrição, perfil e compartilhamento.

## ADRs (Architecture Decision Records)

Registros curtos (≤ 30 linhas) usando o [template](adr/template.md):

| # | Decisão | Status |
| --- | --- | --- |
| [001](adr/001-monorepo-shared-packages.md) | Monorepo npm com pacotes `@ate-a-falha/shared` e `@ate-a-falha/database` | Aceito |
| [002](adr/002-result-pattern-error-handling.md) | Padrão `Result` (`AppError`) + `safeCall` para tratamento de erros | Aceito |
| [003](adr/003-jwt-cookie-and-bearer-auth.md) | Autenticação JWT via cookie HttpOnly com fallback `Bearer` | Aceito |
| [004](adr/004-nutrition-plan-vs-daily-log.md) | Separação entre planejamento (`Diet`) e registro diário (`DietLog`) | Aceito |
| [005](adr/005-medallion-data-pipeline.md) | Pipeline de dados em camadas Bronze/Silver/Gold via Docker | Aceito |
| [006](adr/006-layered-api-and-feature-web.md) | API em camadas por módulo e Frontend organizado por features | Aceito |
| [007](adr/007-hybrid-test-organization.md) | Organização híbrida de testes por nível (unitário, integração/perf e E2E) | Aceito |

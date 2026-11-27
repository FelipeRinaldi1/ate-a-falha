# ADR-003: Autenticação JWT em cookie com fallback Bearer

- **Status:** Aceito
- **Data:** 2026-08-14

## Contexto
A aplicação web precisa manter sessão autenticada com proteção contra leitura de token por scripts (XSS), mas testes de integração e clientes HTTP precisam autenticar sem depender de cookie jar.

## Decisão
Emitir JWT no cookie `token` (usado pelo `apps/web` com `withCredentials: true`) e aceitar também o header `Authorization: Bearer <token>` no middleware `ensureAuthenticated`.

## Alternativas consideradas
- Token apenas em `localStorage` — mais exposto a ataques XSS.
- Sessão stateful em Redis/PostgreSQL — adiciona infraestrutura extra para o escopo atual.

## Consequências
- **Positivas:** sessão simples no browser e testes de API práticos via header.
- **Trade-offs:** exige `CORS_ORIGIN` explícito (não aceita `*`) e cuidado com flags de cookie cross-site em produção.

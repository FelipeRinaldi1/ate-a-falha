# ADR-006: API em camadas por módulo e Web por features

- **Status:** Aceito
- **Data:** 2026-08-14

## Contexto
O domínio reúne quatro grandes áreas independentes (usuário/métricas, treinos, nutrição e notificações). Separar arquivos globalmente por tipo técnico dificulta navegar e evoluir uma funcionalidade de ponta a ponta.

## Decisão
Organizar `apps/api/src/modules/<domínio>` em camadas (`routers`, `controllers`, `services`, `repositories`) e `apps/web/src/features/<domínio>` agrupando `api/`, `hooks/`, `components/` e `pages/`.

## Alternativas consideradas
- Pastas globais (`src/controllers`, `src/pages`, `src/hooks`) — espalha arquivos de uma mesma feature pelo projeto.

## Consequências
- **Positivas:** alta coesão por domínio e fronteira clara entre HTTP, regra de negócio e acesso ao banco.
- **Trade-offs:** exige disciplina para não chamar `prisma` direto em routers ou services.

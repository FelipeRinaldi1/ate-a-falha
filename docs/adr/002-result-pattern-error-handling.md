# ADR-002: Padrão Result e safeCall para erros

- **Status:** Aceito
- **Data:** 2026-08-14

## Contexto
Lançar exceções diretamente em services e repositories espalha blocos `try/catch`, oculta caminhos de falha na assinatura dos métodos e mistura erros de domínio com exceções do Prisma.

## Decisão
Retornar `Result<T, AppError>` (`success`/`failure`) em validações, services e repositories, usando `safeCall` em `@ate-a-falha/database` para converter erros do Prisma. Apenas controllers encaminham falhas ao `globalErrorHandler`.

## Alternativas consideradas
- Exceções customizadas lançadas em qualquer camada — fluxo implícito e mais propenso a erros não tratados.

## Consequências
- **Positivas:** falhas explícitas nos tipos de retorno e respostas HTTP padronizadas.
- **Trade-offs:** leve verbosidade para checar `result.isFailure()` entre camadas.

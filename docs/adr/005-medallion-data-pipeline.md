# ADR-005: Pipeline de dados em camadas Bronze/Silver/Gold

- **Status:** Aceito
- **Data:** 2026-08-19

## Contexto
Os catálogos iniciais (tabela TACO em planilha `.xlsx` e imagens/dados de exercícios) chegam em formatos heterogêneos e pesados, inadequados para leitura direta pelos seeds da API.

## Decisão
Isolar o tratamento em um container Python (`pipeline/`, Docker profile `tools`) que transforma `data/bronze` → `data/silver` → `data/gold` (JSON normalizado + imagens WebP) consumidos pelos seeds do Prisma.

## Alternativas consideradas
- Fazer parsing de `.xlsx` e conversão de imagens em Node.js durante o seed — acopla libs pesadas na API e lentifica o setup.

## Consequências
- **Positivas:** seed rápido e determinístico; reprocessamento reprodutível em Docker sem poluir o runtime Node.
- **Trade-offs:** exige manter um ambiente Python separado no repositório.

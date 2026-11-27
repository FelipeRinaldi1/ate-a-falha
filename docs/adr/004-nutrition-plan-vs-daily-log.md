# ADR-004: Separação entre planejamento e diário nutricional

- **Status:** Aceito
- **Data:** 2026-08-14

## Contexto
Usuários alteram metas calóricas, macros (`g/kg`) e refeições planejadas ao longo do tempo. Se o consumo diário apontasse direto para o plano editável, mudar a dieta distorceria o histórico passado.

## Decisão
Separar no banco o planejamento (`Diet`, `Meal`, `FoodInMeal`) do registro diário (`DietLog`, `MealLog`, `FoodLog`), indexando `DietLog` por `(userId, date)` único.

## Alternativas consideradas
- Armazenar apenas o plano com marcações de concluído — impossibilita editar a dieta sem corromper dias anteriores.

## Consequências
- **Positivas:** histórico diário preservado e flexibilidade para registrar desvios do plano.
- **Trade-offs:** mais tabelas e endpoints CRUD para manter entre plano e log.

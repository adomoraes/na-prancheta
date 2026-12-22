# Trilha Técnica de SQL — Na Prancheta (Básico, Intermediário e Avançado)

> **Gerado em:** 2026-12-10  
> **SGBD de referência:** PostgreSQL 16 (produção) com notas de equivalência para SQLite (ambiente dev local `backend/database/database.sqlite`)  
> **Escopo:** 14 módulos progressivos (`M1.1` a `M3.5`) e **42 exercícios práticos** construídos sobre o schema real das 20 tabelas de domínio do **Na Prancheta**.

---

## Como usar esta Trilha no NotebookLM

1. Crie um caderno dedicado no NotebookLM chamado **`Trilha SQL — Na Prancheta`**.
2. Suba **4 fontes** neste caderno:
   - `SQL-TRILHA-ESTUDOS.md` *(este arquivo)*
   - `09-arquitetura-c4-dados-e-deploy.md` *(ERD completo + Dicionário de Dados)*
   - `01-visao-produto-e-dominio.md` *(regras de negócio e glossário)*
   - `02-jornadas-personas-permissoes-estados.md` *(estados válidos e RBAC)*
3. No painel **Configurar chat**, selecione **Estilo Personalizado** e **Tamanho: Mais longa**, e cole o prompt abaixo:

```text
Você é meu Mentor Sênior de Banco de Dados e SQL (especialista em PostgreSQL 16 e SQLite).
Conduza os estudos seguindo a trilha em SQL-TRILHA-ESTUDOS.md usando EXCLUSIVAMENTE os nomes físicos reais das 20 tabelas e colunas do Na Prancheta.

Regras:
1. Responda sempre em português do Brasil, de forma prática e técnica.
2. Nunca revele o gabarito dos exercícios antes de eu enviar minha query (exceto se eu pedir explicitamente "mostre o gabarito").
3. Ao corrigir minhas queries, avalie sempre 5 critérios: (a) corretude lógica, (b) nomes reais de tabelas/colunas/enums, (c) tratamento de NULL e valores em *_centavos, (d) isolamento multi-tenant via time_id quando aplicável e (e) performance/legibilidade.
4. Escreva exemplos em PostgreSQL 16 e indique em 1 linha qualquer diferença relevante no SQLite.
5. Em exercícios de INSERT, UPDATE ou DELETE, exija sempre o uso de BEGIN; ... ROLLBACK; para segurança.
```

### Regra de Segurança para Praticar no Banco Real
- Para **consultas (`SELECT`)**, conecte via `psql`, DBeaver, DataGrip ou `sqlite3 backend/database/database.sqlite` e rode diretamente.
- Para **escrita (`INSERT`, `UPDATE`, `DELETE`)**, **sempre** encapsule em uma transação revertida ao final:
  ```sql
  BEGIN;
  -- execute sua query de treino aqui
  -- confira o efeito com um SELECT
  ROLLBACK;
  ```

---

## Mapa Rápido das 20 Tabelas de Domínio

| Contexto | Tabelas Físicas (`backend/database/migrations/`) |
| :--- | :--- |
| **SaaS, Billing & Auditoria** | `planos`, `times`, `assinaturas`, `faturas_cobranca`, `webhook_events`, `impersonation_logs`, `investor_leads` |
| **Usuários, Elenco & Cadastros** | `users`, `atletas`, `locais`, `adversarios`, `posicoes_campo` |
| **Operação do Dia de Jogo** | `partidas`, `confirmacoes_presenca`, `partida_titulares` |
| **Financeiro, Patrimônio & Scout** | `vaquinha_lancamentos`, `caixa_movimentacoes`, `itens_almoxarifado`, `conferencias_malas`, `scouts_partida` |

> **Atenção a convenções do projeto:**
> - **Multi-tenancy:** quase todas as entidades pertencem a um tenant (`time_id` UUID). Em consultas de negócio de um clube, sempre filtre por `time_id`.
> - **Valores monetários:** armazenados como inteiros em centavos (`valor_cota_centavos`, `meta_arrecadacao_centavos`, `valor_devido_centavos`, `valor_centavos`, `preco_mensal_centavos`, `preco_anual_centavos`). Divida por `100.0` para exibir em reais.
> - **Booleanos:** no PostgreSQL use `TRUE`/`FALSE`; no SQLite `1`/`0` (SQLite 3.23+ também aceita `TRUE`/`FALSE`).

---

# Nível 1 — Básico (Consultas e Manipulação em 1 Tabela)

## M1.1 — `SELECT`, Aliases, `DISTINCT`, `ORDER BY`, `LIMIT` e `OFFSET`

### Conceito
A cláusula `SELECT` projeta apenas as colunas necessárias (evite `SELECT *` em produção). `AS` cria aliases legíveis, `DISTINCT` remove duplicatas, `ORDER BY` ordena resultados (`ASC`/`DESC`) e `LIMIT`/`OFFSET` faz paginação.

### Exemplo Comentado (PostgreSQL 16 / SQLite)
```sql
-- Lista os 10 primeiros atletas ativos de um time, ordenados pelo número da camisa
SELECT
    apelido,
    numero_camisa AS camisa,
    posicao_principal AS posicao
FROM atletas
WHERE time_id = '00000000-0000-0000-0000-000000000001'
  AND ativo = TRUE
ORDER BY numero_camisa ASC
LIMIT 10 OFFSET 0;
```

### Exercícios Práticos (M1.1)
1. Liste `nome`, `slug`, `max_elencos` e `max_atletas` de todos os planos ativos na tabela `planos`, ordenados do maior `max_atletas` para o menor.
2. Retorne todas as combinações distintas de `posicao_principal` existentes na tabela `atletas` para um `time_id` específico, em ordem alfabética.
3. Paginação: liste `adversario`, `data_partida`, `horario_inicio` e `status` da tabela `partidas` de um time, ordenadas da partida mais recente para a mais antiga, exibindo a **2ª página** com 5 registros por página (`LIMIT 5 OFFSET 5`).

---

## M1.2 — `WHERE`, Operadores Lógicos, `IN`, `BETWEEN`, `LIKE`/`ILIKE` e `IS NULL`

### Conceito
`WHERE` filtra linhas antes de qualquer agrupamento ou ordenação. Atenção à precedência de operadores: `AND` tem precedência sobre `OR`, então sempre use parênteses ao combinar ambos. Para testar ausência de valor, use `IS NULL` / `IS NOT NULL` (nunca `= NULL`).

> **Nota SQLite:** `ILIKE` (busca case-insensitive) existe no PostgreSQL; no SQLite use `LIKE` (case-insensitive para ASCII) ou `LOWER(coluna) LIKE '%termo%'`.

### Exemplo Comentado
```sql
-- Busca itens do almoxarifado desgastados ou regulares que sejam camisas de um time
SELECT nome, tamanho, cor, quantidade_total, estado_conservacao
FROM itens_almoxarifado
WHERE time_id = '00000000-0000-0000-0000-000000000001'
  AND tipo_uniforme = 'camisa'
  AND estado_conservacao IN ('regular', 'desgastado')
  AND ativo = TRUE;
```

### Exercícios Práticos (M1.2)
1. Encontre todos os atletas ativos de um `time_id` que sejam `'convidado'` **e** ainda não tenham `numero_calcado` preenchido (`IS NULL`), ou que tenham `numero_camisa` entre `1` e `11`. *(Atenção aos parênteses!)*
2. Liste os registros de `investor_leads` com `status` em `('novo', 'em_contato')` cujo `tipo_investidor` seja `'fundo_vc'` ou `'anjo'`, filtrando apenas quem informou `telefone` (`IS NOT NULL`).
3. Na tabela `locais`, filtre arenas ativas de um time cujo `nome` contenha a palavra `'arena'` (ignorando maiúsculas/minúsculas) e cujo `tipo_piso` não seja `'terra'`.

---

## M1.3 — Expressões, Conversão Monetária (`*_centavos`), `COALESCE` e Datas

### Conceito
É possível calcular colunas derivadas diretamente no `SELECT`. Como o Na Prancheta armazena valores financeiros em centavos inteiros, dividir por `100.0` (com casa decimal, para evitar divisão inteira!) retorna o valor em reais. `COALESCE(a, b)` substitui `NULL` por um valor padrão.

> **Nota SQLite vs PostgreSQL:** Para arredondar use `ROUND(valor / 100.0, 2)`. Em datas, no PostgreSQL há `CURRENT_DATE` e `EXTRACT(MONTH FROM data_partida)`; no SQLite use `date('now')` e `strftime('%Y-%m', data_partida)`.

### Exemplo Comentado
```sql
-- Exibe os planos convertendo mensalidade e anuidade de centavos para reais
SELECT
    nome,
    slug,
    ROUND(preco_mensal_centavos / 100.0, 2) AS preco_mensal_reais,
    ROUND(preco_anual_centavos / 100.0, 2) AS preco_anual_reais,
    COALESCE(descricao, 'Sem descrição cadastrada') AS descricao_exibicao
FROM planos
WHERE ativo = TRUE;
```

### Exercícios Práticos (M1.3)
1. Na tabela `partidas`, liste `adversario`, `data_partida`, `valor_cota_reais`, `meta_reais` e uma coluna calculada `cotas_necessarias_meta` (`meta_arrecadacao_centavos / valor_cota_centavos`) para partidas agendadas de um time. *(Cuidado com divisão por zero caso exista cota igual a 0!)*
2. Na tabela `atletas`, exiba `apelido`, `posicao_principal` e `posicao_secundaria` substituindo nulos por `'Nenhuma'` via `COALESCE`, além de `numero_calcado` substituindo nulos por `0`.
3. Na tabela `times`, liste todos os clubes cujo `status = 'trial'` e cuja data `trial_ends_at` seja anterior à data/hora atual (`NOW()` no PostgreSQL / `datetime('now')` no SQLite), indicando trials já expirados.

---

## M1.4 — DML Seguro: `INSERT`, `UPDATE`, `DELETE` com `BEGIN` e `ROLLBACK`

### Conceito
Comandos de manipulação alteram o estado persistido. Boas práticas obrigatórias: nunca rode `UPDATE` ou `DELETE` sem `WHERE` (e prefira testar o mesmo `WHERE` com um `SELECT` antes); em PostgreSQL, use `RETURNING *` para inspecionar exatamente o que foi afetado.

### Exemplo Comentado
```sql
BEGIN;

UPDATE atletas
SET numero_calcado = 42
WHERE time_id = '00000000-0000-0000-0000-000000000001'
  AND numero_camisa = 10
RETURNING id, apelido, numero_camisa, numero_calcado;

ROLLBACK;
```

### Exercícios Práticos (M1.4)
1. **Dentro de `BEGIN; ... ROLLBACK;`**, insira um novo lead fictício na tabela `investor_leads` com `status = 'novo'` e `origem = 'landing_page'`, confira o registro inserido com um `SELECT` e desfaça com `ROLLBACK`.
2. **Dentro de `BEGIN; ... ROLLBACK;`**, atualize `estado_conservacao` para `'desgastado'` em `itens_almoxarifado` apenas para itens de um `time_id` cuja categoria seja uniforme (`tipo_uniforme IS NOT NULL`) e `quantidade_total < 5`.
3. **Dentro de `BEGIN; ... ROLLBACK;`**, remova da tabela `investor_leads` apenas registros com `status = 'arquivado'` e confira antes e depois quantas linhas existiam.

---

# Nível 2 — Intermediário (Relacionamentos, Agregações e Regras de Negócio)

## M2.1 — `INNER JOIN` entre Múltiplas Tabelas

### Conceito
`INNER JOIN` retorna apenas linhas que possuem correspondência nas tabelas ligadas pela condição `ON` (geralmente `FK = PK`). Em queries com múltiplas tabelas, use aliases curtos e claros (`p` para `partidas`, `a` para `atletas`, `cp` para `confirmacoes_presenca`) e qualifique todas as colunas.

### Exemplo Comentado
```sql
-- Lista os titulares escalados de uma partida com nome do atleta e código da posição tática
SELECT
    pc.ordem_exibicao,
    pc.codigo AS slot_tatico,
    a.numero_camisa,
    a.apelido,
    pt.escalado_em
FROM partida_titulares pt
INNER JOIN atletas a ON a.id = pt.atleta_id
INNER JOIN posicoes_campo pc ON pc.id = pt.posicao_campo_id
WHERE pt.partida_id = '00000000-0000-0000-0000-000000000010'
ORDER BY pc.ordem_exibicao ASC;
```

### Exercícios Práticos (M2.1)
1. Liste todas as confirmações de presença (`confirmacoes_presenca`) com status `'confirmado'` de uma partida específica, trazendo `a.apelido`, `a.numero_camisa`, `a.posicao_principal`, `cp.atrasado_prelecao_t35` e `cp.chegou_vestiario_em`.
2. Faça um `INNER JOIN` entre `times`, `assinaturas` e `planos` para exibir nome do time, status do time, slug do plano, ciclo da assinatura (`mensal`/`anual`), status da assinatura e `data_proxima_cobranca`.
3. Liste os lançamentos de `vaquinha_lancamentos` com status `'pago'` de uma partida, mostrando `a.apelido` (atleta que pagou), `u.name` (tesoureiro que deu baixa via `tesoureiro_id`), `vl.metodo_pagamento`, valor em reais e `vl.pago_em`.

---

## M2.2 — `LEFT JOIN` e Anti-Joins (`IS NULL`)

### Conceito
`LEFT JOIN` preserva **todas** as linhas da tabela à esquerda, preenchendo com `NULL` as colunas da tabela à direita quando não houver correspondência. Combinado com `WHERE tabela_direita.id IS NULL` (padrão *Anti-Join*), encontra itens ausentes — como atletas que não responderam à convocação.

> **Armadilha clássica:** filtros sobre a tabela da direita devem ir no `ON`, **não** no `WHERE` — caso contrário o `LEFT JOIN` vira `INNER JOIN`!

### Exemplo Comentado
```sql
-- Atletas ativos do time que AINDA NÃO responderam à confirmação de uma partida específica
SELECT a.id, a.apelido, a.numero_camisa, a.posicao_principal
FROM atletas a
LEFT JOIN confirmacoes_presenca cp
       ON cp.atleta_id = a.id
      AND cp.partida_id = '00000000-0000-0000-0000-000000000010'
WHERE a.time_id = '00000000-0000-0000-0000-000000000001'
  AND a.ativo = TRUE
  AND cp.id IS NULL
ORDER BY a.numero_camisa ASC;
```

### Exercícios Práticos (M2.2)
1. Liste todas as `partidas` de um time trazendo o nome do local cadastrado (`locais.nome`) e do adversário cadastrado (`adversarios.nome`) via `LEFT JOIN`, preservando partidas cujo `local_id` ou `adversario_id` tenha ficado `NULL` (`nullOnDelete`), usando `COALESCE` para exibir `partidas.local_nome` / `partidas.adversario` como fallback.
2. Encontre todas as partidas com `status = 'encerrada'` de um time que **não** possuem registro correspondente em `conferencias_malas` (ou cuja `resenha_liberada = FALSE`).
3. Liste todos os usuários (`users`) de um time junto com o `apelido` e `numero_camisa` em `atletas` (quando houver vínculo 1:1 via `atletas.user_id`), identificando quais usuários administrativos não possuem perfil esportivo de atleta.

---

## M2.3 — `GROUP BY`, Funções de Agregação e `HAVING`

### Conceito
`GROUP BY` agrupa linhas com valores iguais para aplicar funções agregadas (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`). Regra fundamental: `WHERE` filtra **linhas antes** do agrupamento; `HAVING` filtra **grupos depois** do agrupamento.

### Exemplo Comentado
```sql
-- Total de gols e assistências por atleta de um time (apenas quem marcou pelo menos 1 gol)
SELECT
    a.apelido,
    COUNT(sp.id) AS jogos_com_scout,
    SUM(sp.gols) AS total_gols,
    SUM(sp.assistencias) AS total_assistencias
FROM scouts_partida sp
INNER JOIN atletas a ON a.id = sp.atleta_id
WHERE a.time_id = '00000000-0000-0000-0000-000000000001'
GROUP BY a.id, a.apelido
HAVING SUM(sp.gols) >= 1
ORDER BY total_gols DESC, total_assistencias DESC;
```

### Exercícios Práticos (M2.3)
1. Para cada partida de um time, calcule na `vaquinha_lancamentos`: quantidade de lançamentos pagos, total arrecadado em reais (`SUM`) e compare com `p.meta_arrecadacao_centavos / 100.0`, retornando apenas partidas em que o arrecadado ainda esteja **abaixo** da meta (`HAVING`).
2. Na tabela `caixa_movimentacoes`, calcule por `time_id` e por `tipo` (`entrada`, `saida`, `credito_excedente_partida`) a quantidade de movimentações, o valor total em reais e o ticket médio (`AVG`).
3. Conte quantos atletas ativos cada `time` possui e faça um `JOIN` com `planos` para listar apenas os times que já atingiram ou ultrapassaram `80%` de `planos.max_atletas`.

---

## M2.4 — `CASE WHEN` e Agregação Condicional (Pivotagem)

### Conceito
`CASE WHEN` permite aplicar lógica condicional linha a linha ou dentro de funções de agregação (`SUM(CASE WHEN ... THEN 1 ELSE 0 END)`), transformando múltiplos status em colunas no mesmo resultado. *(No PostgreSQL também existe `COUNT(*) FILTER (WHERE ...)`, mas `SUM(CASE WHEN ...)` funciona tanto em PostgreSQL quanto em SQLite!)*

### Exemplo Comentado
```sql
-- Painel resumido de confirmações por partida em uma única linha
SELECT
    p.data_partida,
    p.adversario,
    SUM(CASE WHEN cp.status = 'confirmado' THEN 1 ELSE 0 END) AS confirmados,
    SUM(CASE WHEN cp.status = 'lista_espera' THEN 1 ELSE 0 END) AS fila_espera,
    SUM(CASE WHEN cp.status = 'duvida' THEN 1 ELSE 0 END) AS duvidas,
    SUM(CASE WHEN cp.status = 'ausente' THEN 1 ELSE 0 END) AS ausentes
FROM partidas p
LEFT JOIN confirmacoes_presenca cp ON cp.partida_id = p.id
WHERE p.time_id = '00000000-0000-0000-0000-000000000001'
GROUP BY p.id, p.data_partida, p.adversario
ORDER BY p.data_partida DESC;
```

### Exercícios Práticos (M2.4)
1. Calcule o **saldo líquido real do caixa** por `time_id` em `caixa_movimentacoes` usando `SUM(CASE WHEN tipo IN ('entrada', 'credito_excedente_partida') THEN valor_centavos WHEN tipo = 'saida' THEN -valor_centavos ELSE 0 END) / 100.0`.
2. Para cada partida de um time, exiba em colunas separadas o valor total **pago em PIX**, **pago em dinheiro** e **ainda pendente** em `vaquinha_lancamentos`, mais uma coluna textual `situacao_meta` (`'Meta Batida'` ou `'Abaixo da Meta'`).
3. Na tabela `faturas_cobranca`, monte um resumo mensal por `status` (`pendente`, `paga`, `vencida`, `cancelada`) exibindo contagem e valor em reais de cada status em colunas separadas.

---

## M2.5 — Subqueries (`IN`, Escalares) e `EXISTS` / `NOT EXISTS`

### Conceito
Subqueries aninham uma consulta dentro de outra. `EXISTS` / `NOT EXISTS` costuma ser superior a `NOT IN` quando há possibilidade de `NULL` na subquery (pois `x NOT IN (1, NULL)` retorna desconhecido/vazio em SQL!) e permite parada antecipada assim que o primeiro registro correspondente é encontrado.

### Exemplo Comentado
```sql
-- Atletas confirmados na partida que NÃO foram escalados como titulares
SELECT a.apelido, a.numero_camisa, cp.atrasado_prelecao_t35
FROM confirmacoes_presenca cp
INNER JOIN atletas a ON a.id = cp.atleta_id
WHERE cp.partida_id = '00000000-0000-0000-0000-000000000010'
  AND cp.status = 'confirmado'
  AND NOT EXISTS (
      SELECT 1
      FROM partida_titulares pt
      WHERE pt.partida_id = cp.partida_id
        AND pt.atleta_id = cp.atleta_id
  )
ORDER BY cp.atrasado_prelecao_t35 ASC, a.apelido ASC;
```

### Exercícios Práticos (M2.5)
1. Liste todos os atletas de um time que já foram eleitos MVP (`foi_mvp = TRUE` em `scouts_partida`) pelo menos uma vez, usando `EXISTS` (sem duplicar atletas).
2. Encontre todos os `times` que possuem assinatura com `status = 'ativa'` em `assinaturas`, mas **não** possuem nenhuma fatura com `status = 'paga'` em `faturas_cobranca` (`NOT EXISTS`).
3. Liste as partidas cuja arrecadação total paga em `vaquinha_lancamentos` foi **maior que a média** de arrecadação de todas as partidas daquele mesmo `time_id` (subquery escalar ou correlacionada).

---

# Nível 3 — Avançado (Análise, JSON, Integridade e Performance)

## M3.1 — CTEs (`WITH`) Encadeadas para Relatórios Gerenciais

### Conceito
Common Table Expressions (`WITH nome AS (...)`) quebram queries complexas em blocos nomeados, legíveis e reutilizáveis na mesma consulta — ideais para pipelines de cálculo financeiro e auditoria de domínio.

### Exemplo Comentado
```sql
-- Relatório financeiro por partida: arrecadado na vaquinha vs meta vs excedente lançado no caixa
WITH arrecadacao_partida AS (
    SELECT
        partida_id,
        SUM(CASE WHEN status = 'pago' THEN valor_devido_centavos ELSE 0 END) AS pago_centavos,
        SUM(CASE WHEN status = 'pendente' THEN valor_devido_centavos ELSE 0 END) AS pendente_centavos
    FROM vaquinha_lancamentos
    GROUP BY partida_id
),
excedente_caixa AS (
    SELECT
        partida_id,
        SUM(valor_centavos) AS credito_caixa_centavos
    FROM caixa_movimentacoes
    WHERE tipo = 'credito_excedente_partida'
    GROUP BY partida_id
)
SELECT
    p.data_partida,
    p.adversario,
    ROUND(p.meta_arrecadacao_centavos / 100.0, 2) AS meta_reais,
    ROUND(COALESCE(ap.pago_centavos, 0) / 100.0, 2) AS pago_reais,
    ROUND(COALESCE(ap.pendente_centavos, 0) / 100.0, 2) AS pendente_reais,
    ROUND(COALESCE(ec.credito_caixa_centavos, 0) / 100.0, 2) AS credito_caixa_reais
FROM partidas p
LEFT JOIN arrecadacao_partida ap ON ap.partida_id = p.id
LEFT JOIN excedente_caixa ec ON ec.partida_id = p.id
WHERE p.time_id = '00000000-0000-0000-0000-000000000001'
ORDER BY p.data_partida DESC;
```

### Exercícios Práticos (M3.1)
1. Crie uma query com 2 CTEs para auditar a regra de **atraso na preleção (T-35)**: identifique todos os atletas que tinham `atrasado_prelecao_t35 = TRUE` em `confirmacoes_presenca` mas mesmo assim aparecem em `partida_titulares` na mesma partida (possível exceção/violação da regra).
2. Usando CTEs, construa um **Raio-X do Elenco** por `time_id` trazendo para cada atleta ativo: total de partidas confirmadas, total de titularidades (`partida_titulares`), total de gols, total de assistências, número de MVPs e pendências financeiras em reais (`vaquinha_lancamentos`).
3. Crie uma CTE de auditoria de **Impersonação ROOT** (`impersonation_logs`) pareando eventos `'start'` e `'stop'` por `root_user_id` e `time_id`, exibindo quantas sessões de suporte cada usuário `root` iniciou por clube.

---

## M3.2 — Window Functions (`ROW_NUMBER`, `RANK`, `DENSE_RANK`, `SUM() OVER`, `LAG`)

### Conceito
Diferente do `GROUP BY` (que colapsa linhas), **Window Functions** calculam agregações, rankings ou comparações sobre uma "janela" (`OVER (PARTITION BY ... ORDER BY ...)`) **preservando cada linha individual**.

### Exemplo Comentado
```sql
-- Ranking de artilheiros dentro de cada time usando DENSE_RANK
WITH gols_por_atleta AS (
    SELECT
        a.time_id,
        a.id AS atleta_id,
        a.apelido,
        SUM(sp.gols) AS total_gols,
        SUM(sp.assistencias) AS total_assistencias
    FROM scouts_partida sp
    INNER JOIN atletas a ON a.id = sp.atleta_id
    GROUP BY a.time_id, a.id, a.apelido
)
SELECT
    time_id,
    apelido,
    total_gols,
    total_assistencias,
    DENSE_RANK() OVER (
        PARTITION BY time_id
        ORDER BY total_gols DESC, total_assistencias DESC
    ) AS posicao_ranking
FROM gols_por_atleta;
```

### Exercícios Práticos (M3.2)
1. **Saldo Acumulado do Caixa:** sobre `caixa_movimentacoes` de um `time_id`, ordene por `data_movimentacao, id` e calcule o **saldo acumulado linha a linha** usando `SUM(...) OVER (PARTITION BY time_id ORDER BY data_movimentacao, id)`.
2. **Top 3 Artilheiros por Clube:** a partir da CTE de gols por atleta, retorne **apenas o Top 3** de cada `time_id` usando `ROW_NUMBER()` (ou `RANK()` explicando a diferença em caso de empate).
3. **Auditoria de Fila de Espera:** em `confirmacoes_presenca` com `status = 'lista_espera'`, use `ROW_NUMBER() OVER (PARTITION BY partida_id ORDER BY respondido_em ASC)` para verificar se a sequência cronológica bate com `ordem_fila_espera`, e use `LAG(respondido_em)` para calcular a diferença de tempo entre confirmações consecutivas.

---

## M3.3 — Consultas em Colunas `JSON` / `JSONB`

### Conceito
O Na Prancheta armazena metadados flexíveis em colunas JSON: `planos.recursos`, `webhook_events.payload` e `faturas_cobranca.webhook_payload`.

> **Sintaxe PostgreSQL 16 vs SQLite:**
> - **PostgreSQL:** `payload->>'status'` (retorna texto), `payload->'data'->>'id'` (aninhado), `(recursos::jsonb) ? 'whitelabel'` (verifica chave), `jsonb_array_elements_text(...)` (expande array).
> - **SQLite:** `json_extract(payload, '$.status')` e `json_each(recursos)`.

### Exemplo Comentado (PostgreSQL 16)
```sql
-- Lista planos ativos e extrai chaves do JSON de recursos
SELECT
    slug,
    nome,
    recursos
FROM planos
WHERE ativo = TRUE;

-- Exemplo de inspeção em webhook_events (PostgreSQL)
SELECT
    event_id,
    provedor,
    tipo_evento,
    processado,
    payload->>'status' AS status_no_payload
FROM webhook_events
ORDER BY id DESC
LIMIT 20;
```

### Exercícios Práticos (M3.3)
1. Consulte `planos` e inspecione a estrutura real de `recursos`, escrevendo uma query (em PostgreSQL e sua equivalente em SQLite) para filtrar planos que habilitam um recurso específico presente no JSON.
2. Em `webhook_events`, agrupe por `provedor`, `tipo_evento` e `processado` para identificar webhooks que chegaram mas ainda estão com `processado = FALSE`, extraindo um identificador interno do `payload` JSON.
3. Em `faturas_cobranca`, liste faturas pagas via `'pix'` que possuam `webhook_payload IS NOT NULL` e compare o status gravado na coluna `faturas_cobranca.status` com o status recebido dentro do JSON `webhook_payload`.

---

## M3.4 — Multi-Tenancy, Constraints `UNIQUE`, Transações e Idempotência (`ON CONFLICT`)

### Conceito
Em um SaaS Multi-Tenant, integridade não depende só de código PHP: o banco protege contra duplicidade e race conditions com chaves únicas compostas (como `(time_id, numero_camisa)` em `atletas` e `(time_id, nome)` em `locais` e `adversarios`) e idempotência de webhooks (`webhook_events.event_id` UNIQUE + `INSERT ... ON CONFLICT DO NOTHING`).

### Exemplo Comentado (Idempotência de Webhook — PostgreSQL / SQLite)
```sql
BEGIN;

INSERT INTO webhook_events (event_id, provedor, tipo_evento, processado, payload)
VALUES ('evt_teste_idempotente_001', 'mercadopago', 'payment.updated', FALSE, '{"status":"approved"}')
ON CONFLICT (event_id) DO NOTHING;

ROLLBACK;
```

### Exercícios Práticos (M3.4)
1. **Teste de Constraint Composta (em `BEGIN; ... ROLLBACK;`):** tente inserir dois atletas com o mesmo `numero_camisa` no **mesmo** `time_id` e observe o erro de unicidade; depois teste inserir o mesmo `numero_camisa` em um `time_id` **diferente** e explique por que o banco permite.
2. **Auditoria de Vazamento Multi-Tenant:** escreva uma query de validação que procure eventuais inconsistências cruzadas onde um registro de `confirmacoes_presenca` ligue uma `partida` de um `time_id` a um `atleta` de um `time_id` diferente (`p.time_id <> a.time_id`).
3. **Upsert Seguro (em `BEGIN; ... ROLLBACK;`):** escreva um `INSERT ... ON CONFLICT ... DO UPDATE` (PostgreSQL/SQLite) para registrar ou atualizar a conferência de mala (`conferencias_malas`, cuja `partida_id` é `UNIQUE`) sem gerar erro de duplicidade.

---

## M3.5 — Performance, Índices Compostos e Leitura de `EXPLAIN ANALYZE`

### Conceito
Queries lentas em SaaS quase sempre nascem de *Full Table Scan* (`Seq Scan` no PostgreSQL / `SCAN` no SQLite) por falta de índice composto alinhado aos filtros multi-tenant — em especial índices iniciando com `(time_id, ...)` ou `(partida_id, ...)`. Também evite envolver colunas indexadas em funções no `WHERE` (ex.: `WHERE EXTRACT(YEAR FROM data_partida) = 2026` quebra o uso de índice; prefira intervalo `data_partida >= '2026-01-01' AND data_partida < '2027-01-01'`).

> **Sintaxe:**
> - **PostgreSQL:** `EXPLAIN (ANALYZE, BUFFERS) SELECT ...`
> - **SQLite:** `EXPLAIN QUERY PLAN SELECT ...`

### Exemplo Comentado (PostgreSQL 16)
```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, adversario, data_partida, status
FROM partidas
WHERE time_id = '00000000-0000-0000-0000-000000000001'
  AND data_partida >= '2026-01-01'
  AND data_partida < '2027-01-01'
ORDER BY data_partida DESC;
```

### Exercícios Práticos (M3.5)
1. Execute `EXPLAIN ANALYZE` (PostgreSQL) ou `EXPLAIN QUERY PLAN` (SQLite) na sua query do exercício **M2.4 #1** (saldo líquido do caixa) e identifique se houve `Seq Scan` / `SCAN` ou uso de índice, e qual índice composto `(time_id, ...)` aceleraria a consulta.
2. Reescreva a consulta não-sargável `WHERE LOWER(email) = 'admin@exemplo.com'` (ou `WHERE strftime('%Y', data_partida) = '2026'`) em formato **sargável** (capaz de usar índice B-Tree) e compare os planos de execução.
3. Projete a DDL (`CREATE INDEX`) ideal para suportar com máxima performance o dashboard de cobranças pendentes (`faturas_cobranca` filtrando por `time_id`, `status = 'pendente'` e ordenando por `data_vencimento ASC`), justificando a ordem exata das colunas no índice composto (e quando usar índice parcial `WHERE status = 'pendente'` no PostgreSQL).

---

## Critérios de Correção e Prompts Rápidos para o NotebookLM

Sempre que enviar suas queries ao NotebookLM, peça avaliação com base nos **5 critérios**:
1. **Corretude lógica:** responde exatamente à pergunta sem duplicar ou perder linhas?
2. **Fidelidade ao schema:** usou os nomes físicos reais (`scouts_partida`, `confirmacoes_presenca`, `vaquinha_lancamentos`, etc.) e enums válidos?
3. **Tratamento de `NULL` e centavos:** evitou `= NULL`, `NOT IN` com nulos e divisão inteira em `*_centavos`?
4. **Isolamento Multi-Tenant:** filtrou por `time_id` corretamente para não misturar dados entre clubes?
5. **Performance & Boas Práticas:** evitou `SELECT *`, manteve filtros sargáveis e usou `BEGIN; ... ROLLBACK;` em DML?

### Prompts prontos para conduzir cada sessão
- **Iniciar um módulo:** *"Vamos fazer o módulo `M2.2` da `SQL-TRILHA-ESTUDOS.md`. Revise rapidamente o conceito comigo e aguarde minhas queries para os 3 exercícios sem mostrar o gabarito."*
- **Pedir correção:** *"Corrija minhas respostas dos exercícios 1, 2 e 3 do módulo `M3.2` usando os 5 critérios: [COLAR QUERIES]."*
- **Pedir massa de dados fictícia:** *"Gere um script SQL de seed compatível com SQLite e PostgreSQL populando 2 times, 15 atletas, 3 partidas, confirmações, titulares, vaquinha, caixa e `scouts_partida` para eu rodar meus exercícios localmente."*
- **Modo Desafio:** *"Crie um desafio inédito nível Avançado misturando `assinaturas`, `faturas_cobranca` e `times` usando CTE + Window Function, sem me dizer qual função usar."*


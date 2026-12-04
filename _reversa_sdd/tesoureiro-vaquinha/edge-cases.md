# Tesoureiro & Vaquinha, Casos Extremos (Edge Cases)

> Casos de borda, idempotência financeira e divergências cliente-servidor identificados no código para a unit `tesoureiro-vaquinha` (`doc_level = detalhado`).

## Matriz de Casos Extremos

| ID | Cenário Extremo | Entrada / Condição | Comportamento Atual no Código | Evidência | Confiança |
|----|-----------------|--------------------|-------------------------------|-----------|-----------|
| EC-TV-01 | Baixa repetida do mesmo atleta | `POST /vaquinha/{atletaId}/baixa` para lançamento já `pago` | Early-exit idempotente com `200 OK` e mensagem `"Lançamento já quitado anteriormente."`, sem alterar `pago_em` nem `tesoureiro_id` | `VaquinhaController.php:47-53`, `ParityTest.php:187-190` | 🟢 CONFIRMADO |
| EC-TV-02 | Encerramento da vaquinha executado mais de uma vez | `POST /vaquinha/encerrar` chamado 2+ vezes para a mesma partida com excedente `> 0` | Não há flag de "vaquinha encerrada" nem verificação de movimentação prévia; cada chamada cria **novo** `caixa_movimentacoes` `credito_excedente_partida`, inflando o saldo do Caixa Geral | `VaquinhaController.php:70-98` | 🟢 CONFIRMADO |
| EC-TV-03 | Estorno ("desmarcar pago") pela UI | Tesoureiro toca novamente em atleta já pago em `TesoureiroColeta` | `App.tsx:handleTogglePago` inverte `pago` localmente (`!c.pago`), mas chama sempre `registrarBaixaVaquinha`, que é idempotente e unidirecional; o backend permanece `pago` e a UI diverge até a próxima hidratação | `App.tsx:315-335`, `VaquinhaController.php:47-62` | 🟢 CONFIRMADO |
| EC-TV-04 | Atleta desistente com cobrança pendente | Atleta muda `confirmado` → `ausente` após geração do lançamento | Frontend exclui o atleta dos totais (filtra por `confirmadosIds`), mas o backend mantém o lançamento `pendente` em `total_esperado_centavos`; totais da UI e da API divergem | `TesoureiroColeta.tsx:52-63`, `VaquinhaController.php:23-24`, `PresencaController.php:83-93` | 🟢 CONFIRMADO |
| EC-TV-05 | Baixa para atleta em `lista_espera` ou sem confirmação | `POST /vaquinha/{atletaId}/baixa` para atleta sem lançamento na partida | `firstOrFail()` retorna `404 Not Found` (lançamentos só são criados para `status_final = 'confirmado'`) | `VaquinhaController.php:43-45`, `PresencaController.php:83` | 🟢 CONFIRMADO |
| EC-TV-06 | Meta de arrecadação divergente entre UI e API | Partida com `meta_arrecadacao_centavos ≠ 30000` | UI usa constante `custoArbitragem = 300.0` para exibição, enquanto o encerramento no backend abate `partida.meta_arrecadacao_centavos`; o excedente mostrado antes do encerramento pode diferir do creditado | `TesoureiroColeta.tsx:68`, `VaquinhaController.php:77-79` | 🟢 CONFIRMADO |
| EC-TV-07 | Arrecadação abaixo da meta | `total_arrecadado < meta_arrecadacao_centavos` no encerramento | `excedente = max(0, ...) = 0`; nenhuma movimentação é criada e o déficit **não** é lançado como débito no Caixa Geral | `VaquinhaController.php:79-98` | 🟢 CONFIRMADO |
| EC-TV-08 | Fallback de responsável no encerramento | `$request->user()` nulo e `responsavel_id` ausente | Busca `users.role IN ('admin','tesoureiro')`, papéis inexistentes na matriz RBAC atual (`root`, `geral`, `tecnico`, `financeiro`, `almoxarifado`, `atleta`); ramo é inalcançável sob `auth:sanctum`, mas se acionado resultaria em `responsavel_id = null` e violação de `NOT NULL` | `VaquinhaController.php:83-86`, `2026_09_18_000009_create_caixa_movimentacoes_table.php:18` | 🟢 CONFIRMADO |
| EC-TV-09 | Clipboard indisponível (HTTP sem TLS / permissão negada) | `navigator.clipboard` indefinido ou `writeText` rejeitado | Chamada sem `await`/`try-catch`; o feedback visual "Copiado" é exibido mesmo se a cópia falhar | `TesoureiroColeta.tsx:73-77, 100-102` | 🟢 CONFIRMADO |

---

## Detalhamento Operacional dos Casos Críticos

### EC-TV-02: Duplicidade de Crédito no Caixa Geral
- **Gatilho:** Duplo toque em "Encerrar Vaquinha" após o `window.confirm`, ou nova tentativa após timeout de rede.
- **Mitigação parcial no cliente:** `isEncerrando` desabilita o botão enquanto a requisição está em voo (`TesoureiroColeta.tsx:39-49`) 🟢 CONFIRMADO. Não existe proteção no servidor (sem `unique(partida_id, tipo)` em `caixa_movimentacoes` nem coluna de status de encerramento em `partidas`) 🟢 CONFIRMADO.
- **Impacto:** `saldo_geral_equipe_centavos` acumula créditos duplicados do mesmo excedente 🟢 CONFIRMADO.

### EC-TV-03 & EC-TV-04: Fonte da Verdade Financeira
- A API Laravel é a autoridade canônica dos lançamentos (`vaquinha_lancamentos` com `uk_vaquinha_partida_atleta`), mas o estado React é otimista e persistido em `localStorage['naprancheta_coletas']`, podendo divergir até nova chamada a `api.fetchFullMatchData()` 🟢 CONFIRMADO (`App.tsx:186-189, 265-267`).

### EC-TV-07: Tratamento de Déficit
- O sistema não registra prejuízo quando a vaquinha não cobre a arbitragem (`excedente = 0`). 🟢 CONFIRMADO (validação humana em 2026-12-03: quando houver déficit, o sistema **deve lançar um débito automático no caixa do clube**).


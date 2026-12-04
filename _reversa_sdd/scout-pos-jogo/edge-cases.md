# Scout Pós-Jogo, Casos Extremos (Edge Cases)

> Casos de borda, exclusividade de MVP e divergências cliente-servidor identificados no código para a unit `scout-pos-jogo` (`doc_level = detalhado`).

## Matriz de Casos Extremos

| ID | Cenário Extremo | Entrada / Condição | Comportamento Atual no Código | Evidência | Confiança |
|----|-----------------|--------------------|-------------------------------|-----------|-----------|
| EC-SP-01 | Eleição de novo MVP com outro já eleito | `POST /scouts/{atletaB}` com `foi_mvp: true` quando `atletaA` já é MVP | Na mesma `DB::transaction`, `UPDATE foi_mvp = false` para todos os outros atletas da partida antes do upsert; sempre resta exatamente 1 MVP | `ScoutController.php:47-53`, `ParityTest.php:277-287` | 🟢 CONFIRMADO |
| EC-SP-02 | Múltiplos MVPs no estado local do cliente | Usuário toca "Eleger Craque (MVP)" em dois atletas diferentes | `toggleMvp` inverte apenas o `foi_mvp` do atleta selecionado sem revogar os demais em `scoutList`; a UI pode exibir 2+ MVPs (e `mvpAtleta` mostra o primeiro encontrado) até nova hidratação da API | `ScoutPosJogo.tsx:50-54, 61-63`, `App.tsx:337-346` | 🟢 CONFIRMADO |
| EC-SP-03 | Valores estatísticos negativos | `gols: -1` (ou outro campo) via API; decremento abaixo de 0 na UI | API rejeita com `422` e mensagem `"Valores estatísticos de súmula não podem ser negativos."`; UI ignora o decremento (`if (val < 0) return`) | `ScoutController.php:33-43`, `ScoutPosJogo.tsx:43-48`, `ParityTest.php:260-264` | 🟢 CONFIRMADO |
| EC-SP-04 | Scout para atleta inexistente | `POST /scouts/{uuid-inexistente}` | Não há validação `exists:atletas,id` no path param; o `save()` viola a FK `scouts_partida.atleta_id` e retorna `500` (o equivalente ROOT `POST /admin/scouts` valida `exists` e retorna `422`) | `ScoutController.php:29-74`, `AdminController.php:739-741` | 🟢 CONFIRMADO |
| EC-SP-05 | Scout para atleta que não jogou (não confirmado ou `lista_espera`) | `POST /scouts/{atletaId}` para atleta com presença `ausente`, `duvida` ou sem presença | Backend aceita e persiste sem checar `confirmacoes_presenca`; a UI só lista participantes confirmados (`confirmadosIds`), mas a API não impõe essa regra | `ScoutController.php:29-81`, `ScoutPosJogo.tsx:23-27` | 🟢 CONFIRMADO |
| EC-SP-06 | Default de minutos jogados divergente | Primeira edição de atleta sem scout prévio | UI cria scout local com `minutos_jogados: 40` e envia esse valor na primeira mutação; a coluna no banco tem `default(0)` e a rota ROOT `storeScout` também grava `0` se omitido | `ScoutPosJogo.tsx:29-41`, `2026_09_18_000012_create_scouts_partida_table.php:20`, `AdminController.php:775` | 🟢 CONFIRMADO |
| EC-SP-07 | Atualização parcial preserva campos omitidos | `POST /scouts/{atletaId}` apenas com `{"gols": 1}` sobre scout existente | Somente `gols` é sobrescrito (`$request->has(...)`); demais estatísticas e `foi_mvp` permanecem inalterados | `ScoutController.php:66-72` | 🟢 CONFIRMADO |
| EC-SP-08 | Revogar MVP sem eleger outro | `POST /scouts/{atletaMvp}` com `foi_mvp: false` | Atualiza apenas o próprio atleta para `false`; a partida fica sem MVP e `GET /scouts` retorna `"mvp": null` | `ScoutController.php:45, 72`, `ScoutController.php:25` | 🟢 CONFIRMADO |
| EC-SP-09 | Sobrescrita total no endpoint ROOT | `POST /api/admin/scouts` para par `(partida, atleta)` já existente com apenas `gols` | `storeScout` faz `firstOrNew` e zera (`?? 0`) todos os campos omitidos, incluindo `foi_mvp = false`, diferentemente do upsert parcial do endpoint operacional | `AdminController.php:763-777` | 🟢 CONFIRMADO |

---

## Detalhamento Operacional dos Casos Críticos

### EC-SP-01 & EC-SP-02: Exclusividade de MVP (Regra PT-006)
- **Autoridade canônica:** o backend garante a invariante "no máximo 1 MVP por partida" nos três pontos de escrita (`ScoutController::salvarScout`, `AdminController::storeScout`, `AdminController::updateScout`) 🟢 CONFIRMADO.
- **Lacuna de banco:** o índice `idx_scout_partida_mvp` em `(partida_id, foi_mvp)` não é `unique`; a invariante depende apenas da lógica de aplicação, e duas eleições concorrentes de MVP em transações paralelas poderiam deixar 2 registros `true` 🟢 CONFIRMADO (`2026_09_18_000012_create_scouts_partida_table.php:25`).
- **Lacuna de cliente:** o estado otimista não reproduz a revogação; recomenda-se espelhar a regra no `handleUpdateScout` 🟢 CONFIRMADO.

### EC-SP-05: Elegibilidade Estatística
- A regra de negócio "apenas quem estava confirmado participa do scout" existe somente no frontend (`ScoutPosJogo.tsx:23`). Chamadas diretas à API podem registrar estatísticas para atletas ausentes 🟢 CONFIRMADO (validação humana em 2026-12-03: o backend **deve rejeitar com `422` atletas não confirmados**).


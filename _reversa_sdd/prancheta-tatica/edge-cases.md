# Prancheta Tática, Casos Extremos (Edge Cases)

> Casos de borda, travas disciplinares e invariantes de banco identificados no código para a unit `prancheta-tatica` (`doc_level = detalhado`).

## Matriz de Casos Extremos

| ID | Cenário Extremo | Entrada / Condição | Comportamento Atual no Código | Evidência | Confiança |
|----|-----------------|--------------------|-------------------------------|-----------|-----------|
| EC-PT-01 | Tentativa de escalar 12 ou mais titulares | `POST /api/partidas/{id}/escalacao` com `count(titulares) > 11` ou clique no 12º reserva na UI | UI bloqueia com `alert()` em `titularesIds.length >= 11`; API rejeita com `422` e mensagem explícita de teto regulamentar | `PranchetaTecnica.tsx:59-61`, `EscalacaoController.php:55-59`, `ParityTest.php:156-167` | 🟢 CONFIRMADO |
| EC-PT-02 | Tentativa de escalar atleta com corte disciplinar (`T-35`) | Atleta com `atrasado_prelecao_t35 = true` em `confirmacoes_presenca` incluído em `titulares` | API barra antes da transação com `422` (`"...chegou após T-35 e sofreu corte disciplinar para o banco de reservas."`) | `EscalacaoController.php:75-79`, `ParityTest.php:107-125` | 🟢 CONFIRMADO |
| EC-PT-03 | Assimetria da flag de atraso entre `api.ts` e `PranchetaTecnica.tsx` | Hidratação da partida via `api.fetchFullMatchData()` quando `atrasado_prelecao_t35 = true` no banco | `api.ts` lê `pres.chegou_em` (inexistente no model `ConfirmacaoPresenca`, que usa `chegou_vestiario_em` e `atrasado_prelecao_t35`); logo `atleta.chegou_em?.includes('Atrasado')` avalia `false` na UI hidratada e a trava depende da rejeição `422` do backend | `src/services/api.ts:296-297`, `ConfirmacaoPresenca.php:24-25`, `PranchetaTecnica.tsx:48` | 🟢 CONFIRMADO |
| EC-PT-04 | Duplicidade de `atleta_id` ou de `posicao_campo_id` no mesmo payload | `titulares` com `<= 11` itens contendo o mesmo atleta em 2 posições ou 2 atletas na mesma `posicao_campo_id` | `Request::validate()` não possui regra `distinct`; o `PartidaTitular::insert()` viola `uk_titular_partida_atleta` ou `uk_titular_partida_posicao`, disparando rollback da `DB::transaction` e erro `500` (`QueryException`) | `EscalacaoController.php:46-50, 99`, `2026_09_18_000007_create_partida_titulares_table.php:19-20` | 🟢 CONFIRMADO |
| EC-PT-05 | Limpeza total da escalação (`titulares: []`) | Envio de array vazio `{"titulares": []}` para zerar os titulares da partida | Regra `required\|array` do Laravel rejeita arrays vazios com `422 Unprocessable Entity`, impedindo persistir 0 titulares via API | `EscalacaoController.php:47` | 🟢 CONFIRMADO |
| EC-PT-06 | Divergência de assinatura na prop `onSaveEscalacao` (`string[]` vs `{atletaId, posicaoId}[]`) | Clique em atleta ou em "Liberar Escalação (T-35)" em `PranchetaTecnica.tsx` com `apiConnected === true` | `PranchetaTecnica` envia `string[]` para `App.tsx:handleSalvarEscalacao`, que mapeia `.atletaId`/`.posicaoId` resultando em `undefined` e falha `422` na API (silenciada por `.catch()` no toggle individual e exibida via `alert()` no botão de divulgar) | `PranchetaTecnica.tsx:10, 66-68, 77-84`, `App.tsx:432-454, 685` | 🟢 CONFIRMADO |
| EC-PT-07 | Elenco confirmado inferior a 11 atletas (ex.: apenas 7 confirmados) | `atletasConfirmados.length < 11` na renderização do gramado vertical 4-3-3 | Fatiamento posicional (`slice(0,1)`, `slice(1,5)`, `slice(5,8)`, `slice(8,11)`) preenche primeiro Goleiro → Defesa → Meio → Ataque, deixando linhas superiores vazias sem quebrar layout e sem scroll horizontal em viewports `>= 360px` | `PranchetaTecnica.tsx:153-229` | 🟢 CONFIRMADO |

---

## Detalhamento Operacional dos Casos Críticos

### EC-PT-02 & EC-PT-03: Dupla Barreira da Regra Disciplinar `T-35`
- No modo local/seed inicial (`src/data/initialData.ts`), o campo textual `chegou_em` contém a substring `'Atrasado'`, acionando o bloqueio imediato no clique (`PranchetaTecnica.tsx:48-53`) 🟢 CONFIRMADO.
- Na API Laravel 11, a autoridade canônica é o booleano `confirmacoes_presenca.atrasado_prelecao_t35`, verificado item a item antes de abrir a transação de substituição em `partida_titulares` (`EscalacaoController.php:62-80`) 🟢 CONFIRMADO.

### EC-PT-04: Atomicidade na Substituição da Escalação
- Como `PartidaTitular::where('partida_id', $partida->id)->delete()` e `PartidaTitular::insert($novosTitulares)` executam dentro do mesmo `DB::transaction` (`EscalacaoController.php:82-110`), qualquer violação de chave única (`uk_titular_partida_atleta` ou `uk_titular_partida_posicao`) reverte o `DELETE`, preservando a escalação anterior íntegra no banco 🟢 CONFIRMADO.


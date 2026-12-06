# 06 — QA: Casos de Borda e Cenários de Exceção (12 Módulos)

> **Gerado em:** 2026-12-06  
> **Público-alvo:** Time de QA, Testes E2E e Engenharia  
> **Fontes consolidadas:** 12

## Índice de fontes incluídas

- `_reversa_sdd/protocolo-vestiario/edge-cases.md`
- `_reversa_sdd/confirmacao-presenca/edge-cases.md`
- `_reversa_sdd/prancheta-tatica/edge-cases.md`
- `_reversa_sdd/tesoureiro-vaquinha/edge-cases.md`
- `_reversa_sdd/scout-pos-jogo/edge-cases.md`
- `_reversa_sdd/almoxarifado-patrimonio/edge-cases.md`
- `_reversa_sdd/onboarding-elenco/edge-cases.md`
- `_reversa_sdd/autenticacao-rbac/edge-cases.md`
- `_reversa_sdd/painel-admin-backoffice/edge-cases.md`
- `_reversa_sdd/whitelabel-assinaturas/edge-cases.md`
- `_reversa_sdd/landing-investidores-pwa/edge-cases.md`
- `_reversa_sdd/design-system-m3/edge-cases.md`

---

> **Fonte original:** `_reversa_sdd/protocolo-vestiario/edge-cases.md`

# Protocolo de Vestiário, Casos Extremos (Edge Cases)

> Casos de borda, limites temporais e condições de contorno identificados no código para a unit `protocolo-vestiario` (`doc_level = detalhado`).

## Matriz de Casos Extremos

| ID | Cenário Extremo | Entrada / Condição | Comportamento Atual no Código | Evidência | Confiança |
|----|-----------------|--------------------|-------------------------------|-----------|-----------|
| EC-PV-01 | Fronteira exata dos marcos temporais (`T-50`, `T-35`, `T-25`, `T-0`) | `minutosRestantes` igual a `50`, `35`, `25` ou `0` | Operadores estritos `>` nos primeiros `if/elseif` fazem `50` cair em `T-50`, `35` cair em `T-35` (`prelecao_em_andamento = true`), `25` cair em `T-25` e `0` permanecer em `Aquecimento em Campo (T-25)` (só muda para `Partida em Andamento` em `<= -1`) | `PartidaController.php:58-78` | 🟢 CONFIRMADO |
| EC-PV-02 | Partida já iniciada ou encerrada há horas/dias | `referenciaTime > inicioDateTime` (`diffInMinutes(..., false)` negativo) | Retorna `tempo_restante_minutos < 0` (ex.: `-120`), `marco_ativo = "Partida em Andamento"` e `prelecao_em_andamento = false`, independentemente de `partidas.status` ser `finalizado` | `PartidaController.php:56-78` | 🟢 CONFIRMADO |
| EC-PV-03 | Parâmetro `?mock_time=` malformado na query string | `GET /api/partidas/{id}/protocolo-vestiario?mock_time=invalido` | `Carbon::parse()` lança `InvalidFormatException` sem `Request::validate()`, resultando em resposta `500` em vez de `422` | `PartidaController.php:50-52` | 🟢 CONFIRMADO |
| EC-PV-04 | Registro de chegada ao vestiário para atleta que ainda não respondeu presença | `POST /api/partidas/{id}/presencas/{atletaId}/chegada` sem linha prévia em `confirmacoes_presenca` | `firstOrFail()` aborta com `404 Not Found` (diferente de `POST /presencas`, que cria o registro sob demanda) | `PresencaController.php:109-111` | 🟢 CONFIRMADO |
| EC-PV-05 | Qualquer usuário autenticado registrando chegada de terceiros | Atleta comum autenticado (`role = atleta`) chama `POST /presencas/{outroAtletaId}/chegada` com `chegou_apos_t35: true` | Rota exige apenas `auth:sanctum` sem middleware `role:tecnico,geral`, permitindo alteração da flag disciplinar de outro atleta via API direta | `backend/routes/api.php:69-73` | 🟢 CONFIRMADO |
| EC-PV-06 | Indisponibilidade de `localStorage` (Safari Private Mode / Quota Exceeded) e dessincronia do timer visual | Exceção em `localStorage.getItem/setItem` ou longo tempo com aba aberta | `try/catch` silencioso preserva `isExpanded = true` em memória; o contador do card (`VestiarioTimeline`) decrementa até estagnar em `0` (`prev > 0 ? prev - 1 : 0`) a cada 15s reais (simulação acelerada 4x), sem ressincronizar com o servidor | `VestiarioTimeline.tsx:15-41` | 🟢 CONFIRMADO |

---

## Detalhamento Operacional dos Casos Críticos

### EC-PV-01: Precisão de Fronteira do Marco Disciplinar `T-35`
- **Gatilho:** Chegada ou consulta exatamente no minuto `35` antes do início (`minutosRestantes === 35`).
- **Comportamento backend (`PartidaController.php:62-70`):** Como a condição anterior é `elseif ($minutosRestantes > 35)`, o valor `35` entra imediatamente no bloco `Preleção Técnica e Trava Disciplinar (T-35)` com `prelecao_em_andamento = true` 🟢 CONFIRMADO.
- **Comportamento frontend (`VestiarioTimeline.tsx:49-51`):** Alinhado ao backend via `else if (countdownMinutes <= 35)`, exibindo badge vermelho pulsante `T-35: Preleção & Escalação` 🟢 CONFIRMADO.
- **Cobertura de teste:** Validado em `ParityTest::test_pt002_protocolo_vestiario_e_corte_disciplinar_t35` (`backend/tests/Feature/ParityTest.php:92-125`) 🟢 CONFIRMADO.

### EC-PV-02: Desacoplamento entre Relógio e `partidas.status`
- **Gatilho:** Consulta de protocolo de uma partida cujo `partidas.status` já foi atualizado pelo ROOT para `finalizado` ou `cancelada`.
- **Impacto:** `PartidaController::protocoloVestiario` avalia exclusivamente a diferença aritmética entre `referenciaTime` e `data_partida + horario_inicio`, podendo exibir `"Partida em Andamento"` para jogos já encerrados 🟢 CONFIRMADO (`PartidaController.php:54-78`).

### EC-PV-04 & EC-PV-05: Ordem de Operações e Controle de Acesso no Carimbo de Chegada
- **Fluxo seguro via `POST /presencas` vs `POST /presencas/{atletaId}/chegada`:**
  - `POST /api/partidas/{id}/presencas` aceita opcionalmente `chegou_apos_t35` e `chegou_vestiario_em` na mesma transação que cria a presença (`PresencaController.php:21-22, 72-78`) 🟢 CONFIRMADO.
  - Já `POST /api/partidas/{id}/presencas/{atletaId}/chegada` pressupõe confirmação prévia existente e retorna `404` caso o atleta seja um "penetras/convidado de última hora" ainda não confirmado na lista 🟢 CONFIRMADO.

---

> **Fonte original:** `_reversa_sdd/confirmacao-presenca/edge-cases.md`

# Confirmação de Presença, Casos Extremos (Edge Cases)

> Casos de borda, concorrência de vagas e impactos cruzados identificados no código para a unit `confirmacao-presenca` (`doc_level = detalhado`).

## Matriz de Casos Extremos

| ID | Cenário Extremo | Entrada / Condição | Comportamento Atual no Código | Evidência | Confiança |
|----|-----------------|--------------------|-------------------------------|-----------|-----------|
| EC-CP-01 | Transbordamento ao atingir `limite_confirmados` | Atleta solicita `status = "confirmado"` quando já existem `N >= limite_confirmados` outros atletas confirmados | Backend converte `status_final` para `"lista_espera"`, calcula `ordem_fila_espera = max + 1`, não gera cobrança na vaquinha, e o frontend reverte o estado otimista `"confirmado"` para `"lista_espera"` | `PresencaController.php:46-59, 83`, `App.tsx:287-308`, `ParityTest.php:64-70` | 🟢 CONFIRMADO |
| EC-CP-02 | Desistência tardia (`confirmado` → `ausente`) após geração de vaquinha e com fila de espera ativa | Atleta previamente `confirmado` altera status para `ausente` (`recusado` no front) | Vaga é liberada na contagem, porém **não há promoção automática** do 1º da `lista_espera` e o registro `VaquinhaLancamento` criado anteriormente permanece `pendente` (não é estornado/removido) | `PresencaController.php:69-93` | 🟢 CONFIRMADO |
| EC-CP-03 | Exibição visual de `lista_espera` nos badges do `MatchCardConfirmacao` | `presenca.status === "lista_espera"` retornado pela API | Condicionais ternárias testam apenas `confirmado` e `recusado`, caindo no ramo `else` que renderiza o rótulo âmbar `"DÚVIDA"` / `"Dúvida"` na UI | `MatchCardConfirmacao.tsx:130-142, 247-266` | 🟢 CONFIRMADO |
| EC-CP-04 | Visitante não autenticado (link público de WhatsApp) toca em "Vou" / "Não Vou" / "Dúvida" | `user === null` no contexto `AuthContext` ou chamada direta `POST /presencas` sem Bearer token | No frontend, `handleUpdatePresenca` intercepta antes da mutação otimista e abre `LoginModal`; na API direta, o middleware `auth:sanctum` barra com `401 Unauthorized` | `App.tsx:281-285`, `routes/api.php:69-71`, `RouteAuthProtectionTest.php` | 🟢 CONFIRMADO |
| EC-CP-05 | Reenvio idempotente com ou sem flag disciplinar `chegou_apos_t35` | Atleta já `confirmado` reenvia `status = "confirmado"` | Se `chegou_apos_t35` estiver ausente no body, retorna early-exit idempotente sem `save()`; se `chegou_apos_t35` estiver presente, ignora o early-exit e atualiza `atrasado_prelecao_t35` | `PresencaController.php:35-41, 72-74`, `ParityTest.php:71-76` | 🟢 CONFIRMADO |
| EC-CP-06 | Condição de corrida (*race condition*) na última vaga disponível | Duas requisições `POST /presencas` simultâneas quando `confirmadosCount === limite_confirmados - 1` | Apesar de envolto em `DB::transaction`, o `count()` não aplica `Partida::lockForUpdate()`, permitindo potencial *overbooking* de +1 confirmado sob isolamento `READ COMMITTED` em bancos cliente-servidor | `PresencaController.php:29-59` | 🟢 CONFIRMADO |
| EC-CP-07 | Resolução de identidade do atleta logado sem vínculo `user.atleta` | Usuário autenticado (ex.: `dev-login` ou novo admin) cujo `user.atleta` é `null` | `currentAtletaId` aplica cadeia de fallback: busca por `nome`/`apelido` igual a `user.name`, senão `atletas[4].id` (papel `financeiro`) ou `atletas[0].id`, senão literal `'atl-1'` | `App.tsx:274-278` | 🟢 CONFIRMADO |

---

## Detalhamento Operacional dos Casos Críticos

### EC-CP-01 & EC-CP-02: Ciclo de Vida entre Vagas, Fila de Espera e Vaquinha
- **Ao confirmar dentro do teto:** `VaquinhaLancamento::firstOrCreate(['partida_id' => ..., 'atleta_id' => ...])` garante que mesmo confirmações repetidas (ex.: `confirmado` → `duvida` → `confirmado`) nunca dupliquem a cobrança do atleta na mesma partida 🟢 CONFIRMADO (`PresencaController.php:84-92`).
- **Ao desistir após confirmar:** Como não há exclusão ou cancelamento do lançamento pendente em `vaquinha_lancamentos`, o Tesoureiro continua visualizando o atleta desistente na lista de cobrança até que haja tratamento operacional 🟢 CONFIRMADO.
- **Ao abrir vaga com fila de espera existente:** A promoção de quem está em `lista_espera` depende de nova confirmação manual do atleta excedente, momento em que `ordem_fila_espera` é limpa (`null`) e a cota da vaquinha é criada 🟢 CONFIRMADO (`PresencaController.php:44, 69-70, 83-93`).

### EC-CP-04: Ergonomia Mobile e Proteção de Toque Acidental
- Os três botões de resposta rápida (`Vou`, `Não Vou`, `Dúvida`) aplicam `touch-target min-h-[52px]` com `grid-cols-3 gap-2`, superando o piso ergonômico de `48x48px` (`RN-04` de mobile-first) mesmo em viewports de `360px` 🟢 CONFIRMADO (`MatchCardConfirmacao.tsx:146-182`).

---

> **Fonte original:** `_reversa_sdd/prancheta-tatica/edge-cases.md`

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

---

> **Fonte original:** `_reversa_sdd/tesoureiro-vaquinha/edge-cases.md`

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

---

> **Fonte original:** `_reversa_sdd/scout-pos-jogo/edge-cases.md`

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

---

> **Fonte original:** `_reversa_sdd/almoxarifado-patrimonio/edge-cases.md`

# Almoxarifado & Patrimônio, Casos Extremos (Edge Cases)

> Casos de borda, precedência da Trava da Resenha e divergências cliente-servidor identificados no código para a unit `almoxarifado-patrimonio` (`doc_level = detalhado`).

## Matriz de Casos Extremos

| ID | Cenário Extremo | Entrada / Condição | Comportamento Atual no Código | Evidência | Confiança |
|----|-----------------|--------------------|-------------------------------|-----------|-----------|
| EC-AP-01 | Camisas recolhidas abaixo do mínimo (`< 22`) | `POST /almoxarifado/fechar-malas` com `camisas_recolhidas: 21` (mesmo com demais campos `true`/`6`) | Primeira verificação na ordem de precedência: retorna `422` com `resenha_liberada: false` e mensagem `"Fechamento recusado: faltam 1 camisa(s) a ser(em) recolhida(s). Mínimo exigido: 22."` | `AlmoxarifadoController.php:50-56` | 🟢 CONFIRMADO |
| EC-AP-02 | Camisas do avesso (`todas_camisas_desviradas: false`) | `camisas_recolhidas >= 22`, `todas_camisas_desviradas: false` | Segunda verificação: retorna `422` com `resenha_liberada: false` e mensagem sobre camisas guardadas do avesso | `AlmoxarifadoController.php:58-63` | 🟢 CONFIRMADO |
| EC-AP-03 | Bolas recolhidas abaixo do mínimo (`< 6`) | `camisas_recolhidas >= 22`, `todas_camisas_desviradas: true`, `bolas_recolhidas: 4` | Terceira verificação: retorna `422` com `resenha_liberada: false` e mensagem `"Fechamento recusado: faltam 2 bola(s) oficial(is). Mínimo exigido: 6."` | `AlmoxarifadoController.php:65-71` | 🟢 CONFIRMADO |
| EC-AP-04 | Mala não trancada no veículo (`mala_trancada_no_carro: false`) | Demais requisitos satisfeitos, `mala_trancada_no_carro: false` | Quarta verificação: retorna `422` com `resenha_liberada: false` | `AlmoxarifadoController.php:73-78` | 🟢 CONFIRMADO |
| EC-AP-05 | Kit de cones não recolhido (`kit_cones_recolhido: false`) | Tríplice checagem válida e `kit_cones_recolhido: false` | **Não bloqueante**: backend aprova (`200 OK`), persiste `kit_cones_recolhido: false` e libera a resenha (`resenha_liberada: true`); o frontend envia sempre `true` hardcoded | `AlmoxarifadoController.php:33-99`, `AlmoxarifadoView.tsx:57` | 🟢 CONFIRMADO |
| EC-AP-06 | Contagens parciais no frontend | Usuário deseja registrar 18 camisas ou 4 bolas pela UI | A UI usa checkboxes binários (`uniformesLadoCorreto ? 22 : 0` e `bolasRecolhidas ? 6 : 0`); contagens intermediárias só são possíveis via chamada direta à API | `AlmoxarifadoView.tsx:53-59` | 🟢 CONFIRMADO |
| EC-AP-07 | Liberação visual local antes da persistência na API | Usuário marca os 3 checkboxes na UI sem clicar em salvar (ou antes da resposta HTTP) | **Resolvido no PR #27 (M3)**: `AlmoxarifadoView.tsx` agora distingue explicitamente `"LIBERADA (Confirmada na API)"` (`resenhaLiberadaApi`) de `"Checklist pronto (clique em Registrar)"` (`tudoConferido`), e o `useEffect` sincroniza os booleans em ambas as direções quando `conferenciaInicial` muda | `AlmoxarifadoView.tsx:33-42, 198-219` | 🟢 CONFIRMADO |
| EC-AP-08 | Reenvio idempotente de `fechar-malas` em partida já liberada | Nova chamada `POST /almoxarifado/fechar-malas` válida para a mesma `partida_id` | `updateOrCreate(['partida_id' => $partida->id], ...)` atualiza o registro existente com novo `liberada_em`, novo `custodiante_id` (se autenticado) e novo UUID em `id` | `AlmoxarifadoController.php:86-99` | 🟢 CONFIRMADO |
| EC-AP-09 | Custodiante exibido de forma estática na UI | `conferencia.custodiante.name` diferente do padrão | **Resolvido no PR #27 (M3)**: a UI agora lê dinamicamente `conferenciaInicial?.custodiante?.name \|\| 'Carlos Eduardo (Kadu)'` | `AlmoxarifadoView.tsx:64, 102` | 🟢 CONFIRMADO |
| EC-AP-10 | Itens inativos de patrimônio | Item cadastrado com `ativo: false` via `/api/admin/patrimonio` | `getStatus` filtra `where('time_id', $partida->time_id)->where('ativo', true)`, omitindo itens inativos da visão do dia de jogo | `AlmoxarifadoController.php:22-24` | 🟢 CONFIRMADO |

---

## Detalhamento Operacional dos Casos Críticos

### EC-AP-01 a EC-AP-04: Precedência da Trava da Resenha
- Quando múltiplos critérios falham simultaneamente, o backend retorna apenas a **primeira** violação encontrada na ordem: `camisas_recolhidas < 22` → `!todas_camisas_desviradas` → `bolas_recolhidas < 6` → `!mala_trancada_no_carro` 🟢 CONFIRMADO (`AlmoxarifadoController.php:50-78`).
- Em todas as recusas, o payload inclui explicitamente `"resenha_liberada": false` com HTTP `422` 🟢 CONFIRMADO.

### EC-AP-07 & EC-AP-09: Pontos de Atenção para o Novo Frontend (M3)
- Ao reconstruir a interface em Material Design 3, o estado visual de **"Resenha Liberada"** deve distinguir claramente entre *checklist preenchido localmente* e *confirmação persistida no servidor* (`resenha_liberada === true`), além de exibir dinamicamente `conferencia.custodiante.name` quando disponível 🟢 CONFIRMADO.

---

> **Fonte original:** `_reversa_sdd/onboarding-elenco/edge-cases.md`

# Onboarding & Elenco, Casos Extremos (Edge Cases)

> Casos de borda, divergências de schema cliente-servidor e efeitos colaterais de estado otimista identificados no código para a unit `onboarding-elenco` (`doc_level = detalhado`).

## Matriz de Casos Extremos

| ID | Cenário Extremo | Entrada / Condição | Comportamento Atual no Código | Evidência | Confiança |
|----|-----------------|--------------------|-------------------------------|-----------|-----------|
| EC-OE-01 | Posição tática com mais de 10 caracteres | Seleção de posição no `SelfOnboardingModal` | **Resolvido no PR #27 (M3)**: `SelfOnboardingModal.tsx` passou a enviar siglas canônicas (`GOL`, `ZAG`, `LD`, `LE`, `VOL`, `MEI`, `PD`, `PE`, `ATA`) com `<= 3` chars, compatíveis com `max:10` de `AtletaController::store` | `SelfOnboardingModal.tsx:14-24`, `AtletaController.php:40-41` | 🟢 CONFIRMADO |
| EC-OE-02 | Camisa omitida com fallback duplicado (`99`) | Dois atletas cadastrados seguidos sem preencher `numero_camisa` | `handleAddAtleta` envia `numero_camisa: novo.numero_camisa || 99`; o segundo cadastro colide com a regra `unique` por `time_id` e falha com `422` na API | `App.tsx:419`, `AtletaController.php:32-39, 46` | 🟢 CONFIRMADO |
| EC-OE-03 | `numero_calcado` coletado no modal mas omitido na API | Atleta informa número de calçado (padrão `41`) no modal | `SelfOnboardingModal` preenche `numero_calcado` no objeto local, porém `App.tsx` não repassa o campo na chamada `api.createAtleta` | `SelfOnboardingModal.tsx:24, 60`, `App.tsx:416-423` | 🟢 CONFIRMADO |
| EC-OE-04 | Campos de uniforme e contato não persistidos | Preenchimento de `telefone`, `tamanho_camisa` e `tamanho_calcao` | `AtletaController::store` não valida nem grava esses campos; eles permanecem apenas no estado em memória até recarregar a página | `SelfOnboardingModal.tsx:52, 58-59`, `AtletaController.php:29-53` | 🟢 CONFIRMADO |
| EC-OE-05 | Dessincronização de ID entre estado otimista e API | Cadastro concluído com `apiConnected === true` | `atletas`, `presencas`, `coletas` e `scoutList` recebem `id: atl-${Date.now()}`, enquanto a API grava um UUID real (`backendAtleta.id`) e confirma presença com o UUID do servidor sem reconciliar o estado React | `SelfOnboardingModal.tsx:49`, `App.tsx:371-426` | 🟢 CONFIRMADO |
| EC-OE-06 | Submissão sem sessão autenticada (`!user`) | Visitante preenche o modal e envia | `SelfOnboardingModal` chama `onClose()` imediatamente; `handleAddAtleta` detecta `!user` e abre o `LoginModal`, descartando os dados digitados | `SelfOnboardingModal.tsx:67-68`, `App.tsx:366-369` | 🟢 CONFIRMADO |
| EC-OE-07 | Número de calçado fora da faixa (`< 25` ou `> 50`) | Chamada `POST /api/atletas` com `numero_calcado: 20` ou `55` | Backend rejeita com `422` (`min:25|max:50`) | `AtletaController.php:43` | 🟢 CONFIRMADO |
| EC-OE-08 | Transbordamento do teto de 14 confirmados no onboarding | Novo atleta cadastrado quando a partida já possui 14 confirmados | Estado local força `status: 'confirmado'` na lista de presenças; na API, `updatePresenca` aplica o teto de 14 e pode alocar o atleta em `lista_espera` | `App.tsx:379, 425` | 🟢 CONFIRMADO |

---

## Detalhamento Operacional dos Casos Críticos

### EC-OE-01 & EC-OE-05: Recomendações para o Novo Frontend (M3)
- **Mapeamento de posições:** converter os rótulos de exibição (ex.: `"Lateral Direito"`) para siglas canônicas de até 10 caracteres (ex.: `"LD"`, `"LE"`, `"PD"`, `"PE"`, `"ATA"`) antes de enviar para `POST /api/atletas`, ou alinhar o limite do backend 🟢 CONFIRMADO.
- **Reconciliação de ID:** aguardar a resposta `201 Created` de `POST /api/atletas` antes de propagar presença/vaquinha ou substituir o ID temporário pelo `backendAtleta.id` retornado 🟢 CONFIRMADO.

---

> **Fonte original:** `_reversa_sdd/autenticacao-rbac/edge-cases.md`

# Autenticação & RBAC, Casos Extremos (Edge Cases)

> Casos de borda identificados em `AuthController.php`, `CheckRole.php` e `User.php` para a unit `autenticacao-rbac` (`doc_level = detalhado`).

## Matriz de Casos Extremos

| ID | Cenário Extremo | Entrada / Condição | Comportamento Atual no Código | Evidência | Confiança |
|----|-----------------|--------------------|-------------------------------|-----------|-----------|
| EC-AR-01 | Rota `POST /api/auth/dev-login` exposta sem guarda de ambiente | Chamada em produção (`APP_ENV=production`) | A rota está registrada incondicionalmente em `routes/api.php:30` e `AuthController::devLogin` cria usuário se não existir; não há verificação de `app()->isLocal()` | `backend/routes/api.php:30`, `AuthController.php:170-207` | 🟢 CONFIRMADO |
| EC-AR-02 | Prefixo `demo-google-token:<role>` em `POST /api/auth/google` | Envio de `credential: "demo-google-token:root"` | Aceito sem validar `APP_ENV`, permitindo criar/autenticar usuário com o papel embutido após `:` caso não exista usuário prévio | `AuthController.php:73-81, 133-143` | 🟢 CONFIRMADO |
| EC-AR-03 | `role: "geral"` tentando acessar rotas de `root` | Usuário `geral` (ou `admin` legado) chama `/api/admin/*` | `User::hasRole(['root'])` retorna `false` especificamente quando `$roles` é `'root'` ou `['root']`, resultando em `403 Forbidden` | `User.php:77-81`, `CheckRole.php:28-34` | 🟢 CONFIRMADO |
| EC-AR-04 | Vínculo automático de `Atleta` no primeiro login Google por nome | Novo usuário Google com `name: "Silva"` | Busca usa `Atleta::whereNull('user_id')->where('nome', 'ILIKE', "%{$name}%")->first()`, podendo vincular homônimo parcial se houver mais de um atleta com mesmo sobrenome | `AuthController.php:146-154` | 🟢 CONFIRMADO |
| EC-AR-05 | Falha de rede/timeout na API Google TokenInfo | Indisponibilidade ou timeout (`> 8s`) em `oauth2.googleapis.com` | Captura `\Exception` e retorna `500` com mensagem técnica (`$e->getMessage()`) | `AuthController.php:85, 97-101` | 🟢 CONFIRMADO |
| EC-AR-06 | `login` com `phone` contendo máscara ou apenas dígitos | `"(11) 99999-8888"` vs `"11999998888"` | `preg_replace('/\D/', '', $loginInput)` testa tanto o texto original quanto somente dígitos | `AuthController.php:36-44` | 🟢 CONFIRMADO |

---

## Pontos de Atenção para Evolução / Produção
- **EC-AR-01 & EC-AR-02:** Para uso em produção pública, restringir `dev-login` e `demo-google-token:` a `app()->environment('local', 'testing')` 🟢 CONFIRMADO (validação humana em 2026-12-03: bloquear fora de `local`/`testing`).

---

> **Fonte original:** `_reversa_sdd/painel-admin-backoffice/edge-cases.md`

# Painel Administrativo Backoffice, Casos Extremos (Edge Cases)

> Casos de borda identificados em `AdminController.php` e rotas administrativas (`doc_level = detalhado`).

## Matriz de Casos Extremos

| ID | Cenário Extremo | Entrada / Condição | Comportamento Atual no Código | Evidência | Confiança |
|----|-----------------|--------------------|-------------------------------|-----------|-----------|
| EC-PA-01 | Auto-exclusão do ROOT conectado | `DELETE /api/admin/users/{id_do_proprio_root}` | Rejeitado com `422` (`"Não é permitido excluir o usuário ROOT atualmente conectado."`) | `AdminController.php:134-138` | 🟢 CONFIRMADO |
| EC-PA-02 | Criação de partida em ambiente multi-tenant | `POST /api/admin/partidas` sem `time_id` no payload | `storePartida` associa automaticamente a `Time::first()?->id`, ignorando eventual `time_id` do contexto ou de outras agremiações | `AdminController.php:270, 278` | 🟢 CONFIRMADO |
| EC-PA-03 | Redefinição de senha com sessões ativas | `PATCH /api/admin/users/{id}/password` | Altera a senha e executa `$user->tokens()->delete()`, invalidando imediatamente todos os tokens Bearer ativos daquele usuário | `AdminController.php:121-122` | 🟢 CONFIRMADO |
| EC-PA-04 | `impersonate` retorna token do próprio ROOT | `POST /api/admin/impersonate` com `time_id` válido | Emite novo token Sanctum para o próprio `$user` (`root`) com nome `impersonate-{time_id}` sem alterar `$user->time_id` no banco; o cliente deve enviar o contexto de tenant ou usar o payload `tenant` retornado | `AdminController.php:870-885` | 🟢 CONFIRMADO |
| EC-PA-05 | `POST /api/admin/scouts` sobre par `(partida, atleta)` já existente | Envio parcial apenas com `gols` | `firstOrNew` + `?? 0` sobrescreve e zera todos os campos estatísticos omitidos (incluindo `foi_mvp = false`) | `AdminController.php:763-777` | 🟢 CONFIRMADO |
| EC-PA-06 | `AdminDashboard.tsx` monolítico (~185 KB) | Manutenção/evolução para Material Design 3 | Todo o backoffice de 10 abas concentra-se em um único arquivo (`AdminDashboard.tsx`, 185.376 bytes), exigindo componentização modular na nova versão M3 | `src/components/admin/AdminDashboard.tsx` | 🟢 CONFIRMADO |

---

> **Fonte original:** `_reversa_sdd/whitelabel-assinaturas/edge-cases.md`

# Whitelabel & Assinaturas, Casos Extremos (Edge Cases)

> Casos de borda identificados nos controllers de onboarding, branding, billing e webhook (`doc_level = detalhado`).

## Matriz de Casos Extremos

| ID | Cenário Extremo | Entrada / Condição | Comportamento Atual no Código | Evidência | Confiança |
|----|-----------------|--------------------|-------------------------------|-----------|-----------|
| EC-WA-01 | `POST /api/webhooks/pagamentos` sem assinatura criptográfica | Chamada externa sem header HMAC/secret de gateway | O endpoint é público e não valida assinatura do provedor; depende apenas da unicidade de `event_id` e existência de `fatura_id` | `backend/routes/api.php:24`, `WebhookController.php:22-60` | 🟢 CONFIRMADO |
| EC-WA-02 | Payload PIX gerado com tamanho de valor fixo | `valor_centavos` com quantidade de dígitos diferente de 5 chars (ex.: `10000` = `100.00` vs `990` = `9.90`) | `BillingController` interpola `540{$valorReais}` (prefixo `54` + comprimento fixo `0`?) na string EMV mockada e usa QR externo `api.qrserver.com` | `BillingController.php:59, 68` | 🟢 CONFIRMADO |
| EC-WA-03 | `PUT /api/tenant/branding` para usuário sem `time_id` | `root` sem `time_id` vinculado tenta atualizar branding | `Time::find($user->time_id)` retorna `null` e responde `404` (`"Agremiação não encontrada."`), diferente do `GET` que faz fallback para `Time::first()` | `TenantBrandingController.php:19-24, 62-65` | 🟢 CONFIRMADO |
| EC-WA-04 | Webhook sem `event_id` e sem header `X-Event-ID` | Dois webhooks com payloads distintos para a mesma fatura | Gera `event_id = 'EVT-' . md5(json_encode($payload))`; payloads idênticos são deduplicados, mas payloads com timestamp diferente reprocessariam a fatura | `WebhookController.php:25-30` | 🟢 CONFIRMADO |
| EC-WA-05 | Nomes de clube gerando mesmo slug base | Dois cadastros `"FC União"` seguidos | O segundo recebe slug `"fc-uniao-1"` automaticamente via loop `while (Time::where('slug', $slug)->exists())` | `OnboardingController.php:35-41` | 🟢 CONFIRMADO |

---

> **Fonte original:** `_reversa_sdd/landing-investidores-pwa/edge-cases.md`

# Landing Page, Investidores & PWA, Casos Extremos (Edge Cases)

> Casos de borda identificados na captação de leads e na camada PWA/Workbox (`doc_level = detalhado`).

## Matriz de Casos Extremos

| ID | Cenário Extremo | Entrada / Condição | Comportamento Atual no Código | Evidência | Confiança |
|----|-----------------|--------------------|-------------------------------|-----------|-----------|
| EC-LI-01 | Excesso de envios no formulário de leads | `> 10` requisições `POST /api/leads/investor` em 1 minuto | Middleware `throttle:10,1` bloqueia com HTTP `429` | `backend/routes/api.php:149` | 🟢 CONFIRMADO |
| EC-LI-02 | `tipo_investidor` fora da enumeração | Valor diferente de `anjo`, `fundo_vc`, `arena_liga`, `outro` | Rejeitado com `422` pela regra `in:anjo,fundo_vc,arena_liga,outro` | `InvestorLeadController.php:21` | 🟢 CONFIRMADO |
| EC-LI-03 | Rede instável no vestiário ao consultar partida | Latência `> 3s` em `GET /api/partidas/*` | Workbox `NetworkFirst` cai para `api-partidas-cache` após 3s (máx. 10 entradas por 7 dias); mutações (`POST`/`PUT`/`PATCH`) não são enfileiradas em Background Sync | `vite.config.ts:80-93` | 🟢 CONFIRMADO |
| EC-LI-04 | Reconexão rápida após queda de rede | Transição `offline → online` em `PwaPrompt.tsx` | Exibe toast verde `"Conexão restabelecida!"` com timer de 4000ms e `cleanup` no unmount | `PwaPrompt.tsx:28-39, 58-69` | 🟢 CONFIRMADO |
| EC-LI-05 | Submissão duplicada do mesmo e-mail de investidor | Mesmo investidor envia o modal duas vezes | `InvestorLeadController::store` não aplica `unique:investor_leads,email`; cria dois registros separados com `status: 'novo'` | `InvestorLeadController.php:19, 26-36` | 🟢 CONFIRMADO |

---

> **Fonte original:** `_reversa_sdd/design-system-m3/edge-cases.md`

# Design System Material Design 3, Casos Extremos (Edge Cases)

> Casos de borda, regressões identificadas na re-extração e interações com whitelabel/mobile (`doc_level = detalhado`).

## Matriz de Casos Extremos

| ID | Cenário Extremo | Entrada / Condição | Comportamento Atual no Código | Evidência | Confiança |
|---|---|---|---|---|---|
| EC-M3-01 | **Regressão de Touch Target em `M3SegmentedButton` (RN-04)** | Botões "Vou", "Não Vou", "Dúvida" em `MatchCardConfirmacao.tsx` em viewport mobile | `M3SegmentedButton` aplica `min-h-[40px]` sem propagar `.touch-target` (`>= 48px`), reduzindo a área vertical abaixo do mínimo de `48px` exigido pela RN-04 e monitorado em `011-refatoracao-mobile-first#W005` | `M3SegmentedButton.tsx:46`, `MatchCardConfirmacao.tsx:194-205` | 🟢 CONFIRMADO |
| EC-M3-02 | **Rótulo "Vitrine" oculto no `Header` em viewports `< 768px`** | Usuário mobile no App Operacional deseja retornar à Landing Page | `Header.tsx:278` usa `<span className="hidden md:inline">Vitrine</span>`, exibindo apenas o ícone `<Sparkles />` sem rótulo textual em smartphones | `Header.tsx:270-280` | 🟢 CONFIRMADO |
| EC-M3-03 | **`localStorage` indisponível (navegação privada restrita)** | `localStorage.getItem` / `setItem` lança exceção | `ThemeContext.tsx:20-34` captura o erro em `try/catch` e mantém o estado em memória com padrão `'dark'` sem quebrar a renderização | `ThemeContext.tsx:18-35` | 🟢 CONFIRMADO |
| EC-M3-04 | **Saturação de cor whitelabel vs contraste M3** | Clube cadastra `cor_primaria` muito clara ou muito escura no tema ativo | `Header.tsx:101-125` injeta `${tenant.cor_primaria}22` no container do escudo e `whitelabelService.ts` injeta `--club-primary` no `:root`; não há recálculo automático de paleta tonal HCT para garantir contraste 4.5:1 nos dois temas | `Header.tsx:101-125`, `whitelabelService.ts` | 🟡 INFERIDO |
| EC-M3-05 | **Mistura de classes utilitárias residuais na `LandingPage` em M3 Light** | Alternância para `data-theme="light"` na vitrine comercial | Embora `bg-[var(--md-sys-color-surface)]` e `text-[var(--md-sys-color-on-surface)]` tenham sido aplicados, alguns elementos decorativos nas seções de landing ainda usam cores fixas (`text-white` / `emerald-400`) desenhadas originalmente para contraste escuro | `LandingNavbar.tsx:58, 79`, `src/components/landing/*.tsx` | 🟢 CONFIRMADO |

---

## Recomendações Prioritárias
- **EC-M3-01 (Alta / Regressão RN-04):** Alterar `M3SegmentedButton.tsx:46` ou passar `touch-target` / `min-h-[48px]` nos botões de presença de `MatchCardConfirmacao.tsx` para restaurar conformidade integral com a RN-04 (`>= 48px`) 🟢 CONFIRMADO.
- **EC-M3-02 (Média / UX Mobile):** Restaurar rótulo curto visível (`Vitrine`) em telas `< md` no `Header.tsx` para eliminar ambiguidade do ícone isolado 🟢 CONFIRMADO.

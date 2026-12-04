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


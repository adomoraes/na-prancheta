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


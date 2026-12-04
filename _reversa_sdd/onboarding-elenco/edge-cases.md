# Onboarding & Elenco, Casos Extremos (Edge Cases)

> Casos de borda, divergências de schema cliente-servidor e efeitos colaterais de estado otimista identificados no código para a unit `onboarding-elenco` (`doc_level = detalhado`).

## Matriz de Casos Extremos

| ID | Cenário Extremo | Entrada / Condição | Comportamento Atual no Código | Evidência | Confiança |
|----|-----------------|--------------------|-------------------------------|-----------|-----------|
| EC-OE-01 | Posição tática com mais de 10 caracteres | Seleção de `'Lateral Direito'`, `'Lateral Esquerdo'`, `'Ponta Direita'`, `'Ponta Esquerda'` ou `'Centroavante'` no modal | `AtletaController::store` valida `max:10` para `posicao_principal` e `posicao_secundaria`; a API retorna `422`, mas `handleAddAtleta` captura o erro apenas com `console.error` e mantém o atleta no estado local | `SelfOnboardingModal.tsx:29-39`, `AtletaController.php:40-41`, `App.tsx:427-429` | 🟢 CONFIRMADO |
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


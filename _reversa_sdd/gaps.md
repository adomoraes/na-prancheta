# Relatório de Lacunas — na-prancheta

> Gerado pelo Revisor em 2026-12-03  
> Nível de Documentação: **Detalhado**  
> Nota: As perguntas de validação humana (Perguntas 1–9 em [`questions.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/questions.md)) foram todas respondidas e integradas. Abaixo constam as lacunas técnicas e de alinhamento spec↔código remanescentes categorizadas por severidade.

---

## 🔴 Crítico

1. **Alinhamento da `code-spec-matrix.md` com os 11 módulos**
   - **Onde:** [`_reversa_sdd/traceability/code-spec-matrix.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/traceability/code-spec-matrix.md)
   - **Descrição:** A matriz de rastreabilidade código↔spec ainda referencia apenas 7 módulos do frontend legado, sem incluir os 4 módulos adicionados na re-extração (`autenticacao-rbac`, `painel-admin-backoffice`, `whitelabel-assinaturas`, `landing-investidores-pwa`) nem os controllers/migrations Laravel do `backend/`.

2. **Regras validadas que exigem implementação no backend**
   - **Onde:** `tesoureiro-vaquinha`, `scout-pos-jogo`, `autenticacao-rbac`
   - **Descrição:** Validações confirmadas pelo stakeholder em 2026-12-03 que ainda não estão aplicadas no código:
     - Lançar débito automático no caixa quando a vaquinha encerrar abaixo da meta (`VaquinhaController::encerrarVaquinha`).
     - Rejeitar com `422` scouts enviados para atletas não confirmados na partida (`ScoutController::salvarScout`).
     - Restringir `dev-login` e `demo-google-token:` a `app()->environment('local', 'testing')` (`AuthController`).

---

## 🟡 Moderado

1. **Cronômetro do Vestiário com Relógio Real (`protocolo-vestiario`)**
   - **Onde:** [`_reversa_sdd/protocolo-vestiario/design.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/protocolo-vestiario/design.md#L100), [`tasks.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/protocolo-vestiario/tasks.md#L60)
   - **Descrição:** O componente `VestiarioTimeline.tsx` ainda usa contador regressivo local simulado (`useState(38)` decrementado a cada 15s) em vez de sincronizar com o endpoint `/protocolo-vestiario` ou `Date.now()` vs `evento.data_hora`.

2. **Posicionamento Tático Dinâmico (`prancheta-tatica`)**
   - **Onde:** [`_reversa_sdd/prancheta-tatica/design.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/prancheta-tatica/design.md#L130)
   - **Descrição:** O posicionamento no gramado 4-3-3 depende da ordem do array (`slice`), sem vínculo com `posicao_principal` do atleta.

3. **Campos de Súmula Ocultos na UI (`scout-pos-jogo`)**
   - **Onde:** [`_reversa_sdd/scout-pos-jogo/design.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/scout-pos-jogo/design.md#L137-L138)
   - **Descrição:** `cartao_vermelho` e `gols_sofridos` existem no schema de dados, mas não possuem controles de entrada em `ScoutPosJogo.tsx`; não há validação de coerência entre gols individuais e placar da partida.

4. **Validação de Telefone e Pontualidade de Convidado (`onboarding-elenco`)**
   - **Onde:** [`_reversa_sdd/onboarding-elenco/design.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/onboarding-elenco/design.md#L105-L106)
   - **Descrição:** Campo WhatsApp sem máscara `(XX) XXXXX-XXXX` e pontualidade atribuída compulsoriamente como `"No Horário"` no modal de self-onboarding.

5. **Conciliação PIX e Custo de Arbitragem (`tesoureiro-vaquinha`)**
   - **Onde:** [`_reversa_sdd/tesoureiro-vaquinha/design.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/tesoureiro-vaquinha/design.md#L116)
   - **Descrição:** Quitação da vaquinha depende de conferência visual manual do tesoureiro; UI exibe `custoArbitragem = 300.0` fixo enquanto o backend usa `partida.meta_arrecadacao_centavos`.

---

## 🟢 Cosmético

1. **Clique nos cards da timeline (`protocolo-vestiario`)**
   - **Onde:** [`_reversa_sdd/protocolo-vestiario/design.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/protocolo-vestiario/design.md#L101)
   - **Descrição:** `setSelectedProtocolPhase` altera estado local sem abrir modal ou gaveta dedicada na PoC.

2. **Tasks de `localStorage` legadas em módulos já migrados para API**
   - **Onde:** `prancheta-tatica/tasks.md`, `almoxarifado-patrimonio/tasks.md`
   - **Descrição:** Alguns itens em `tasks.md` ainda citam persistência em `localStorage` da PoC original, embora o usuário já tenha definido na Pergunta 1 e 3 (`questions.md`) que persistências devem ser tratadas via backend real.

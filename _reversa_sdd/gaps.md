# Relatório de Lacunas — na-prancheta

> Gerado pelo Revisor em 2026-12-06 (Re-extração pós-redesign Material Design 3 — PR #27)  
> Nível de Documentação: **Detalhado**  
> Nota: As recomendações estruturais de `code-spec-matrix.md` (expansão para todos os módulos), `EC-AP-07`, `EC-AP-09` (`AlmoxarifadoView.tsx`) e `EC-OE-01` (`SelfOnboardingModal.tsx`) foram resolvidas nesta re-extração. Abaixo constam as lacunas e regressões atuais categorizadas por severidade.

---

## 🔴 Crítico

1. **Regressão de Touch Target nos Botões de Presença (`confirmacao-presenca` / `design-system-m3`)**
   - **Onde:** [`src/components/ui/M3SegmentedButton.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/ui/M3SegmentedButton.tsx#L46) e [`src/components/MatchCardConfirmacao.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/MatchCardConfirmacao.tsx#L194-L205)
   - **Descrição:** Ao migrar os botões "Vou", "Não Vou" e "Dúvida" para `M3SegmentedButton`, a altura mínima passou de `52px` para `min-h-[40px]`, violando a regra **RN-04** ($\ge 48 \times 48\text{px}$) monitorada pelo item **`W005`** de `011-refatoracao-mobile-first/regression-watch.md`.

2. **Regras validadas em `questions.md` que exigem implementação no backend**
   - **Onde:** `tesoureiro-vaquinha`, `scout-pos-jogo`, `autenticacao-rbac`
   - **Descrição:** Validações confirmadas pelo stakeholder em 2026-12-03 que continuam pendentes no código PHP:
     - Lançar débito automático no caixa quando a vaquinha encerrar abaixo da meta (`VaquinhaController::encerrarVaquinha`).
     - Rejeitar com `422` scouts enviados para atletas não confirmados na partida (`ScoutController::salvarScout`).
     - Restringir `dev-login` e `demo-google-token:` a `app()->environment('local', 'testing')` (`AuthController`).

---

## 🟡 Moderado

1. **Rótulo "Vitrine" oculto no `Header` em smartphones (`landing-investidores-pwa` / `design-system-m3`)**
   - **Onde:** [`src/components/Header.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/Header.tsx#L278)
   - **Descrição:** O botão de retorno à Landing Page Comercial passou a usar `<span className="hidden md:inline">Vitrine</span>`, exibindo apenas o ícone sem texto em viewports `< 768px` (sinalizado como 🟡 amarelo em `010-landing-page-investidores#W002`).

2. **Cronômetro do Vestiário com Relógio Real (`protocolo-vestiario`)**
   - **Onde:** [`_reversa_sdd/protocolo-vestiario/design.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/protocolo-vestiario/design.md#L100)
   - **Descrição:** `VestiarioTimeline.tsx` continua usando contador regressivo local simulado (`useState(38)` decrementado a cada 15s) em vez de sincronizar com `/protocolo-vestiario` ou `evento.data_hora`.

3. **Posicionamento Tático Dinâmico (`prancheta-tatica`)**
   - **Onde:** [`_reversa_sdd/prancheta-tatica/design.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/prancheta-tatica/design.md#L130)
   - **Descrição:** O posicionamento no gramado 4-3-3 depende da ordem do array (`slice`), sem vínculo com `posicao_principal` do atleta.

4. **Campos de Súmula Ocultos na UI (`scout-pos-jogo`)**
   - **Onde:** [`_reversa_sdd/scout-pos-jogo/design.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/scout-pos-jogo/design.md#L137-L138)
   - **Descrição:** `cartao_vermelho` e `gols_sofridos` existem no schema, mas não possuem controles de entrada em `ScoutPosJogo.tsx`.

5. **Validação de Telefone e Pontualidade de Convidado (`onboarding-elenco`)**
   - **Onde:** [`_reversa_sdd/onboarding-elenco/design.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/onboarding-elenco/design.md#L105-L106)
   - **Descrição:** Campo WhatsApp sem máscara `(XX) XXXXX-XXXX` e pontualidade atribuída compulsoriamente como `"No Horário"` no modal de self-onboarding.

6. **Conciliação PIX e Custo de Arbitragem (`tesoureiro-vaquinha`)**
   - **Onde:** [`_reversa_sdd/tesoureiro-vaquinha/design.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/tesoureiro-vaquinha/design.md#L116)
   - **Descrição:** Quitação da vaquinha depende de conferência visual manual do tesoureiro.

7. **Override Whitelabel vs Contraste M3 (`design-system-m3` / `whitelabel-assinaturas`)**
   - **Onde:** [`src/components/Header.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/Header.tsx#L101-L125)
   - **Descrição:** Cores personalizadas (`cor_primaria`, `cor_secundaria`) são aplicadas sem recálculo tonal automático HCT para os temas Dark/Light.

---

## 🟢 Cosmético

1. **Clique nos cards da timeline (`protocolo-vestiario`)** — `setSelectedProtocolPhase` altera estado local sem abrir modal dedicado.
2. **Tasks de `localStorage` legadas (`prancheta-tatica/tasks.md`, `almoxarifado-patrimonio/tasks.md`)** — menções residuais à PoC original.
3. **Classes residuais na Landing Page em Light Mode (`design-system-m3`)** — alguns textos/bordas decorativos nas seções de landing ainda assumem fundo escuro em `data-theme="light"`.

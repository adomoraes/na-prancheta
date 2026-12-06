# 08 — QA & Governança: Lacunas Conhecidas, Decisões Validadas e Rastreabilidade

> **Gerado em:** 2026-12-06  
> **Público-alvo:** QA, Tech Lead e Product Owner  
> **Fontes consolidadas:** 3

## Índice de fontes incluídas

- `_reversa_sdd/gaps.md`
- `_reversa_sdd/questions.md`
- `_reversa_sdd/traceability/code-spec-matrix.md`

---

> **Fonte original:** `_reversa_sdd/gaps.md`

# Relatório de Lacunas — na-prancheta

> Gerado pelo Revisor em 2026-12-06 (Re-extração pós-redesign Material Design 3 — PR #27)  
> Nível de Documentação: **Detalhado**  
> Nota: As recomendações estruturais de `code-spec-matrix.md` (expansão para todos os módulos), `EC-AP-07`, `EC-AP-09` (`AlmoxarifadoView.tsx`), `EC-OE-01` (`SelfOnboardingModal.tsx`) e a limpeza das menções residuais a `localStorage` em `prancheta-tatica`, `almoxarifado-patrimonio` e `onboarding-elenco` foram resolvidas nesta atualização. Abaixo constam as lacunas e regressões atuais categorizadas por severidade.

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
2. **Classes residuais na Landing Page em Light Mode (`design-system-m3`)** — alguns textos/bordas decorativos nas seções de landing ainda assumem fundo escuro em `data-theme="light"`.

---

> **Fonte original:** `_reversa_sdd/questions.md`

# Perguntas para Validação Humana — na-prancheta

> Gerado pelo Revisor do Reversa em 2026-09-18  
> Nível de Documentação: **Detalhado**  
> Status: 🟢 TODAS AS PERGUNTAS RESPONDIDAS E INTEGRADAS

---

## Pergunta 1: Persistência da Escalação Tática

**Contexto:** Módulo `prancheta-tatica` — estado `titularesIds` em [`src/components/PranchetaTecnica.tsx:23-35`](src/components/PranchetaTecnica.tsx#L23-L35)  
**Spec afetada:** [`_reversa_sdd/prancheta-tatica/design.md`](_reversa_sdd/prancheta-tatica/design.md)  
**Pergunta:** A escalação definida pelo treinador deve ser persistida no `localStorage` (sob uma chave como `naprancheta_titulares`) para sobreviver a recarregamentos de página (F5) e alternância de abas, ou a redefinição para o time padrão a cada sessão é o comportamento esperado?  
**Impacto:** Se deve persistir, é necessário adicionar uma nova chave no storage local e conectar o handler de alteração tática no componente raiz `App.tsx`.

✅ **Respondida**  
**Resposta:** as persistencias devem ser consideradas como migração para backend real.

---

## Pergunta 2: Configuração Dinâmica da Chave PIX do Tesoureiro

**Contexto:** Módulo `tesoureiro-vaquinha` — constante `chavePixTesoureiro` em [`src/components/TesoureiroColeta.tsx:41`](src/components/TesoureiroColeta.tsx#L41)  
**Spec afetada:** [`_reversa_sdd/tesoureiro-vaquinha/requirements.md`](_reversa_sdd/tesoureiro-vaquinha/requirements.md)  
**Pergunta:** A chave PIX deve ser transferida para um campo configurável na entidade `Evento` (ou associada ao perfil do atleta que atua como tesoureiro do dia), permitindo que o tesoureiro altere sua chave diretamente na interface?  
**Impacto:** Se sim, o schema da interface `Evento` precisa ser estendido com `tesoureiro_pix: string` e uma tela/modal de configuração deve ser adicionada.

✅ **Respondida**  
**Resposta:** sim, considero mais via backend também e deve ser devem ser consideradas como migração para backend real.

---

## Pergunta 3: Persistência do Checklist de Malas e Trava da Resenha

**Contexto:** Módulo `almoxarifado-patrimonio` — estados booleanos em [`src/components/AlmoxarifadoView.tsx:11-13`](src/components/AlmoxarifadoView.tsx#L11-L13)  
**Spec afetada:** [`_reversa_sdd/almoxarifado-patrimonio/design.md`](_reversa_sdd/almoxarifado-patrimonio/design.md)  
**Pergunta:** A conferência da mala, das bolas e das camisas deve ser gravada no `localStorage` (ex: `naprancheta_almoxarifado`) para garantir que o status da resenha (Liberada vs. Bloqueada) permaneça visível para todo o elenco durante a comemoração pós-jogo?  
**Impacto:** Se sim, os checkboxes devem persistir o objeto de status no storage local com timestamp e identificação de quem realizou a conferência.

✅ **Respondida**  
**Resposta:** sim, devem ser consideradas como migração para backend real.

---

## Pergunta 4: Exclusividade Estrita do Craque do Jogo (MVP)

**Contexto:** Módulo `scout-pos-jogo` — função `toggleMvp()` em [`src/components/ScoutPosJogo.tsx:50-54`](src/components/ScoutPosJogo.tsx#L50-L54)  
**Spec afetada:** [`_reversa_sdd/scout-pos-jogo/requirements.md`](_reversa_sdd/scout-pos-jogo/requirements.md)  
**Pergunta:** O sistema deve impor exclusividade estrita ao MVP (desmarcando automaticamente qualquer atleta anteriormente eleito ao selecionar um novo), ou a eleição pode contemplar múltiplos destaques simultâneos na mesma partida?  
**Impacto:** Se for estritamente exclusivo, a função `toggleMvp` deve percorrer `scoutList` zerando `foi_mvp` de outros atletas antes de atribuir ao selecionado.

✅ **Respondida**  
**Resposta:** estritamente exclusivo

---

## Pergunta 5: Regra de Bloqueio por Limite de Vagas na Partida

**Contexto:** Módulo `confirmacao-presenca` — lista de presenças em [`src/components/MatchCardConfirmacao.tsx`](src/components/MatchCardConfirmacao.tsx)  
**Spec afetada:** [`_reversa_sdd/confirmacao-presenca/requirements.md`](_reversa_sdd/confirmacao-presenca/requirements.md)  
**Pergunta:** Deve existir um teto máximo de atletas confirmados por jogo (ex: 22 ou 25 jogadores), após o qual novas confirmações são automaticamente direcionadas para uma "Lista de Espera"?  
**Impacto:** Se sim, o enum `StatusConfirmacao` precisa receber o estado `'lista_espera'` e o componente deve travar o botão "Vou" ao atingir a capacidade máxima configurada no evento.

✅ **Respondida**  
**Resposta:** sim.

---

## Pergunta 6: Unicidade de Número de Camisa no Elenco

**Contexto:** Módulo `onboarding-elenco` — campo `numeroCamisa` em [`src/components/SelfOnboardingModal.tsx:141-154`](src/components/SelfOnboardingModal.tsx#L141-L154)  
**Spec afetada:** [`_reversa_sdd/onboarding-elenco/tasks.md`](_reversa_sdd/onboarding-elenco/tasks.md)  
**Pergunta:** O número de camisa preferido deve ser único por atleta no elenco ativo, emitindo aviso de conflito se outro jogador já estiver registrado com o mesmo número, ou números duplicados são permitidos (ex: titulares e reservas com mesma numeração em jogos diferentes)?  
**Impacto:** Se a numeração for exclusiva, a submissão do formulário de onboarding deve validar a existência prévia do número no array `atletas`.

✅ **Respondida**  
**Resposta:** numeração exclusiva por atleta.

---

## Pergunta 7: Débito Automático por Déficit na Vaquinha

**Contexto:** Módulo `tesoureiro-vaquinha` — método `encerrarVaquinha()` em `backend/app/Http/Controllers/Api/VaquinhaController.php:79-98`  
**Spec afetada:** [`_reversa_sdd/tesoureiro-vaquinha/edge-cases.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/tesoureiro-vaquinha/edge-cases.md)  
**Pergunta:** Ao encerrar a vaquinha com arrecadação menor que a meta de arbitragem (`excedente = 0`), o comportamento deve permanecer sem lançamento contábil ou o sistema deveria lançar um débito automático no caixa do clube?  
**Impacto:** Define se `encerrarVaquinha()` deve criar uma `CaixaMovimentacao` de débito quando `totalArrecadado < metaArbitragem`.

✅ **Respondida**  
**Resposta:** lançar um débito automático no caixa do clube (validado em 2026-12-03).

---

## Pergunta 8: Elegibilidade de Atletas Confirmados no Scout via API

**Contexto:** Módulo `scout-pos-jogo` — `ScoutController::salvarScout()` em `backend/app/Http/Controllers/Api/ScoutController.php:29-74`  
**Spec afetada:** [`_reversa_sdd/scout-pos-jogo/edge-cases.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/scout-pos-jogo/edge-cases.md)  
**Pergunta:** A regra *"apenas quem estava confirmado participa do scout"* (aplicada hoje só no frontend `ScoutPosJogo.tsx:23`) deve ser imposta também no backend rejeitando com `422` atletas não confirmados?  
**Impacto:** Exige validação no `ScoutController::salvarScout()` verificando `ConfirmacaoPresenca` com `status = 'confirmado'` para `(partida_id, atleta_id)`.

✅ **Respondida**  
**Resposta:** rejeitar com 422 atletas não confirmado (validado em 2026-12-03).

---

## Pergunta 9: Restrição de `dev-login` e `demo-google-token:` em Produção

**Contexto:** Módulo `autenticacao-rbac` — `AuthController::devLogin()` e `AuthController::googleLogin()` em `backend/app/Http/Controllers/Api/AuthController.php`  
**Spec afetada:** [`_reversa_sdd/autenticacao-rbac/edge-cases.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/autenticacao-rbac/edge-cases.md)  
**Pergunta:** Os fluxos `dev-login` e `demo-google-token:` devem ser bloqueados fora de `local`/`testing` em produção pública ou mantidos abertos para vitrine/sandbox?  
**Impacto:** Exige guarda `app()->environment('local', 'testing')` nos endpoints/fluxos de demonstração para deploy em produção.

✅ **Respondida**  
**Resposta:** bloquear fora de local/testing (validado em 2026-12-03).

---

> **Fonte original:** `_reversa_sdd/traceability/code-spec-matrix.md`

# Matriz de Rastreabilidade Cruzada: Código Legado ↔ Especificações (SDD)

> Nível de Documentação: **Detalhado**  
> Contexto: `na-prancheta` (Re-extração 2026-12-06 pós-PR #27 Material Design 3)  
> Status: 🟢 CONFIRMADO

---

## 1. Visão Geral

Esta matriz consolida o mapeamento bidirecional entre a base de código full-stack do **Na Prancheta** (Frontend React 19 + Material Design 3 em `src/` e Backend Laravel 11 em `backend/`) e todos os **12 módulos SDD** em `_reversa_sdd/`.

---

## 2. Matriz de Código ↔ Módulo ↔ Especificação

| Arquivo do Sistema | Símbolo / Responsabilidade | Módulo SDD | Documentos SDD Vinculados | Status |
|---|---|---|---|:---:|
| [`VestiarioTimeline.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/VestiarioTimeline.tsx), [`PartidaController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/PartidaController.php) | Régua T-70/T-50/T-35/T-25 e protocolo fisiológico | `protocolo-vestiario` | `requirements.md`, `design.md`, `tasks.md`, `contracts.md`, `edge-cases.md` | 🟢 |
| [`MatchCardConfirmacao.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/MatchCardConfirmacao.tsx), [`PresencaController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/PresencaController.php) | Ficha da partida, presença 1 toque, fila de espera | `confirmacao-presenca` | `requirements.md`, `design.md`, `tasks.md`, `contracts.md`, `edge-cases.md` | 🟢 |
| [`PranchetaTecnica.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/PranchetaTecnica.tsx), [`EscalacaoController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/EscalacaoController.php) | Campo 4-3-3, teto 11 titulares e trava T-35 | `prancheta-tatica` | `requirements.md`, `design.md`, `tasks.md`, `contracts.md`, `edge-cases.md` | 🟢 |
| [`TesoureiroColeta.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/TesoureiroColeta.tsx), [`VaquinhaController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/VaquinhaController.php) | Rateio PIX, resumo Zap e crédito no Caixa Geral | `tesoureiro-vaquinha` | `requirements.md`, `design.md`, `tasks.md`, `contracts.md`, `edge-cases.md` | 🟢 |
| [`ScoutPosJogo.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/ScoutPosJogo.tsx), [`ScoutController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/ScoutController.php) | Súmula expressa, contadores e MVP único | `scout-pos-jogo` | `requirements.md`, `design.md`, `tasks.md`, `contracts.md`, `edge-cases.md` | 🟢 |
| [`AlmoxarifadoView.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/AlmoxarifadoView.tsx), [`AlmoxarifadoController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/AlmoxarifadoController.php) | Inventário e Trava da Resenha (22 camisas, 6 bolas, mala) | `almoxarifado-patrimonio` | `requirements.md`, `design.md`, `tasks.md`, `contracts.md`, `edge-cases.md` | 🟢 |
| [`SelfOnboardingModal.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/SelfOnboardingModal.tsx), [`AtletaController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/AtletaController.php) | Cadastro rápido de atleta e cascata inicial | `onboarding-elenco` | `requirements.md`, `design.md`, `tasks.md`, `contracts.md`, `edge-cases.md` | 🟢 |
| [`AuthContext.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/contexts/AuthContext.tsx), [`LoginModal.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/auth/LoginModal.tsx), [`AcessoRestrito.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/AcessoRestrito.tsx), [`AuthController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/AuthController.php), [`CheckRole.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Middleware/CheckRole.php) | Login clássico, Google GIS, dev-login, Sanctum e RBAC | `autenticacao-rbac` | `requirements.md`, `design.md`, `tasks.md`, `contracts.md`, `edge-cases.md` | 🟢 |
| [`AdminDashboard.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/admin/AdminDashboard.tsx), [`AdminController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/AdminController.php), [`LocalController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/LocalController.php), [`AdversarioController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/AdversarioController.php) | Backoffice ROOT, CRUDs mestres, leaderboard e impersonation | `painel-admin-backoffice` | `requirements.md`, `design.md`, `tasks.md`, `contracts.md`, `edge-cases.md` | 🟢 |
| [`OnboardingController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/OnboardingController.php), [`BillingController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/BillingController.php), [`TenantBrandingController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/TenantBrandingController.php), [`WebhookController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/WebhookController.php), [`EnsureTenantContext.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Middleware/EnsureTenantContext.php), `src/components/whitelabel/*.tsx` | Multi-tenancy, trial 14d, branding, checkout PIX e webhook | `whitelabel-assinaturas` | `requirements.md`, `design.md`, `tasks.md`, `contracts.md`, `edge-cases.md` | 🟢 |
| `src/components/landing/*.tsx`, [`PwaPrompt.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/PwaPrompt.tsx), [`usePwa.ts`](file:///home/eduardo-moraes/Projects/na-prancheta/src/hooks/usePwa.ts), [`InvestorLeadController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/InvestorLeadController.php), [`vite.config.ts`](file:///home/eduardo-moraes/Projects/na-prancheta/vite.config.ts) | Landing comercial, ROI, leads `throttle:10,1`, PWA/Workbox | `landing-investidores-pwa` | `requirements.md`, `design.md`, `tasks.md`, `contracts.md`, `edge-cases.md` | 🟢 |
| [`src/index.css`](file:///home/eduardo-moraes/Projects/na-prancheta/src/index.css), [`ThemeContext.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/contexts/ThemeContext.tsx), [`Header.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/Header.tsx), [`NavigationRail.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/navigation/NavigationRail.tsx), [`MobileNavigation.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/navigation/MobileNavigation.tsx), `src/components/ui/*.tsx`, [`DESIGN.md`](file:///home/eduardo-moraes/Projects/na-prancheta/DESIGN.md) | Tokens M3 Dark/Light, Navigation Rail/Bar e primitivas M3 | `design-system-m3` | `requirements.md`, `design.md`, `tasks.md`, `contracts.md`, `edge-cases.md` | 🟢 |
| [`App.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/App.tsx), [`types.ts`](file:///home/eduardo-moraes/Projects/na-prancheta/src/types.ts), [`api.ts`](file:///home/eduardo-moraes/Projects/na-prancheta/src/services/api.ts), [`backend/routes/api.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/routes/api.php) | Orquestração SPA, contratos REST e tipos globais | `core / openapi` | [`architecture.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/architecture.md), [`na-prancheta-api.yaml`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/openapi/na-prancheta-api.yaml) | 🟢 |

---

## 3. Resumo de Cobertura da Documentação

- **Módulos Especificados**: **12 de 12** (100% de cobertura funcional e de Design System, 5 arquivos por unit = 60 arquivos de spec de unit).
- **Artefatos Globais**: `inventory.md`, `dependencies.md`, `code-analysis.md`, `data-dictionary.md`, `domain.md`, `state-machines.md`, `permissions.md`, `architecture.md`, `c4-context.md`, `c4-containers.md`, `c4-components.md`, `erd-complete.md`, `deployment.md`, `na-prancheta-api.yaml`, `jornada-dia-de-jogo.md`, `spec-impact-matrix.md`, `code-spec-matrix.md`.
- **Índice de Cobertura**: 🟢 **100% dos módulos mapeados**.

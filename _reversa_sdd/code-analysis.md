# Análise Técnica Consolidada de Código — Na Prancheta

> Gerado pelo **Reversa Arqueólogo** em 06/12/2026 (Re-extração pós-redesign M3)  
> Nível de Documentação: **Detalhado**  
> Escala de Confiança: 🟢 CONFIRMADO | 🟡 INFERIDO | 🔴 LACUNA

---

## 1. Arquitetura Geral do Sistema

O **Na Prancheta** evoluiu de uma SPA puramente local para uma plataforma **SaaS Full-Stack Multi-Tenant (Whitelabel)** composta por:
- **Frontend SPA / PWA Mobile-First**: **React 19** + **TypeScript 5.8** + **Vite 6** + **Tailwind CSS v4** + **Material Design 3 (`src/index.css`, `DESIGN.md`)** + **Workbox (`vite-plugin-pwa`)**, com suporte offline e fallback resiliente em `localStorage`.
- **Backend REST API Multi-Tenant**: **Laravel 11** + **PHP 8.2+** + **Laravel Sanctum 4** + **Eloquent ORM** (SQLite em dev/testes, PostgreSQL/MySQL em produção) + **Dedoc Scramble** (especificação OpenAPI 3.1.0 automática).

### 1.1 Modelo de Execução, Hidratação e Resiliência Híbrida
- O componente raiz [`src/App.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/App.tsx) coordena a alternância entre a **Vitrine Comercial (`viewMode === 'landing'`)** e a **Aplicação Operacional (`viewMode === 'app'`)**, bem como entre a visão de partida (`currentView === 'match'`) e o Backoffice (`currentView === 'admin'`).
- Ao carregar, `App.tsx` consulta paralelamente a API Laravel (`api.getAtletas()`, `api.getPartida()`, `whitelabelService.getTenantBranding()`). Caso a API esteja acessível (`apiConnected = true`), todas as mutações são persistidas transacionalmente no banco relacional via REST e espelhadas no `localStorage`. Caso o dispositivo esteja sem sinal no vestiário/campo, a aplicação degrada graciosamente para modo offline local-first.

---

## 2. Análise Detalhada dos 12 Módulos

### 2.1 Módulo: `protocolo-vestiario`
- **Arquivos Primários**: [`src/components/VestiarioTimeline.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/VestiarioTimeline.tsx), [`backend/app/Http/Controllers/Api/PartidaController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/PartidaController.php)
- **Propósito**: Governança cronológica pré-jogo ($T-70$, $T-50$, $T-35$, $T-25$) e protocolo de aquecimento neuromuscular em 4 fases.
- **Algoritmos e Regras (`PartidaController::protocoloVestiario`)** 🟢 CONFIRMADO:
  - Calcula `minutosRestantes = referenciaTime->diffInMinutes(inicioDateTime, false)`.
  - Classifica o marco ativo:
    - `> 50 min`: **Abertura do Vestiário ($T-70$)** — recepção e separação de fardamento.
    - `36..50 min`: **Fardamento e Uniforme ($T-50$)** — troca obrigatória de todo o elenco.
    - `26..35 min`: **Preleção Técnica e Trava Disciplinar ($T-35$)** — portas fechadas (`prelecao_em_andamento = true`), definição dos 11 titulares e corte disciplinar de atrasados.
    - `0..25 min`: **Aquecimento em Campo ($T-25$)** — sequência fisiológica de 25 min dividida em 4 etapas (Ativação 5m, Mobilidade 7m, Deslocamentos/Saltos 6m, Ações Técnicas com Bola 7m).
    - `< 0 min`: **Partida em Andamento**.

### 2.2 Módulo: `confirmacao-presenca`
- **Arquivos Primários**: [`src/components/MatchCardConfirmacao.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/MatchCardConfirmacao.tsx), [`backend/app/Http/Controllers/Api/PresencaController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/PresencaController.php)
- **Propósito**: Ficha logística da partida (local, link GPS, adversário, uniforme) e confirmação expressa de presença em 1 toque (`touch-target` $\ge 48\times 48\text{px}$).
- **Algoritmos e Regras (`PresencaController::updatePresenca` e `registrarChegada`)** 🟢 CONFIRMADO:
  - **Idempotência**: Se o atleta envia o mesmo `status` já salvo sem alteração de pontualidade, retorna HTTP 200 sem duplicar efeitos colaterais.
  - **Transbordo para Fila de Espera**: Quando `status === 'confirmado'` e `confirmadosCount >= partida->limite_confirmados`, o status é convertido automaticamente para `'lista_espera'` com `ordem_fila_espera = max(ordem_fila_espera) + 1`.
  - **Provisionamento Automático na Vaquinha**: Confirmar presença cria automaticamente (via `VaquinhaLancamento::firstOrCreate`) o lançamento de cota individual (`valor_cota_centavos`, status `'pendente'`).
  - **Registro de Chegada (`registrarChegada`)**: Grava `atrasado_prelecao_t35` e carimbo `chegou_vestiario_em = now()`.

### 2.3 Módulo: `prancheta-tatica`
- **Arquivos Primários**: [`src/components/PranchetaTecnica.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/PranchetaTecnica.tsx), [`backend/app/Http/Controllers/Api/EscalacaoController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/EscalacaoController.php)
- **Propósito**: Escalação visual na formação 4-3-3 (adaptada sem scroll horizontal para viewports de 360px–430px) e imposição da trava disciplinar $T-35$.
- **Algoritmos e Regras (`EscalacaoController::salvarEscalacao`)** 🟢 CONFIRMADO:
  - **Teto Estrito de 11 Titulares**: Rejeita com HTTP 422 qualquer payload com `count($titularesInput) > 11`.
  - **Elegibilidade por Presença**: Rejeita com HTTP 422 se o atleta não estiver com `status === 'confirmado'` na partida.
  - **Trava Disciplinar de Atraso ($T-35$)**: Rejeita com HTTP 422 se `$presenca->atrasado_prelecao_t35 === true` (e no frontend bloqueia a seleção em `toggleTitular`).
  - Persistência atômica em `DB::transaction`: limpa titulares anteriores da partida e insere os novos vínculos `(partida_id, atleta_id, posicao_campo_id)`.

### 2.4 Módulo: `tesoureiro-vaquinha`
- **Arquivos Primários**: [`src/components/TesoureiroColeta.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/TesoureiroColeta.tsx), [`backend/app/Http/Controllers/Api/VaquinhaController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/VaquinhaController.php)
- **Propósito**: Arrecadação da cota individual da partida, baixa de PIX em 1 toque, fechamento contábil com transferência de excedente para o Caixa Geral e exportação de boletim para WhatsApp.
- **Algoritmos e Regras (`VaquinhaController`)** 🟢 CONFIRMADO:
  - Todos os valores monetários no backend são processados em **centavos inteiros** (`valor_devido_centavos`, `meta_arrecadacao_centavos`), eliminando erros de ponto flutuante.
  - `registrarBaixa`: Idempotente; marca `status = 'pago'`, `pago_em = now()` e vincula `tesoureiro_id`.
  - `encerrarVaquinha`: Calcula `excedente = max(0, totalArrecadado - metaArbitragem)`. Quando `excedente > 0`, cria automaticamente um registro em `caixa_movimentacoes` com `tipo = 'credito_excedente_partida'`.

### 2.5 Módulo: `scout-pos-jogo`
- **Arquivos Primários**: [`src/components/ScoutPosJogo.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/ScoutPosJogo.tsx), [`backend/app/Http/Controllers/Api/ScoutController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/ScoutController.php)
- **Propósito**: Súmula estatística pós-jogo rápida (gols, assistências, cartões, gols sofridos de goleiro, minutagem) e eleição do Craque do Jogo (MVP).
- **Algoritmos e Regras (`ScoutController::salvarScout`)** 🟢 CONFIRMADO:
  - **Não-negatividade**: Validação `integer|min:0` em todos os indicadores estatísticos.
  - **Unicidade Estrita de MVP**: Dentro de `DB::transaction`, se `foi_mvp === true`, executa `ScoutPartida::where('partida_id', $partida->id)->where('atleta_id', '!=', $atletaId)->update(['foi_mvp' => false])` antes de salvar o novo MVP.

### 2.6 Módulo: `almoxarifado-patrimonio`
- **Arquivos Primários**: [`src/components/AlmoxarifadoView.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/AlmoxarifadoView.tsx), [`backend/app/Http/Controllers/Api/AlmoxarifadoController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/AlmoxarifadoController.php)
- **Propósito**: Custódia de malas de fardamento (camisas, calções, meiões com cor, tamanho e numeração), bolas e materiais de treino, e governança da trava pós-jogo da resenha social.
- **Algoritmos e Regras (`AlmoxarifadoController::fecharMalas`)** 🟢 CONFIRMADO:
  - Quádrupla validação bloqueante (retorna HTTP 422 com `resenha_liberada: false` se qualquer condição falhar):
    1. `camisas_recolhidas >= 22`
    2. `todas_camisas_desviradas === true`
    3. `bolas_recolhidas >= 6`
    4. `mala_trancada_no_carro === true`
  - Apenas quando todas são satisfeitas grava `ConferenciaMala` com `resenha_liberada = true` e `liberada_em = now()`.

### 2.7 Módulo: `onboarding-elenco`
- **Arquivos Primários**: [`src/components/SelfOnboardingModal.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/SelfOnboardingModal.tsx), [`backend/app/Http/Controllers/Api/AtletaController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/AtletaController.php)
- **Propósito**: Auto-cadastro de atletas no elenco com validação de numeração única de camisa por clube, tamanhos de uniforme e numeração de calçado/chuteira.
- **Algoritmos e Regras (`AtletaController::store`)** 🟢 CONFIRMADO:
  - Unicidade de `numero_camisa` (1..99) escopada por `time_id`.
  - Validação opcional de `numero_calcado` (`integer|min:25|max:50` no controller, 34..48 na UI/Admin).

### 2.8 Módulo: `autenticacao-rbac`
- **Arquivos Primários**: [`src/contexts/AuthContext.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/contexts/AuthContext.tsx), [`src/components/auth/LoginModal.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/auth/LoginModal.tsx), [`src/components/AcessoRestrito.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/AcessoRestrito.tsx), [`backend/app/Http/Controllers/Api/AuthController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/AuthController.php), [`backend/app/Http/Middleware/CheckRole.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Middleware/CheckRole.php)
- **Propósito**: Autenticação multi-provedor (E-mail/Telefone + Senha, Google OAuth GIS `id_token` e Dev Profile Switcher) e controle de acesso baseado em papéis (`root`, `gestor`, `geral`, `tecnico`, `financeiro`, `almoxarifado`, `atleta`).
- **Algoritmos e Regras** 🟢 CONFIRMADO:
  - **Normalização Canônica (`User::getRoleAttribute`)**: Converte aliases legados `'admin' -> 'geral'` e `'tesoureiro' -> 'financeiro'`.
  - **Hierarquia (`User::hasRole`)**: `root` tem acesso irrestrito a tudo; `geral` tem acesso a todas as operações da agremiação, exceto rotas exclusivas `role:root`.
  - **Interceptor de Sessão Expirada (`src/services/api.ts`)**: Respostas HTTP 401 disparam evento customizado `auth:session-expired`, limpando o token e abrindo `LoginModal` com toast explicativo.

### 2.9 Módulo: `painel-admin-backoffice`
- **Arquivos Primários**: [`src/components/admin/AdminDashboard.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/admin/AdminDashboard.tsx), [`backend/app/Http/Controllers/Api/AdminController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/AdminController.php), [`backend/app/Http/Controllers/Api/LocalController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/LocalController.php), [`backend/app/Http/Controllers/Api/AdversarioController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/AdversarioController.php)
- **Propósito**: Painel administrativo mestre exclusivo para `role:root` com 9 abas operacionais.
- **Algoritmos e Regras (`AdminController`)** 🟢 CONFIRMADO:
  - **Proteção contra Auto-exclusão ROOT**: `deleteUser` impede que o usuário `root` autenticado exclua a própria conta (`auth()->id() === $user->id` → HTTP 422).
  - **Revogação de Sessão em Reset de Senha**: `resetUserPassword` executa `$user->tokens()->delete()`.
  - **Sincronização de Partidas com Locais e Adversários**: Ao selecionar `local_id` ou `adversario_id`, o controller preenche automaticamente os campos desnormalizados (`local_nome`, `local_endereco`, `local_maps_url`, `adversario`) para compatibilidade com a ficha pública.
  - **Leaderboard de Scouts (`leaderboardScouts`)**: Agrega por atleta o total de jogos, gols, assistências, `participacoes_gols (gols + assistencias)`, cartões, MVPs, minutos e gols sofridos, ordenando por gols, assistências e MVPs.

### 2.10 Módulo: `whitelabel-assinaturas`
- **Arquivos Primários**: [`backend/app/Http/Controllers/Api/OnboardingController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/OnboardingController.php), [`backend/app/Http/Controllers/Api/TenantBrandingController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/TenantBrandingController.php), [`backend/app/Http/Controllers/Api/BillingController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/BillingController.php), [`backend/app/Http/Controllers/Api/WebhookController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/WebhookController.php), [`backend/app/Http/Middleware/EnsureTenantContext.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Middleware/EnsureTenantContext.php), [`src/services/whitelabelService.ts`](file:///home/eduardo-moraes/Projects/na-prancheta/src/services/whitelabelService.ts), `src/components/whitelabel/*.tsx`
- **Propósito**: Arquitetura Multi-Tenant por agremiação, auto-cadastro com trial de 14 dias, personalização dinâmica de marca, contratação de planos (Amador, Campeão, Liga) via PIX/Cartão, conciliação por webhook idempotente e personificação de suporte ROOT.
- **Algoritmos e Regras** 🟢 CONFIRMADO:
  - **Auto-cadastro com Geração de Slug Único (`OnboardingController::store`)**: Gera slug incremental (`uniao-fc`, `uniao-fc-1`), define `status = 'trial'`, `trial_ends_at = now()->addDays(14)`, associa ao plano `campeao` e cria usuário com `role = 'gestor'`.
  - **Bloqueio de Mutações em Clubes Suspensos (`EnsureTenantContext`)**: Se `$time->isSuspenso()` for verdadeiro (status `suspenso`/`cancelado` ou `trial` com `trial_ends_at` vencido), qualquer requisição `POST`, `PUT`, `PATCH` ou `DELETE` fora das rotas de faturamento/auth retorna **HTTP 402 Payment Required** com `requires_payment: true`.
  - **Idempotência de Webhook (`WebhookController::handle`)**: Registra `event_id` único em `webhook_events`; se já existir, retorna HTTP 200 `already_processed`. Caso contrário, quita a `FaturaCobranca`, ativa/renova a `Assinatura` (+30 ou +365 dias) e comuta `Time.status` para `'ativo'`.
  - **Personificação Auditada (`AdminController::impersonate`)**: Restrito a `isRoot()`, grava log em `impersonation_logs` (`start`/`stop`, IP e User-Agent) e emite token Sanctum dedicado.

### 2.11 Módulo: `landing-investidores-pwa`
- **Arquivos Primários**: [`src/components/landing/LandingPage.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/landing/LandingPage.tsx), [`src/components/navigation/MobileNavigation.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/navigation/MobileNavigation.tsx), [`src/components/ui/BottomSheet.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/ui/BottomSheet.tsx), [`src/hooks/usePwa.ts`](file:///home/eduardo-moraes/Projects/na-prancheta/src/hooks/usePwa.ts), [`backend/app/Http/Controllers/Api/InvestorLeadController.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Controllers/Api/InvestorLeadController.php)
- **Propósito**: Vitrine comercial para captação de clubes e investidores (com simulador interativo de ROI/ARR), infraestrutura PWA offline-first e ergonomia 100% Mobile-First.
- **Algoritmos e Regras** 🟢 CONFIRMADO:
  - **Captação de Leads Protegida (`InvestorLeadController::store`)**: Endpoint público com rate limiting `throttle:10,1`, classificando `tipo_investidor` (`anjo`, `fundo_vc`, `arena_liga`, `outro`) e `ticket_estimado`.
  - **Navegação Mobile-First & Teclado Virtual**: Em viewports `< 768px`, exibe `MobileNavigation` fixa de 5 abas (`Vestiário`, `Presença`, `Tática`, `Caixa`, `Mais`) com pílula M3 `64x32dp` e `BottomSheet` M3 (`rounded-t-[28px]`); monitora `window.visualViewport` aplicando `.keyboard-open` quando o teclado reduz a altura em mais de 120px.

### 2.12 Módulo: `design-system-m3`
- **Arquivos Primários**: [`index.html`](file:///home/eduardo-moraes/Projects/na-prancheta/index.html), [`src/index.css`](file:///home/eduardo-moraes/Projects/na-prancheta/src/index.css), [`src/main.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/main.tsx), [`src/contexts/ThemeContext.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/contexts/ThemeContext.tsx), [`src/components/Header.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/Header.tsx), [`src/components/navigation/NavigationRail.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/navigation/NavigationRail.tsx), [`src/components/navigation/MobileNavigation.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/navigation/MobileNavigation.tsx), [`src/components/ui/M3Button.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/ui/M3Button.tsx), [`src/components/ui/M3Card.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/ui/M3Card.tsx), [`src/components/ui/M3Chip.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/ui/M3Chip.tsx), [`src/components/ui/M3SegmentedButton.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/ui/M3SegmentedButton.tsx), [`src/components/ui/M3Snackbar.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/ui/M3Snackbar.tsx), [`src/components/ui/BottomSheet.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/ui/BottomSheet.tsx), [`DESIGN.md`](file:///home/eduardo-moraes/Projects/na-prancheta/DESIGN.md)
- **Propósito**: Camada transversal de Design System baseada no Material Design 3 (`m3.material.io`) aplicada ao App Operacional, Painel Admin ROOT, modais Auth/Whitelabel e Landing Page.
- **Evoluções e Descobertas na Re-extração (PR #27)** 🟢 CONFIRMADO:
  - **Tokens Tonais M3 & Tema Dual**: `src/index.css` define papéis semânticos (`primary`, `secondary`, `tertiary`, `error`), superfícies tonais (`surface` → `surface-container-highest`) e state layers (`.m3-state-layer`) para `[data-theme="dark"]` e `[data-theme="light"]`.
  - **Shell Responsivo M3**: `src/App.tsx` passou a renderizar `NavigationRail` (`88px` com FAB `56x56dp`) em `md:`+ em substituição às abas horizontais anteriores, mantendo `MobileNavigation` em `< md`.
  - **Refinamentos de Módulos no Redesign**: `AlmoxarifadoView.tsx` passou a exibir dinamicamente `conferenciaInicial?.custodiante?.name` e distinguir status de API vs checklist local; `SelfOnboardingModal.tsx` passou a enviar siglas de posição (`GOL`, `ZAG`, `LD`, `LE`, `VOL`, `MEI`, `PD`, `PE`, `ATA`) compatíveis com `max:10` da API; `PranchetaTecnica.tsx` e `TesoureiroColeta.tsx` substituíram `alert()` por `M3Snackbar`; `MatchCardConfirmacao.tsx` adotou `M3SegmentedButton` (`min-h-[40px]`, causando desvio de altura em relação aos `48px` da RN-04) e `M3Chip`.

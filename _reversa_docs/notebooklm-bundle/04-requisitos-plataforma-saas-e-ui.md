# 04 — Requisitos Funcionais: Plataforma SaaS, RBAC, Whitelabel, PWA e M3 (5 Módulos)

> **Gerado em:** 2026-12-06  
> **Público-alvo:** Produto, Suporte/Backoffice, QA e Engenharia  
> **Fontes consolidadas:** 5

## Índice de fontes incluídas

- `_reversa_sdd/autenticacao-rbac/requirements.md`
- `_reversa_sdd/painel-admin-backoffice/requirements.md`
- `_reversa_sdd/whitelabel-assinaturas/requirements.md`
- `_reversa_sdd/landing-investidores-pwa/requirements.md`
- `_reversa_sdd/design-system-m3/requirements.md`

---

> **Fonte original:** `_reversa_sdd/autenticacao-rbac/requirements.md`

# Autenticação & RBAC (`autenticacao-rbac`)

> Especificação operacional da unit `autenticacao-rbac` (`doc_level = detalhado`). Foca no QUE a unit faz para proteger rotas HTTP, autenticar usuários (credenciais clássicas, Google GIS e Dev Login) e aplicar controle de acesso baseado em papéis (RBAC).

## Visão Geral
Gerencia a identidade do usuário, emissão/revogação de tokens Bearer via Laravel Sanctum e governança de acesso por papéis canônicos (`atleta`, `tecnico`, `financeiro`, `almoxarifado`, `geral`, `gestor`, `root`), garantindo defesa em profundidade entre UI React e API Laravel 11 🟢 CONFIRMADO (`AuthController.php:14-256`, `CheckRole.php:9-38`, `User.php:54-89`).

## Responsabilidades
- Autenticar usuários via e-mail/telefone + senha (`POST /api/auth/login`), Google Identity Services (`POST /api/auth/google`) e atalho de desenvolvimento (`POST /api/auth/dev-login`) 🟢 CONFIRMADO.
- Emitir e revogar tokens pessoais Sanctum (`createToken`, `currentAccessToken()->delete()`) 🟢 CONFIRMADO.
- Normalizar papéis legados (`admin` → `geral`, `tesoureiro` → `financeiro`) e aplicar hierarquia de permissões (`root` superusuário, `geral` diretoria operacional sem acesso a `/api/admin/*`) 🟢 CONFIRMADO (`User.php:57-89`).
- Bloquear rotas protegidas no frontend com `AcessoRestrito.tsx` e no backend com `401 Unauthorized` / `403 Forbidden` via middleware `CheckRole` 🟢 CONFIRMADO.

## Regras de Negócio
- **RN-AR-01 (Login Flexível por E-mail ou Telefone):** O endpoint `/api/auth/login` aceita `login`, `email` ou `phone`, sanitiza dígitos do telefone (`preg_replace('/\D/', '', ...)`) e busca correspondência em `email` ou `phone` 🟢 CONFIRMADO (`AuthController.php:28-44`).
- **RN-AR-02 (Google Identity Services + Auto-Provisionamento):** Tokens Google são validados via `https://oauth2.googleapis.com/tokeninfo` (com timeout de 8s). Se o usuário não existir, é criado com `role` padrão `'atleta'` e senha aleatória, tentando vínculo automático com `Atleta` sem `user_id` por `ILIKE` no nome 🟢 CONFIRMADO (`AuthController.php:84-156`).
- **RN-AR-03 (Token Demo Google):** Tokens com prefixo `demo-google-token:<role>` simulam login Google localmente sem chamada externa 🟢 CONFIRMADO (`AuthController.php:73-81`).
- **RN-AR-04 (Taxonomia Canônica e Hierarquia RBAC):** `root` tem acesso irrestrito (inclusive rotas `role:root`); `geral` acessa todas as rotas operacionais (`tecnico`, `financeiro`, `almoxarifado`, `atleta`), mas é bloqueado em rotas exclusivas de `root` (`403`) 🟢 CONFIRMADO (`User.php:67-89`).
- **RN-AR-05 (Aliasing Transparente):** Papéis `'admin'` e `'tesoureiro'` gravados no banco são convertidos pelo accessor `User::getRoleAttribute` para `'geral'` e `'financeiro'` 🟢 CONFIRMADO (`User.php:57-62`).

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|------------|-------------------|
| RF-AR-01 | Login clássico (e-mail/telefone + senha) | Must | Retorna `200` com `token` e `user` formatado, ou `401` em credenciais inválidas |
| RF-AR-02 | Login com Google (GIS) | Must | Valida `id_token` no Google TokenInfo, cria ou atualiza usuário e retorna Bearer token |
| RF-AR-03 | Troca rápida de perfil (`dev-login`) | Should | Emite token para o papel solicitado, criando usuário demo se não existir |
| RF-AR-04 | Consulta de sessão (`GET /api/auth/me`) e Logout (`POST /api/auth/logout`) | Must | `/me` retorna perfil + vínculo `atleta`; `/logout` revoga o token atual |
| RF-AR-05 | Proteção RBAC em rotas HTTP e abas da SPA | Must | Middleware `role:...` retorna `401` (anônimo) ou `403` (papel insuficiente); UI renderiza `AcessoRestrito` |

## Requisitos Não Funcionais

| Tipo | Requisito inferido | Evidência no código | Confiança |
|------|--------------------|---------------------|-----------|
| Performance | Timeout explícito de 8s na validação externa do Google TokenInfo | `AuthController.php:85` | 🟢 |
| Segurança | Hash de senha via `Hash::check` / cast `hashed` e tokens Sanctum Bearer | `AuthController.php:46, 52`, `User.php:40` | 🟢 |
| Segurança | Ocultação de `password` e `remember_token` na serialização do modelo `User` | `User.php:31-34` | 🟢 |
| Governança | Separação estrita entre `geral` (operacional) e `root` (backoffice) | `User.php:71-82`, `CheckRole.php:28-34` | 🟢 |

## Critérios de Aceitação

```gherkin
Dado um usuário cadastrado com e-mail ou telefone e senha válidos
Quando envia POST /api/auth/login com credenciais corretas
Então recebe HTTP 200 com token Bearer Sanctum e dados do usuário com papel canônico

Dado um usuário autenticado com papel "atleta"
Quando tenta acessar POST /api/partidas/{id}/almoxarifado/fechar-malas (role:almoxarifado,geral)
Então recebe HTTP 403 com required_roles e user_role no JSON
```

## Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|-----------|--------|---------------|
| Login clássico, `/me`, `/logout` e middleware `CheckRole` | Must | Base de segurança de todas as rotas de mutação |
| Login Google GIS | Must | Provedor primário de onboarding rápido no modal |
| `AcessoRestrito` na SPA | Should | Feedback visual claro de governança de vestiário |
| `dev-login` e `demo-google-token:` | Could | Apoio a testes locais e demonstrações |

## Rastreabilidade de Código

| Arquivo | Função / Classe | Cobertura |
|---------|-----------------|-----------|
| `backend/app/Http/Controllers/Api/AuthController.php` | `AuthController` | 🟢 |
| `backend/app/Http/Middleware/CheckRole.php` | `CheckRole` | 🟢 |
| `backend/app/Models/User.php` | `User::hasRole`, `User::getRoleAttribute` | 🟢 |
| `src/components/auth/LoginModal.tsx` | `LoginModal` | 🟢 |
| `src/components/AcessoRestrito.tsx` | `AcessoRestrito` | 🟢 |

---

> **Fonte original:** `_reversa_sdd/painel-admin-backoffice/requirements.md`

# Painel Administrativo Backoffice (`painel-admin-backoffice`)

> Especificação operacional da unit `painel-admin-backoffice` (`doc_level = detalhado`). Foca no QUE o backoffice administrativo exclusivo do superusuário `root` faz.

## Visão Geral
Dashboard administrativo desacoplado da jornada operacional de dia de jogo, exclusivo para o papel `root`, que centraliza gestão de usuários/papéis, elenco (com soft delete), agendamento de partidas com cálculo de régua T-70/T-35, locais, adversários, caixa geral do clube, patrimônio, súmulas/leaderboard de scouts, leads de investidores e personificação (impersonation) de clubes whitelabel 🟢 CONFIRMADO (`backend/routes/api.php:89-146`, `AdminController.php:1-908`, `AdminDashboard.tsx`).

## Responsabilidades
- Restringir todas as rotas `/api/admin/*` a usuários autenticados com papel `root` (`auth:sanctum` + `role:root`) 🟢 CONFIRMADO (`backend/routes/api.php:90`).
- Gerenciar contas de acesso, papéis RBAC, redefinição forçada de senha (revogando tokens) e exclusão segura de usuários 🟢 CONFIRMADO (`AdminController.php:28-150`).
- Gerenciar cadastros mestres do clube: atletas (soft delete `ativo`), partidas (horários T-70/T-35 e status), locais/campos, adversários, patrimônio e caixa geral 🟢 CONFIRMADO (`AdminController.php:156-690`).
- Administrar scouts individuais e ranking global (`leaderboardScouts`), consultar leads de investidores e iniciar/encerrar sessões auditadas de `impersonate` em clubes whitelabel 🟢 CONFIRMADO (`AdminController.php:693-906`, `backend/routes/api.php:140`).

## Regras de Negócio
- **RN-PA-01 (Exclusividade ROOT):** Mesmo o papel `geral` (diretoria operacional) recebe `403 Forbidden` em qualquer rota `role:root` 🟢 CONFIRMADO (`User.php:77-81`).
- **RN-PA-02 (Proteção Contra Auto-Exclusão do ROOT):** `deleteUser` impede que o `root` conectado exclua a si mesmo (`422`) e, ao excluir outro usuário em transação, revoga todos os seus tokens e desvincula `Atleta.user_id` (`null`) 🟢 CONFIRMADO (`AdminController.php:134-145`).
- **RN-PA-03 (Revogação de Sessões na Redefinição de Senha):** `resetUserPassword` invalida todos os tokens Sanctum do usuário alvo (`$user->tokens()->delete()`) 🟢 CONFIRMADO (`AdminController.php:121-122`).
- **RN-PA-04 (Cálculo Automático de Régua de Vestiário):** Ao criar partida em `storePartida`, calcula `horario_chegada_t70` (`-70 min`) e `horario_prelecao_t35` (`-35 min`) a partir de `data_partida + horario_inicio` 🟢 CONFIRMADO (`AdminController.php:272-284`).
- **RN-PA-05 (Auditoria de Impersonation):** `impersonate` e `stopImpersonate` gravam `ImpersonationLog` com `root_user_id`, `time_id`, `action` (`start`/`stop`), IP e User-Agent 🟢 CONFIRMADO (`AdminController.php:860-900`).

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|------------|-------------------|
| RF-PA-01 | CRUD de Usuários, reset de senha e exclusão segura | Must | Criar/editar usuário, revogar tokens no reset de senha e impedir auto-exclusão |
| RF-PA-02 | CRUD de Atletas com soft delete (`ativo`) e `numero_calcado` | Must | Alternar status sem apagar histórico de presenças e scouts |
| RF-PA-03 | Gestão de Partidas, Locais e Adversários | Must | Agendar partida calculando T-70/T-35 e vincular snapshots de local/adversário |
| RF-PA-04 | Extrato de Caixa Geral e Inventário de Patrimônio | Must | Listar/lançar movimentações de caixa e manter itens esportivos |
| RF-PA-05 | Gestão de Scouts, Leaderboard, Leads e Impersonation | Should | Editar/excluir scouts, listar leads e emitir token de suporte por `time_id` |

## Requisitos Não Funcionais

| Tipo | Requisito inferido | Evidência no código | Confiança |
|------|--------------------|---------------------|-----------|
| Segurança | Isolamento estrito por `auth:sanctum` + `role:root` em todo o prefixo `/admin` | `backend/routes/api.php:90` | 🟢 |
| Integridade | Exclusão de usuário executada em `DB::transaction` desvinculando `atletas.user_id` | `AdminController.php:140-145` | 🟢 |
| Rastreabilidade | Log de auditoria (`ImpersonationLog`) com IP e User-Agent | `AdminController.php:861-867, 893-899` | 🟢 |

## Critérios de Aceitação

```gherkin
Dado um usuário autenticado com papel "root"
Quando envia DELETE /api/admin/users/{proprio_id}
Então recebe HTTP 422 impedindo a auto-exclusão

Dado um usuário autenticado com papel "geral"
Quando tenta acessar GET /api/admin/users
Então recebe HTTP 403 Forbidden
```

## Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|-----------|--------|---------------|
| Bloqueio `role:root` e CRUD de Usuários/Atletas/Partidas | Must | Núcleo administrativo do backoffice |
| Caixa Geral, Patrimônio, Locais e Adversários | Must | Cadastros mestres necessários à operação |
| Scouts admin + Leaderboard + Impersonation | Should | Governança e suporte multi-tenant |

## Rastreabilidade de Código

| Arquivo | Função / Classe | Cobertura |
|---------|-----------------|-----------|
| `backend/app/Http/Controllers/Api/AdminController.php` | `AdminController` | 🟢 |
| `backend/app/Http/Controllers/Api/InvestorLeadController.php` | `InvestorLeadController::index` | 🟢 |
| `backend/routes/api.php` | Grupo `/api/admin/*` | 🟢 |
| `src/components/admin/AdminDashboard.tsx` | `AdminDashboard` | 🟢 |

---

> **Fonte original:** `_reversa_sdd/whitelabel-assinaturas/requirements.md`

# Whitelabel & Assinaturas (`whitelabel-assinaturas`)

> Especificação operacional da unit `whitelabel-assinaturas` (`doc_level = detalhado`). Foca no QUE a unit faz para multi-tenancy de agremiações, personalização visual, checkout PIX/cartão e ativação idempotente via webhook.

## Visão Geral
Permite que novas agremiações esportivas façam auto-cadastro com período de avaliação de 14 dias, personalizem sua identidade visual (sigla, escudo e cores hex), consultem planos, gerem checkout PIX/cartão e tenham suas assinaturas ativadas de forma idempotente por webhook de pagamento 🟢 CONFIRMADO (`OnboardingController.php`, `BillingController.php`, `TenantBrandingController.php`, `WebhookController.php`).

## Responsabilidades
- Cadastrar novas agremiações (`Time`) com slug único, trial de 14 dias e usuário `gestor` em transação atômica (`POST /api/onboarding`) 🟢 CONFIRMADO (`OnboardingController.php:22-97`).
- Expor catálogo público de planos ativos (`GET /api/planos`) e status da assinatura do clube (`GET /api/assinaturas/minha`) 🟢 CONFIRMADO (`BillingController.php:20-25, 93-136`).
- Gerar faturas de cobrança (`FaturaCobranca`) com payload PIX Copia e Cola e URL de QR Code (`POST /api/assinaturas/checkout`) 🟢 CONFIRMADO (`BillingController.php:30-88`).
- Consultar e atualizar branding do clube (`GET/PUT /api/tenant/branding`), restrito a `gestor`, `geral` ou `root` na escrita 🟢 CONFIRMADO (`TenantBrandingController.php:15-87`).
- Processar webhooks de pagamento com controle de idempotência por `event_id` (`POST /api/webhooks/pagamentos`) 🟢 CONFIRMADO (`WebhookController.php:22-115`).

## Regras de Negócio
- **RN-WA-01 (Trial de 14 Dias e Plano Campeão):** Toda agremiação criada via `/api/onboarding` nasce com `status: 'trial'`, `trial_ends_at = now + 14 dias`, cores padrão `#10b981` / `#0f172a`, e plano inicial `'campeao'` (se existir) 🟢 CONFIRMADO (`OnboardingController.php:44-57`).
- **RN-WA-02 (Unicidade de Slug):** Slugs repetidos recebem sufixo incremental (`-1`, `-2`, ...) até garantir unicidade em `times.slug` 🟢 CONFIRMADO (`OnboardingController.php:35-41`).
- **RN-WA-03 (Governança de Branding):** Leitura de `/api/tenant/branding` faz fallback para `Time::first()` se o usuário não tiver `time_id`; atualização (`PUT`) exige papel `gestor`, `geral` ou `root` e cores no formato `#RRGGBB` 🟢 CONFIRMADO (`TenantBrandingController.php:19-24, 58-72`).
- **RN-WA-04 (Idempotência de Webhook):** Se `WebhookEvent` já possuir `event_id` (do body, header `X-Event-ID` ou MD5 do payload), o endpoint retorna `200` com `status: 'already_processed'` sem reprocessar fatura ou assinatura 🟢 CONFIRMADO (`WebhookController.php:25-39`).
- **RN-WA-05 (Ciclos de Cobrança):** Ciclo `'mensal'` concede 30 dias de vigência e usa `preco_mensal_centavos`; `'anual'` concede 365 dias e usa `preco_anual_centavos` 🟢 CONFIRMADO (`BillingController.php:53`, `WebhookController.php:71`).

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|------------|-------------------|
| RF-WA-01 | Auto-cadastro de agremiação + gestor (`POST /api/onboarding`) | Must | Cria `Time` + `User` (`gestor`) e retorna token Sanctum |
| RF-WA-02 | Branding do clube (`GET/PUT /api/tenant/branding`) | Must | Retorna identidade atual e valida `#RRGGBB` no `PUT` |
| RF-WA-03 | Catálogo de planos e geração de checkout PIX/cartão | Must | Cria `FaturaCobranca` pendente com vencimento em 24h |
| RF-WA-04 | Processamento idempotente de webhook de pagamento | Must | Liquida fatura, ativa/atualiza `Assinatura` e ignora eventos repetidos |
| RF-WA-05 | Modais de onboarding, planos e branding + banner de impersonation | Should | Componentes React em `src/components/whitelabel/` integrados à API |

## Requisitos Não Funcionais

| Tipo | Requisito inferido | Evidência no código | Confiança |
|------|--------------------|---------------------|-----------|
| Atomicidade | Criação de clube + gestor em `DB::transaction` | `OnboardingController.php:34` | 🟢 |
| Idempotência | Deduplicação por `WebhookEvent.event_id` em `DB::transaction` | `WebhookController.php:33-41` | 🟢 |
| Segurança | Escrita de branding protegida por `auth:sanctum` e verificação de `gestor`/`geral`/`root` | `TenantBrandingController.php:58-60` | 🟢 |

## Critérios de Aceitação

```gherkin
Dado um formulário válido de nova agremiação
Quando envia POST /api/onboarding com senha confirmada
Então cria o Time em trial de 14 dias, o User gestor e retorna token Sanctum

Dado um webhook já processado com o mesmo event_id
Quando é reenviado para POST /api/webhooks/pagamentos
Então retorna HTTP 200 com status "already_processed" sem duplicar assinatura
```

## Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|-----------|--------|---------------|
| Onboarding multi-tenant e branding | Must | Base da arquitetura whitelabel |
| Checkout de planos e webhook idempotente | Must | Monetização SaaS e ativação de assinatura |
| Banner de impersonation (`ImpersonationBanner.tsx`) | Should | Suporte operacional para `root` |

## Rastreabilidade de Código

| Arquivo | Função / Classe | Cobertura |
|---------|-----------------|-----------|
| `backend/app/Http/Controllers/Api/OnboardingController.php` | `OnboardingController` | 🟢 |
| `backend/app/Http/Controllers/Api/BillingController.php` | `BillingController` | 🟢 |
| `backend/app/Http/Controllers/Api/TenantBrandingController.php` | `TenantBrandingController` | 🟢 |
| `backend/app/Http/Controllers/Api/WebhookController.php` | `WebhookController` | 🟢 |
| `src/components/whitelabel/ClubOnboardingModal.tsx` | `ClubOnboardingModal` | 🟢 |
| `src/components/whitelabel/PlansCheckoutModal.tsx` | `PlansCheckoutModal` | 🟢 |
| `src/components/whitelabel/TenantBrandingModal.tsx` | `TenantBrandingModal` | 🟢 |
| `src/components/whitelabel/ImpersonationBanner.tsx` | `ImpersonationBanner` | 🟢 |

---

> **Fonte original:** `_reversa_sdd/landing-investidores-pwa/requirements.md`

# Landing Page, Investidores & PWA (`landing-investidores-pwa`)

> Especificação operacional da unit `landing-investidores-pwa` (`doc_level = detalhado`). Foca no QUE a vitrine pública para investidores, captação de leads e camada PWA offline-first fazem.

## Visão Geral
Une a porta de entrada comercial na raiz `/` (vitrine Dark Mode com tese de mercado, showcase dos 5 pilares, calculadora de ROI e captação de leads de investidores via `POST /api/leads/investor`) à camada de Progressive Web App (manifest, cache offline Workbox e prompts de instalação/atualização em `PwaPrompt.tsx`) 🟢 CONFIRMADO (`LandingPage.tsx`, `LandingLeadModal.tsx`, `InvestorLeadController.php`, `PwaPrompt.tsx`, `vite.config.ts:12-96`).

## Responsabilidades
- Apresentar a proposta de valor, modelo de negócios, calculadora de ROI e acesso direto à demo operacional na raiz `/` (`LandingPage.tsx` e subcomponentes em `src/components/landing/`) 🟢 CONFIRMADO.
- Captar e persistir leads de investidores/parceiros (`anjo`, `fundo_vc`, `arena_liga`, `outro`) via `POST /api/leads/investor` com rate limiting 🟢 CONFIRMADO (`backend/routes/api.php:149`, `InvestorLeadController.php:15-48`).
- Disponibilizar instalação autônoma (Android/Desktop `beforeinstallprompt` e instruções iOS) e resiliência offline via Service Worker Workbox (`registerType: 'prompt'`) 🟢 CONFIRMADO (`vite.config.ts:13`, `PwaPrompt.tsx`).
- Exibir barra de status de rede (offline / reconectado) e toast de atualização de nova versão do Service Worker 🟢 CONFIRMADO (`PwaPrompt.tsx:44-90`).

## Regras de Negócio
- **RN-LI-01 (Rate Limiting Público de Leads):** A rota `POST /api/leads/investor` possui middleware `throttle:10,1` (máximo 10 requisições por minuto por IP) 🟢 CONFIRMADO (`backend/routes/api.php:149`).
- **RN-LI-02 (Taxonomia de Investidor e Origem Fixa):** `tipo_investidor` aceita exclusivamente `anjo`, `fundo_vc`, `arena_liga` ou `outro`; o backend grava `origem: 'landing_page'`, `status: 'novo'` e `ip_address` da requisição 🟢 CONFIRMADO (`InvestorLeadController.php:21, 33-35`).
- **RN-LI-03 (Cache Offline Workbox):** Assets estáticos (`js, css, html, ico, png, svg, woff2`) são cacheados no precache; Google Fonts usam `StaleWhileRevalidate`/`CacheFirst`; chamadas `/api/partidas/.*` usam `NetworkFirst` com timeout de 3s e expiração de 7 dias 🟢 CONFIRMADO (`vite.config.ts:51-94`).
- **RN-LI-04 (Atualização Controlada do Service Worker):** `registerType: 'prompt'` evita recarga abrupta durante o dia de jogo, exibindo toast interativo em `PwaPrompt.tsx` 🟢 CONFIRMADO (`vite.config.ts:13`, `PwaPrompt.tsx:73-90`).

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|------------|-------------------|
| RF-LI-01 | Vitrine pública + Calculadora de ROI + Acesso Demo | Must | Renderizar landing page responsiva com transição para sandbox operacional |
| RF-LI-02 | Captação validada de leads (`POST /api/leads/investor`) | Must | Validar campos obrigatórios, gravar lead e retornar `201` |
| RF-LI-03 | Manifest PWA e ícones instaláveis | Must | Manifest com `display: 'standalone'`, `orientation: 'portrait'` e ícones 192/512/maskable |
| RF-LI-04 | Banner offline/online e prompt de atualização SW | Should | Exibir barra âmbar offline, barra verde ao reconectar (4s) e toast de update |

## Requisitos Não Funcionais

| Tipo | Requisito inferido | Evidência no código | Confiança |
|------|--------------------|---------------------|-----------|
| Segurança | Rate limit `throttle:10,1` contra spam no formulário público de leads | `backend/routes/api.php:149` | 🟢 |
| Disponibilidade | `NetworkFirst` com `networkTimeoutSeconds: 3` para `/api/partidas/.*` offline | `vite.config.ts:80-92` | 🟢 |
| Performance | `CacheFirst` de 1 ano para fontes `fonts.gstatic.com` | `vite.config.ts:66-76` | 🟢 |

## Critérios de Aceitação

```gherkin
Dado um investidor preenchendo o LandingLeadModal
Quando envia POST /api/leads/investor com tipo_investidor "fundo_vc" e campos válidos
Então recebe HTTP 201 com success: true e o lead é gravado com status "novo"

Dado o dispositivo sem conexão de rede após visita prévia
Quando o usuário abre o app instalado (PWA) e consulta /api/partidas/*
Então o Service Worker responde com o cache Workbox após timeout de 3s e exibe barra de Modo Offline
```

## Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|-----------|--------|---------------|
| Captação de leads e landing page | Must | Porta de entrada comercial e conversão |
| Manifest PWA e Workbox offline | Must | Operação em campos/vestiários sem sinal 4G/5G |
| Toast de nova versão e feedback de reconexão | Should | Experiência contínua sem perda de estado |

## Rastreabilidade de Código

| Arquivo | Função / Classe | Cobertura |
|---------|-----------------|-----------|
| `backend/app/Http/Controllers/Api/InvestorLeadController.php` | `InvestorLeadController` | 🟢 |
| `src/components/landing/*.tsx` | `LandingPage` e seções | 🟢 |
| `src/components/PwaPrompt.tsx` | `PwaPrompt` | 🟢 |
| `src/hooks/usePwa.ts` | `usePwa` | 🟢 |
| `vite.config.ts` | `VitePWA` / Workbox | 🟢 |

---

> **Fonte original:** `_reversa_sdd/design-system-m3/requirements.md`

# Design System Material Design 3 (`design-system-m3`)

> Especificação operacional da unit `design-system-m3` (`doc_level = detalhado`). Foca no QUE a camada visual, tokens tonais, alternância de tema e shell de navegação Material Design 3 fazem em todo o frontend.

## Visão Geral
Padroniza toda a interface do **Na Prancheta** (App Operacional, Painel Admin ROOT, modais Auth/Whitelabel e Landing Page) segundo a especificação oficial do **Material Design 3** (`https://m3.material.io/`), substituindo tokens estáticos `Zinc 950` por uma hierarquia tonal dinâmica com suporte a **M3 Dark** (padrão) e **M3 Light**, primitivas reutilizáveis e navegação adaptativa (`NavigationRail` no desktop e `MobileNavigation` + `BottomSheet` no mobile) 🟢 CONFIRMADO (`src/index.css`, `src/contexts/ThemeContext.tsx`, `DESIGN.md`).

## Responsabilidades
- Prover tokens CSS semânticos M3 (`primary`, `secondary`, `tertiary`, `error`, `surface` até `surface-container-highest`, `inverse-*`, formas, elevação e state layers) para temas Dark e Light 🟢 CONFIRMADO (`src/index.css:1-218`).
- Gerenciar e persistir a escolha de tema (`'dark' | 'light'`) via `ThemeProvider` / `useTheme`, atualizando `data-theme` no `<html>` e `<meta name="theme-color">` 🟢 CONFIRMADO (`src/contexts/ThemeContext.tsx:16-49`).
- Fornecer primitivas canônicas M3 (`M3Button`, `M3Card`, `M3Chip`, `M3SegmentedButton`, `M3Snackbar`, `BottomSheet`) 🟢 CONFIRMADO (`src/components/ui/*.tsx`).
- Prover navegação responsiva M3: `NavigationRail` lateral (`88px`, FAB `56x56dp`, pílula `56x32dp`) em `md:`+ e `MobileNavigation` (`76px`, pílula `64x32dp`) em `< md` 🟢 CONFIRMADO (`NavigationRail.tsx`, `MobileNavigation.tsx`).

## Regras de Negócio
- **RN-M3-01 (Dark Tonal como Padrão + Persistência):** Na ausência de preferência prévia em `localStorage` (`naprancheta_m3_theme`), o tema inicial é `'dark'` (`#0F1512`); a troca atualiza `data-theme` e `meta[name="theme-color"]` (`#0F1512` / `#F5FBF5`) 🟢 CONFIRMADO (`ThemeContext.tsx:18-41`).
- **RN-M3-02 (Tipografia M3 Canônica):** Títulos/Display usam `Outfit` (`.font-m3-display`) e corpo/rótulos usam `Roboto` carregadas via Google Fonts em `index.html` 🟢 CONFIRMADO (`index.html:21`, `src/index.css:101-102`).
- **RN-M3-03 (State Layers Universais):** Elementos interativos aplicam `.m3-state-layer` com overlay de `currentColor` a `8%` no hover e `12%` no press 🟢 CONFIRMADO (`src/index.css:195-218`).
- **RN-M3-04 (Preservação de RBAC na Navegação):** `NavigationRail` exibe cadeado (`Lock`) sobre destinos restritos e delega a guarda a `canAccessTab` em `App.tsx` 🟢 CONFIRMADO (`NavigationRail.tsx:37, 108-113`).

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|------------|-------------------|
| RF-M3-01 | Tokens de cor tonais Dark e Light (`--md-sys-color-*`) | Must | Alternar `data-theme` atualiza superfícies, textos e contêineres sem rebuild |
| RF-M3-02 | Alternador de tema persistente no `Header` e `LandingNavbar` | Must | Preferência salva em `naprancheta_m3_theme` e restaurada no reload |
| RF-M3-03 | `NavigationRail` desktop com FAB e pílula ativa | Must | Exibir 5 destinos + FAB de Self-Onboarding em `md:`+ |
| RF-M3-04 | Primitivas `M3Button`, `M3Card`, `M3Chip`, `M3SegmentedButton`, `M3Snackbar` e `BottomSheet` | Must | Componentes tipados cobrindo variantes M3 e feedback sem `alert()` |

## Requisitos Não Funcionais

| Tipo | Requisito inferido | Evidência no código | Confiança |
|------|--------------------|---------------------|-----------|
| Acessibilidade | Anel de foco `:focus-visible` (`2px solid var(--md-sys-color-primary)`, offset `2px`) | `src/index.css:130-133` | 🟢 |
| Responsividade | Breakpoint `md` (`768px`) comutando entre `MobileNavigation` e `NavigationRail` | `NavigationRail.tsx:46`, `MobileNavigation.tsx:59` | 🟢 |
| Usabilidade | Alvos `.touch-target` (`min-height: 48px`, `min-width: 48px`) e safe areas `pt-safe`/`pb-safe` | `src/index.css:154-169` | 🟢 |

## Critérios de Aceitação

```gherkin
Dado o usuário na página inicial ou app operacional
Quando clica no botão alternador de tema (Sol/Lua) no Header ou LandingNavbar
Então data-theme alterna entre "dark" e "light", a meta theme-color é atualizada e a escolha persiste em localStorage

Dado um dispositivo com largura >= 768px
Quando o usuário abre o App Operacional
Então o NavigationRail lateral com FAB e 5 destinos é exibido no lugar da MobileNavigation inferior
```

## Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|-----------|--------|---------------|
| Tokens M3 `--md-sys-color-*` e `ThemeContext` | Must | Fundação visual de todas as superfícies |
| `NavigationRail` + `MobileNavigation` + `BottomSheet` | Must | Estrutura de navegação dual mobile/desktop |
| Primitivas `M3Button`, `M3Card`, `M3Chip`, `M3SegmentedButton`, `M3Snackbar` | Must | Padronização dos módulos operacionais |

## Rastreabilidade de Código

| Arquivo | Função / Classe | Cobertura |
|---------|-----------------|-----------|
| `src/index.css` | CSS Custom Properties M3 (`:root`, `[data-theme="light"]`, `.m3-state-layer`) | 🟢 |
| `src/contexts/ThemeContext.tsx` | `ThemeProvider`, `useTheme` | 🟢 |
| `src/components/navigation/NavigationRail.tsx` | `NavigationRail` | 🟢 |
| `src/components/navigation/MobileNavigation.tsx` | `MobileNavigation` | 🟢 |
| `src/components/ui/M3Button.tsx` | `M3Button` | 🟢 |
| `src/components/ui/M3Card.tsx` | `M3Card` | 🟢 |
| `src/components/ui/M3Chip.tsx` | `M3Chip` | 🟢 |
| `src/components/ui/M3SegmentedButton.tsx` | `M3SegmentedButton` | 🟢 |
| `src/components/ui/M3Snackbar.tsx` | `M3Snackbar` | 🟢 |
| `src/components/ui/BottomSheet.tsx` | `BottomSheet` | 🟢 |

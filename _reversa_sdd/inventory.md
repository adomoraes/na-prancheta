# Inventário do Sistema — Na Prancheta

> Gerado pelo **Reversa Scout** em 06/12/2026 (Re-extração pós-redesign Material Design 3 — PR #27)  
> Escopo: Mapeamento completo de superfície e inventário estrutural full-stack (React 19 + Material Design 3 + Laravel 11)

---

## 1. Visão Geral do Projeto

| Atributo | Detalhe |
|---|---|
| **Nome do Projeto** | Na Prancheta |
| **Descrição** | Plataforma SaaS multi-tenant (Whitelabel) de gestão esportiva amadora: protocolo de vestiário T-50/T-35/T-25, presença, prancheta tática 4-3-3, vaquinha PIX, scout pós-jogo, almoxarifado, painel administrativo ROOT, assinaturas/planos e landing page comercial |
| **Linguagens Principais** | PHP (^8.2 — 106 arquivos) & TypeScript (~5.8.2 — 46 arquivos `.ts`/`.tsx`) |
| **Arquitetura** | Full-Stack desacoplado: Frontend SPA/PWA Mobile-First (React 19 + Vite 6 + Tailwind v4 + Material Design 3 Dark/Light) + Backend REST API Multi-Tenant (Laravel 11 + Sanctum + SQLite/PostgreSQL) |
| **Build & Tooling** | Vite 6.2.3, TailwindCSS 4.1.14 (`@tailwindcss/vite`), `vite-plugin-pwa` 1.3.0, Composer, PHPUnit 11, Dedoc Scramble (OpenAPI) |
| **Gerenciadores de Pacotes** | `npm` (Frontend) e `composer` (Backend) |
| **Total de Arquivos Rastreados** | 214 arquivos de código, configuração e testes (excluindo `node_modules`, `vendor`, `dist`, `.reversa`, `.agents`, `.impeccable` e `_reversa_*`) |

---

## 2. Estrutura de Diretórios

```
na-prancheta/
├── .env.example                  # Variáveis de ambiente de exemplo (Frontend / Vite)
├── .env.production.example       # Variáveis de ambiente de produção (Frontend)
├── Dockerfile                    # Container multi-stage Frontend (Node build + Nginx)
├── docker-compose.yml            # Orquestração local Docker (Frontend + Backend + DB)
├── docker-compose.prod.yml       # Orquestração de produção (Coolify / Docker Compose)
├── PRODUCT.md                    # Verdade de produto consolidada (Impeccable)
├── DESIGN.md                     # Documentação viva do Design System Material Design 3
├── index.html                    # Entrada HTML da SPA / PWA com Google Fonts (Outfit + Roboto) e tema M3
├── metadata.json                 # Metadados de capacidades da aplicação
├── package.json                  # Manifesto npm, scripts e dependências React 19 / PWA
├── start.sh                      # Script de inicialização unificada (Backend + Frontend)
├── tsconfig.json                 # Configuração do compilador TypeScript
├── vite.config.ts                # Configuração Vite 6 + Tailwind v4 + VitePWA + proxy /api
├── deploy/
│   └── coolify-setup-guide.md    # Guia de implantação em produção (Coolify)
├── docker/
│   └── frontend/nginx.conf       # Configuração Nginx da SPA com fallback e cache PWA
├── public/                       # Assets públicos e ícones PWA (192x192, 512x512, maskable)
├── scripts/
│   └── verify-pwa.mjs            # Script automatizado de verificação de manifesto/SW PWA
├── src/                          # Código-fonte Frontend (React 19 + TypeScript)
│   ├── App.tsx                   # Orquestrador raiz: M3 NavigationRail/MobileNavigation, hidratação API, tenant branding e modais
│   ├── index.css                 # Tokens Material Design 3 (--md-sys-color-*, Dark/Light), state layers e safe-area
│   ├── main.tsx                  # Bootstrap React DOM + ThemeProvider (M3 Dark/Light)
│   ├── contexts/
│   │   ├── AuthContext.tsx       # Autenticação Sanctum/Google GIS e RBAC
│   │   └── ThemeContext.tsx      # Alternância persistente M3 Dark / M3 Light (data-theme)
│   ├── components/
│   │   ├── navigation/
│   │   │   ├── MobileNavigation.tsx  # M3 Navigation Bar mobile (pílula 64x32dp)
│   │   │   └── NavigationRail.tsx    # M3 Navigation Rail desktop (88px + FAB 56x56dp + pílula 56x32dp)
│   │   ├── ui/
│   │   │   ├── BottomSheet.tsx       # M3 Modal Bottom Sheet (28px, drag handle 32x4dp)
│   │   │   ├── M3Button.tsx          # Botões canônicos M3 (filled, tonal, outlined, text, elevated)
│   │   │   ├── M3Card.tsx            # Cards M3 (elevated, filled, outlined)
│   │   │   ├── M3Chip.tsx            # Chips M3 (filter, assist, suggestion)
│   │   │   ├── M3SegmentedButton.tsx # Segmented Button M3 conectado com checkmark
│   │   │   └── M3Snackbar.tsx        # Snackbar M3 inverse-surface com auto-dismiss
│   ├── types.ts                  # Contratos TypeScript de domínio, RBAC, Whitelabel e Billing
│   ├── vite-env.d.ts             # Tipagens de ambiente Vite e PWA
│   ├── components/
│   │   ├── AcessoRestrito.tsx        # Tela de bloqueio de acesso e solicitação de login
│   │   ├── AlmoxarifadoView.tsx      # Patrimônio, fardamentos e trava booleana da resenha
│   │   ├── Header.tsx                # Cabeçalho responsivo (< 60px mobile), branding do clube, trial e perfil
│   │   ├── MatchCardConfirmacao.tsx  # Ficha do jogo, GPS e confirmação de presença em 1 toque (RN-04)
│   │   ├── PranchetaTecnica.tsx      # Campo tático 4-3-3 fluido e trava disciplinar de atraso (T-35)
│   │   ├── PwaPrompt.tsx             # Banner de instalação PWA e atualização de Service Worker
│   │   ├── ScoutPosJogo.tsx          # Registro expresso de estatísticas e eleição única de MVP
│   │   ├── SelfOnboardingModal.tsx   # Auto-cadastro de atleta (uniformes + número de calçado)
│   │   ├── TesoureiroColeta.tsx      # Rateio da vaquinha, PIX e boletim formatado para WhatsApp
│   │   ├── VestiarioTimeline.tsx     # Cronômetro regressivo T-70/T-50/T-35/T-25 e protocolo fisiológico
│   │   ├── admin/
│   │   │   └── AdminDashboard.tsx    # Backoffice ROOT (9 abas: Usuários, Atletas, Partidas, Caixa, Patrimônio, Locais, Adversários, Scouts, Clubes & Whitelabel)
│   │   ├── auth/
│   │   │   └── LoginModal.tsx        # Autenticação e-mail/senha, Google GIS e atalhos Dev Login
│   │   ├── landing/                  # Landing Page institucional para investidores e clubes
│   │   │   ├── LandingPage.tsx
│   │   │   ├── LandingNavbar.tsx
│   │   │   ├── LandingHero.tsx
│   │   │   ├── LandingMarketThesis.tsx
│   │   │   ├── LandingProblemSolution.tsx
│   │   │   ├── LandingFeatureShowcase.tsx
│   │   │   ├── LandingBusinessModel.tsx
│   │   │   ├── LandingROICalculator.tsx
│   │   │   ├── LandingSocialProof.tsx
│   │   │   ├── LandingLeadModal.tsx
│   │   │   └── LandingFooter.tsx
│   │   ├── navigation/
│   │   │   └── MobileNavigation.tsx  # Bottom Navigation Bar fixa de 5 abas para viewports < 768px
│   │   ├── ui/
│   │   │   └── BottomSheet.tsx       # Gaveta modal inferior deslizável touch-friendly
│   │   └── whitelabel/               # Modais SaaS Multi-Tenant e Billing
│   │       ├── ClubOnboardingModal.tsx
│   │       ├── ImpersonationBanner.tsx
│   │       ├── PlansCheckoutModal.tsx
│   │       └── TenantBrandingModal.tsx
│   ├── contexts/
│   │   └── AuthContext.tsx           # Estado global de autenticação Sanctum, Google OAuth e RBAC
│   ├── data/
│   │   └── initialData.ts            # Sementes locais / fallback offline da SPA
│   ├── hooks/
│   │   └── usePwa.ts                 # Hook de ciclo de vida PWA, conectividade e instalação
│   └── services/
│       ├── api.ts                    # Cliente HTTP REST principal com interceptor Bearer Token e 401
│       └── whitelabelService.ts      # Cliente HTTP para onboarding de clubes, branding, planos, PIX e impersonation
└── backend/                      # Código-fonte Backend (Laravel 11 + PHP 8.2+)
    ├── Dockerfile                # Container PHP-FPM + Nginx + Supervisor
    ├── artisan                   # CLI oficial do Laravel
    ├── composer.json             # Dependências PHP (Laravel 11, Sanctum 4, Scramble)
    ├── phpunit.xml               # Configuração da suíte de testes automatizados
    ├── app/
    │   ├── Http/
    │   │   ├── Controllers/Api/  # 16 Controllers REST da API
    │   │   └── Middleware/       # CheckRole (RBAC) e EnsureTenantContext (Multi-tenant)
    │   └── Models/               # 20 Models Eloquent ORM
    ├── config/                   # Configurações Laravel (auth, sanctum, cors, database, scramble)
    ├── database/
    │   ├── migrations/           # 23 migrações versionadas do schema relacional
    │   └── seeders/              # 4 seeders (DatabaseSeeder, LegacyInitialDataSeeder, FullSystemCompleteSeeder, PlanosSeeder)
    ├── routes/
    │   ├── api.php               # Roteamento centralizado REST API (público, auth:sanctum, role:* e admin)
    │   ├── web.php               # Rota web base e documentação Scramble (/docs/api)
    │   └── console.php           # Comandos de console
    └── tests/
        ├── Feature/              # 14 arquivos de testes de integração (82 testes / 425 asserções)
        └── Unit/                 # 1 arquivo de teste unitário
```

---

## 3. Catálogo de Componentes e Controladores

### 3.1 Backend — Controladores REST (`backend/app/Http/Controllers/Api/`)

| Controlador | Responsabilidade Principal |
|---|---|
| `AuthController.php` | Login por e-mail/senha, autenticação Google GIS (`id_token`), login rápido de desenvolvimento (`devLogin`), consulta de sessão (`/auth/me`) e logout Sanctum. |
| `OnboardingController.php` | Auto-cadastro público de nova agremiação esportiva (`POST /api/onboarding`), criação do usuário `gestor` e ativação imediata do trial de 14 dias no Plano Campeão. |
| `TenantBrandingController.php` | Consulta e atualização da identidade visual da agremiação (`GET/PUT /api/tenant/branding`): nome, sigla, escudo e cores hexadecimais. |
| `BillingController.php` | Listagem pública de planos (`GET /api/planos`), geração de checkout com QR Code PIX Copia-e-Cola (`POST /api/assinaturas/checkout`) e consulta da assinatura ativa (`GET /api/assinaturas/minha`). |
| `WebhookController.php` | Recepção de notificações de pagamento (`POST /api/webhooks/pagamentos`) com chave de idempotência em `webhook_events`, conciliação de fatura e ativação da assinatura. |
| `PartidaController.php` | Exibição dos detalhes da partida (`GET /api/partidas/{id}`) e cálculo do protocolo regressivo do vestiário (`GET /api/partidas/{id}/protocolo-vestiario`). |
| `PresencaController.php` | Confirmação de presença em 1 toque (`POST /api/partidas/{id}/presencas`) e registro de horário de chegada ao vestiário com marcação automática de atraso em $T-35$ (`POST .../chegada`). |
| `EscalacaoController.php` | Consulta e persistência da escalação tática 4-3-3 (`GET/POST /api/partidas/{id}/escalacao`), impondo o limite de 11 titulares e o bloqueio de atletas atrasados (`chegou_apos_t35`). |
| `VaquinhaController.php` | Painel financeiro da partida (`GET /api/partidas/{id}/vaquinha`), baixa individual de pagamento PIX (`POST .../baixa`) e encerramento com lançamento no caixa geral (`POST .../encerrar`). |
| `AlmoxarifadoController.php` | Inventário de patrimônio e status da conferência de malas (`GET /api/partidas/{id}/almoxarifado`) e fechamento pós-jogo que destrava a resenha social (`POST .../fechar-malas`). |
| `ScoutController.php` | Consulta e gravação de estatísticas individuais pós-jogo (`GET/POST /api/partidas/{id}/scouts`), garantindo contadores não-negativos e unicidade do MVP da partida. |
| `AtletaController.php` | Listagem do elenco (`GET /api/atletas`) e auto-cadastro de atletas (`POST /api/atletas`) com tamanhos de camisa/calção e numeração de calçado (34–48). |
| `LocalController.php` | Listagem pública de locais e campos esportivos ativos (`GET /api/locais`). |
| `AdversarioController.php` | Listagem pública de equipes adversárias ativas (`GET /api/adversarios`). |
| `AdminController.php` | Backoffice exclusivo `role:root` (`/api/admin/*`): CRUD completo de usuários, atletas, partidas, caixa, patrimônio, locais, adversários, scouts + leaderboard, listagem de clubes whitelabel e personificação auditada (`impersonate`/`stopImpersonate`). |
| `InvestorLeadController.php` | Captação pública com rate limit (`throttle:10,1`) de leads de investidores/parceiros (`POST /api/leads/investor`) e listagem administrativa (`GET /api/admin/leads/investor`). |

### 3.2 Backend — Modelos Eloquent (`backend/app/Models/`)

`Time`, `User`, `Atleta`, `Partida`, `ConfirmacaoPresenca`, `PosicaoCampo`, `PartidaTitular`, `VaquinhaLancamento`, `CaixaMovimentacao`, `ItemAlmoxarifado`, `ConferenciaMala`, `ScoutPartida`, `Local`, `Adversario`, `InvestorLead`, `Plano`, `Assinatura`, `FaturaCobranca`, `WebhookEvent`, `ImpersonationLog`.

---

## 4. Módulos Funcionais Identificados (11 Módulos)

1. **`protocolo-vestiario`**: Cronograma regressivo pré-jogo ($T-70$, $T-50$, $T-35$, $T-25$), aquecimento fisiológico em 4 etapas e regra disciplinar de pontualidade (`VestiarioTimeline.tsx`, `PartidaController`).
2. **`confirmacao-presenca`**: Ficha da partida (local, link GPS, adversário, uniforme) e confirmação mobile-first em 1 toque com registro de chegada no vestiário (`MatchCardConfirmacao.tsx`, `PresencaController`).
3. **`prancheta-tatica`**: Campo tático 4-3-3 responsivo, escalação de 11 titulares, gestão de reservas e trava inegociável para atletas atrasados após $T-35$ (`PranchetaTecnica.tsx`, `EscalacaoController`).
4. **`tesoureiro-vaquinha`**: Rateio da cota do jogo (R$ 25,00 / meta R$ 300,00), baixa de PIX em 1 toque, fechamento no caixa geral e resumo formatado para WhatsApp (`TesoureiroColeta.tsx`, `VaquinhaController`).
5. **`scout-pos-jogo`**: Registro expresso pós-partida de gols, assistências, cartões, minutagem e eleição exclusiva do Craque do Jogo — MVP (`ScoutPosJogo.tsx`, `ScoutController`).
6. **`almoxarifado-patrimonio`**: Gestão de malas de uniformes (cores, numeração, peças), bolas e kits de treino, e trava booleana pós-jogo que condiciona a liberação da resenha (`AlmoxarifadoView.tsx`, `AlmoxarifadoController`).
7. **`onboarding-elenco`**: Auto-cadastro de atletas com vínculo, posições, tamanhos de camisa/calção e número de calçado/chuteira (`SelfOnboardingModal.tsx`, `AtletaController`).
8. **`autenticacao-rbac`**: Autenticação Sanctum + Google OAuth (GIS), bloqueio de mutações não autenticadas, controle de papéis (`root`, `gestor`, `geral`, `tecnico`, `financeiro`, `almoxarifado`, `atleta`) (`AuthContext.tsx`, `LoginModal.tsx`, `AcessoRestrito.tsx`, `AuthController`, `CheckRole`).
9. **`painel-admin-backoffice`**: Painel mestre exclusivo `ROOT` com 9 abas de gestão global: usuários, atletas, partidas, caixa, patrimônio, locais/campos, adversários, scouts/leaderboard e clubes (`AdminDashboard.tsx`, `AdminController`, `LocalController`, `AdversarioController`).
10. **`whitelabel-assinaturas`**: Multi-tenancy por agremiação (`EnsureTenantContext`), auto-cadastro de clubes com trial de 14 dias (`OnboardingController`, `ClubOnboardingModal.tsx`), personalização de escudo/cores (`TenantBrandingController`, `TenantBrandingModal.tsx`), planos e checkout PIX (`BillingController`, `PlansCheckoutModal.tsx`), webhook idempotente (`WebhookController`) e personificação ROOT auditada (`ImpersonationBanner.tsx`).
11. **`landing-investidores-pwa`**: Vitrine executiva para investidores com calculadora de ROI e captação de leads (`LandingPage.tsx`, `InvestorLeadController`), infraestrutura PWA offline-ready (`usePwa.ts`, `PwaPrompt.tsx`) e navegação 100% mobile-first (`MobileNavigation.tsx`, `BottomSheet.tsx`).

---

## 5. Persistência e Banco de Dados

- **Banco de Dados Relacional**: SQLite em desenvolvimento/testes (`backend/database/database.sqlite`) e suporte a PostgreSQL/MySQL em produção via Laravel Eloquent ORM.
- **Migrações Versionadas**: 23 arquivos em `backend/database/migrations/`.
- **Cache Local / Fallback Offline**: `window.localStorage` (`naprancheta_*`) + Workbox Service Worker (`vite-plugin-pwa`) + sementes em `src/data/initialData.ts`.

---

## 6. Cobertura e Qualidade de Testes

- **Backend (PHPUnit 11)**: 15 arquivos de teste em `backend/tests/` (`14 Feature` + `1 Unit`), totalizando **82 testes automatizados e 425 asserções** cobrindo paridade de regras de negócio, autenticação/RBAC, proteção de rotas, CRUDs administrativos, calçado de atleta, locais, adversários, uniformes, leads de investidores, onboarding whitelabel, personificação ROOT e webhooks de pagamento idempotentes.
- **Frontend (TypeScript & PWA)**: Verificação estática de tipos (`npm run lint` → `tsc --noEmit`) e script de validação de artefatos PWA (`scripts/verify-pwa.mjs`).

# Diagrama C4 — Nível 3: Componentes Internos — Na Prancheta

> Decomposição interna da SPA React 19 + Material Design 3 (`src/`) e da API Laravel 11 (`backend/app/`) — atualizada em 2026-12-06

```mermaid
flowchart LR
    subgraph Frontend["Container Frontend (React 19 SPA/PWA)"]
        AppRoot["App.tsx\n(Orquestrador de modos, hidratação e CSS vars)"]
        ThemeCtx["ThemeContext.tsx + index.css\n(Tokens M3 Dark/Light + State Layers)"]
        AuthCtx["AuthContext.tsx + LoginModal.tsx\n(Sessão Sanctum, Google GIS, RBAC)"]
        MobileUI["NavigationRail + MobileNavigation + BottomSheet\n(Rail 88px desktop, Bottom Bar + Thumb Zone mobile)"]
        M3UI["Primitivas M3 (src/components/ui/)\n(M3Button, M3Card, M3Chip, M3SegmentedButton, M3Snackbar)"]
        MatchMods["Módulos de Jogo\n(VestiarioTimeline, MatchCard, PranchetaTecnica, Tesoureiro, Scout, Almoxarifado)"]
        WhitelabelUI["Módulos Whitelabel\n(ClubOnboarding, TenantBranding, PlansCheckout, ImpersonationBanner)"]
        AdminUI["AdminDashboard.tsx\n(Backoffice 9 abas ROOT)"]
        LandingUI["LandingPage.tsx\n(Vitrine, ROI Calculator, LeadModal)"]
        ApiClients["api.ts & whitelabelService.ts\n(Clientes HTTP + Interceptor 401)"]
    end

    subgraph Backend["Container Backend (Laravel 11 API)"]
        Middlewares["Middlewares\n(auth:sanctum, CheckRole, EnsureTenantContext, throttle)"]
        AuthCtrl["AuthController\n(Login, Google GIS, DevLogin, Me)"]
        MatchCtrls["Controllers de Rodada\n(Partida, Presenca, Escalacao, Vaquinha, Almoxarifado, Scout, Atleta)"]
        SaaSCtrls["Controllers SaaS Whitelabel\n(Onboarding, TenantBranding, Billing, Webhook)"]
        BackofficeCtrls["AdminController + Local + Adversario + InvestorLead\n(CRUDs globais, Leaderboard e Impersonation)"]
        Models["Camada Eloquent ORM\n(20 Models + DB::transaction)"]
    end

    AppRoot --> AuthCtx
    AppRoot --> ThemeCtx
    AppRoot --> MobileUI
    AppRoot --> MatchMods
    AppRoot --> WhitelabelUI
    AppRoot --> AdminUI
    AppRoot --> LandingUI
    MatchMods & WhitelabelUI & AdminUI & LandingUI --> M3UI
    MatchMods & WhitelabelUI & AdminUI & LandingUI & AuthCtx --> ApiClients
    ApiClients -->|"REST JSON"| Middlewares
    Middlewares --> AuthCtrl & MatchCtrls & SaaSCtrls & BackofficeCtrls
    AuthCtrl & MatchCtrls & SaaSCtrls & BackofficeCtrls --> Models
```

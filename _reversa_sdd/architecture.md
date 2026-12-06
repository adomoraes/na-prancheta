# Arquitetura do Sistema — Na Prancheta

> Gerado pelo **Reversa Arquiteto** em 06/12/2026 (Re-extração pós-redesign M3)  
> Nível de Documentação: **Detalhado**  
> Escala de Confiança: 🟢 CONFIRMADO | 🟡 INFERIDO | 🔴 LACUNA

---

## 1. Visão Geral da Arquitetura

O **Na Prancheta** opera como uma plataforma **SaaS Multi-Tenant (Whitelabel) e Mobile-First** composta por uma Single Page Application instalável como **PWA** (**React 19 + Vite 6 + Tailwind CSS v4 + Material Design 3 + Workbox**) acoplada a uma **API RESTful centralizada em Laravel 11 (PHP 8.2+)** com autenticação **Laravel Sanctum 4** e banco relacional **PostgreSQL 16** (em produção) / **SQLite** (em desenvolvimento e testes automatizados).

```mermaid
flowchart TD
    Client["Smartphone / Desktop Browser (PWA Standalone)"] -->|"HTTPS / Service Worker Workbox"| WebContainer["Frontend SPA (React 19 + Tailwind v4 / Nginx)"]
    WebContainer -->|"REST JSON + Bearer Token (Sanctum)"| ApiContainer["Backend API (Laravel 11 + PHP 8.2-FPM / Nginx)"]
    WebContainer -.->|"Fallback Resiliente Offline"| LocalCache[("Browser LocalStorage + Cache Storage")]
    ApiContainer -->|"Eloquent ORM / Transações ACID"| PostgresDB[("PostgreSQL 16 / SQLite")]
    ApiContainer -.->|"Validação id_token OAuth"| GoogleGIS["Google Identity Services (oauth2.googleapis.com)"]
    GatewayPIX["Provedor de Pagamentos (PIX / Cartão)"] -.->|"POST /api/webhooks/pagamentos (Idempotente)"| ApiContainer
    WebContainer -.->|"SDK @google/genai"| GeminiAPI["Google Gemini API"]
    WebContainer -.->|"Clipboard / Deep Link"| ExternalApps["WhatsApp & Google Maps GPS"]
```

---

## 2. Padrões Arquiteturais e Camadas

### 2.1 Padrão SPA Reativa & PWA Offline-Ready
- **Orquestração Central (`src/App.tsx` & `src/contexts/AuthContext.tsx`)**: A rota raiz renderiza por padrão a **Vitrine Comercial (`viewMode = 'landing'`)** para captação de clubes e investidores, permitindo entrada imediata no **App Operacional (`viewMode = 'app'`)** e retorno pela ação "Vitrine" no `Header`.
- **Navegação Dual M3 (Mobile-First vs. Desktop)**:
  - Em viewports `< 768px`, a navegação é governada pela **M3 Navigation Bar fixa (`MobileNavigation.tsx`)** com 5 abas na *Thumb Zone* (`Vestiário`, `Presença`, `Tática`, `Caixa`, `Mais`), pílula ativa `64x32dp` (`secondary-container`), respeitando `pb-safe`, e gaveta deslizável **M3 Modal Bottom Sheet (`BottomSheet.tsx`)** para recursos secundários (`Almoxarifado`, `Scouts`, `Admin`, `Branding`, `Planos`, `Vitrine`). A abertura do teclado virtual móvel (`visualViewport` encolhendo $> 120\text{px}$) aplica `.keyboard-open` e oculta a barra inferior.
  - Em viewports `>= 768px`, utiliza **M3 Navigation Rail (`NavigationRail.tsx`, `88px`)** lateral esquerdo com FAB `56x56dp` e pílula ativa `56x32dp`.
- **Ciclo PWA (`vite-plugin-pwa` + `usePwa.ts` + `PwaPrompt.tsx`)**: Gera `manifest.webmanifest` (`display: standalone`), `sw.js` Workbox com precaching local e runtime caching de Google Fonts, detector `online`/`offline` com banner de conectividade e atualização controlada por confirmação do usuário (`registerType: 'prompt'` / `needRefresh`).

### 2.2 Camada de API REST Multi-Tenant e Middlewares (`backend/`)
- **Isolamento Multi-Tenant em URL Única**: Cada agremiação (`times`) possui dados isolados por `time_id`. O middleware [`EnsureTenantContext.php`](file:///home/eduardo-moraes/Projects/na-prancheta/backend/app/Http/Middleware/EnsureTenantContext.php) injeta o tenant ativo a partir do usuário autenticado e bloqueia mutações (`POST`/`PUT`/`PATCH`/`DELETE`) com **HTTP 402 Payment Required** caso a assinatura esteja suspensa ou o trial de 14 dias tenha expirado.
- **Controle de Acesso RBAC (`CheckRole.php`)**: Impõe permissões estritas por rota (`role:root`, `role:tecnico,geral`, `role:financeiro,geral`, `role:almoxarifado,geral`), preservando consultas `GET /api/partidas/{id}*` abertas para visitantes oriundos de links compartilhados no WhatsApp.
- **Documentação Viva OpenAPI 3.1**: Gerada automaticamente pelo pacote **Dedoc Scramble** (`/docs/api` e `backend/api.json`).

### 2.3 Design System Material Design 3 e Theming Dinâmico Whitelabel
- **Material Design 3 (`src/index.css`, `DESIGN.md`, `ThemeContext.tsx`)**: Substitui os tokens estáticos `Zinc 950` por papéis tonais M3 (`--md-sys-color-primary`, `secondary`, `tertiary`, `error`, `surface` → `surface-container-highest`), tipografia `Outfit` (Display) + `Roboto` (Plain), state layers `.m3-state-layer`, primitivas canônicas em `src/components/ui/` (`M3Button`, `M3Card`, `M3Chip`, `M3SegmentedButton`, `M3Snackbar`, `BottomSheet`) e alternância **M3 Dark** (padrão) / **M3 Light** persistida em `naprancheta_m3_theme`.
- **Injeção Dinâmica de Marca (`whitelabelService.ts`)**: Ao autenticar ou personificar um clube, `applyBrandingToCssVars` aplica `--club-primary` e `--club-secondary` diretamente em `document.documentElement`, personalizando cabeçalho, botões, badges e escudo sem rebuild de CSS.

---

## 3. Mapa de Integrações Externas

| Sistema Externo | Direção | Protocolo / Formato | Propósito | Confiança |
|---|---|---|---|---|
| **Google Identity Services (GIS)** | Outbound (`Backend -> Google`) | HTTPS GET `oauth2.googleapis.com/tokeninfo` | Validação criptográfica do `id_token` no login social Google (`AuthController::loginGoogle`). | 🟢 CONFIRMADO |
| **Provedor de Pagamentos (PIX/Cartão)** | Inbound (`PSP -> Backend`) | Webhook HTTPS POST `/api/webhooks/pagamentos` | Liquidação assíncrona de faturas e ativação/renovação idempotente de assinaturas (`webhook_events`). | 🟢 CONFIRMADO |
| **Gerador QR Code PIX** | Outbound (`Frontend -> QR API`) | HTTPS Image URL (`api.qrserver.com`) | Renderização visual do QR Code a partir do payload BR Code PIX Copia-e-Cola (`BillingController`). | 🟢 CONFIRMADO |
| **Google Gemini API** | Outbound (`Frontend -> Google`) | HTTPS / SDK `@google/genai` | Capacidades generativas opcionais configuráveis via `GEMINI_API_KEY`. | 🟢 CONFIRMADO |
| **WhatsApp & Google Maps** | Outbound (`Frontend -> Client OS`) | Clipboard / Deep Links HTTPS | Exportação do resumo financeiro da vaquinha e rota GPS até o campo da partida. | 🟢 CONFIRMADO |

---

## 4. Evolução das Dívidas Técnicas e Riscos Arquiteturais

### 4.1 Dívidas Resolvidas desde a Extração Inicial ✅
- **Backend Centralizado e Persistência ACID**: Resolvido com Laravel 11 + PostgreSQL/SQLite e 23 migrações.
- **Autenticação Real e RBAC**: Resolvido com Laravel Sanctum, Google GIS e middleware `CheckRole`.
- **Suíte de Testes Automatizados**: Resolvido com 82 testes e 425 asserções no PHPUnit 11 cobrindo todas as invariantes críticas.
- **Multi-Tenancy e Monetização**: Resolvido com `EnsureTenantContext`, onboarding whitelabel, trial de 14 dias e webhooks idempotentes.

### 4.2 Pontos de Evolução Atuais (Backlog Técnico)
1. **Componente `App.tsx` e `AdminDashboard.tsx` Extensos** 🟢 CONFIRMADO:
   - `src/App.tsx` (~979 linhas) e `src/components/admin/AdminDashboard.tsx` concentram múltiplos estados e abas. Recomenda-se extrair hooks de domínio (`useMatchdayData`, `useTenantBranding`) e subcomponentes por aba administrativa.
2. **Validação de Teto de Atletas por Plano no Backend** 🔴 LACUNA:
   - Os limites `max_atletas` e `max_elencos` declarados em `planos` ainda não bloqueiam inserções excedentes em `AtletaController::store`.
3. **Assinatura HMAC no Webhook de Pagamentos** 🟡 INFERIDO:
   - Ao conectar o gateway financeiro definitivo em produção, adicionar validação do header criptográfico do provedor antes de registrar em `webhook_events`.

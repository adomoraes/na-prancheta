# 09 — Arquitetura C4, Modelo de Dados (ERD), Infraestrutura e Análise de Código

> **Gerado em:** 2026-12-06  
> **Público-alvo:** Engenharia, DevOps e Tech Leads  
> **Fontes consolidadas:** 10

## Índice de fontes incluídas

- `_reversa_sdd/architecture.md`
- `_reversa_sdd/c4-context.md`
- `_reversa_sdd/c4-containers.md`
- `_reversa_sdd/c4-components.md`
- `_reversa_sdd/erd-complete.md`
- `_reversa_sdd/data-dictionary.md`
- `_reversa_sdd/deployment.md`
- `_reversa_sdd/inventory.md`
- `_reversa_sdd/dependencies.md`
- `_reversa_sdd/code-analysis.md`

---

> **Fonte original:** `_reversa_sdd/architecture.md`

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

---

> **Fonte original:** `_reversa_sdd/c4-context.md`

# Diagrama C4 — Nível 1: Contexto do Sistema — Na Prancheta

> Visão macro de personas, fronteira da plataforma SaaS e ecossistema externo

```mermaid
flowchart TB
    subgraph Personas["Personas e Atores"]
        Visitor["Visitante / Investidor\n(Acessa vitrine, simula ROI ou consulta link público do jogo)"]
        Gestor["Gestor da Agremiação\n(Cadastra clube, personaliza marca e assina plano)"]
        Atleta["Atleta do Elenco\n(Confirma presença em 1 toque, vê rota GPS e protocolo T-X)"]
        Comissao["Comissão Técnica / Tesoureiro / Almoxarife\n(Escala 4-3-3, cobra vaquinha PIX, confere malas e lança scouts)"]
        RootOp["Operador Global ROOT\n(Administra plataforma e presta suporte via personificação)"]
    end

    NaPrancheta["⚽ Plataforma Na Prancheta\n(SaaS Multi-Tenant Mobile-First / PWA + REST API)"]

    subgraph Externos["Sistemas Externos"]
        GoogleAuth["Google Identity Services\n(Autenticação OAuth 2.0 / id_token)"]
        PaymentGateway["Gateway de Pagamentos Nacional\n(Liquidação PIX / Cartão & Webhooks)"]
        WhatsApp["WhatsApp\n(Links de convocação e boletim da vaquinha)"]
        GoogleMaps["Google Maps / Waze\n(Navegação GPS até a arena)"]
        Gemini["Google Gemini API\n(Apoio tático generativo opcional)"]
    end

    Visitor -->|"Navega na vitrine, envia lead ou abre link de jogo"| NaPrancheta
    Gestor -->|"Cria clube (trial 14d), define escudo/cores e paga PIX"| NaPrancheta
    Atleta -->|"Autentica e confirma presença"| NaPrancheta
    Comissao -->|"Opera prancheta T-35, caixa, malas e scouts"| NaPrancheta
    RootOp -->|"Gerencia clubes, cadastros globais e personifica tenants"| NaPrancheta

    NaPrancheta -->|"Valida id_token HTTPS"| GoogleAuth
    PaymentGateway -->|"Notifica pagamento via Webhook POST"| NaPrancheta
    NaPrancheta -->|"Copia boletim / compartilha ficha"| WhatsApp
    NaPrancheta -->|"Abre rota do campo"| GoogleMaps
    NaPrancheta -.->|"Consultas generativas"| Gemini
```

---

> **Fonte original:** `_reversa_sdd/c4-containers.md`

# Diagrama C4 — Nível 2: Containers — Na Prancheta

> Arquitetura de execução, armazenamento e comunicação entre containers

```mermaid
flowchart TB
    User(["Usuários Mobile / Desktop"])

    subgraph Edge["Proxy Reverso & TLS (Coolify / Traefik)"]
        Traefik["Traefik Reverse Proxy\n(HTTPS Let's Encrypt: app.* e api.*)"]
    end

    subgraph Platform["Containers Na Prancheta (docker-compose.prod.yml)"]
        WebSPA["Frontend Web Container\n[Nginx + React 19 + Vite 6 + Tailwind v4 + Material Design 3]\nServe bundle estático SPA e assets PWA"]
        SW["Service Worker & LocalStorage\n[Workbox 7 + Web Storage]\nCache offline, manifesto standalone e sessão"]
        ApiBackend["Backend API Container\n[Nginx + PHP 8.2-FPM + Laravel 11 + Supervisor]\nREST API Multi-Tenant, Sanctum, RBAC, Scramble OpenAPI"]
        Database[("Banco de Dados Relacional\n[PostgreSQL 16 Alpine / SQLite dev]\n20 tabelas de domínio, billing, cache e filas")]
    end

    GoogleGIS["Google OAuth TokenInfo API"]
    PaymentPSP["Provedor de Pagamentos (Webhooks)"]

    User -->|"HTTPS (443)"| Traefik
    Traefik -->|"app.dominio"| WebSPA
    Traefik -->|"api.dominio"| ApiBackend
    WebSPA <-->|"Precache / Fallback Offline"| SW
    WebSPA -->|"JSON/HTTPS + Authorization: Bearer"| ApiBackend
    ApiBackend -->|"TCP 5432 (PDO pgsql) / Transações"| Database
    ApiBackend -->|"HTTPS GET"| GoogleGIS
    PaymentPSP -->|"HTTPS POST /api/webhooks/pagamentos"| Traefik
```

---

> **Fonte original:** `_reversa_sdd/c4-components.md`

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

---

> **Fonte original:** `_reversa_sdd/erd-complete.md`

# Diagrama Entidade-Relacionamento Completo (ERD) — Na Prancheta

> Modelo relacional completo das 20 entidades do sistema (`backend/database/migrations/`)

```mermaid
erDiagram
    PLANO ||--o{ TIME : "define limites padrao de"
    PLANO ||--o{ ASSINATURA : "contratado em"
    TIME ||--o{ ASSINATURA : "mantem"
    TIME ||--o{ FATURA_COBRANCA : "recebe cobranca em"
    ASSINATURA ||--o{ FATURA_COBRANCA : "quita vigencia via"
    TIME ||--o{ IMPERSONATION_LOG : "auditado em suporte"
    USER ||--o{ IMPERSONATION_LOG : "opera como root"

    TIME ||--o{ USER : "possui membros"
    TIME ||--o{ ATLETA : "possui elenco"
    USER ||--o| ATLETA : "vinculado a perfil esportivo"

    TIME ||--o{ LOCAL : "cadastra arenas"
    TIME ||--o{ ADVERSARIO : "cadastra rivais"
    TIME ||--o{ PARTIDA : "agenda jogos"
    LOCAL ||--o{ PARTIDA : "sedia (nullOnDelete)"
    ADVERSARIO ||--o{ PARTIDA : "enfrenta (nullOnDelete)"

    PARTIDA ||--o{ CONFIRMACAO_PRESENCA : "recebe respostas"
    ATLETA ||--o{ CONFIRMACAO_PRESENCA : "confirma presenca"

    PARTIDA ||--o{ PARTIDA_TITULAR : "escala ate 11"
    ATLETA ||--o{ PARTIDA_TITULAR : "atua como titular"
    POSICAO_CAMPO ||--o{ PARTIDA_TITULAR : "ocupa slot 4-3-3"

    PARTIDA ||--o{ VAQUINHA_LANCAMENTO : "cobra cota em"
    ATLETA ||--o{ VAQUINHA_LANCAMENTO : "paga cota"
    USER ||--o{ VAQUINHA_LANCAMENTO : "da baixa como tesoureiro"

    TIME ||--o{ CAIXA_MOVIMENTACAO : "acumula saldo em"
    PARTIDA ||--o{ CAIXA_MOVIMENTACAO : "transfere excedente"

    TIME ||--o{ ITEM_ALMOXARIFADO : "custodia patrimonio"
    PARTIDA ||--o| CONFERENCIA_MALA : "destrava resenha por"
    ATLETA ||--o{ CONFERENCIA_MALA : "assina custodia"

    PARTIDA ||--o{ SCOUT_PARTIDA : "consolida sumula"
    ATLETA ||--o{ SCOUT_PARTIDA : "acumula estatisticas"

    TIME {
        uuid id PK
        string nome
        string slug UK
        string sigla
        string escudo_url
        string cor_primaria
        string cor_secundaria
        string modalidade
        string status "trial | ativo | carencia | suspenso | cancelado"
        datetime trial_ends_at
        bigint plano_id FK
    }

    PLANO {
        bigint id PK
        string slug UK "amador | campeao | liga"
        string nome
        int preco_mensal_centavos
        int preco_anual_centavos
        int max_elencos
        int max_atletas
        json recursos
        boolean ativo
    }

    ASSINATURA {
        uuid id PK
        uuid time_id FK
        bigint plano_id FK
        string ciclo "mensal | anual"
        string status "ativa | carencia | suspensa | cancelada"
        int valor_centavos
        datetime data_inicio
        datetime data_proxima_cobranca
    }

    FATURA_COBRANCA {
        uuid id PK
        uuid time_id FK
        uuid assinatura_id FK
        int valor_centavos
        string status "pendente | paga | vencida | cancelada"
        string metodo_pagamento "pix | cartao_credito"
        text pix_copia_cola
        datetime data_vencimento
        datetime data_pagamento
    }

    WEBHOOK_EVENT {
        bigint id PK
        string event_id UK
        string provedor
        string tipo_evento
        boolean processado
        json payload
    }

    IMPERSONATION_LOG {
        bigint id PK
        uuid root_user_id FK
        uuid time_id FK
        string action "start | stop"
        string ip_address
    }

    USER {
        uuid id PK
        uuid time_id FK
        string name
        string email UK
        string phone
        string role "root | gestor | geral | tecnico | financeiro | almoxarifado | atleta"
        string google_id
    }

    ATLETA {
        uuid id PK
        uuid time_id FK
        uuid user_id FK
        string nome
        string apelido
        int numero_camisa "UK por time_id"
        string posicao_principal
        string tipo_vinculo "mensalista | convidado"
        int numero_calcado "25..50 nullable"
        boolean ativo
    }

    LOCAL {
        uuid id PK
        uuid time_id FK
        string nome "UK por time_id"
        string endereco
        string maps_url
        string tipo_piso
        boolean ativo
    }

    ADVERSARIO {
        uuid id PK
        uuid time_id FK
        string nome "UK por time_id"
        string cor_uniforme_principal
        boolean ativo
    }

    PARTIDA {
        uuid id PK
        uuid time_id FK
        uuid local_id FK
        uuid adversario_id FK
        string adversario
        date data_partida
        time horario_inicio
        string local_nome
        int limite_confirmados
        int valor_cota_centavos
        int meta_arrecadacao_centavos
        string status
    }

    CONFIRMACAO_PRESENCA {
        uuid id PK
        uuid partida_id FK
        uuid atleta_id FK
        string status "confirmado | ausente | duvida | lista_espera"
        int ordem_fila_espera
        boolean atrasado_prelecao_t35
    }

    PARTIDA_TITULAR {
        uuid id PK
        uuid partida_id FK
        uuid atleta_id FK
        int posicao_campo_id FK
    }

    VAQUINHA_LANCAMENTO {
        uuid id PK
        uuid partida_id FK
        uuid atleta_id FK
        uuid tesoureiro_id FK
        int valor_devido_centavos
        string status "pendente | pago"
    }

    CAIXA_MOVIMENTACAO {
        uuid id PK
        uuid time_id FK
        uuid partida_id FK
        string tipo "entrada | saida | credito_excedente_partida"
        int valor_centavos
    }

    ITEM_ALMOXARIFADO {
        uuid id PK
        uuid time_id FK
        string nome
        string categoria
        string tipo_uniforme
        string tamanho
        string cor
        string numero
        int quantidade_total
    }

    CONFERENCIA_MALA {
        uuid id PK
        uuid partida_id FK
        int camisas_recolhidas
        boolean todas_camisas_desviradas
        int bolas_recolhidas
        boolean mala_trancada_no_carro
        boolean resenha_liberada
    }

    SCOUT_PARTIDA {
        uuid id PK
        uuid partida_id FK
        uuid atleta_id FK
        int gols
        int assistencias
        int cartoes_amarelos
        int cartoes_vermelhos
        int gols_sofridos_goleiro
        int minutos_jogados
        boolean foi_mvp
    }

    INVESTOR_LEAD {
        bigint id PK
        string nome
        string email
        string tipo_investidor
        string ticket_estimado
        string origem "landing_page"
        string status "novo | em_contato | qualificado | arquivado"
    }
```

---

> **Fonte original:** `_reversa_sdd/data-dictionary.md`

# Dicionário de Dados — Na Prancheta

> Gerado pelo **Reversa Arqueólogo** em 06/12/2026  
> Nível de Documentação: **Detalhado**  
> Escopo: Schema Relacional (20 Models Eloquent / 23 Migrações) + Tipos e DTOs TypeScript (`src/types.ts`) + Chaves `localStorage` M3

---

## 1. Enums e Tipos de Domínio (`src/types.ts` & Banco de Dados)

| Enum / Tipo | Valores Permitidos | Origem Confirmada |
|---|---|---|
| `NivelAcesso` / `User.role` | `'root'`, `'gestor'`, `'geral'`, `'tecnico'`, `'financeiro'`, `'almoxarifado'`, `'atleta'` (aliases: `'admin'`, `'tesoureiro'`) | `src/types.ts:1`, `backend/app/Models/User.php:57-89` 🟢 |
| `TipoVinculo` | `'mensalista'`, `'convidado'`, `'inativo'` | `src/types.ts:2`, `atletas.tipo_vinculo` 🟢 |
| `StatusConfirmacao` | `'confirmado'`, `'ausente'` (`'recusado'` no legado local), `'duvida'`, `'lista_espera'` | `src/types.ts:4`, `PresencaController.php:20` 🟢 |
| `StatusPartida` | `'agendada'`, `'em_andamento'`, `'encerrada'`, `'cancelada'` | `AdminPartidaDTO`, `partidas.status` 🟢 |
| `StatusTimeWhitelabel` | `'trial'`, `'ativo'`, `'carencia'`, `'suspenso'`, `'cancelado'` | `src/types.ts:338`, `Time.php:76-93` 🟢 |
| `SlugPlano` | `'amador'`, `'campeao'`, `'liga'` | `src/types.ts:346`, `PlanosSeeder.php` 🟢 |
| `TipoInvestidor` | `'anjo'`, `'fundo_vc'`, `'arena_liga'`, `'outro'` | `src/types.ts:280`, `InvestorLeadController.php:21` 🟢 |

---

## 2. Tabelas e Entidades do Banco de Dados Relacional (Laravel 11)

### 2.1 `times` (`App\Models\Time`)
Representa cada agremiação esportiva (tenant) cadastrada na plataforma.

| Coluna | Tipo | Obrigatório | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `uuid` (PK) | Sim | UUID v4 | Identificador único da agremiação. |
| `nome` | `string(100)` | Sim | - | Nome oficial do clube esportivo. |
| `slug` | `string(100)` | Sim (Unique) | - | Identificador amigável único do clube. |
| `sigla` | `string(10)` | Não | `substr(slug,0,3)` | Sigla de 2 a 10 caracteres exibida no emblema/header. |
| `escudo_url` | `string` | Não | `null` | URL ou Data URI do escudo oficial do clube. |
| `cor_primaria` | `string(20)` | Sim | `'#10b981'` | Cor hexadecimal primária injetada em `--club-primary`. |
| `cor_secundaria` | `string(20)` | Sim | `'#0f172a'` | Cor hexadecimal secundária injetada em `--club-secondary`. |
| `modalidade` | `string(50)` | Sim | `'futebol_campo'` | Modalidade principal (`futebol_campo`, `society`, `futsal`). |
| `status` | `string(30)` | Sim | `'trial'` | Estado da conta: `trial`, `ativo`, `carencia`, `suspenso`, `cancelado`. |
| `trial_ends_at` | `timestamp` | Não | `+14 dias` | Data/hora de término do período de avaliação gratuita. |
| `plano_id` | `bigint` (FK) | Não | `planos.id` | Referência para o plano associado à agremiação. |

### 2.2 `users` (`App\Models\User`)
Contas de acesso autenticáveis via Sanctum ou Google OAuth.

| Coluna | Tipo | Obrigatório | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `uuid` (PK) | Sim | UUID v4 | Identificador único do usuário. |
| `time_id` | `uuid` (FK) | Não | `times.id` | Agremiação à qual o usuário pertence (`null` permitido para `root`). |
| `name` | `string(255)` | Sim | - | Nome completo do usuário. |
| `email` | `string(255)` | Sim (Unique) | - | Endereço de e-mail de login. |
| `phone` | `string(30)` | Não | `null` | Telefone celular / WhatsApp para login alternativo. |
| `password` | `string` | Sim | Bcrypt Hash | Senha criptografada. |
| `role` | `string(30)` | Sim | `'atleta'` | Papel RBAC (`root`, `gestor`, `geral`, `tecnico`, `financeiro`, `almoxarifado`, `atleta`). |
| `google_id` | `string` | Não | `null` | Identificador `sub` da conta Google (GIS). |
| `avatar_url` | `string` | Não | `null` | URL da foto de perfil do usuário. |

### 2.3 `atletas` (`App\Models\Atleta`)
Jogadores do elenco vinculados a uma agremiação.

| Coluna | Tipo | Obrigatório | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `uuid` (PK) | Sim | UUID v4 | Identificador único do atleta. |
| `time_id` | `uuid` (FK) | Sim | `times.id` | Agremiação do atleta. |
| `user_id` | `uuid` (FK) | Não | `null` | Conta de usuário vinculada ao atleta (1:1 opcional). |
| `nome` | `string(100)` | Sim | - | Nome completo do jogador. |
| `apelido` | `string(50)` | Sim | - | Apelido exibido na prancheta e lista de presença. |
| `numero_camisa` | `integer` | Sim | 1..99 | Número da camisa (único por `time_id`). |
| `posicao_principal` | `string(10)` | Sim | - | Sigla da posição principal (`GOL`, `ZAG`, `LAT`, `VOL`, `MEI`, `ATA`). |
| `posicao_secundaria` | `string(10)` | Não | `null` | Sigla da posição secundária. |
| `tipo_vinculo` | `string(20)` | Sim | `'mensalista'` | `mensalista` ou `convidado`. |
| `numero_calcado` | `integer` | Não | `null` | Numeração do calçado/chuteira (25 a 50). |
| `ativo` | `boolean` | Sim | `true` | Indica se o atleta está ativo para convocações. |

### 2.4 `locais` (`App\Models\Local`) e `adversarios` (`App\Models\Adversario`)
Cadastros auxiliares de arenas esportivas e equipes rivais.

| Entidade | Campos Principais |
|---|---|
| `Local` (`locais`) | `id` (UUID PK), `time_id` (FK), `nome`, `endereco`, `maps_url`, `tipo_piso` (`grama_natural`, `grama_sintetica`, `terra`, `quadra`), `observacoes`, `ativo` (`boolean`). |
| `Adversario` (`adversarios`) | `id` (UUID PK), `time_id` (FK), `nome`, `responsavel_nome`, `responsavel_telefone`, `cor_uniforme_principal`, `escudo_url`, `observacoes`, `ativo` (`boolean`). |

### 2.5 `partidas` (`App\Models\Partida`)
Evento de jogo agendado para uma agremiação.

| Coluna | Tipo | Obrigatório | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `uuid` (PK) | Sim | UUID v4 | Identificador único da partida. |
| `time_id` | `uuid` (FK) | Sim | `times.id` | Agremiação mandante. |
| `local_id` | `uuid` (FK) | Não | `locais.id` | Referência ao local cadastrado. |
| `adversario_id` | `uuid` (FK) | Não | `adversarios.id` | Referência ao adversário cadastrado. |
| `adversario` | `string(100)` | Sim | - | Nome do adversário (sincronizado com `Adversario.nome`). |
| `data_partida` | `date` | Sim | - | Data do confronto (`YYYY-MM-DD`). |
| `horario_inicio` | `time` | Sim | - | Horário do apito inicial ($T-0$). |
| `local_nome` | `string(150)` | Sim | - | Nome da arena/campo. |
| `local_endereco` | `string(255)` | Não | `null` | Endereço físico completo. |
| `local_maps_url` | `string` | Não | `null` | Link direto para Google Maps. |
| `cor_uniforme` | `string(100)` | Sim | - | Descrição do fardamento escalado para o jogo. |
| `limite_confirmados` | `integer` | Sim | `22` | Teto de atletas confirmados antes de ativar a fila de espera. |
| `valor_cota_centavos` | `integer` | Sim | `2500` | Valor individual da vaquinha em centavos (ex: `2500` = R$ 25,00). |
| `meta_arrecadacao_centavos` | `integer` | Sim | `30000` | Meta de arbitragem/custos em centavos (ex: `30000` = R$ 300,00). |
| `chave_pix_cobranca` | `string` | Não | `null` | Chave PIX do Tesoureiro do Dia. |
| `status` | `string(20)` | Sim | `'agendada'` | `agendada`, `em_andamento`, `encerrada`, `cancelada`. |

### 2.6 Entidades Operacionais da Partida

| Tabela / Model | Campos e Chaves |
|---|---|
| `confirmacoes_presenca` (`ConfirmacaoPresenca`) | `id` (UUID PK), `partida_id` (FK), `atleta_id` (FK), `status` (`confirmado`, `ausente`, `duvida`, `lista_espera`), `ordem_fila_espera` (`int?`), `chegou_vestiario_em` (`datetime?`), `atrasado_prelecao_t35` (`bool`), `respondido_em` (`datetime`). |
| `posicoes_campo` (`PosicaoCampo`) | `id` (int PK, 1..11), `codigo` (`GOL`, `LD`, `ZAG_D`, `ZAG_E`, `LE`, `VOL`, `MC_D`, `MC_E`, `PD`, `PE`, `CA`), `nome`, `ordem_exibicao`. |
| `partida_titulares` (`PartidaTitular`) | `id` (UUID PK), `partida_id` (FK), `atleta_id` (FK), `posicao_campo_id` (FK), `escalado_em` (`datetime`). |
| `vaquinha_lancamentos` (`VaquinhaLancamento`) | `id` (UUID PK), `partida_id` (FK), `atleta_id` (FK), `tesoureiro_id` (FK `users.id`), `valor_devido_centavos` (`int`), `status` (`pendente`, `pago`), `metodo_pagamento` (`pix`, `dinheiro`), `pago_em` (`datetime?`). |
| `caixa_movimentacoes` (`CaixaMovimentacao`) | `id` (UUID PK), `time_id` (FK), `partida_id` (FK nullable), `responsavel_id` (FK `users.id`), `tipo` (`entrada`, `saida`, `credito_excedente_partida`), `valor_centavos` (`int`), `descricao`, `data_movimentacao`. |
| `itens_almoxarifado` (`ItemAlmoxarifado`) | `id` (UUID PK), `time_id` (FK), `nome`, `categoria`, `tipo_uniforme` (`camisa`, `calcao`, `meiao`, null), `quantidade_total` (`int`), `tamanho` (`P`, `M`, `G`, `GG`, `XG`, `Único`), `cor`, `numero`, `estado_conservacao` (`novo`, `bom`, `regular`, `desgastado`), `observacoes`, `ativo` (`bool`). |
| `conferencias_malas` (`ConferenciaMala`) | `id` (UUID PK), `partida_id` (FK unique), `custodiante_id` (FK `atletas.id`), `camisas_recolhidas` (`int`), `todas_camisas_desviradas` (`bool`), `bolas_recolhidas` (`int`), `kit_cones_recolhido` (`bool`), `mala_trancada_no_carro` (`bool`), `resenha_liberada` (`bool`), `liberada_em` (`datetime?`). |
| `scouts_partida` (`ScoutPartida`) | `id` (UUID PK), `partida_id` (FK), `atleta_id` (FK), `gols` (`int`), `assistencias` (`int`), `cartoes_amarelos` (`int`), `cartoes_vermelhos` (`int`), `gols_sofridos_goleiro` (`int`), `minutos_jogados` (`int`), `foi_mvp` (`bool`). |

### 2.7 Entidades SaaS Whitelabel, Billing e Comercial

| Tabela / Model | Campos e Chaves |
|---|---|
| `planos` (`Plano`) | `id` (bigint PK), `slug` (`amador`, `campeao`, `liga`), `nome`, `descricao`, `preco_mensal_centavos`, `preco_anual_centavos`, `max_elencos`, `max_atletas`, `recursos` (`json`), `ativo` (`bool`). |
| `assinaturas` (`Assinatura`) | `id` (UUID PK), `time_id` (FK), `plano_id` (FK), `ciclo` (`mensal`, `anual`), `status` (`ativa`, `carencia`, `suspensa`, `cancelada`), `valor_centavos`, `forma_pagamento_preferida`, `data_inicio`, `data_proxima_cobranca`, `data_cancelamento`. |
| `faturas_cobranca` (`FaturaCobranca`) | `id` (UUID PK), `time_id` (FK), `assinatura_id` (FK nullable), `valor_centavos`, `status` (`pendente`, `paga`, `vencida`, `cancelada`), `metodo_pagamento` (`pix`, `cartao_credito`), `pix_copia_cola`, `pix_qrcode`, `transacao_provedor_id`, `data_vencimento`, `data_pagamento`, `webhook_payload` (`json`). |
| `webhook_events` (`WebhookEvent`) | `id` (bigint PK), `event_id` (`string` unique), `provedor`, `tipo_evento`, `processado` (`bool`), `payload` (`json`). |
| `impersonation_logs` (`ImpersonationLog`) | `id` (bigint PK), `root_user_id` (FK `users.id`), `time_id` (FK `times.id`), `action` (`start`, `stop`), `ip_address`, `user_agent`, `created_at`. |
| `investor_leads` (`InvestorLead`) | `id` (bigint PK), `nome`, `email`, `telefone`, `tipo_investidor` (`anjo`, `fundo_vc`, `arena_liga`, `outro`), `ticket_estimado`, `mensagem`, `origem` (`landing_page`), `ip_address`, `status` (`novo`, `em_contato`, `qualificado`, `arquivado`). |

---

## 3. Persistência Local de Cliente (`localStorage`)

| Chave | Tipo / Valores | Padrão | Origem | Confiança |
|---|---|---|---|---|
| `naprancheta_m3_theme` | `'dark' \| 'light'` | `'dark'` | `src/contexts/ThemeContext.tsx:16-39` | 🟢 |
| `naprancheta_protocolo_expanded` | `'true' \| 'false'` | `'true'` | `src/components/VestiarioTimeline.tsx:17-34` | 🟢 |

---

> **Fonte original:** `_reversa_sdd/deployment.md`

# Infraestrutura e Deployment — Na Prancheta

> Gerado pelo **Reversa Arquiteto** em 05/11/2026  
> Fontes: `Dockerfile`, `backend/Dockerfile`, `backend/docker/entrypoint.sh`, `docker-compose.yml`, `docker-compose.prod.yml` e `deploy/coolify-setup-guide.md`

---

## 1. Topologia de Produção (VPS + Coolify + Docker Compose)

```mermaid
flowchart TB
    Internet(["Usuários & Gateways de Pagamento (HTTPS 443)"])
    DNS["DNS (Cloudflare / Registro.br)\napp.dominio -> VPS IP\napi.dominio -> VPS IP"]
    Internet --> DNS --> CoolifyProxy

    subgraph VPS["Servidor Linux VPS (Ubuntu 24.04 LTS — 2+ vCPU / 4GB RAM)"]
        CoolifyProxy["Coolify / Traefik Proxy\nTerminação SSL Let's Encrypt"]

        subgraph DockerNet["Rede Bridge: na_prancheta_net"]
            WebProd["na_prancheta_web_prod\n(Dockerfile multi-stage: Node 22 build -> Nginx Alpine)\nPorta interna 80 / host WEB_PORT:3000"]
            ApiProd["na_prancheta_api_prod\n(backend/Dockerfile: PHP 8.2-FPM + Nginx + Supervisord)\nPorta interna 80 / host API_PORT:8001"]
            DbProd[("na_prancheta_db_prod\n(postgres:16-alpine)\nHealthcheck pg_isready 5s")]
        end

        VolDb[("Volume: postgres_data")]
        VolStorage[("Volume: backend_storage")]
    end

    CoolifyProxy -->|"app.*"| WebProd
    CoolifyProxy -->|"api.*"| ApiProd
    ApiProd -->|"pgsql :5432"| DbProd
    DbProd --- VolDb
    ApiProd --- VolStorage
```

---

## 2. Pipeline de Inicialização do Container Backend (`backend/docker/entrypoint.sh`)

1. **Blindagem de Variáveis de Ambiente**:
   - Neutraliza `REDIS_HOST="127.0.0.1"` e `REDIS_URL=""` e converte `CACHE_STORE`, `SESSION_DRIVER` e `QUEUE_CONNECTION` para `database` quando definidos como `redis` ou vazios, prevenindo falhas de boot por injeção automática do host `coolify-redis`.
2. **Permissões e Descoberta de Pacotes**:
   - Ajusta `chown www-data:www-data` em `storage` e `bootstrap/cache`, limpa manifests cacheados e executa `php artisan package:discover` (com `laravel/pail` listado em `dont-discover` no `composer.json` para não quebrar produção).
3. **Otimização de Produção (`APP_ENV=production`)**:
   - Executa `config:cache`, `route:cache` e `view:cache`.
4. **Migrations com Retry e Auto-Seed Idempotente**:
   - Tenta `php artisan migrate --force` por até 15 ciclos (intervalo de 2s) aguardando o PostgreSQL.
   - Se `Partida::count() == 0`, executa `LegacyInitialDataSeeder`.
   - Se `Plano::count() == 0`, executa `PlanosSeeder` (garantindo planos Amador, Campeão e Liga disponíveis no primeiro boot).
5. **Execução**: Entrega o PID 1 ao `supervisord` coordenando `php-fpm` e `nginx`.

---

## 3. Segurança de Transporte e PWA

- **Prevenção contra Mixed Content**: Diretiva `Content-Security-Policy: upgrade-insecure-requests` aplicada e upgrade automático de `API_BASE_URL` para `https://` quando a SPA roda sob HTTPS (`src/services/api.ts`).
- **Desenvolvimento Local Unificado**: O script `./start.sh` (`npm start`) valida extensões PHP/SQLite, sobe `php artisan serve` na porta `8000` e `vite` na porta `3000` com proxy `/api`.

---

> **Fonte original:** `_reversa_sdd/inventory.md`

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

---

> **Fonte original:** `_reversa_sdd/dependencies.md`

# Dependências do Sistema — Na Prancheta

> Gerado pelo **Reversa Scout** em 06/12/2026 (Re-extração pós-M3; fontes externas atualizadas para Google Fonts `Outfit` + `Roboto`)  
> Origem: `package.json` (Frontend), `index.html` (Fontes/GIS) e `backend/composer.json` (Backend)

---

## 1. Visão Geral

- **Gerenciadores de Pacotes**: `npm` (Frontend) e `composer` (Backend PHP)
- **Ambientes de Execução**:
  - **Frontend**: Node.js 22+ (build) + Navegador Web Moderno / PWA (Service Worker Workbox)
  - **Backend**: PHP `^8.2` + Laravel `^11.31` (API REST + SQLite/PostgreSQL)
- **Containers & Orquestração**: Docker (`Dockerfile`, `backend/Dockerfile`, `docker-compose.yml`, `docker-compose.prod.yml`)

---

## 2. Dependências do Frontend (`package.json`)

### 2.1 Produção (`dependencies`)

| Pacote | Versão Declarada | Finalidade / Papel no Sistema |
|---|---|---|
| `react` | `^19.0.1` | Biblioteca principal de interface reativa e gerenciamento de componentes. |
| `react-dom` | `^19.0.1` | Renderizador DOM do React 19 montado em `#root`. |
| `vite` | `^6.2.3` | Bundler ESM e servidor de desenvolvimento com proxy `/api` para o backend Laravel (`:8000`). |
| `@tailwindcss/vite` | `^4.1.14` | Plugin oficial de compilação nativa do Tailwind CSS v4 no Vite. |
| `@vitejs/plugin-react` | `^5.0.4` | Suporte a JSX/TSX e Fast Refresh para React 19. |
| `lucide-react` | `^0.546.0` | Biblioteca de ícones vetoriais utilizada em todas as telas, modais e barras de navegação. |
| `motion` | `^12.23.24` | Animações fluidas e transições de estado (Bottom Sheets, modais, banners e timelines). |
| `@google/genai` | `^2.4.0` | SDK oficial do Google Gemini para recursos generativos de apoio tático. |
| `express` | `^4.21.2` | Servidor HTTP Node utilitário disponível para empacotamento standalone. |
| `dotenv` | `^17.2.3` | Leitura de variáveis de ambiente `.env`. |

### 2.2 Desenvolvimento e PWA (`devDependencies`)

| Pacote | Versão Declarada | Finalidade |
|---|---|---|
| `typescript` | `~5.8.2` | Compilador e verificador estático de tipos (`tsc --noEmit`). |
| `vite-plugin-pwa` | `^1.3.0` | Geração automática de Web App Manifest e Service Worker Workbox para funcionamento PWA instalável. |
| `workbox-window` | `^7.4.1` | Comunicação cliente-Service Worker para detecção de modo offline e atualização do app (`usePwa.ts`). |
| `tailwindcss` | `^4.1.14` | Motor CSS utilitário Tailwind v4. |
| `autoprefixer` | `^10.4.21` | Prefixos de compatibilidade CSS entre navegadores. |
| `esbuild` | `^0.25.0` | Transpilador e minificador de alta performance usado pelo Vite. |
| `tsx` | `^4.21.0` | Executor de arquivos TypeScript em Node.js. |
| `@types/node` | `^22.14.0` | Definições de tipos do Node.js. |
| `@types/express` | `^4.17.21` | Definições de tipos do Express. |

---

## 3. Dependências do Backend (`backend/composer.json`)

### 3.1 Produção (`require`)

| Pacote | Versão Declarada | Finalidade / Papel no Sistema |
|---|---|---|
| `php` | `^8.2` | Runtime da API backend com tipagem forte, enums e atributos. |
| `laravel/framework` | `^11.31` | Framework backend principal (Eloquent ORM, Routing, Migrations, Middleware, Validation, Throttle). |
| `laravel/sanctum` | `^4.0` | Autenticação via Bearer Tokens (`personal_access_tokens`) com suporte a abilities e personificação ROOT. |
| `dedoc/scramble` | `^0.13.46` | Geração automática de especificação OpenAPI 3.1.0 e documentação interativa em `/docs/api` e `/docs/api.json`. |
| `laravel/tinker` | `^2.9` | REPL interativo para inspeção do domínio e banco de dados. |

### 3.2 Desenvolvimento e Testes (`require-dev`)

| Pacote | Versão Declarada | Finalidade |
|---|---|---|
| `phpunit/phpunit` | `^11.0.1` | Executor da suíte de 82 testes automatizados de integração e unidade (`php artisan test`). |
| `fakerphp/faker` | `^1.23` | Geração de dados sintéticos para factories e testes. |
| `laravel/pint` | `^1.13` | Formatador de código PHP segundo PSR-12 / preset Laravel. |
| `laravel/pail` | `^1.1` | Visualizador de logs em tempo real via CLI. |
| `laravel/sail` | `^1.26` | Ambiente Docker de desenvolvimento para Laravel. |
| `mockery/mockery` | `^1.6` | Biblioteca de dublês de teste e mocks. |
| `nunomaduro/collision` | `^8.1` | Relatórios detalhados de erros no console e em execuções do PHPUnit. |

---

## 4. Scripts de Automação

### 4.1 Scripts Frontend (`package.json`)

| Comando | Script Executado | Descrição |
|---|---|---|
| `npm start` / `npm run dev:all` | `./start.sh` | Inicializa simultaneamente o servidor Laravel (`:8000`) e o Vite (`:3000`). |
| `npm run dev` | `vite --port=3000 --host=0.0.0.0` | Inicia o servidor de desenvolvimento do frontend React + proxy `/api`. |
| `npm run build` | `vite build` | Gera o bundle otimizado de produção e Service Worker PWA em `dist/`. |
| `npm run preview` | `vite preview` | Serve localmente o bundle compilado em `dist/`. |
| `npm run lint` | `tsc --noEmit` | Executa checagem estática de tipos TypeScript em todo o projeto. |

### 4.2 Scripts Backend (`backend/composer.json` & `artisan`)

| Comando | Descrição |
|---|---|
| `php artisan serve` | Inicia o servidor HTTP da API REST na porta `8000`. |
| `php artisan migrate --seed` | Executa as 23 migrações e popula o banco com `DatabaseSeeder` / `PlanosSeeder`. |
| `php artisan test` | Executa a suíte completa do PHPUnit (82 testes / 425 asserções). |
| `php artisan scramble:export` | Exporta a especificação OpenAPI 3.1.0 para `backend/api.json`. |

---

> **Fonte original:** `_reversa_sdd/code-analysis.md`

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

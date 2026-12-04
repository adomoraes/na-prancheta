# Design — Landing Page, Investidores & PWA (`landing-investidores-pwa`)

> Descreve COMO a vitrine comercial, a persistência de leads e o Service Worker Workbox são estruturados.

## Fluxo Principal

1. O visitante acessa `/` e navega por `LandingPage.tsx` (Hero, Problem/Solution, Feature Showcase, Market Thesis, Business Model, ROI Calculator, Social Proof, Footer) 🟢 CONFIRMADO (`src/components/landing/`).
2. Ao submeter o `LandingLeadModal.tsx`, a SPA envia `POST /api/leads/investor`; o `InvestorLeadController::store` valida os dados, registra `origem = 'landing_page'` e retorna `201` 🟢 CONFIRMADO (`InvestorLeadController.php:15-48`).
3. Em paralelo, o plugin `VitePWA` gera o Service Worker Workbox (`registerType: 'prompt'`) e `usePwa` + `PwaPrompt.tsx` monitoram `isOnline`, `needRefresh` e eventos de instalação 🟢 CONFIRMADO (`vite.config.ts:12-96`, `PwaPrompt.tsx:10-90`).

```mermaid
flowchart TD
    V[Visitante / Investidor] --> LP[LandingPage.tsx]
    LP -->|Lead Modal| API["POST /api/leads/investor (throttle:10,1)"]
    API --> DB[(investor_leads)]
    LP -->|Acessar Demo| APP[SPA Operacional]
    APP --> SW[Service Worker Workbox]
    SW -->|Online| NET[API Laravel]
    SW -->|Offline / Timeout 3s| CACHE[api-partidas-cache]
```

## Componentes e Responsabilidades

| Componente | Arquivo | Responsabilidade | Confiança |
|------------|---------|------------------|-----------|
| `InvestorLeadController` | `backend/app/Http/Controllers/Api/InvestorLeadController.php` | `store` (público) e `index` (admin paginado) | 🟢 |
| `LandingPage` + seções | `src/components/landing/*.tsx` | Vitrine institucional, ROI e modal de lead | 🟢 |
| `PwaPrompt` | `src/components/PwaPrompt.tsx` | Barra offline/online, banner de instalação e toast de update SW | 🟢 |
| `VitePWA` | `vite.config.ts` | Manifest PWA e estratégias de cache Workbox | 🟢 |


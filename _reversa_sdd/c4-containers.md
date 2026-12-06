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

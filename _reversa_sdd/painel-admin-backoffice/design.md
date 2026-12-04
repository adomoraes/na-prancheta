# Design — Painel Administrativo Backoffice (`painel-admin-backoffice`)

> Descreve COMO o backoffice ROOT estrutura seus endpoints, transações e interface isolada.

## Fluxo Principal

1. Na SPA, apenas usuários com papel `root` visualizam o acesso ao `AdminDashboard.tsx` (isolado em modo administrativo) 🟢 CONFIRMADO (`AdminDashboard.tsx`).
2. Cada aba do painel consome o grupo REST `/api/admin/*` autenticado com Bearer token Sanctum e protegido pelo middleware `role:root` 🟢 CONFIRMADO (`backend/routes/api.php:90-146`).
3. Operações sensíveis (exclusão de usuário, upsert de scout com exclusividade de MVP, impersonation) executam dentro de `DB::transaction` ou registram auditoria em `ImpersonationLog` 🟢 CONFIRMADO (`AdminController.php:140-145, 761-787, 861-867`).

```mermaid
flowchart LR
    U[Usuário ROOT] -->|Bearer Token| MW[auth:sanctum + role:root]
    MW -->|401/403 se inválido| ERR[Bloqueio]
    MW -->|OK| AC[AdminController]
    AC --> U1[Users / Atletas]
    AC --> U2[Partidas / Locais / Adversários]
    AC --> U3[Caixa / Patrimônio / Scouts]
    AC --> U4[Times / ImpersonationLog]
    MW -->|OK| ILC[InvestorLeadController::index]
```

## Componentes e Responsabilidades

| Componente | Arquivo | Responsabilidade | Confiança |
|------------|---------|------------------|-----------|
| `AdminController` | `backend/app/Http/Controllers/Api/AdminController.php` | 36 métodos de CRUD, ranking, listagem de times e impersonation | 🟢 |
| `InvestorLeadController` | `backend/app/Http/Controllers/Api/InvestorLeadController.php` | Listagem administrativa de leads captados na landing (`index`) | 🟢 |
| `AdminDashboard` | `src/components/admin/AdminDashboard.tsx` | Interface única com abas para os módulos do backoffice | 🟢 |

## Integrações e Dependências
- **Carbon:** cálculo de `horario_chegada_t70` e `horario_prelecao_t35` em `storePartida` (`AdminController.php:272-275`) 🟢 CONFIRMADO.
- **ImpersonationLog & Sanctum:** emissão de token `impersonate-{time_id}` com escopo `['*']` (`AdminController.php:861-870`) 🟢 CONFIRMADO.


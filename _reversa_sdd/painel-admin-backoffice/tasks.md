# Tasks — Painel Administrativo Backoffice (`painel-admin-backoffice`)

> Tarefas implementadas no sistema legado com rastreabilidade ao código-fonte.

## Lista de Tarefas

- [x] **T-PA-01**: Proteger rotas `/api/admin/*` com `auth:sanctum` e `role:root` (`backend/routes/api.php:90-146`)
  - Critério de pronto: Rejeitar anônimos com `401` e papéis não-`root` (inclusive `geral`) com `403`.
  - Confiança: 🟢 CONFIRMADO

- [x] **T-PA-02**: Implementar CRUD de Usuários, reset de senha com revogação de tokens e bloqueio de auto-exclusão (`backend/app/Http/Controllers/Api/AdminController.php:28-150`)
  - Critério de pronto: Validar payload, revogar tokens no reset e desvincular `Atleta.user_id` ao excluir usuário.
  - Confiança: 🟢 CONFIRMADO

- [x] **T-PA-03**: Implementar CRUD de Atletas, Partidas (T-70/T-35), Locais e Adversários (`backend/app/Http/Controllers/Api/AdminController.php:156-690`)
  - Critério de pronto: Soft delete de atletas/locais/adversários e cálculo automático de T-70 e T-35 na criação de partida.
  - Confiança: 🟢 CONFIRMADO

- [x] **T-PA-04**: Implementar gestão de Caixa Geral, Patrimônio, Scouts/Leaderboard e Leads (`backend/app/Http/Controllers/Api/AdminController.php:352-509, 693-835`, `InvestorLeadController.php`)
  - Critério de pronto: CRUD completo com garantia de MVP único por partida e consulta de leads de investidores.
  - Confiança: 🟢 CONFIRMADO

- [x] **T-PA-05**: Implementar `indexTimes`, `impersonate` e `stopImpersonate` com `ImpersonationLog` e UI `AdminDashboard.tsx` (`AdminController.php:836-906`, `src/components/admin/AdminDashboard.tsx`)
  - Critério de pronto: Registrar trilha de auditoria e emitir token de suporte para o `time_id` selecionado.
  - Confiança: 🟢 CONFIRMADO


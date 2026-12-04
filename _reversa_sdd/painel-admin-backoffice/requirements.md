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


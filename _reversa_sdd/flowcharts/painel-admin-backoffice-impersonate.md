# Fluxograma por Função — `AdminController::impersonate`

> Personificação de Agremiação para Suporte Técnico com Auditoria (`backend/app/Http/Controllers/Api/AdminController.php`)

```mermaid
flowchart TD
    Start(["POST /api/auth/impersonate { time_id }"]) --> CheckRoot{"$user && $user->isRoot()?"}
    CheckRoot -- "Não" --> Forbidden(["Retorna HTTP 403 Acesso negado"])
    CheckRoot -- "Sim" --> ValidateTime["Valida time_id existente na tabela times"]
    ValidateTime --> AuditLog["Grava ImpersonationLog (action='start', root_user_id, time_id, ip, user_agent)"]
    AuditLog --> IssueToken["Emite token Sanctum 'impersonate-{time_id}'"]
    IssueToken --> ReturnTenant["Retorna token + dados de branding do tenant"]
    ReturnTenant --> FrontendBanner(["Frontend aplica CSS vars do clube e exibe ImpersonationBanner fixo"])
```


# Fluxograma por Função — `CheckRole::handle` & `User::hasRole`

> Algoritmo de autorização hierárquica por papéis no Backend Laravel 11 (`backend/app/Http/Middleware/CheckRole.php` e `backend/app/Models/User.php`)

```mermaid
flowchart TD
    Req(["Requisição HTTP em rota protegida por role:..."]) --> GetUser["Obtém $request->user('sanctum')"]
    GetUser --> HasUser{"Usuário autenticado?"}
    HasUser -- "Não" --> Ret401(["Retorna HTTP 401 Unauthenticated"])
    HasUser -- "Sim" --> NormalizeRole["Normaliza role: 'admin' -> 'geral', 'tesoureiro' -> 'financeiro'"]
    NormalizeRole --> IsRoot{"$user->role === 'root'?"}
    IsRoot -- "Sim" --> Allow(["Autoriza requisição ($next)"])
    IsRoot -- "Não" --> IsGeral{"$user->role === 'geral'?"}
    IsGeral -- "Sim" --> RequiresRootOnly{"Rota exige exclusivamente 'root'?"}
    RequiresRootOnly -- "Sim" --> Ret403(["Retorna HTTP 403 Acesso restrito"])
    RequiresRootOnly -- "Não" --> Allow
    IsGeral -- "Não" --> InRoles{"$user->role está em $roles?"}
    InRoles -- "Sim" --> Allow
    InRoles -- "Não" --> Ret403
```


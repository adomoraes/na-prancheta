# Fluxograma — Módulo `autenticacao-rbac`

> Fluxo de Autenticação Multi-Provedor (Sanctum, Google GIS, Dev Login) e Guardas RBAC

```mermaid
flowchart TD
    Start(["Usuário acessa aba restrita ou clica em Entrar"]) --> CheckAuth{"Possui token Sanctum válido?"}
    CheckAuth -- "Não" --> OpenModal["Exibe LoginModal.tsx ou AcessoRestrito.tsx"]
    OpenModal --> ChooseMethod{"Método escolhido"}
    ChooseMethod -- "Credenciais" --> PostLogin["POST /api/auth/login (email/phone + password)"]
    ChooseMethod -- "Google OAuth" --> PostGoogle["POST /api/auth/google (id_token GIS)"]
    ChooseMethod -- "Dev Profile" --> PostDev["POST /api/auth/dev-login (role)"]

    PostLogin --> ValidateHash{"Hash::check válido?"}
    ValidateHash -- "Não" --> Err401["Retorna HTTP 401 Credenciais inválidas"]
    ValidateHash -- "Sim" --> IssueToken["Emite Personal Access Token Sanctum"]

    PostGoogle --> VerifyGIS["Valida id_token em oauth2.googleapis.com/tokeninfo"]
    VerifyGIS --> UpsertUser["Localiza/Cria User + Vincula Atleta homônimo"]
    UpsertUser --> IssueToken

    PostDev --> IssueToken

    IssueToken --> HydrateCtx["Salva na_prancheta_token e naprancheta_user no LocalStorage"]
    HydrateCtx --> CheckRole["Avalia canAccessTab(tab) e Middleware CheckRole"]
    CheckAuth -- "Sim" --> CheckRole
    CheckRole --> Allowed{"Possui role exigida?"}
    Allowed -- "Sim" --> RenderModule(["Libera visualização e mutações na API"])
    Allowed -- "Não" --> Deny403(["Retorna HTTP 403 / Exibe AcessoRestrito"])
```


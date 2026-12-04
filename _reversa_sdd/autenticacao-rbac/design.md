# Design — Autenticação & RBAC (`autenticacao-rbac`)

> Descreve COMO a unit implementa autenticação multi-provedor, emissão de tokens Sanctum e avaliação de papéis RBAC.

## Fluxo Principal

1. O usuário abre `LoginModal.tsx` e escolhe entre credenciais (`login` + `password`), botão Google GIS ou perfil de demonstração (`dev-login`) 🟢 CONFIRMADO (`LoginModal.tsx:1-90`).
2. O backend valida a credencial em `AuthController`, resolve ou provisiona o registro em `users` (carregando `atleta` via `with('atleta')`) e emite um `plainTextToken` Sanctum 🟢 CONFIRMADO (`AuthController.php:44-57, 158-164`).
3. Nas requisições autenticadas seguintes, `auth:sanctum` resolve `$request->user()` e o middleware `CheckRole` (`role:...`) verifica `$user->hasRole($roles)` 🟢 CONFIRMADO (`CheckRole.php:17-36`).
4. No frontend, `AuthContext` mantém `user` e `activeRole`; abas protegidas renderizam `AcessoRestrito.tsx` quando o papel ativo não atende ao módulo 🟢 CONFIRMADO (`AcessoRestrito.tsx:22-82`).

```mermaid
sequenceDiagram
    participant U as Usuário (SPA)
    participant API as AuthController
    participant G as Google TokenInfo
    participant DB as users / personal_access_tokens

    U->>API: POST /api/auth/google {credential}
    alt prefixo demo-google-token:
        API-->>API: Monta perfil simulado local
    else ID Token Google real
        API->>G: GET /tokeninfo?id_token=... (timeout 8s)
        G-->>API: 200 {sub, email, name, picture}
    end
    API->>DB: Busca por google_id/email ou cria User + vincula Atleta
    API->>DB: createToken('auth_token')
    API-->>U: 200 {token, user}
```

## Componentes e Responsabilidades

| Componente | Arquivo | Responsabilidade | Confiança |
|------------|---------|------------------|-----------|
| `AuthController` | `backend/app/Http/Controllers/Api/AuthController.php` | `login`, `loginGoogle`, `devLogin`, `me`, `logout` e `formatUserData` | 🟢 |
| `CheckRole` | `backend/app/Http/Middleware/CheckRole.php` | Guard de RBAC retornando `401` (sem usuário) ou `403` (papel inválido) | 🟢 |
| `User` | `backend/app/Models/User.php` | Accessor de papel canônico e `hasRole()` com hierarquia `root` / `geral` | 🟢 |
| `LoginModal` | `src/components/auth/LoginModal.tsx` | UI de login clássico, Google GIS e perfis demo | 🟢 |
| `AcessoRestrito` | `src/components/AcessoRestrito.tsx` | Tela de bloqueio RBAC com botão para login/troca de conta | 🟢 |

## Integrações e Dependências
- **Laravel Sanctum (`HasApiTokens`):** persistência de tokens pessoais em `personal_access_tokens` 🟢 CONFIRMADO (`User.php:10, 14`).
- **Google OAuth2 TokenInfo:** chamada síncrona `Http::timeout(8)->get('https://oauth2.googleapis.com/tokeninfo', ...)` 🟢 CONFIRMADO (`AuthController.php:85-87`).
- **Impersonation (`AdminController`):** rotas `/api/auth/impersonate` e `/api/auth/stop-impersonate` agrupadas sob `/api/auth` com `auth:sanctum` 🟢 CONFIRMADO (`backend/routes/api.php:35-36`).


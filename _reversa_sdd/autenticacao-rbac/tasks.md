# Tasks — Autenticação & RBAC (`autenticacao-rbac`)

> Tarefas implementadas no sistema legado com rastreabilidade direta ao código-fonte.

## Lista de Tarefas

- [x] **T-AR-01**: Implementar autenticação clássica por e-mail/telefone e senha com normalização de dígitos (`backend/app/Http/Controllers/Api/AuthController.php:19-58`)
  - Critério de pronto: Aceitar `login`/`email`/`phone`, validar `Hash::check` e retornar `{token, user}`.
  - Confiança: 🟢 CONFIRMADO

- [x] **T-AR-02**: Implementar login via Google Identity Services com auto-provisionamento e vínculo de atleta (`backend/app/Http/Controllers/Api/AuthController.php:63-165`)
  - Critério de pronto: Validar `id_token` em `oauth2.googleapis.com/tokeninfo` (timeout 8s), criar usuário se inédito e retornar token Sanctum.
  - Confiança: 🟢 CONFIRMADO

- [x] **T-AR-03**: Implementar `devLogin`, `me` e `logout` com revogação de token atual (`backend/app/Http/Controllers/Api/AuthController.php:170-233`)
  - Critério de pronto: Comutar perfis de desenvolvimento, retornar usuário atual com `atleta` e deletar `currentAccessToken()` no logout.
  - Confiança: 🟢 CONFIRMADO

- [x] **T-AR-04**: Implementar hierarquia RBAC no modelo `User` e middleware `CheckRole` (`backend/app/Models/User.php:57-89`, `backend/app/Http/Middleware/CheckRole.php:17-37`)
  - Critério de pronto: Mapear `admin→geral` e `tesoureiro→financeiro`, liberar `root` em tudo, bloquear `geral` em `role:root` e retornar `401`/`403`.
  - Confiança: 🟢 CONFIRMADO

- [x] **T-AR-05**: Construir `LoginModal` e tela `AcessoRestrito` na SPA (`src/components/auth/LoginModal.tsx`, `src/components/AcessoRestrito.tsx`)
  - Critério de pronto: Exibir login por credenciais, botão Google GIS, troca rápida de perfil e feedback de permissão insuficiente.
  - Confiança: 🟢 CONFIRMADO


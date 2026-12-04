# Autenticação & RBAC, Contratos Externos (HTTP & RBAC)

> Contratos operacionais expostos pela unit `autenticacao-rbac` (`backend/routes/api.php:26-38`).

## Visão Geral dos Contratos

| Tipo | Identificador | Autenticação / Papel | Direção | Confiança |
|------|---------------|----------------------|---------|-----------|
| HTTP REST | `POST /api/auth/login` | Pública | `{login\|email\|phone, password}` → `{token, user}` | 🟢 CONFIRMADO |
| HTTP REST | `POST /api/auth/google` | Pública | `{credential}` → `{token, user}` | 🟢 CONFIRMADO |
| HTTP REST | `POST /api/auth/dev-login` | Pública | `{role}` → `{token, user}` | 🟢 CONFIRMADO |
| HTTP REST | `GET /api/auth/me` | `auth:sanctum` | Bearer token → `{user}` | 🟢 CONFIRMADO |
| HTTP REST | `POST /api/auth/logout` | `auth:sanctum` | Bearer token → `{message}` | 🟢 CONFIRMADO |

---

## 1. `POST /api/auth/login`

- **Body:** `password` (`required|string`) e ao menos um entre `login`, `email` ou `phone` (`nullable|string`) 🟢 CONFIRMADO (`AuthController.php:21-34`).
- **Respostas:**
  - `200 OK`: `{ "token": "<plainTextToken>", "user": { "id", "name", "email", "phone", "role", "avatar_url", "atleta": null|{...} } }`.
  - `422`: se `login`, `email` e `phone` estiverem todos ausentes.
  - `401`: se usuário não existir ou senha não conferir.

## 2. `POST /api/auth/google`

- **Body:** `credential` (`required|string`) 🟢 CONFIRMADO (`AuthController.php:65-67`).
- **Respostas:**
  - `200 OK`: `{ "token", "user" }`.
  - `401`: token inválido ou expirado no Google TokenInfo.
  - `400`: payload Google sem `email` nem `sub`.
  - `500`: exceção de rede/timeout ao consultar `oauth2.googleapis.com/tokeninfo`.

## 3. `POST /api/auth/dev-login`

- **Body:** `role` (opcional, default `'atleta'`; mapeia `'admin'→'geral'` e `'tesoureiro'→'financeiro'`) 🟢 CONFIRMADO (`AuthController.php:172-176`).
- **Resposta `200 OK`:** `{ "token", "user" }`.

## 4. `GET /api/auth/me` e `POST /api/auth/logout`

- **Headers:** `Authorization: Bearer <token>`.
- **`GET /api/auth/me` (`200 OK`):** `{ "user": { ... } }`.
- **`POST /api/auth/logout` (`200 OK`):** `{ "message": "Sessão encerrada com sucesso." }`.

## 5. Contrato Padrão de Bloqueio RBAC (`CheckRole`)

- **Sem usuário autenticado (`401`):** `{"message": "Unauthenticated."}` 🟢 CONFIRMADO (`CheckRole.php:22-26`).
- **Papel insuficiente (`403`):** `{"message": "Acesso restrito. Esta operação requer perfil de: ...", "required_roles": [...], "user_role": "..."}` 🟢 CONFIRMADO (`CheckRole.php:28-34`).


# Painel Administrativo Backoffice, Contratos Externos (HTTP & RBAC)

> Contratos REST exclusivos do backoffice ROOT (`backend/routes/api.php:89-146`). Todos exigem `Authorization: Bearer <token>` + `role:root` (`401` anônimo, `403` não-`root`).

## Mapa de Endpoints (`/api/admin/*`)

| Recurso | Endpoints | Controller::Método | Confiança |
|---------|-----------|--------------------|-----------|
| Usuários | `GET /users`, `POST /users`, `PUT /users/{id}`, `PATCH /users/{id}/password`, `DELETE /users/{id}` | `AdminController::indexUsers..deleteUser` | 🟢 CONFIRMADO |
| Atletas | `GET /atletas`, `POST /atletas`, `PUT /atletas/{id}`, `PATCH /atletas/{id}/status` | `AdminController::indexAtletas..toggleAtletaStatus` | 🟢 CONFIRMADO |
| Partidas | `GET /partidas`, `POST /partidas`, `PUT /partidas/{id}`, `PATCH /partidas/{id}/status` | `AdminController::indexPartidas..updatePartidaStatus` | 🟢 CONFIRMADO |
| Caixa Geral | `GET /caixa`, `POST /caixa` | `AdminController::indexCaixa`, `storeCaixa` | 🟢 CONFIRMADO |
| Patrimônio | `GET /patrimonio`, `POST /patrimonio`, `PUT /patrimonio/{id}`, `DELETE /patrimonio/{id}` | `AdminController::indexPatrimonio..deletePatrimonio` | 🟢 CONFIRMADO |
| Locais | `GET /locais`, `POST /locais`, `PUT /locais/{id}`, `PATCH /locais/{id}/status` | `AdminController::indexLocais..toggleLocalStatus` | 🟢 CONFIRMADO |
| Adversários | `GET /adversarios`, `POST /adversarios`, `PUT /adversarios/{id}`, `PATCH /adversarios/{id}/status` | `AdminController::indexAdversarios..toggleAdversarioStatus` | 🟢 CONFIRMADO |
| Scouts | `GET /scouts`, `GET /scouts/leaderboard`, `POST /scouts`, `PUT /scouts/{id}`, `DELETE /scouts/{id}` | `AdminController::indexScouts..deleteScout` | 🟢 CONFIRMADO |
| Leads | `GET /leads/investor` | `InvestorLeadController::index` | 🟢 CONFIRMADO |
| Whitelabel / Suporte | `GET /times`, `POST /impersonate`, `POST /stop-impersonate` | `AdminController::indexTimes..stopImpersonate` | 🟢 CONFIRMADO |

*(Nota: `POST /api/auth/impersonate` e `POST /api/auth/stop-impersonate` também existem sob `/api/auth` com `auth:sanctum`, validando `$user->isRoot()` dentro de `AdminController` — `backend/routes/api.php:35-36`, `AdminController.php:850`.)*

---

## Contratos Chave

### `POST /api/admin/partidas`
- **Campos obrigatórios:** `adversario` (`string|max:255`), `data_partida` (`date`), `horario_inicio` (`string`), `local_nome` (`string|max:255`) 🟢 CONFIRMADO (`AdminController.php:254-268`).
- **Defaults:** `limite_confirmados: 14` (`min:7|max:30`), `valor_cota_centavos: 2500`, `meta_arrecadacao_centavos: 35000`, `chave_pix_cobranca: 'pix@naprancheta.com'`, `status: 'agendada'`.
- **Resposta `201 Created`:** `{ "message": "Partida criada com sucesso.", "partida": { ... } }`.

### `POST /api/admin/impersonate`
- **Body:** `{ "time_id": "<uuid>" }` (`required|uuid|exists:times,id`) 🟢 CONFIRMADO (`AdminController.php:854-856`).
- **Resposta `200 OK`:** `{ "message", "impersonating": true, "token", "tenant": { "id", "nome", "sigla", "escudo_url", "cor_primaria", "cor_secundaria", "status" } }`.


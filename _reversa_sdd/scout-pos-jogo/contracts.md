# Scout Pós-Jogo, Contratos Externos (HTTP & RBAC)

> Contratos operacionais expostos e consumidos pela unit `scout-pos-jogo` na arquitetura full-stack React 19 + Laravel 11.

## Visão Geral dos Contratos

A unit expõe leitura pública da súmula estatística da partida (com o MVP eleito) e um endpoint autenticado, restrito a `tecnico`/`geral` (bypass `root`), para registrar estatísticas individuais por atleta com **exclusividade estrita de MVP** garantida em transação. O painel ROOT também possui CRUD e ranking de scouts, documentado na unit `painel-admin-backoffice` 🟢 CONFIRMADO (`backend/routes/api.php:66, 85, 133-137`, `ScoutController.php:15-81`).

| Tipo | Identificador | Autenticação / Papel | Direção | Confiança |
|------|---------------|----------------------|---------|-----------|
| HTTP REST | `GET /api/partidas/{id}/scouts` | Pública (sem token) | Entrada → Saída JSON (`scouts` + `mvp`) | 🟢 CONFIRMADO |
| HTTP REST | `POST /api/partidas/{id}/scouts/{atletaId}` | `auth:sanctum` + `role:tecnico,geral` (`root` incluso) | Entrada JSON parcial → Saída JSON (upsert transacional) | 🟢 CONFIRMADO |
| HTTP REST | `GET /api/partidas/{id}` | Pública (sem token) | Inclui `partida.scouts[].atleta` para hidratação do cliente | 🟢 CONFIRMADO |
| HTTP REST (ROOT) | `GET/POST/PUT/DELETE /api/admin/scouts`, `GET /api/admin/scouts/leaderboard` | `auth:sanctum` + `role:root` | Ver `painel-admin-backoffice/contracts.md` | 🟢 CONFIRMADO |

---

## 1. `GET /api/partidas/{id}/scouts`

Retorna todas as linhas de `scouts_partida` da partida com o atleta associado e destaca o primeiro registro com `foi_mvp = true` 🟢 CONFIRMADO (`ScoutController.php:15-27`).

### Parâmetros de Entrada

| Parâmetro | Local | Tipo | Obrigatório | Validação | Confiança |
|-----------|-------|------|-------------|-----------|-----------|
| `id` | Path (`partidaId`) | `string` (UUID) | Sim | `Partida::findOrFail($partidaId)` | 🟢 CONFIRMADO |

### Payload de Resposta (`200 OK`)

```json
{
  "partida_id": "33333333-3333-3333-3333-333333333333",
  "scouts": [
    {
      "id": "uuid-scout",
      "partida_id": "33333333-3333-3333-3333-333333333333",
      "atleta_id": "22222222-2222-2222-2222-222222222209",
      "gols": 2,
      "assistencias": 1,
      "cartoes_amarelos": 0,
      "cartoes_vermelhos": 0,
      "gols_sofridos_goleiro": 0,
      "minutos_jogados": 70,
      "foi_mvp": true,
      "created_at": "2026-09-20T12:30:00.000000Z",
      "updated_at": "2026-09-20T12:31:00.000000Z",
      "atleta": {
        "id": "22222222-2222-2222-2222-222222222209",
        "nome": "Rafael Souza",
        "apelido": "Rafinha",
        "numero_camisa": 9
      }
    }
  ],
  "mvp": {
    "id": "uuid-scout",
    "atleta_id": "22222222-2222-2222-2222-222222222209",
    "foi_mvp": true
  }
}
```

> `mvp` é `null` quando nenhum scout da partida possui `foi_mvp = true` 🟢 CONFIRMADO (`Collection::firstWhere`).

---

## 2. `POST /api/partidas/{id}/scouts/{atletaId}`

Cria ou atualiza parcialmente (*upsert*) a linha de estatística do atleta na partida. Apenas os campos presentes no body são sobrescritos (`$request->has(...)`). Ao eleger MVP, revoga `foi_mvp` de todos os outros atletas da mesma partida na mesma transação 🟢 CONFIRMADO (`ScoutController.php:29-81`).

### Headers e Autorização

| Header / Middleware | Regra | Resposta de Falha | Confiança |
|---------------------|-------|-------------------|-----------|
| `Authorization: Bearer <token>` | Obrigatório (`auth:sanctum`) | `401 Unauthorized` | 🟢 CONFIRMADO |
| Middleware `role:tecnico,geral` | Aceita `user.role` em `['tecnico', 'geral', 'root']` | `403 Forbidden` | 🟢 CONFIRMADO |

### Schema de Entrada (Body JSON — todos opcionais)

| Campo | Tipo | Regras Laravel | Coluna (`scouts_partida`) | Default no Banco | Confiança |
|-------|------|----------------|---------------------------|------------------|-----------|
| `gols` | `integer` | `nullable\|integer\|min:0` | `gols` | `0` | 🟢 CONFIRMADO |
| `assistencias` | `integer` | `nullable\|integer\|min:0` | `assistencias` | `0` | 🟢 CONFIRMADO |
| `cartoes_amarelos` | `integer` | `nullable\|integer\|min:0` | `cartoes_amarelos` | `0` | 🟢 CONFIRMADO |
| `cartoes_vermelhos` | `integer` | `nullable\|integer\|min:0` | `cartoes_vermelhos` | `0` | 🟢 CONFIRMADO |
| `gols_sofridos_goleiro` | `integer` | `nullable\|integer\|min:0` | `gols_sofridos_goleiro` | `0` | 🟢 CONFIRMADO |
| `minutos_jogados` | `integer` | `nullable\|integer\|min:0` | `minutos_jogados` | `0` | 🟢 CONFIRMADO |
| `foi_mvp` | `boolean` | `nullable\|boolean` | `foi_mvp` | `false` | 🟢 CONFIRMADO |

Mensagem customizada para violação de `min`: `"Valores estatísticos de súmula não podem ser negativos."` 🟢 CONFIRMADO (`ScoutController.php:41-43`).

```json
{
  "gols": 3,
  "assistencias": 0,
  "foi_mvp": true
}
```

### Payload de Resposta (`200 OK`)

```json
{
  "message": "Scout atualizado com sucesso.",
  "scout": {
    "id": "uuid-scout",
    "partida_id": "33333333-3333-3333-3333-333333333333",
    "atleta_id": "22222222-2222-2222-2222-222222222210",
    "gols": 3,
    "assistencias": 0,
    "cartoes_amarelos": 0,
    "cartoes_vermelhos": 0,
    "gols_sofridos_goleiro": 0,
    "minutos_jogados": 0,
    "foi_mvp": true,
    "atleta": { "id": "22222222-2222-2222-2222-222222222210", "nome": "Bruno Lima" }
  }
}
```

### Códigos de Status HTTP

| Status | Condição | Confiança |
|--------|----------|-----------|
| `200 OK` | Scout criado ou atualizado (inclusive revogação de MVP anterior) | 🟢 CONFIRMADO (`ParityTest.php:266-287`) |
| `401 Unauthorized` | Sem token Sanctum | 🟢 CONFIRMADO |
| `403 Forbidden` | Papel diferente de `tecnico`, `geral` ou `root` | 🟢 CONFIRMADO |
| `404 Not Found` | `partidaId` inexistente | 🟢 CONFIRMADO |
| `422 Unprocessable Entity` | Valor negativo ou tipo inválido em qualquer campo | 🟢 CONFIRMADO (`ParityTest.php:260-264`) |
| `500 Internal Server Error` | `atletaId` inexistente em `atletas` (sem validação `exists`; viola FK `scouts_partida.atleta_id`) | 🟢 CONFIRMADO (`ScoutController.php:29-74`) |

---

## 3. Contrato de Adaptação de Campos Frontend ↔ Backend

O tipo `EventoScout` do cliente usa nomes no singular e sem sufixo de goleiro; a tradução ocorre em `api.fetchFullMatchData()` (leitura) e `App.tsx:handleUpdateScout` (escrita) 🟢 CONFIRMADO (`src/services/api.ts:330-341`, `src/App.tsx:337-363`).

| Campo Frontend (`EventoScout`) | Campo API (`scouts_partida`) | Direção | Confiança |
|--------------------------------|------------------------------|---------|-----------|
| `evento_id` | `partida_id` | Leitura | 🟢 CONFIRMADO |
| `gols` | `gols` | Bidirecional 1:1 | 🟢 CONFIRMADO |
| `assistencias` | `assistencias` | Bidirecional 1:1 | 🟢 CONFIRMADO |
| `cartao_amarelo` | `cartoes_amarelos` | Bidirecional (renomeado) | 🟢 CONFIRMADO |
| `cartao_vermelho` | `cartoes_vermelhos` | Bidirecional (renomeado) | 🟢 CONFIRMADO |
| `gols_sofridos` | `gols_sofridos_goleiro` | Bidirecional (renomeado) | 🟢 CONFIRMADO |
| `minutos_jogados` | `minutos_jogados` | Bidirecional 1:1 | 🟢 CONFIRMADO |
| `foi_mvp` | `foi_mvp` | Bidirecional (`!!s.foi_mvp` na leitura) | 🟢 CONFIRMADO |

> **Nota de RBAC no cliente:** diferentemente das abas `tatica`, `financeiro` e `almoxarifado`, a aba `scout` em `App.tsx:713-721` renderiza `ScoutPosJogo` sem o guard `canAccessTab('scout')`/`AcessoRestrito`. A navegação via `handleTabSelect` ainda exige login, mas a proteção efetiva da mutação recai sobre o middleware `role:tecnico,geral` do backend 🟢 CONFIRMADO.


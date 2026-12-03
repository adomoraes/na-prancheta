# Almoxarifado & Patrimônio, Contratos Externos (HTTP & RBAC)

> Contratos operacionais expostos e consumidos pela unit `almoxarifado-patrimonio` na arquitetura full-stack React 19 + Laravel 11.

## Visão Geral dos Contratos

A unit expõe leitura pública do status de conferência das malas e do inventário ativo do clube, e um endpoint autenticado, restrito a `almoxarifado`/`geral` (bypass `root`), que aplica a **Trava da Resenha**: a resenha social só é liberada após a tríplice conferência (22 camisas desviradas, 6 bolas, mala trancada no veículo). O CRUD de patrimônio (incluindo uniformes) é exclusivo do painel ROOT 🟢 CONFIRMADO (`backend/routes/api.php:65, 82, 115-118`, `AlmoxarifadoController.php:15-106`, `AdminController.php:412-503`).

| Tipo | Identificador | Autenticação / Papel | Direção | Confiança |
|------|---------------|----------------------|---------|-----------|
| HTTP REST | `GET /api/partidas/{id}/almoxarifado` | Pública (sem token) | Entrada → Saída JSON (`conferencia` + `itens_patrimonio`) | 🟢 CONFIRMADO |
| HTTP REST | `POST /api/partidas/{id}/almoxarifado/fechar-malas` | `auth:sanctum` + `role:almoxarifado,geral` (`root` incluso) | Entrada JSON → Saída JSON (upsert por partida) | 🟢 CONFIRMADO |
| HTTP REST (ROOT) | `GET/POST /api/admin/patrimonio`, `PUT/DELETE /api/admin/patrimonio/{id}` | `auth:sanctum` + `role:root` | CRUD de `itens_almoxarifado` | 🟢 CONFIRMADO |
| HTTP REST | `GET /api/partidas/{id}` | Pública (sem token) | Inclui `partida.conferencia_mala.custodiante` (hidrata `conferenciaMala` no cliente) | 🟢 CONFIRMADO |

---

## 1. `GET /api/partidas/{id}/almoxarifado`

Retorna a conferência de malas da partida (ou `null`) com o custodiante, e todos os itens ativos do almoxarifado do `time_id` da partida 🟢 CONFIRMADO (`AlmoxarifadoController.php:15-31`).

### Parâmetros de Entrada

| Parâmetro | Local | Tipo | Obrigatório | Validação | Confiança |
|-----------|-------|------|-------------|-----------|-----------|
| `id` | Path (`partidaId`) | `string` (UUID) | Sim | `Partida::findOrFail($partidaId)` | 🟢 CONFIRMADO |

### Payload de Resposta (`200 OK`)

```json
{
  "partida_id": "33333333-3333-3333-3333-333333333333",
  "conferencia": {
    "id": "uuid-conferencia",
    "partida_id": "33333333-3333-3333-3333-333333333333",
    "custodiante_id": "uuid-user-almoxarifado",
    "camisas_recolhidas": 22,
    "todas_camisas_desviradas": true,
    "bolas_recolhidas": 6,
    "kit_cones_recolhido": true,
    "mala_trancada_no_carro": true,
    "resenha_liberada": true,
    "liberada_em": "2026-09-20T12:20:00.000000Z",
    "custodiante": { "id": "uuid-user-almoxarifado", "name": "Roupeiro" }
  },
  "itens_patrimonio": [
    {
      "id": "uuid-item",
      "time_id": "11111111-1111-1111-1111-111111111111",
      "nome": "Camisa Oficial Titular",
      "categoria": "uniforme",
      "tipo_uniforme": "camisa",
      "quantidade_total": 22,
      "tamanho": "G",
      "cor": "Branco",
      "numero": null,
      "estado_conservacao": "bom",
      "observacoes": null,
      "ativo": true
    }
  ]
}
```

---

## 2. `POST /api/partidas/{id}/almoxarifado/fechar-malas` (Trava da Resenha)

Valida a tríplice conferência em ordem de precedência e, se aprovada, faz `updateOrCreate` em `conferencias_malas` (chave única `partida_id`) com `resenha_liberada = true` e `liberada_em = now()` 🟢 CONFIRMADO (`AlmoxarifadoController.php:33-106`).

### Headers e Autorização

| Header / Middleware | Regra | Resposta de Falha | Confiança |
|---------------------|-------|-------------------|-----------|
| `Authorization: Bearer <token>` | Obrigatório (`auth:sanctum`) | `401 Unauthorized` | 🟢 CONFIRMADO |
| Middleware `role:almoxarifado,geral` | Aceita `user.role` em `['almoxarifado', 'geral', 'root']` | `403 Forbidden` | 🟢 CONFIRMADO |

### Schema de Entrada (Body JSON)

| Campo | Tipo | Obrigatório | Regras Laravel | Regra de Negócio (bloqueante) | Confiança |
|-------|------|-------------|----------------|-------------------------------|-----------|
| `camisas_recolhidas` | `integer` | Sim | `required\|integer\|min:0` | `>= 22` | 🟢 CONFIRMADO |
| `todas_camisas_desviradas` | `boolean` | Sim | `required\|boolean` | `=== true` | 🟢 CONFIRMADO |
| `bolas_recolhidas` | `integer` | Sim | `required\|integer\|min:0` | `>= 6` | 🟢 CONFIRMADO |
| `kit_cones_recolhido` | `boolean` | Sim | `required\|boolean` | **Não bloqueante** (apenas persistido) | 🟢 CONFIRMADO |
| `mala_trancada_no_carro` | `boolean` | Sim | `required\|boolean` | `=== true` | 🟢 CONFIRMADO |

```json
{
  "camisas_recolhidas": 22,
  "todas_camisas_desviradas": true,
  "bolas_recolhidas": 6,
  "kit_cones_recolhido": true,
  "mala_trancada_no_carro": true
}
```

### Ordem de Avaliação e Mensagens de Recusa (`422`, sempre com `"resenha_liberada": false`)

| Ordem | Condição de Recusa | Mensagem JSON | Confiança |
|-------|--------------------|---------------|-----------|
| 1 | `camisas_recolhidas < 22` | `"Fechamento recusado: faltam {22 - n} camisa(s) a ser(em) recolhida(s). Mínimo exigido: 22."` | 🟢 CONFIRMADO |
| 2 | `todas_camisas_desviradas === false` | `"Fechamento recusado: existem camisas guardadas do avesso. Todas as 22 camisas devem estar desviradas."` | 🟢 CONFIRMADO |
| 3 | `bolas_recolhidas < 6` | `"Fechamento recusado: faltam {6 - n} bola(s) oficial(is). Mínimo exigido: 6."` | 🟢 CONFIRMADO |
| 4 | `mala_trancada_no_carro === false` | `"Fechamento recusado: a mala de materiais esportivos deve estar trancada no veículo antes de liberar a resenha."` | 🟢 CONFIRMADO |

### Payload de Resposta (`200 OK`)

```json
{
  "message": "Tríplice conferência aprovada com sucesso! Resenha social liberada.",
  "conferencia": {
    "id": "uuid-conferencia",
    "partida_id": "33333333-3333-3333-3333-333333333333",
    "custodiante_id": "uuid-user-almoxarifado",
    "camisas_recolhidas": 22,
    "todas_camisas_desviradas": true,
    "bolas_recolhidas": 6,
    "kit_cones_recolhido": true,
    "mala_trancada_no_carro": true,
    "resenha_liberada": true,
    "liberada_em": "2026-09-20T12:20:00.000000Z",
    "custodiante": { "id": "uuid-user-almoxarifado", "name": "Roupeiro" }
  },
  "resenha_liberada": true
}
```

### Códigos de Status HTTP

| Status | Condição | Confiança |
|--------|----------|-----------|
| `200 OK` | Tríplice conferência aprovada (cria ou atualiza a conferência da partida) | 🟢 CONFIRMADO (`ParityTest.php:237-249`) |
| `401 Unauthorized` | Sem token Sanctum | 🟢 CONFIRMADO |
| `403 Forbidden` | Papel diferente de `almoxarifado`, `geral` ou `root` | 🟢 CONFIRMADO |
| `404 Not Found` | `partidaId` inexistente | 🟢 CONFIRMADO |
| `422 Unprocessable Entity` | Falha de schema (campo ausente/tipo inválido) ou recusa de regra de negócio (tabela acima) | 🟢 CONFIRMADO (`ParityTest.php:216-235`) |

---

## 3. CRUD de Patrimônio (ROOT) — `/api/admin/patrimonio`

| Método | Caminho | Entrada | Saída | Status | Confiança |
|--------|---------|---------|-------|--------|-----------|
| `GET` | `/api/admin/patrimonio` | — | `ItemAlmoxarifado[]` ordenado por `nome` (todos os times, ativos e inativos) | 200 | 🟢 CONFIRMADO |
| `POST` | `/api/admin/patrimonio` | `nome`, `categoria`, `quantidade_total`, `estado_conservacao`, `tipo_uniforme?`, `tamanho?`, `cor?`, `numero?`, `observacoes?` | `{ message, item }` (`time_id = Time::first()`) | 201, 422 | 🟢 CONFIRMADO |
| `PUT` | `/api/admin/patrimonio/{id}` | Campos parciais (`sometimes`) + `ativo?` | `{ message, item }` | 200, 404, 422 | 🟢 CONFIRMADO |
| `DELETE` | `/api/admin/patrimonio/{id}` | — | `{ message: "Item de patrimônio removido com sucesso." }` (exclusão física) | 200, 404 | 🟢 CONFIRMADO |

### Regras de Validação de Uniforme

| Campo | Regra Geral | Regra quando `categoria ∈ {uniforme, uniformes, fardamento}` (case-insensitive, `trim`) | Confiança |
|-------|-------------|----------------------------------------------------------------------------------------|-----------|
| `estado_conservacao` | `required\|in:novo,bom,regular,desgastado` | Igual | 🟢 CONFIRMADO |
| `tipo_uniforme` | `nullable\|in:camisa,meiao,calcao` | `required\|in:camisa,meiao,calcao` (no `PUT`, apenas se `tipo_uniforme` vier no body) | 🟢 CONFIRMADO |
| `quantidade_total` | `required\|integer\|min:0` | `required\|integer\|min:1` (somente no `POST`) | 🟢 CONFIRMADO |

---

## 4. Contrato do Cliente (`AlmoxarifadoView` → `fecharMalas`)

O checklist da UI possui 3 checkboxes booleanos e converte-os em valores numéricos fixos no payload 🟢 CONFIRMADO (`AlmoxarifadoView.tsx:49-59`):

| Checkbox na UI | Campo Enviado | Valor Enviado |
|----------------|---------------|---------------|
| `uniformesLadoCorreto` | `camisas_recolhidas` | `22` se marcado, senão `0` |
| `uniformesLadoCorreto` | `todas_camisas_desviradas` | `true` / `false` |
| `bolasRecolhidas` | `bolas_recolhidas` | `6` se marcado, senão `0` |
| — | `kit_cones_recolhido` | Sempre `true` (literal) |
| `malaConferida` | `mala_trancada_no_carro` | `true` / `false` |

> O inventário exibido na aba Almoxarifado vem da constante local `PATRIMONIO_INICIAL` (`App.tsx:196`), e não de `itens_patrimonio` retornado por `GET /almoxarifado` 🟢 CONFIRMADO. Em modo offline (`apiConnected === false`), `App.tsx:handleFecharMalas` aprova localmente sem aplicar as regras da Trava da Resenha 🟢 CONFIRMADO (`App.tsx:463-471`).


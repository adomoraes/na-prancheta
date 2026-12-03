# Prancheta Tática, Contratos Externos (HTTP & RBAC)

> Contratos operacionais expostos e consumidos pela unit `prancheta-tatica` na arquitetura full-stack React 19 + Laravel 11.

## Visão Geral dos Contratos

A unit expõe um endpoint público para consulta da escalação tática 4-3-3 e do banco de reservas, e um endpoint autenticado e restrito por RBAC (`role:tecnico,geral` — com bypass automático para `root` via `CheckRole`) para persistir atomicamente os até 11 titulares elegíveis 🟢 CONFIRMADO (`backend/routes/api.php:63, 75`, `EscalacaoController.php:17-111`).

| Tipo | Identificador | Autenticação / Papel | Direção | Confiança |
|------|---------------|----------------------|---------|-----------|
| HTTP REST | `GET /api/partidas/{id}/escalacao` | Pública (sem token) | Entrada → Saída JSON (`posicoes`, `titulares`, `reservas`) | 🟢 CONFIRMADO |
| HTTP REST | `POST /api/partidas/{id}/escalacao` | `auth:sanctum` + `role:tecnico,geral` (`root` incluso) | Entrada JSON → Saída JSON (substituição transacional) | 🟢 CONFIRMADO |
| HTTP REST | `GET /api/partidas/{id}` | Pública (sem token) | Inclui `partida.titulares` com `atleta` e `posicaoCampo` | 🟢 CONFIRMADO |

---

## 1. `GET /api/partidas/{id}/escalacao`

Retorna o catálogo das 11 posições do esquema 4-3-3 (`posicoes_campo`), a lista de titulares atualmente escalados (`partida_titulares`) e os atletas confirmados na partida que estão no banco de reservas 🟢 CONFIRMADO (`EscalacaoController.php:17-40`).

### Parâmetros de Entrada

| Parâmetro | Local | Tipo | Obrigatório | Validação | Confiança |
|-----------|-------|------|-------------|-----------|-----------|
| `id` | Path (`partidaId`) | `string` (UUID) | Sim | `Partida::findOrFail($partidaId)` | 🟢 CONFIRMADO |

### Payload de Resposta (`200 OK`)

```json
{
  "partida_id": "33333333-3333-3333-3333-333333333333",
  "posicoes": [
    {
      "id": 1,
      "nome": "Goleiro",
      "sigla": "GOL",
      "coord_x_percent": 50,
      "coord_y_percent": 90
    }
  ],
  "titulares": [
    {
      "id": "uuid-partida-titular",
      "partida_id": "33333333-3333-3333-3333-333333333333",
      "atleta_id": "22222222-2222-2222-2222-222222222201",
      "posicao_campo_id": 1,
      "escalado_em": "2026-09-20T09:20:00.000000Z",
      "atleta": {
        "id": "22222222-2222-2222-2222-222222222201",
        "nome": "Lucas Mendes",
        "apelido": "Lucão",
        "numero_camisa": 1,
        "posicao_principal": "GOL"
      },
      "posicao_campo": {
        "id": 1,
        "nome": "Goleiro",
        "sigla": "GOL"
      }
    }
  ],
  "reservas": [
    {
      "id": "uuid-presenca",
      "partida_id": "33333333-3333-3333-3333-333333333333",
      "atleta_id": "22222222-2222-2222-2222-222222222212",
      "status": "confirmado",
      "atrasado_prelecao_t35": true,
      "atleta": {
        "id": "22222222-2222-2222-2222-222222222212",
        "nome": "Léo Prado",
        "numero_camisa": 12
      }
    }
  ],
  "total_titulares": 11
}
```

---

## 2. `POST /api/partidas/{id}/escalacao`

Substitui integralmente (`DELETE` seguido de `INSERT` em `DB::transaction`) a escalação titular da partida, validando teto regulamentar de 11 atletas, confirmação prévia de presença e ausência de corte disciplinar `T-35` 🟢 CONFIRMADO (`EscalacaoController.php:42-111`).

### Headers e Autorização

| Header / Middleware | Regra | Resposta de Falha | Confiança |
|---------------------|-------|-------------------|-----------|
| `Authorization: Bearer <token>` | Obrigatório (`auth:sanctum`) | `401 Unauthorized` | 🟢 CONFIRMADO |
| Middleware `role:tecnico,geral` | Aceita `user.role` em `['tecnico', 'geral', 'root']` | `403 Forbidden` para `atleta`, `financeiro`, `almoxarifado` | 🟢 CONFIRMADO |

### Schema de Entrada (Body JSON)

| Campo | Tipo | Obrigatório | Regras de Validação | Confiança |
|-------|------|-------------|---------------------|-----------|
| `titulares` | `array` (1..11 itens) | Sim | `required\|array` + checagem explícita `count <= 11` | 🟢 CONFIRMADO |
| `titulares.*.atleta_id` | `string` (UUID) | Sim | `required\|uuid\|exists:atletas,id` + presença `confirmado` + `atrasado_prelecao_t35 == false` | 🟢 CONFIRMADO |
| `titulares.*.posicao_campo_id` | `integer` | Sim | `required\|integer\|exists:posicoes_campo,id` (`1`..`11`) | 🟢 CONFIRMADO |

```json
{
  "titulares": [
    {
      "atleta_id": "22222222-2222-2222-2222-222222222201",
      "posicao_campo_id": 1
    },
    {
      "atleta_id": "22222222-2222-2222-2222-222222222202",
      "posicao_campo_id": 2
    }
  ]
}
```

### Payload de Resposta (`200 OK`)

```json
{
  "message": "Escalação salva com sucesso.",
  "titulares": [
    {
      "id": "uuid-gerado",
      "partida_id": "33333333-3333-3333-3333-333333333333",
      "atleta_id": "22222222-2222-2222-2222-222222222201",
      "posicao_campo_id": 1,
      "escalado_em": "2026-09-20T09:25:00.000000Z",
      "atleta": { "id": "22222222-2222-2222-2222-222222222201", "nome": "Lucas Mendes" },
      "posicao_campo": { "id": 1, "sigla": "GOL" }
    }
  ],
  "total_titulares": 2
}
```

### Códigos de Status HTTP e Mensagens Contratuais de Regra de Negócio

| Status | Condição | Mensagem JSON Retornada | Confiança |
|--------|----------|-------------------------|-----------|
| `200 OK` | Escalação validada e gravada em `partida_titulares` | `"Escalação salva com sucesso."` | 🟢 CONFIRMADO |
| `401 Unauthorized` | Requisição sem token Sanctum válido | `"Unauthenticated."` | 🟢 CONFIRMADO |
| `403 Forbidden` | Usuário autenticado sem papel `tecnico`, `geral` ou `root` | Mensagem do middleware `CheckRole` | 🟢 CONFIRMADO |
| `404 Not Found` | `partidaId` inexistente em `partidas` | `ModelNotFoundException` | 🟢 CONFIRMADO |
| `422 Unprocessable Entity` | `count(titulares) > 11` | `"Teto regulamentar excedido: uma equipe pode escalar no máximo 11 titulares em campo."` | 🟢 CONFIRMADO |
| `422 Unprocessable Entity` | Atleta sem presença ou com `status !== 'confirmado'` | `"O atleta {nome} não possui presença confirmada na partida e não pode ser titular."` | 🟢 CONFIRMADO |
| `422 Unprocessable Entity` | Atleta com `atrasado_prelecao_t35 === true` | `"O atleta {nome} chegou após T-35 e sofreu corte disciplinar para o banco de reservas."` | 🟢 CONFIRMADO |

---

## 3. Divergência de Contrato Interno Cliente (`App.tsx` ↔ `PranchetaTecnica.tsx`)

- `PranchetaTecnicaProps.onSaveEscalacao` declara `(titularesIds: string[]) => Promise<void>` e invoca `onSaveEscalacao(titularesIds)` passando array de strings (`src/components/PranchetaTecnica.tsx:10, 67, 78`) 🟢 CONFIRMADO.
- `App.tsx:432, 685` define `handleSalvarEscalacao(titulares: { atletaId: string; posicaoId: number }[])` e repassa diretamente para `onSaveEscalacao`, gerando elementos `{ atleta_id: undefined, posicao_campo_id: undefined }` na chamada `api.salvarEscalacao` quando conectado à API 🟢 CONFIRMADO.


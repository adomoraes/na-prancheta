# Onboarding & Elenco, Contratos Externos (HTTP & RBAC)

> Contratos operacionais expostos e consumidos pela unit `onboarding-elenco` na arquitetura full-stack React 19 + Laravel 11.

## Visão Geral dos Contratos

A unit cobre a listagem pública do elenco ativo do time e o cadastro de novos atletas (self-onboarding autenticado via `POST /api/atletas` ou gestão administrativa completa pelo painel ROOT via `/api/admin/atletas`). No frontend, o componente `SelfOnboardingModal.tsx` também realiza propagação local em cascata para presença e vaquinha 🟢 CONFIRMADO (`backend/routes/api.php:48-50, 98-102`, `AtletaController.php:13-57`, `SelfOnboardingModal.tsx:41-69`).

| Tipo | Identificador | Autenticação / Papel | Direção | Confiança |
|------|---------------|----------------------|---------|-----------|
| HTTP REST | `GET /api/atletas` | Pública (sem token) | Query (`time_id`) → Lista JSON de atletas ativos | 🟢 CONFIRMADO |
| HTTP REST | `POST /api/atletas` | `auth:sanctum` (qualquer papel autenticado) | Body JSON → `201 Created` (atleta) | 🟢 CONFIRMADO |
| HTTP REST (ROOT) | `GET/POST /api/admin/atletas`, `PUT /api/admin/atletas/{id}`, `PATCH /api/admin/atletas/{id}/status` | `auth:sanctum` + `role:root` | CRUD administrativo e soft delete (`ativo`) | 🟢 CONFIRMADO |
| Callback UI | `onAddAtleta(novoAtleta: Atleta)` | Sessão cliente | Estado local (`SelfOnboardingModal` → `App.tsx`) | 🟢 CONFIRMADO |

---

## 1. `GET /api/atletas`

Lista todos os atletas ativos (`ativo = true`) de um time, ordenados crescentemente por `numero_camisa` 🟢 CONFIRMADO (`AtletaController.php:13-23`).

### Parâmetros de Entrada

| Parâmetro | Local | Tipo | Obrigatório | Default | Confiança |
|-----------|-------|------|-------------|---------|-----------|
| `time_id` | Query | `string` (UUID) | Não | `'11111111-1111-1111-1111-111111111111'` | 🟢 CONFIRMADO |

### Payload de Resposta (`200 OK`)

```json
[
  {
    "id": "uuid-atleta",
    "time_id": "11111111-1111-1111-1111-111111111111",
    "nome": "Carlos Eduardo Silva",
    "apelido": "Kadu",
    "numero_camisa": 10,
    "posicao_principal": "MEI",
    "posicao_secundaria": "VOL",
    "tipo_vinculo": "mensalista",
    "numero_calcado": 41,
    "ativo": true
  }
]
```

---

## 2. `POST /api/atletas` (Cadastro / Self-Onboarding)

Cria um novo atleta ativo no elenco do time informado (ou no time padrão), garantindo unicidade de `numero_camisa` dentro do `time_id` 🟢 CONFIRMADO (`AtletaController.php:25-56`).

### Headers e Autorização

| Header / Middleware | Regra | Resposta de Falha | Confiança |
|---------------------|-------|-------------------|-----------|
| `Authorization: Bearer <token>` | Obrigatório (`auth:sanctum`) | `401 Unauthorized` | 🟢 CONFIRMADO |
| Papel RBAC | Sem middleware `role:` específico (qualquer usuário autenticado) | — | 🟢 CONFIRMADO |

### Schema de Entrada (Body JSON)

| Campo | Tipo | Obrigatório | Regras Laravel | Default / Observação | Confiança |
|-------|------|-------------|----------------|----------------------|-----------|
| `nome` | `string` | Sim | `required\|string\|max:100` | — | 🟢 CONFIRMADO |
| `apelido` | `string` | Sim | `required\|string\|max:50` | — | 🟢 CONFIRMADO |
| `numero_camisa` | `integer` | Sim | `required\|integer\|between:1,99\|unique:atletas (por time_id)` | Erro customizado em duplicidade | 🟢 CONFIRMADO |
| `posicao_principal` | `string` | Sim | `required\|string\|max:10` | Espera sigla curta (ex.: `GOL`, `ZAG`, `MEI`) | 🟢 CONFIRMADO |
| `posicao_secundaria` | `string` | Não | `nullable\|string\|max:10` | — | 🟢 CONFIRMADO |
| `tipo_vinculo` | `string` | Não | `nullable\|string\|in:mensalista,convidado` | Default `'mensalista'` | 🟢 CONFIRMADO |
| `numero_calcado` | `integer` | Não | `nullable\|integer\|min:25\|max:50` | — | 🟢 CONFIRMADO |
| `time_id` | `string` (UUID) | Não | `nullable\|uuid\|exists:times,id` | Default `'11111111-1111-1111-1111-111111111111'` | 🟢 CONFIRMADO |

### Respostas

- **`201 Created`**: retorna o objeto `Atleta` criado com `ativo: true`.
- **`422 Unprocessable Entity`**: falha de validação (ex.: `"O número de camisa informado já está em uso por outro atleta ativo deste time."`).
- **`401 Unauthorized`**: requisição sem token Bearer válido.

---

## 3. Contrato do Callback Frontend (`SelfOnboardingModal`)

O componente `SelfOnboardingModal.tsx` monta o objeto `Atleta` localmente e dispara `onAddAtleta(novoAtleta)` sem chamar diretamente `POST /api/atletas` dentro do modal 🟢 CONFIRMADO (`SelfOnboardingModal.tsx:41-69`):

- Gera `id` sintético no cliente (`atl-${Date.now()}`).
- Define `nivel_acesso: 'atleta'`, `ativo: true`, `chegou_vestiario: true` e `chegou_em: 'T-50 min (No Horário)'`.
- Envia `tamanho_camisa` e `tamanho_calcao` (`P | M | G | GG`), campos não persistidos por `AtletaController::store`.


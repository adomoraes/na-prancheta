# Confirmação de Presença, Contratos Externos (HTTP & Storage)

> Contratos operacionais expostos e consumidos pela unit `confirmacao-presenca` na arquitetura full-stack React 19 + Laravel 11.

## Visão Geral dos Contratos

A unit permite leitura pública da convocação e da lista de presença (para compartilhamento rápido via WhatsApp) e exige autenticação via token Sanctum para registrar ou alterar a presença de um atleta, disparando atomicamente a criação da cota financeira na vaquinha quando confirmado dentro do limite 🟢 CONFIRMADO (`backend/routes/api.php:59-73`, `PresencaController.php:16-101`).

| Tipo | Identificador | Autenticação / Papel | Direção | Confiança |
|------|---------------|----------------------|---------|-----------|
| HTTP REST | `GET /api/partidas/{id}` | Pública (sem token) | Entrada → Saída JSON (`partida.confirmacoes` + `metricas`) | 🟢 CONFIRMADO |
| HTTP REST | `POST /api/partidas/{id}/presencas` | `auth:sanctum` (qualquer papel autenticado) | Entrada JSON → Saída JSON (transacional) | 🟢 CONFIRMADO |
| Browser Storage | `localStorage['naprancheta_presencas']` | Local (cliente) | Cache offline / hidratação otimista (`EventoPresenca[]`) | 🟢 CONFIRMADO |
| Link Externo | `evento.local_link_gps` (`https://maps.google.com/...`) | Navegador externo (`_blank`) | Deep-link para navegação GPS até o campo | 🟢 CONFIRMADO |

---

## 1. `GET /api/partidas/{id}` (Leitura do Quadro de Presenças)

Retorna o agregado completo da partida com eager loading de `confirmacoes.atleta` e o bloco consolidado `metricas` contendo a contagem oficial por status e vagas remanescentes 🟢 CONFIRMADO (`PartidaController.php:13-44`).

### Parâmetros de Entrada

| Parâmetro | Local | Tipo | Obrigatório | Validação | Confiança |
|-----------|-------|------|-------------|-----------|-----------|
| `id` | Path | `string` (UUID) | Sim | `Partida::with(...)->findOrFail($id)` (default no cliente: `'33333333-3333-3333-3333-333333333333'`) | 🟢 CONFIRMADO |

### Estrutura de Saída Relevante (`200 OK`)

```json
{
  "partida": {
    "id": "33333333-3333-3333-3333-333333333333",
    "adversario": "Unidos da Vila FC",
    "limite_confirmados": 22,
    "valor_cota_centavos": 2500,
    "local_nome": "Arena Society Central",
    "local_maps_url": "https://maps.google.com/?q=-23.5505,-46.6333",
    "confirmacoes": [
      {
        "id": "uuid-confirmacao",
        "partida_id": "33333333-3333-3333-3333-333333333333",
        "atleta_id": "uuid-atleta",
        "status": "confirmado",
        "ordem_fila_espera": null,
        "chegou_vestiario_em": null,
        "atrasado_prelecao_t35": false,
        "respondido_em": "2026-09-19T14:00:00.000000Z",
        "atleta": {
          "id": "uuid-atleta",
          "nome": "Lucas Mendes",
          "apelido": "Lucão",
          "numero_camisa": 1,
          "posicao_principal": "GOL",
          "tipo_vinculo": "mensalista",
          "ativo": true
        }
      }
    ]
  },
  "metricas": {
    "confirmados": 15,
    "lista_espera": 0,
    "ausentes": 2,
    "duvidas": 3,
    "vagas_restantes": 7,
    "total_arrecadado_centavos": 25000,
    "meta_atingida": false
  }
}
```

---

## 2. `POST /api/partidas/{id}/presencas`

Atualiza ou cria a resposta de convocação de um atleta dentro de `DB::transaction`, aplicando teto de vagas (`limite_confirmados`), transbordamento automático para `lista_espera` e provisionamento automático de cobrança em `vaquinha_lancamentos` 🟢 CONFIRMADO (`PresencaController.php:16-101`).

### Headers Obrigatórios

| Header | Valor | Confiança |
|--------|-------|-----------|
| `Authorization` | `Bearer <sanctum_plain_text_token>` | 🟢 CONFIRMADO |
| `Accept` | `application/json` | 🟢 CONFIRMADO |
| `Content-Type` | `application/json` | 🟢 CONFIRMADO |

### Schema de Entrada (Body JSON)

| Campo | Tipo | Obrigatório | Regras Laravel (`validate`) | Confiança |
|-------|------|-------------|-----------------------------|-----------|
| `atleta_id` | `string` (UUID) | Sim | `required\|uuid\|exists:atletas,id` | 🟢 CONFIRMADO |
| `status` | `string` (enum) | Sim | `required\|string\|in:confirmado,ausente,duvida,lista_espera` | 🟢 CONFIRMADO |
| `chegou_apos_t35` | `boolean \| null` | Não | `nullable\|boolean` | 🟢 CONFIRMADO |
| `chegou_vestiario_em` | `string \| null` | Não | `nullable\|date` | 🟢 CONFIRMADO |

```json
{
  "atleta_id": "22222222-2222-2222-2222-222222222201",
  "status": "confirmado"
}
```

### Efeitos Colaterais Transacionais

1. **Idempotência de reenvio:** Se `(partida_id, atleta_id)` já possui `status === requestedStatus` e `chegou_apos_t35` não foi enviado no payload, retorna `200 OK` imediatamente com `"message": "Status de presença já registrado."` sem regravar no banco 🟢 CONFIRMADO (`PresencaController.php:35-41`).
2. **Transbordamento de lotação:** Se `requestedStatus === 'confirmado'` e a contagem de outros atletas `confirmado` na partida for `>= partida.limite_confirmados`, o backend converte `status_final` para `'lista_espera'` e atribui `ordem_fila_espera = max(ordem_fila_espera) + 1` 🟢 CONFIRMADO (`PresencaController.php:46-59`).
3. **Gatilho financeiro (Vaquinha):** Se `status_final === 'confirmado'`, executa `VaquinhaLancamento::firstOrCreate` com `valor_devido_centavos = partida.valor_cota_centavos`, `status = 'pendente'` e `metodo_pagamento = 'pix'` 🟢 CONFIRMADO (`PresencaController.php:83-93`).

### Payload de Resposta (`200 OK`)

```json
{
  "message": "Presença atualizada com sucesso.",
  "presenca": {
    "id": "uuid-presenca",
    "partida_id": "33333333-3333-3333-3333-333333333333",
    "atleta_id": "22222222-2222-2222-2222-222222222201",
    "status": "lista_espera",
    "ordem_fila_espera": 1,
    "atrasado_prelecao_t35": false,
    "respondido_em": "2026-09-20T08:15:00.000000Z",
    "atleta": {
      "id": "22222222-2222-2222-2222-222222222201",
      "nome": "Lucas Mendes"
    }
  },
  "status_final": "lista_espera"
}
```

### Códigos de Status HTTP

| Status | Condição | Confiança |
|--------|----------|-----------|
| `200 OK` | Presença criada, atualizada, transbordada para `lista_espera` ou ignorada por idempotência | 🟢 CONFIRMADO |
| `401 Unauthorized` | Chamada anônima sem Bearer token válido (`RouteAuthProtectionTest`) | 🟢 CONFIRMADO |
| `404 Not Found` | `partidaId` inexistente em `partidas` | 🟢 CONFIRMADO |
| `422 Unprocessable Entity` | `atleta_id` inexistente/inválido ou `status` fora do enum aceito | 🟢 CONFIRMADO |

---

## 3. Contrato de Adaptação de Status Frontend ↔ Backend

O cliente React (`src/types.ts` / `MatchCardConfirmacao.tsx`) e a API Laravel (`confirmacoes_presenca.status`) utilizam nomenclaturas distintas para ausência, traduzidas na camada `api.ts` e `App.tsx` 🟢 CONFIRMADO (`src/services/api.ts:303-307`, `src/App.tsx:297-308`):

| Status no Frontend (`StatusConfirmacao`) | Status na API / Banco (`confirmacoes_presenca.status`) | Direção da Tradução | Confiança |
|------------------------------------------|--------------------------------------------------------|---------------------|-----------|
| `'confirmado'` | `'confirmado'` | Bidirecional 1:1 | 🟢 CONFIRMADO |
| `'recusado'` | `'ausente'` | `App.tsx:299` (envio) / `api.ts:305` (leitura) | 🟢 CONFIRMADO |
| `'duvida'` | `'duvida'` | Bidirecional 1:1 | 🟢 CONFIRMADO |
| `'lista_espera'` | `'lista_espera'` | Retornado em `res.status_final` e aplicado sobre o estado otimista em `App.tsx:302-308` | 🟢 CONFIRMADO |


# 07 — QA & Integração: Contratos de Módulo e Especificação OpenAPI

> **Gerado em:** 2026-12-06  
> **Público-alvo:** QA de API, Frontend e Backend  
> **Fontes consolidadas:** 13

## Índice de fontes incluídas

- `_reversa_sdd/protocolo-vestiario/contracts.md`
- `_reversa_sdd/confirmacao-presenca/contracts.md`
- `_reversa_sdd/prancheta-tatica/contracts.md`
- `_reversa_sdd/tesoureiro-vaquinha/contracts.md`
- `_reversa_sdd/scout-pos-jogo/contracts.md`
- `_reversa_sdd/almoxarifado-patrimonio/contracts.md`
- `_reversa_sdd/onboarding-elenco/contracts.md`
- `_reversa_sdd/autenticacao-rbac/contracts.md`
- `_reversa_sdd/painel-admin-backoffice/contracts.md`
- `_reversa_sdd/whitelabel-assinaturas/contracts.md`
- `_reversa_sdd/landing-investidores-pwa/contracts.md`
- `_reversa_sdd/design-system-m3/contracts.md`
- `_reversa_sdd/openapi/na-prancheta-api.yaml`

---

> **Fonte original:** `_reversa_sdd/protocolo-vestiario/contracts.md`

# Protocolo de Vestiário, Contratos Externos (HTTP & Storage)

> Contratos operacionais expostos e consumidos pela unit `protocolo-vestiario` na arquitetura full-stack React 19 + Laravel 11.

## Visão Geral dos Contratos

A unit expõe endpoints REST públicos de leitura do estado temporal da partida e um endpoint autenticado para carimbo de pontualidade (`T-35`) no vestiário, além de manter contrato de estado de UI em `localStorage` no cliente 🟢 CONFIRMADO (`backend/routes/api.php:59-73`, `src/components/VestiarioTimeline.tsx:15-31`).

| Tipo | Identificador | Autenticação / Papel | Direção | Confiança |
|------|---------------|----------------------|---------|-----------|
| HTTP REST | `GET /api/partidas/{id}/protocolo-vestiario` | Pública (visitantes/WhatsApp) | Entrada → Saída JSON | 🟢 CONFIRMADO |
| HTTP REST | `GET /api/partidas/{id}` | Pública (visitantes/WhatsApp) | Entrada → Saída JSON (inclui atributos `T-50`, `T-35`, `T-25`) | 🟢 CONFIRMADO |
| HTTP REST | `POST /api/partidas/{id}/presencas/{atletaId}/chegada` | `auth:sanctum` (qualquer papel autenticado) | Entrada JSON → Saída JSON | 🟢 CONFIRMADO |
| Browser Storage | `localStorage['naprancheta_protocolo_expanded']` | Local (cliente) | Leitura / Escrita (`"true"` \| `"false"`) | 🟢 CONFIRMADO |

---

## 1. `GET /api/partidas/{id}/protocolo-vestiario`

Calcula o tempo restante até o apito inicial (`data_partida` + `horario_inicio`), determina o marco ativo do protocolo oficial (`T-70`, `T-50`, `T-35`, `T-25` ou `Partida em Andamento`) e retorna a sequência fisiológica de aquecimento em 4 fases 🟢 CONFIRMADO (`backend/app/Http/Controllers/Api/PartidaController.php:46-96`).

### Parâmetros de Entrada

| Parâmetro | Local | Tipo | Obrigatório | Validação / Formato | Evidência | Confiança |
|-----------|-------|------|-------------|---------------------|-----------|-----------|
| `id` | Path | `string` (UUID) | Sim | `Partida::findOrFail($id)` | `PartidaController.php:48` | 🟢 CONFIRMADO |
| `mock_time` | Query | `string` (ISO-8601 / `Carbon::parse`) | Não | Quando omitido, usa `now()` do servidor | `PartidaController.php:50-52` | 🟢 CONFIRMADO |

### Regras de Derivação do Marco Ativo

| Condição (`minutosRestantes`) | `marco_ativo` | `prelecao_em_andamento` | Confiança |
|-------------------------------|---------------|-------------------------|-----------|
| `> 50` | `"Abertura do Vestiário (T-70)"` | `false` | 🟢 CONFIRMADO |
| `> 35` e `<= 50` | `"Fardamento e Uniforme (T-50)"` | `false` | 🟢 CONFIRMADO |
| `> 25` e `<= 35` | `"Preleção Técnica e Trava Disciplinar (T-35)"` | `true` | 🟢 CONFIRMADO |
| `>= 0` e `<= 25` | `"Aquecimento em Campo (T-25)"` | `false` | 🟢 CONFIRMADO |
| `< 0` | `"Partida em Andamento"` | `false` | 🟢 CONFIRMADO |

### Payload de Resposta (`200 OK`)

```json
{
  "partida_id": "33333333-3333-3333-3333-333333333333",
  "horario_inicio": "2026-09-20T10:00:00-03:00",
  "tempo_restante_minutos": 32,
  "marco_ativo": "Preleção Técnica e Trava Disciplinar (T-35)",
  "fase_descricao": "Portas fechadas. Definição tática dos 11 titulares. Atrasados vão para o banco.",
  "prelecao_em_andamento": true,
  "sequencia_fisiologica": [
    {
      "fase": 1,
      "nome": "Ativação Miofascial & Core",
      "duracao_min": 5,
      "foco": "Glúteos, abdômen e mobilidade de tornozelo"
    },
    {
      "fase": 2,
      "nome": "Mobilidade Dinâmica & Alongamento Ativo",
      "duracao_min": 7,
      "foco": "Passadas dinâmicas, adutores e isquiotibiais"
    },
    {
      "fase": 3,
      "nome": "Deslocamentos, Saltos & Aceleração",
      "duracao_min": 6,
      "foco": "Mudanças de direção e sprints curtos"
    },
    {
      "fase": 4,
      "nome": "Ações Técnicas com Bola",
      "duracao_min": 7,
      "foco": "Rondo, passe rápido e finalização a gol"
    }
  ]
}
```

### Códigos de Status HTTP

| Status | Condição | Corpo de Erro | Confiança |
|--------|----------|---------------|-----------|
| `200 OK` | Partida encontrada e cronograma calculado | Objeto JSON acima | 🟢 CONFIRMADO |
| `404 Not Found` | `id` inexistente na tabela `partidas` (`ModelNotFoundException`) | `{ "message": "No query results for model [App\\Models\\Partida] ..." }` | 🟢 CONFIRMADO |
| `500 Internal Server Error` | `mock_time` com string inválida para `Carbon::parse` (sem validação prévia `date` no FormRequest) | Erro padrão de exceção Laravel | 🟢 CONFIRMADO (`PartidaController.php:50-52`) |

---

## 2. Atributos Computados de Protocolo em `GET /api/partidas/{id}`

O model `Partida` anexa automaticamente (`$appends`) os horários calculados dos marcos operacionais no payload público da partida, consumidos pelo adaptador `api.fetchFullMatchData()` no cliente 🟢 CONFIRMADO (`backend/app/Models/Partida.php:49-75`, `src/services/api.ts:344-357`).

| Campo Serializado (`partida.*`) | Tipo | Regra de Cálculo no Model | Destino no Cliente (`Evento`) | Confiança |
|---------------------------------|------|---------------------------|-------------------------------|-----------|
| `data_hora` | `string` (ISO-8601) | `inicio_date_time->toIso8601String()` | `evento.data_hora` | 🟢 CONFIRMADO |
| `horario_vestiario_t50` | `string` (ISO-8601) | `inicio_date_time - 50 min` | `evento.horario_vestiario_t50` | 🟢 CONFIRMADO |
| `horario_prelecao_t35` | `string` (ISO-8601) | `inicio_date_time - 35 min` | `evento.horario_prelecao_t35` | 🟢 CONFIRMADO |
| `horario_aquecimento_t25` | `string` (ISO-8601) | `inicio_date_time - 25 min` | `evento.horario_aquecimento_t25` | 🟢 CONFIRMADO |

---

## 3. `POST /api/partidas/{id}/presencas/{atletaId}/chegada`

Registra a chegada física do atleta ao vestiário e marca se houve violação disciplinar do marco `T-35` (`atrasado_prelecao_t35`), flag que bloqueia a escalação entre os 11 titulares na Prancheta Tática 🟢 CONFIRMADO (`backend/app/Http/Controllers/Api/PresencaController.php:103-121`, `EscalacaoController.php:63-74`).

### Headers Obrigatórios

| Header | Valor | Confiança |
|--------|-------|-----------|
| `Authorization` | `Bearer <sanctum_plain_text_token>` | 🟢 CONFIRMADO |
| `Accept` | `application/json` | 🟢 CONFIRMADO |
| `Content-Type` | `application/json` | 🟢 CONFIRMADO |

### Parâmetros e Corpo da Requisição

| Campo | Local | Tipo | Obrigatório | Regras de Validação | Confiança |
|-------|-------|------|-------------|---------------------|-----------|
| `id` | Path (`partidaId`) | `string` (UUID) | Sim | Deve possuir vínculo prévio em `confirmacoes_presenca` | 🟢 CONFIRMADO |
| `atletaId` | Path | `string` (UUID) | Sim | Deve possuir vínculo prévio em `confirmacoes_presenca` | 🟢 CONFIRMADO |
| `chegou_apos_t35` | Body JSON | `boolean` | Sim | `required\|boolean` | 🟢 CONFIRMADO |

```json
{
  "chegou_apos_t35": true
}
```

### Payload de Resposta (`200 OK`)

```json
{
  "message": "Chegada ao vestiário registrada.",
  "presenca": {
    "id": "uuid-presenca",
    "partida_id": "33333333-3333-3333-3333-333333333333",
    "atleta_id": "uuid-atleta",
    "status": "confirmado",
    "atrasado_prelecao_t35": true,
    "chegou_vestiario_em": "2026-09-20T09:28:00.000000Z"
  }
}
```

### Códigos de Status HTTP

| Status | Condição | Confiança |
|--------|----------|-----------|
| `200 OK` | Chegada registrada e `chegou_vestiario_em = now()` persistido | 🟢 CONFIRMADO |
| `401 Unauthorized` | Token Sanctum ausente, inválido ou expirado | 🟢 CONFIRMADO |
| `404 Not Found` | Par `(partida_id, atleta_id)` inexistente em `confirmacoes_presenca` (`firstOrFail()`) | 🟢 CONFIRMADO |
| `422 Unprocessable Entity` | `chegou_apos_t35` ausente ou não booleano | 🟢 CONFIRMADO |

---

## 4. Contrato de Estado Local (Frontend)

| Chave `localStorage` | Valores Aceitos | Default | Consumidor | Comportamento em Erro (Quota/Private Mode) | Confiança |
|----------------------|-----------------|---------|------------|--------------------------------------------|-----------|
| `naprancheta_protocolo_expanded` | `"true"` \| `"false"` | `true` (expandido) | `VestiarioTimeline.tsx:15-31` | Capturado via `try/catch` silencioso; mantém estado em memória React | 🟢 CONFIRMADO |

> **Nota de integração cliente-servidor:** Embora `api.getProtocoloVestiario()` esteja implementado em `src/services/api.ts:172-175`, o componente visual `VestiarioTimeline.tsx:11-41` ainda opera com contador regressivo local simulado (`useState(38)` com decremento a cada `15000ms`), sem consultar o endpoint `/protocolo-vestiario` em tempo real 🟡 INFERIDO.

---

> **Fonte original:** `_reversa_sdd/confirmacao-presenca/contracts.md`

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

---

> **Fonte original:** `_reversa_sdd/prancheta-tatica/contracts.md`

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

---

> **Fonte original:** `_reversa_sdd/tesoureiro-vaquinha/contracts.md`

# Tesoureiro & Vaquinha, Contratos Externos (HTTP, Clipboard & RBAC)

> Contratos operacionais expostos e consumidos pela unit `tesoureiro-vaquinha` na arquitetura full-stack React 19 + Laravel 11.

## Visão Geral dos Contratos

A unit expõe leitura pública do extrato da vaquinha da partida, baixa manual idempotente de pagamento PIX por atleta e encerramento transacional da vaquinha com destinação automática do excedente ao Caixa Geral do clube. As mutações exigem token Sanctum e papel `financeiro` ou `geral` (com bypass `root`) 🟢 CONFIRMADO (`backend/routes/api.php:64, 78-79`, `VaquinhaController.php:16-112`).

| Tipo | Identificador | Autenticação / Papel | Direção | Confiança |
|------|---------------|----------------------|---------|-----------|
| HTTP REST | `GET /api/partidas/{id}/vaquinha` | Pública (sem token) | Entrada → Saída JSON (totais + `lancamentos`) | 🟢 CONFIRMADO |
| HTTP REST | `POST /api/partidas/{id}/vaquinha/{atletaId}/baixa` | `auth:sanctum` + `role:financeiro,geral` (`root` incluso) | Entrada (sem body) → Saída JSON | 🟢 CONFIRMADO |
| HTTP REST | `POST /api/partidas/{id}/vaquinha/encerrar` | `auth:sanctum` + `role:financeiro,geral` (`root` incluso) | Entrada (sem body) → Saída JSON (transacional) | 🟢 CONFIRMADO |
| Clipboard API | `navigator.clipboard.writeText(chavePix)` | Local (cliente) | Escrita da chave PIX fixa `'11943210987'` | 🟢 CONFIRMADO |
| Clipboard API | `navigator.clipboard.writeText(resumoWhatsApp)` | Local (cliente) | Escrita do resumo textual formatado para WhatsApp | 🟢 CONFIRMADO |

---

## 1. `GET /api/partidas/{id}/vaquinha`

Consolida os lançamentos de cobrança da partida (`vaquinha_lancamentos`) com eager loading de `atleta` e `tesoureiro`, calculando totais em centavos 🟢 CONFIRMADO (`VaquinhaController.php:16-37`).

### Parâmetros de Entrada

| Parâmetro | Local | Tipo | Obrigatório | Validação | Confiança |
|-----------|-------|------|-------------|-----------|-----------|
| `id` | Path (`partidaId`) | `string` (UUID) | Sim | `Partida::findOrFail($partidaId)` | 🟢 CONFIRMADO |

### Regras de Cálculo dos Totais

| Campo | Fórmula no Backend | Confiança |
|-------|-------------------|-----------|
| `total_arrecadado_centavos` | `Σ valor_devido_centavos` onde `status = 'pago'` | 🟢 CONFIRMADO |
| `total_esperado_centavos` | `Σ valor_devido_centavos` de todos os lançamentos (pagos + pendentes) | 🟢 CONFIRMADO |
| `saldo_excedente_centavos` | `max(0, total_arrecadado - partida.meta_arrecadacao_centavos)` | 🟢 CONFIRMADO |

### Payload de Resposta (`200 OK`)

```json
{
  "partida_id": "33333333-3333-3333-3333-333333333333",
  "meta_arrecadacao_centavos": 30000,
  "valor_cota_centavos": 2500,
  "chave_pix": "tesouraria@naprancheta.com.br",
  "total_arrecadado_centavos": 25000,
  "total_esperado_centavos": 37500,
  "saldo_excedente_centavos": 0,
  "lancamentos": [
    {
      "id": "uuid-lancamento",
      "partida_id": "33333333-3333-3333-3333-333333333333",
      "atleta_id": "22222222-2222-2222-2222-222222222201",
      "valor_devido_centavos": 2500,
      "status": "pago",
      "pago_em": "2026-09-20T09:40:00.000000Z",
      "tesoureiro_id": "uuid-user-financeiro",
      "metodo_pagamento": "pix",
      "comprovante_ref": null,
      "atleta": { "id": "22222222-2222-2222-2222-222222222201", "nome": "Lucas Mendes" },
      "tesoureiro": { "id": "uuid-user-financeiro", "name": "Tesoureiro do Dia" }
    }
  ]
}
```

---

## 2. `POST /api/partidas/{id}/vaquinha/{atletaId}/baixa`

Registra a quitação manual (conferência do PIX recebido pelo Tesoureiro do Dia) de um lançamento pendente, com idempotência por status 🟢 CONFIRMADO (`VaquinhaController.php:39-68`).

### Headers e Autorização

| Header / Middleware | Regra | Resposta de Falha | Confiança |
|---------------------|-------|-------------------|-----------|
| `Authorization: Bearer <token>` | Obrigatório (`auth:sanctum`) | `401 Unauthorized` | 🟢 CONFIRMADO |
| Middleware `role:financeiro,geral` | Aceita `user.role` em `['financeiro', 'geral', 'root']` | `403 Forbidden` | 🟢 CONFIRMADO |

### Parâmetros de Entrada

| Campo | Local | Tipo | Obrigatório | Regra | Confiança |
|-------|-------|------|-------------|-------|-----------|
| `id` | Path | `string` (UUID) | Sim | `Partida::findOrFail` | 🟢 CONFIRMADO |
| `atletaId` | Path | `string` (UUID) | Sim | Lançamento `(partida_id, atleta_id)` deve existir (`firstOrFail`) | 🟢 CONFIRMADO |
| `tesoureiro_id` | Body JSON | `string` (UUID) | Não | Usado apenas quando `$request->user()` é nulo (inalcançável sob `auth:sanctum`) | 🟡 INFERIDO |

### Respostas

| Status | Condição | Mensagem JSON | Confiança |
|--------|----------|---------------|-----------|
| `200 OK` | Lançamento `pendente` → `pago`, `pago_em = now()`, `tesoureiro_id = user.id` | `"Baixa de pagamento registrada com sucesso."` + `lancamento` com `atleta` e `tesoureiro` | 🟢 CONFIRMADO |
| `200 OK` | Lançamento já `pago` (idempotência, sem regravação) | `"Lançamento já quitado anteriormente."` | 🟢 CONFIRMADO |
| `401 Unauthorized` | Sem token | `"Unauthenticated."` | 🟢 CONFIRMADO |
| `403 Forbidden` | Papel não autorizado | Mensagem do middleware `CheckRole` | 🟢 CONFIRMADO |
| `404 Not Found` | Partida inexistente ou atleta sem lançamento na partida | `ModelNotFoundException` | 🟢 CONFIRMADO |

---

## 3. `POST /api/partidas/{id}/vaquinha/encerrar`

Encerra a vaquinha da partida dentro de `DB::transaction`: calcula o total arrecadado, abate a meta (taxa de arbitragem / `meta_arrecadacao_centavos`) e, havendo excedente, cria crédito em `caixa_movimentacoes` com `tipo = 'credito_excedente_partida'` 🟢 CONFIRMADO (`VaquinhaController.php:70-112`).

### Headers e Autorização

Idênticos ao endpoint de baixa (`auth:sanctum` + `role:financeiro,geral`) 🟢 CONFIRMADO.

### Efeitos Colaterais

| Condição | Efeito | Confiança |
|----------|--------|-----------|
| `excedente > 0` | `INSERT` em `caixa_movimentacoes` com `time_id = partida.time_id`, `partida_id`, `tipo = 'credito_excedente_partida'`, `valor_centavos = excedente`, `descricao = "Excedente de vaquinha da partida contra {adversario}"`, `responsavel_id = user.id`, `data_movimentacao = now()` | 🟢 CONFIRMADO |
| `excedente = 0` | Nenhuma movimentação criada; `movimentacao_caixa = null` | 🟢 CONFIRMADO |
| Sempre | Recalcula `saldo_geral_equipe_centavos = Σ caixa_movimentacoes.valor_centavos` do `time_id` | 🟢 CONFIRMADO |

### Payload de Resposta (`200 OK`)

```json
{
  "message": "Vaquinha encerrada. Taxa da arbitragem quitada.",
  "total_arrecadado_centavos": 37500,
  "meta_paga_centavos": 30000,
  "saldo_excedente_centavos": 7500,
  "movimentacao_caixa": {
    "id": "uuid-movimentacao",
    "time_id": "11111111-1111-1111-1111-111111111111",
    "partida_id": "33333333-3333-3333-3333-333333333333",
    "tipo": "credito_excedente_partida",
    "valor_centavos": 7500,
    "descricao": "Excedente de vaquinha da partida contra Unidos da Vila FC",
    "responsavel_id": "uuid-user-financeiro",
    "data_movimentacao": "2026-09-20T12:10:00.000000Z"
  },
  "saldo_geral_equipe_centavos": 157500
}
```

### Códigos de Status HTTP

| Status | Condição | Confiança |
|--------|----------|-----------|
| `200 OK` | Encerramento processado (com ou sem excedente) | 🟢 CONFIRMADO (`ParityTest.php:192-206`) |
| `401 Unauthorized` | Sem token Sanctum | 🟢 CONFIRMADO |
| `403 Forbidden` | Papel não autorizado | 🟢 CONFIRMADO |
| `404 Not Found` | Partida inexistente | 🟢 CONFIRMADO |

---

## 4. Contratos de Cliente (Clipboard & Adaptação de Unidades)

### 4.1 Conversão Centavos ↔ Reais

| Origem (API, centavos `int`) | Destino (Frontend, reais `number`) | Regra | Evidência | Confiança |
|------------------------------|-----------------------------------|-------|-----------|-----------|
| `vaquinhas[].valor_devido_centavos` | `coletas[].valor_pago` | `(v.valor_devido_centavos \|\| 2500) / 100` | `api.ts:324` | 🟢 CONFIRMADO |
| `partida.taxa_arbitragem_centavos` (alias de `valor_cota_centavos`) | `evento.valor_taxa_jogo` | `(p.taxa_arbitragem_centavos \|\| 2500) / 100` | `api.ts:355`, `Partida.php:77-80` | 🟢 CONFIRMADO |
| `saldo_excedente_centavos`, `saldo_geral_equipe_centavos` | `encerradoInfo.saldoExcedente`, `encerradoInfo.saldoGeral` | `/ 100` | `TesoureiroColeta.tsx:41-44` | 🟢 CONFIRMADO |

### 4.2 Formato do Resumo para WhatsApp (`handleCopyResumoWhatsApp`)

```text
⚽ *NA PRANCHETA — VAQUINHA DO JOGO*
Partida: {evento.titulo}
Taxa por Atleta: R$ {valor_taxa_jogo.toFixed(2)}
Arrecadado: R$ {totalArrecadado.toFixed(2)} / R$ {totalEsperado.toFixed(2)}
PIX Tesoureiro ({evento.tesoureiro_nome}): 11943210987

*Pendentes (N):*
❌ {apelido || nome || 'Atleta'}

*Pagos (M):*
✅ {apelido || nome || 'Atleta'}
```

🟢 CONFIRMADO (`TesoureiroColeta.tsx:79-103`). A chave PIX exibida/copiada é a constante local `'11943210987'`, e não o campo `chave_pix` retornado pela API (`partidas.chave_pix_cobranca`) 🟢 CONFIRMADO (`TesoureiroColeta.tsx:71`).

### 4.3 Contrato Offline de Encerramento

Quando `apiConnected === false`, `App.tsx:handleEncerrarVaquinha` retorna um payload sintético fixo sem chamar a API: `{ message: 'Modo offline: taxa quitada', saldo_excedente_centavos: 2500, saldo_geral_equipe_centavos: 15000 }` 🟢 CONFIRMADO (`App.tsx:479-488`).

---

> **Fonte original:** `_reversa_sdd/scout-pos-jogo/contracts.md`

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

---

> **Fonte original:** `_reversa_sdd/almoxarifado-patrimonio/contracts.md`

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

---

> **Fonte original:** `_reversa_sdd/onboarding-elenco/contracts.md`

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

---

> **Fonte original:** `_reversa_sdd/autenticacao-rbac/contracts.md`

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

---

> **Fonte original:** `_reversa_sdd/painel-admin-backoffice/contracts.md`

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

---

> **Fonte original:** `_reversa_sdd/whitelabel-assinaturas/contracts.md`

# Whitelabel & Assinaturas, Contratos Externos (HTTP & RBAC)

> Contratos operacionais expostos pela unit `whitelabel-assinaturas` (`backend/routes/api.php:21-25, 41-46`).

## Visão Geral dos Contratos

| Tipo | Identificador | Autenticação / Papel | Direção | Confiança |
|------|---------------|----------------------|---------|-----------|
| HTTP REST | `POST /api/onboarding` | Pública | Dados do clube + gestor → `{token, user, tenant}` | 🟢 CONFIRMADO |
| HTTP REST | `GET /api/planos` | Pública | Lista de `Plano` ativos ordenados por preço mensal | 🟢 CONFIRMADO |
| HTTP REST | `POST /api/webhooks/pagamentos` | Pública (gateway) | Payload de pagamento → `{status, event_id}` | 🟢 CONFIRMADO |
| HTTP REST | `GET /api/tenant/branding` | `auth:sanctum` | Bearer → Branding + status trial do clube | 🟢 CONFIRMADO |
| HTTP REST | `PUT /api/tenant/branding` | `auth:sanctum` + `gestor\|geral\|root` | `{sigla, escudo_url, cor_primaria, cor_secundaria}` → `{tenant}` | 🟢 CONFIRMADO |
| HTTP REST | `POST /api/assinaturas/checkout` | `auth:sanctum` | `{plano_slug, ciclo?, metodo_pagamento?}` → Fatura PIX | 🟢 CONFIRMADO |
| HTTP REST | `GET /api/assinaturas/minha` | `auth:sanctum` | Bearer → Status da assinatura e faturas do clube | 🟢 CONFIRMADO |

---

## Detalhamento dos Payloads Principais

### `POST /api/onboarding`
- **Obrigatórios:** `nome_clube` (`max:100`), `nome_gestor` (`max:255`), `email` (`email|unique:users,email`), `password` (`min:6|confirmed`) 🟢 CONFIRMADO (`OnboardingController.php:24-32`).
- **Opcionais:** `sigla` (`max:10`), `modalidade` (`max:50`), `phone` (`max:20`).

### `PUT /api/tenant/branding`
- **Regras:** `cor_primaria` e `cor_secundaria` devem casar com `/^#([A-Fa-f0-9]{6})$/` 🟢 CONFIRMADO (`TenantBrandingController.php:67-72`).
- **Falhas:** `401` sem token, `403` se não for `gestor`/`geral`/`root`, `404` se usuário sem `time_id` válido.

### `POST /api/assinaturas/checkout`
- **Body:** `plano_slug` (`required|exists:planos,slug`), `ciclo` (`mensal|anual`, default `mensal`), `metodo_pagamento` (`pix|cartao_credito`, default `pix`) 🟢 CONFIRMADO (`BillingController.php:43-51`).
- **Resposta `200 OK`:** inclui `fatura_id`, `valor_centavos`, `valor_formatado`, `pix_copia_cola`, `pix_qrcode_url`, `expira_em`.

---

> **Fonte original:** `_reversa_sdd/landing-investidores-pwa/contracts.md`

# Landing Page, Investidores & PWA, Contratos Externos (HTTP & Cache)

> Contratos operacionais expostos pela unit `landing-investidores-pwa`.

## Visão Geral dos Contratos

| Tipo | Identificador | Autenticação / Limite | Direção | Confiança |
|------|---------------|-----------------------|---------|-----------|
| HTTP REST | `POST /api/leads/investor` | Pública + `throttle:10,1` | Body JSON → `201 Created` | 🟢 CONFIRMADO |
| HTTP REST | `GET /api/admin/leads/investor` | `auth:sanctum` + `role:root` | Query (`tipo_investidor`, `status`, `page`) → Lista paginada (20/pág.) | 🟢 CONFIRMADO |
| Service Worker | Workbox `NetworkFirst` `/api/partidas/.*` | Cliente (PWA) | Timeout 3s, maxEntries 10, TTL 7 dias | 🟢 CONFIRMADO |

---

## 1. `POST /api/leads/investor`

- **Schema de Entrada:**
  - `nome` (`required|string|max:255`)
  - `email` (`required|email|max:255`)
  - `telefone` (`required|string|max:50`)
  - `tipo_investidor` (`required|string|in:anjo,fundo_vc,arena_liga,outro`)
  - `ticket_estimado` (`nullable|string|max:100`)
  - `mensagem` (`nullable|string|max:2000`) 🟢 CONFIRMADO (`InvestorLeadController.php:17-24`).
- **Resposta `201 Created`:**
  ```json
  {
    "success": true,
    "message": "Lead registrado com sucesso. Nossa equipe entrará em contato em breve.",
    "data": { "id": 1, "nome": "...", "tipo_investidor": "fundo_vc", "created_at": "..." }
  }
  ```
- **Resposta `429 Too Many Requests`:** acima de 10 requisições/minuto por IP (`throttle:10,1`).

---

> **Fonte original:** `_reversa_sdd/design-system-m3/contracts.md`

# Design System Material Design 3, Contratos de Componentes & Tokens

> Contratos de interface TypeScript, tokens CSS públicos e chaves de armazenamento da unit `design-system-m3`.

## 1. Tokens CSS Públicos (`src/index.css`)

| Categoria | Tokens Principais | Dark Default | Light (`[data-theme="light"]`) | Confiança |
|---|---|---|---|---|
| Primary | `--md-sys-color-primary` / `--md-sys-color-on-primary` | `#78dcaa` / `#003823` | `#006c47` / `#ffffff` | 🟢 CONFIRMADO |
| Primary Container | `--md-sys-color-primary-container` / `--md-sys-color-on-primary-container` | `#005235` / `#94f9c5` | `#94f9c5` / `#002113` | 🟢 CONFIRMADO |
| Secondary / Container | `--md-sys-color-secondary` / `--md-sys-color-secondary-container` | `#b4ccb9` / `#364b3d` | `#4d6354` / `#d0e8d5` | 🟢 CONFIRMADO |
| Tertiary / Container | `--md-sys-color-tertiary` / `--md-sys-color-tertiary-container` | `#f3c476` / `#5f4100` | `#7d5700` / `#ffdea8` | 🟢 CONFIRMADO |
| Error / Container | `--md-sys-color-error` / `--md-sys-color-error-container` | `#ffb4ab` / `#93000a` | `#ba1a1a` / `#ffdad6` | 🟢 CONFIRMADO |
| Surface Hierarchy | `--md-sys-color-surface`, `surface-container-lowest` .. `highest` | `#0f1512`, `#0a0f0d` .. `#303633` | `#f5fbf5`, `#ffffff` .. `#dee4df` | 🟢 CONFIRMADO |
| Outlines & Inverse | `--md-sys-color-outline`, `outline-variant`, `inverse-surface`, `inverse-on-surface`, `inverse-primary` | `#89938c`, `#3f4943`, `#dee4df`, `#2c322e`, `#006c47` | `#707973`, `#bfc9c2`, `#2c322e`, `#ecf2ec`, `#78dcaa` | 🟢 CONFIRMADO |

---

## 2. Contratos de Componentes TypeScript (`src/components/ui/`, `navigation/`, `contexts/`)

| Símbolo | Props / Assinatura | Valores / Comportamento | Evidência | Confiança |
|---|---|---|---|---|
| `useTheme()` | `() => { theme: 'dark' \| 'light', toggleTheme: () => void, setTheme: (m) => void }` | Persiste em `naprancheta_m3_theme` | `ThemeContext.tsx:5-49` | 🟢 CONFIRMADO |
| `M3Button` | `variant?: 'filled' \| 'tonal' \| 'outlined' \| 'text' \| 'elevated'`, `size?: 'sm' \| 'md' \| 'lg'`, `icon?: ReactNode` | Pill `rounded-full`; disabled usa opacidade 12%/38% de `on-surface` | `M3Button.tsx:3-93` | 🟢 CONFIRMADO |
| `M3Card` | `variant?: 'elevated' \| 'filled' \| 'outlined'`, `interactive?: boolean` | `rounded-2xl`, elevação 1 ou borda `outline-variant` | `M3Card.tsx:3-51` | 🟢 CONFIRMADO |
| `M3Chip` | `selected?: boolean`, `icon?: ReactNode`, `variant?: 'filter' \| 'assist' \| 'suggestion'` | Altura `h-8`, `rounded-lg`, exibe `<Check />` quando `filter && selected` | `M3Chip.tsx:4-46` | 🟢 CONFIRMADO |
| `M3SegmentedButton<T>` | `options: SegmentedOption<T>[]`, `value: T`, `onChange: (value: T) => void` | Grupo `rounded-full`, cada segmento usa `min-h-[40px]` | `M3SegmentedButton.tsx:4-61` | 🟢 CONFIRMADO |
| `M3Snackbar` | `message: string \| null`, `actionLabel?: string`, `onAction?: () => void`, `onClose: () => void`, `durationMs?: number` | Auto-dismiss em `durationMs` (default `4000ms`) | `M3Snackbar.tsx:5-68` | 🟢 CONFIRMADO |
| `NavigationRail` | `activeTab: AppTab`, `onSelectTab`, `canAccessTab`, `onOpenOnboarding`, `confirmadosCount?`, `caixaPendente?` | Visível apenas `hidden md:flex`, largura `88px` | `NavigationRail.tsx:6-130` | 🟢 CONFIRMADO |

---

> **Fonte original:** `_reversa_sdd/openapi/na-prancheta-api.yaml`

```yaml
openapi: 3.1.0
info:
  title: Na Prancheta API
  version: 1.0.0
  description: >
    Especificação OpenAPI consolidada a partir de backend/routes/api.php e dos
    contratos extraídos nas units do _reversa_sdd/ (Laravel 11 + Sanctum + RBAC).
servers:
  - url: http://127.0.0.1:8000/api
    description: Servidor local de desenvolvimento
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: Sanctum
paths:
  /onboarding:
    post:
      tags: [Whitelabel]
      summary: Auto-cadastro de nova agremiação e gestor (trial 14 dias)
      responses:
        "200": { description: Agremiação criada com token Sanctum }
        "422": { description: Erro de validação }
  /planos:
    get:
      tags: [Whitelabel]
      summary: Lista planos ativos
      responses:
        "200": { description: Lista de planos }
  /webhooks/pagamentos:
    post:
      tags: [Whitelabel]
      summary: Receptor idempotente de webhooks de pagamento
      responses:
        "200": { description: Evento processado ou already_processed }
  /auth/login:
    post:
      tags: [Autenticação]
      summary: Login clássico (e-mail ou telefone + senha)
      responses:
        "200": { description: Token Sanctum e dados do usuário }
        "401": { description: Credenciais inválidas }
        "422": { description: E-mail/telefone ausente }
  /auth/google:
    post:
      tags: [Autenticação]
      summary: Login via Google Identity Services (GIS)
      responses:
        "200": { description: Token Sanctum e dados do usuário }
        "401": { description: Token Google inválido }
  /auth/dev-login:
    post:
      tags: [Autenticação]
      summary: Login rápido por papel para desenvolvimento
      responses:
        "200": { description: Token Sanctum e dados do usuário }
  /auth/me:
    get:
      tags: [Autenticação]
      security: [{ bearerAuth: [] }]
      summary: Dados do usuário autenticado
      responses:
        "200": { description: Perfil e vínculo de atleta }
        "401": { description: Não autenticado }
  /auth/logout:
    post:
      tags: [Autenticação]
      security: [{ bearerAuth: [] }]
      summary: Revoga o token Sanctum atual
      responses:
        "200": { description: Sessão encerrada }
  /tenant/branding:
    get:
      tags: [Whitelabel]
      security: [{ bearerAuth: [] }]
      summary: Retorna branding da agremiação
      responses:
        "200": { description: Identidade visual e status de trial }
    put:
      tags: [Whitelabel]
      security: [{ bearerAuth: [] }]
      summary: Atualiza identidade visual (gestor, geral ou root)
      responses:
        "200": { description: Branding atualizado }
        "403": { description: Papel insuficiente }
  /assinaturas/checkout:
    post:
      tags: [Whitelabel]
      security: [{ bearerAuth: [] }]
      summary: Gera fatura e payload PIX para assinatura
      responses:
        "200": { description: Fatura e QR Code PIX gerados }
  /assinaturas/minha:
    get:
      tags: [Whitelabel]
      security: [{ bearerAuth: [] }]
      summary: Consulta assinatura ativa e histórico do clube
      responses:
        "200": { description: Dados da assinatura }
  /atletas:
    get:
      tags: [Elenco]
      summary: Lista atletas ativos do time
      responses:
        "200": { description: Lista de atletas }
    post:
      tags: [Elenco]
      security: [{ bearerAuth: [] }]
      summary: Cadastra novo atleta no elenco
      responses:
        "201": { description: Atleta criado }
        "422": { description: Erro de validação ou camisa duplicada }
  /locais:
    get:
      tags: [Cadastros]
      summary: Lista locais/campos ativos
      responses:
        "200": { description: Lista de locais }
  /adversarios:
    get:
      tags: [Cadastros]
      summary: Lista adversários ativos
      responses:
        "200": { description: Lista de adversários }
  /partidas/{id}:
    get:
      tags: [Partidas]
      summary: Detalhes completos da partida (público)
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200": { description: Dados da partida }
  /partidas/{id}/protocolo-vestiario:
    get:
      tags: [Vestiário]
      summary: Régua T-50/T-35/T-25 e status de chegada
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200": { description: Protocolo do vestiário }
  /partidas/{id}/presencas:
    post:
      tags: [Presença]
      security: [{ bearerAuth: [] }]
      summary: Confirma ou altera presença (teto de 14 + lista de espera)
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200": { description: Presença atualizada }
  /partidas/{id}/presencas/{atletaId}/chegada:
    post:
      tags: [Vestiário]
      security: [{ bearerAuth: [] }]
      summary: Registra chegada ao vestiário e aplica corte T-35
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string, format: uuid }
        - name: atletaId
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200": { description: Chegada registrada }
  /partidas/{id}/escalacao:
    get:
      tags: [Prancheta Tática]
      summary: Consulta escalação tática da partida
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200": { description: Escalação 4-3-3 }
    post:
      tags: [Prancheta Tática]
      security: [{ bearerAuth: [] }]
      summary: Salva escalação (role:tecnico,geral; bloqueia atrasados T-35)
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200": { description: Escalação salva }
        "422": { description: Atleta atrasado ou acima de 11 titulares }
  /partidas/{id}/vaquinha:
    get:
      tags: [Vaquinha]
      summary: Status de arrecadação e pagamentos da partida
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200": { description: Resumo da vaquinha }
  /partidas/{id}/vaquinha/{atletaId}/baixa:
    post:
      tags: [Vaquinha]
      security: [{ bearerAuth: [] }]
      summary: Registra baixa de pagamento (role:financeiro,geral)
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string, format: uuid }
        - name: atletaId
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200": { description: Baixa registrada }
  /partidas/{id}/vaquinha/encerrar:
    post:
      tags: [Vaquinha]
      security: [{ bearerAuth: [] }]
      summary: Encerra vaquinha e credita saldo no Caixa Geral (role:financeiro,geral)
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200": { description: Vaquinha encerrada }
  /partidas/{id}/almoxarifado:
    get:
      tags: [Almoxarifado]
      summary: Status das malas e inventário ativo
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200": { description: Conferência e itens }
  /partidas/{id}/almoxarifado/fechar-malas:
    post:
      tags: [Almoxarifado]
      security: [{ bearerAuth: [] }]
      summary: Tríplice conferência e Trava da Resenha (role:almoxarifado,geral)
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200": { description: Resenha liberada }
        "422": { description: Conferência reprovada }
  /partidas/{id}/scouts:
    get:
      tags: [Scout]
      summary: Lista scouts e MVP da partida
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200": { description: Scouts da partida }
  /partidas/{id}/scouts/{atletaId}:
    post:
      tags: [Scout]
      security: [{ bearerAuth: [] }]
      summary: Salva/atualiza scout e MVP único (role:tecnico,geral)
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string, format: uuid }
        - name: atletaId
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200": { description: Scout salvo }
  /leads/investor:
    post:
      tags: [Landing]
      summary: Registra lead de investidor (throttle:10,1)
      responses:
        "201": { description: Lead registrado }
        "429": { description: Rate limit excedido }
  /admin/users:
    get:
      tags: [Admin ROOT]
      security: [{ bearerAuth: [] }]
      summary: Lista usuários (role:root)
      responses: { "200": { description: OK } }
    post:
      tags: [Admin ROOT]
      security: [{ bearerAuth: [] }]
      summary: Cria usuário (role:root)
      responses: { "201": { description: Criado } }
  /admin/atletas:
    get:
      tags: [Admin ROOT]
      security: [{ bearerAuth: [] }]
      summary: Lista todos os atletas (role:root)
      responses: { "200": { description: OK } }
    post:
      tags: [Admin ROOT]
      security: [{ bearerAuth: [] }]
      summary: Cria atleta (role:root)
      responses: { "201": { description: Criado } }
  /admin/partidas:
    get:
      tags: [Admin ROOT]
      security: [{ bearerAuth: [] }]
      summary: Lista partidas (role:root)
      responses: { "200": { description: OK } }
    post:
      tags: [Admin ROOT]
      security: [{ bearerAuth: [] }]
      summary: Cria partida calculando T-70 e T-35 (role:root)
      responses: { "201": { description: Criado } }
  /admin/caixa:
    get:
      tags: [Admin ROOT]
      security: [{ bearerAuth: [] }]
      summary: Extrato e saldo do Caixa Geral (role:root)
      responses: { "200": { description: OK } }
    post:
      tags: [Admin ROOT]
      security: [{ bearerAuth: [] }]
      summary: Lança movimentação no Caixa Geral (role:root)
      responses: { "201": { description: Criado } }
  /admin/patrimonio:
    get:
      tags: [Admin ROOT]
      security: [{ bearerAuth: [] }]
      summary: Lista patrimônio esportivo (role:root)
      responses: { "200": { description: OK } }
    post:
      tags: [Admin ROOT]
      security: [{ bearerAuth: [] }]
      summary: Cadastra item de patrimônio (role:root)
      responses: { "201": { description: Criado } }
  /admin/locais:
    get:
      tags: [Admin ROOT]
      security: [{ bearerAuth: [] }]
      summary: Lista locais/campos (role:root)
      responses: { "200": { description: OK } }
    post:
      tags: [Admin ROOT]
      security: [{ bearerAuth: [] }]
      summary: Cadastra local/campo (role:root)
      responses: { "201": { description: Criado } }
  /admin/adversarios:
    get:
      tags: [Admin ROOT]
      security: [{ bearerAuth: [] }]
      summary: Lista adversários (role:root)
      responses: { "200": { description: OK } }
    post:
      tags: [Admin ROOT]
      security: [{ bearerAuth: [] }]
      summary: Cadastra adversário (role:root)
      responses: { "201": { description: Criado } }
  /admin/scouts:
    get:
      tags: [Admin ROOT]
      security: [{ bearerAuth: [] }]
      summary: Lista scouts (role:root)
      responses: { "200": { description: OK } }
    post:
      tags: [Admin ROOT]
      security: [{ bearerAuth: [] }]
      summary: Cria/sobrescreve scout (role:root)
      responses: { "201": { description: Salvo } }
  /admin/leads/investor:
    get:
      tags: [Admin ROOT]
      security: [{ bearerAuth: [] }]
      summary: Lista leads de investidores paginados (role:root)
      responses: { "200": { description: OK } }
  /admin/times:
    get:
      tags: [Admin ROOT]
      security: [{ bearerAuth: [] }]
      summary: Lista agremiações whitelabel (role:root)
      responses: { "200": { description: OK } }
  /admin/impersonate:
    post:
      tags: [Admin ROOT]
      security: [{ bearerAuth: [] }]
      summary: Inicia sessão auditada de suporte para um time_id (role:root)
      responses: { "200": { description: Token e dados do tenant } }
  /admin/stop-impersonate:
    post:
      tags: [Admin ROOT]
      security: [{ bearerAuth: [] }]
      summary: Encerra sessão de impersonation (role:root)
      responses: { "200": { description: Sessão encerrada } }
```

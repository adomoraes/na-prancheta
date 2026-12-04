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


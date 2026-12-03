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


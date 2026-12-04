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


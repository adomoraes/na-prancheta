# Design — Whitelabel & Assinaturas (`whitelabel-assinaturas`)

> Descreve COMO o fluxo multi-tenant, personalização visual e ciclo de faturamento operam entre SPA e Laravel 11.

## Fluxo Principal

1. O gestor cria sua agremiação em `ClubOnboardingModal.tsx` → `POST /api/onboarding`, recebendo `token` Sanctum e objeto `tenant` 🟢 CONFIRMADO (`OnboardingController.php:22-97`).
2. Na operação, a SPA consulta `GET /api/tenant/branding` para aplicar `cor_primaria`, `cor_secundaria`, `sigla` e `escudo_url`; o gestor pode editar via `TenantBrandingModal.tsx` → `PUT /api/tenant/branding` 🟢 CONFIRMADO (`TenantBrandingController.php:15-87`).
3. Para assinar ou fazer upgrade, `PlansCheckoutModal.tsx` lista `GET /api/planos` e solicita `POST /api/assinaturas/checkout`, exibindo PIX Copia e Cola e QR Code 🟢 CONFIRMADO (`BillingController.php:20-88`).
4. Quando o gateway envia `POST /api/webhooks/pagamentos`, `WebhookController::handle` valida idempotência em `webhook_events`, marca a fatura como `'paga'` e faz `updateOrCreate` na tabela `assinaturas` 🟢 CONFIRMADO (`WebhookController.php:22-115`).

```mermaid
sequenceDiagram
    participant G as Gestor (SPA)
    participant API as BillingController
    participant WH as WebhookController
    participant DB as faturas_cobranca / assinaturas

    G->>API: POST /api/assinaturas/checkout {plano_slug, ciclo}
    API->>DB: Cria FaturaCobranca (status: pendente)
    API-->>G: 200 {fatura_id, pix_copia_cola, pix_qrcode_url}
    WH->>DB: Verifica WebhookEvent(event_id)
    alt Já processado
        WH-->>WH: Retorna already_processed (200)
    else Inédito
        WH->>DB: Atualiza FaturaCobranca (paga) + Assinatura (ativa)
    end
```

## Componentes e Responsabilidades

| Componente | Arquivo | Responsabilidade | Confiança |
|------------|---------|------------------|-----------|
| `OnboardingController` | `backend/app/Http/Controllers/Api/OnboardingController.php` | Criação atômica de `Time` + `User` (`gestor`) + token | 🟢 |
| `TenantBrandingController` | `backend/app/Http/Controllers/Api/TenantBrandingController.php` | Leitura e atualização de identidade visual do tenant | 🟢 |
| `BillingController` | `backend/app/Http/Controllers/Api/BillingController.php` | Planos públicos, checkout PIX/cartão e status da assinatura | 🟢 |
| `WebhookController` | `backend/app/Http/Controllers/Api/WebhookController.php` | Processamento transacional e idempotente de pagamentos | 🟢 |
| Modais Whitelabel | `src/components/whitelabel/*.tsx` | UI de cadastro de clube, planos/checkout, branding e banner de impersonation | 🟢 |


# Whitelabel & Assinaturas (`whitelabel-assinaturas`)

> Especificação operacional da unit `whitelabel-assinaturas` (`doc_level = detalhado`). Foca no QUE a unit faz para multi-tenancy de agremiações, personalização visual, checkout PIX/cartão e ativação idempotente via webhook.

## Visão Geral
Permite que novas agremiações esportivas façam auto-cadastro com período de avaliação de 14 dias, personalizem sua identidade visual (sigla, escudo e cores hex), consultem planos, gerem checkout PIX/cartão e tenham suas assinaturas ativadas de forma idempotente por webhook de pagamento 🟢 CONFIRMADO (`OnboardingController.php`, `BillingController.php`, `TenantBrandingController.php`, `WebhookController.php`).

## Responsabilidades
- Cadastrar novas agremiações (`Time`) com slug único, trial de 14 dias e usuário `gestor` em transação atômica (`POST /api/onboarding`) 🟢 CONFIRMADO (`OnboardingController.php:22-97`).
- Expor catálogo público de planos ativos (`GET /api/planos`) e status da assinatura do clube (`GET /api/assinaturas/minha`) 🟢 CONFIRMADO (`BillingController.php:20-25, 93-136`).
- Gerar faturas de cobrança (`FaturaCobranca`) com payload PIX Copia e Cola e URL de QR Code (`POST /api/assinaturas/checkout`) 🟢 CONFIRMADO (`BillingController.php:30-88`).
- Consultar e atualizar branding do clube (`GET/PUT /api/tenant/branding`), restrito a `gestor`, `geral` ou `root` na escrita 🟢 CONFIRMADO (`TenantBrandingController.php:15-87`).
- Processar webhooks de pagamento com controle de idempotência por `event_id` (`POST /api/webhooks/pagamentos`) 🟢 CONFIRMADO (`WebhookController.php:22-115`).

## Regras de Negócio
- **RN-WA-01 (Trial de 14 Dias e Plano Campeão):** Toda agremiação criada via `/api/onboarding` nasce com `status: 'trial'`, `trial_ends_at = now + 14 dias`, cores padrão `#10b981` / `#0f172a`, e plano inicial `'campeao'` (se existir) 🟢 CONFIRMADO (`OnboardingController.php:44-57`).
- **RN-WA-02 (Unicidade de Slug):** Slugs repetidos recebem sufixo incremental (`-1`, `-2`, ...) até garantir unicidade em `times.slug` 🟢 CONFIRMADO (`OnboardingController.php:35-41`).
- **RN-WA-03 (Governança de Branding):** Leitura de `/api/tenant/branding` faz fallback para `Time::first()` se o usuário não tiver `time_id`; atualização (`PUT`) exige papel `gestor`, `geral` ou `root` e cores no formato `#RRGGBB` 🟢 CONFIRMADO (`TenantBrandingController.php:19-24, 58-72`).
- **RN-WA-04 (Idempotência de Webhook):** Se `WebhookEvent` já possuir `event_id` (do body, header `X-Event-ID` ou MD5 do payload), o endpoint retorna `200` com `status: 'already_processed'` sem reprocessar fatura ou assinatura 🟢 CONFIRMADO (`WebhookController.php:25-39`).
- **RN-WA-05 (Ciclos de Cobrança):** Ciclo `'mensal'` concede 30 dias de vigência e usa `preco_mensal_centavos`; `'anual'` concede 365 dias e usa `preco_anual_centavos` 🟢 CONFIRMADO (`BillingController.php:53`, `WebhookController.php:71`).

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|------------|-------------------|
| RF-WA-01 | Auto-cadastro de agremiação + gestor (`POST /api/onboarding`) | Must | Cria `Time` + `User` (`gestor`) e retorna token Sanctum |
| RF-WA-02 | Branding do clube (`GET/PUT /api/tenant/branding`) | Must | Retorna identidade atual e valida `#RRGGBB` no `PUT` |
| RF-WA-03 | Catálogo de planos e geração de checkout PIX/cartão | Must | Cria `FaturaCobranca` pendente com vencimento em 24h |
| RF-WA-04 | Processamento idempotente de webhook de pagamento | Must | Liquida fatura, ativa/atualiza `Assinatura` e ignora eventos repetidos |
| RF-WA-05 | Modais de onboarding, planos e branding + banner de impersonation | Should | Componentes React em `src/components/whitelabel/` integrados à API |

## Requisitos Não Funcionais

| Tipo | Requisito inferido | Evidência no código | Confiança |
|------|--------------------|---------------------|-----------|
| Atomicidade | Criação de clube + gestor em `DB::transaction` | `OnboardingController.php:34` | 🟢 |
| Idempotência | Deduplicação por `WebhookEvent.event_id` em `DB::transaction` | `WebhookController.php:33-41` | 🟢 |
| Segurança | Escrita de branding protegida por `auth:sanctum` e verificação de `gestor`/`geral`/`root` | `TenantBrandingController.php:58-60` | 🟢 |

## Critérios de Aceitação

```gherkin
Dado um formulário válido de nova agremiação
Quando envia POST /api/onboarding com senha confirmada
Então cria o Time em trial de 14 dias, o User gestor e retorna token Sanctum

Dado um webhook já processado com o mesmo event_id
Quando é reenviado para POST /api/webhooks/pagamentos
Então retorna HTTP 200 com status "already_processed" sem duplicar assinatura
```

## Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|-----------|--------|---------------|
| Onboarding multi-tenant e branding | Must | Base da arquitetura whitelabel |
| Checkout de planos e webhook idempotente | Must | Monetização SaaS e ativação de assinatura |
| Banner de impersonation (`ImpersonationBanner.tsx`) | Should | Suporte operacional para `root` |

## Rastreabilidade de Código

| Arquivo | Função / Classe | Cobertura |
|---------|-----------------|-----------|
| `backend/app/Http/Controllers/Api/OnboardingController.php` | `OnboardingController` | 🟢 |
| `backend/app/Http/Controllers/Api/BillingController.php` | `BillingController` | 🟢 |
| `backend/app/Http/Controllers/Api/TenantBrandingController.php` | `TenantBrandingController` | 🟢 |
| `backend/app/Http/Controllers/Api/WebhookController.php` | `WebhookController` | 🟢 |
| `src/components/whitelabel/ClubOnboardingModal.tsx` | `ClubOnboardingModal` | 🟢 |
| `src/components/whitelabel/PlansCheckoutModal.tsx` | `PlansCheckoutModal` | 🟢 |
| `src/components/whitelabel/TenantBrandingModal.tsx` | `TenantBrandingModal` | 🟢 |
| `src/components/whitelabel/ImpersonationBanner.tsx` | `ImpersonationBanner` | 🟢 |


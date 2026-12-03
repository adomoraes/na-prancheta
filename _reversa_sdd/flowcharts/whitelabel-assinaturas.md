# Fluxograma — Módulo `whitelabel-assinaturas`

> Onboarding Multi-Tenant, Trial de 14 Dias, Branding Dinâmico, Checkout PIX e Middleware `EnsureTenantContext`

```mermaid
flowchart TD
    Visitor(["Novo Gestor acessa auto-cadastro do clube"]) --> PostOnboarding["POST /api/onboarding (nome_clube, sigla, modalidade, gestor)"]
    PostOnboarding --> CreateTenant["Cria Time (status='trial', trial_ends_at=+14d, plano='campeao') + User (role='gestor')"]
    CreateTenant --> ApplyTheme["Hidrata TenantBranding e aplica --club-primary / --club-secondary no :root"]
    ApplyTheme --> UseSystem["Gestor e atletas operam o sistema durante o Trial"]
    UseSystem --> MiddlewareCheck{"EnsureTenantContext: $time->isSuspenso()?"}
    MiddlewareCheck -- "Não (Trial vigente ou Ativo)" --> AllowRequest(["Permite leitura e mutações operacionais"])
    MiddlewareCheck -- "Sim (Trial expirado ou Suspenso)" --> IsMutation{"Método POST/PUT/PATCH/DELETE fora de /assinaturas?"}
    IsMutation -- "Sim" --> Block402["Retorna HTTP 402 Payment Required e abre PlansCheckoutModal"]
    IsMutation -- "Não (GET ou rota de billing)" --> AllowRequest
    Block402 --> CheckoutPix["POST /api/assinaturas/checkout gera FaturaCobranca e QR Code PIX"]
    CheckoutPix --> WebhookPay["POST /api/webhooks/pagamentos concilia fatura e ativa Assinatura"]
    WebhookPay --> ReactivateClub(["Atualiza Time.status = 'ativo' e libera mutações"])
```


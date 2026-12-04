# Tasks — Whitelabel & Assinaturas (`whitelabel-assinaturas`)

> Tarefas implementadas no sistema legado com rastreabilidade ao código-fonte.

## Lista de Tarefas

- [x] **T-WA-01**: Implementar onboarding público de agremiação e gestor com trial de 14 dias (`OnboardingController.php:22-97`)
  - Critério de pronto: Gerar slug único, criar `Time` + `User` (`gestor`) em transação e emitir token Sanctum.
  - Confiança: 🟢 CONFIRMADO

- [x] **T-WA-02**: Implementar leitura e edição de branding whitelabel (`TenantBrandingController.php:15-87`)
  - Critério de pronto: Validar cores hex `#RRGGBB` e restringir escrita a `gestor`, `geral` ou `root`.
  - Confiança: 🟢 CONFIRMADO

- [x] **T-WA-03**: Implementar catálogo de planos, checkout PIX/cartão e consulta de assinatura (`BillingController.php:20-136`)
  - Critério de pronto: Criar `FaturaCobranca` pendente com QR Code/Copia e Cola e expiração de 24h.
  - Confiança: 🟢 CONFIRMADO

- [x] **T-WA-04**: Implementar receptor de webhook idempotente (`WebhookController.php:22-115`)
  - Critério de pronto: Deduplicar por `event_id` e ativar `Assinatura` dentro de `DB::transaction`.
  - Confiança: 🟢 CONFIRMADO

- [x] **T-WA-05**: Construir componentes UI whitelabel (`src/components/whitelabel/*.tsx`)
  - Critério de pronto: Modais de onboarding, planos/checkout, branding e banner de impersonation.
  - Confiança: 🟢 CONFIRMADO


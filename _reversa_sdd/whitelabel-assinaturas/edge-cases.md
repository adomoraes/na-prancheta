# Whitelabel & Assinaturas, Casos Extremos (Edge Cases)

> Casos de borda identificados nos controllers de onboarding, branding, billing e webhook (`doc_level = detalhado`).

## Matriz de Casos Extremos

| ID | Cenário Extremo | Entrada / Condição | Comportamento Atual no Código | Evidência | Confiança |
|----|-----------------|--------------------|-------------------------------|-----------|-----------|
| EC-WA-01 | `POST /api/webhooks/pagamentos` sem assinatura criptográfica | Chamada externa sem header HMAC/secret de gateway | O endpoint é público e não valida assinatura do provedor; depende apenas da unicidade de `event_id` e existência de `fatura_id` | `backend/routes/api.php:24`, `WebhookController.php:22-60` | 🟢 CONFIRMADO |
| EC-WA-02 | Payload PIX gerado com tamanho de valor fixo | `valor_centavos` com quantidade de dígitos diferente de 5 chars (ex.: `10000` = `100.00` vs `990` = `9.90`) | `BillingController` interpola `540{$valorReais}` (prefixo `54` + comprimento fixo `0`?) na string EMV mockada e usa QR externo `api.qrserver.com` | `BillingController.php:59, 68` | 🟢 CONFIRMADO |
| EC-WA-03 | `PUT /api/tenant/branding` para usuário sem `time_id` | `root` sem `time_id` vinculado tenta atualizar branding | `Time::find($user->time_id)` retorna `null` e responde `404` (`"Agremiação não encontrada."`), diferente do `GET` que faz fallback para `Time::first()` | `TenantBrandingController.php:19-24, 62-65` | 🟢 CONFIRMADO |
| EC-WA-04 | Webhook sem `event_id` e sem header `X-Event-ID` | Dois webhooks com payloads distintos para a mesma fatura | Gera `event_id = 'EVT-' . md5(json_encode($payload))`; payloads idênticos são deduplicados, mas payloads com timestamp diferente reprocessariam a fatura | `WebhookController.php:25-30` | 🟢 CONFIRMADO |
| EC-WA-05 | Nomes de clube gerando mesmo slug base | Dois cadastros `"FC União"` seguidos | O segundo recebe slug `"fc-uniao-1"` automaticamente via loop `while (Time::where('slug', $slug)->exists())` | `OnboardingController.php:35-41` | 🟢 CONFIRMADO |


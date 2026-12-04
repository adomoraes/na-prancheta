# Landing Page, Investidores & PWA (`landing-investidores-pwa`)

> Especificação operacional da unit `landing-investidores-pwa` (`doc_level = detalhado`). Foca no QUE a vitrine pública para investidores, captação de leads e camada PWA offline-first fazem.

## Visão Geral
Une a porta de entrada comercial na raiz `/` (vitrine Dark Mode com tese de mercado, showcase dos 5 pilares, calculadora de ROI e captação de leads de investidores via `POST /api/leads/investor`) à camada de Progressive Web App (manifest, cache offline Workbox e prompts de instalação/atualização em `PwaPrompt.tsx`) 🟢 CONFIRMADO (`LandingPage.tsx`, `LandingLeadModal.tsx`, `InvestorLeadController.php`, `PwaPrompt.tsx`, `vite.config.ts:12-96`).

## Responsabilidades
- Apresentar a proposta de valor, modelo de negócios, calculadora de ROI e acesso direto à demo operacional na raiz `/` (`LandingPage.tsx` e subcomponentes em `src/components/landing/`) 🟢 CONFIRMADO.
- Captar e persistir leads de investidores/parceiros (`anjo`, `fundo_vc`, `arena_liga`, `outro`) via `POST /api/leads/investor` com rate limiting 🟢 CONFIRMADO (`backend/routes/api.php:149`, `InvestorLeadController.php:15-48`).
- Disponibilizar instalação autônoma (Android/Desktop `beforeinstallprompt` e instruções iOS) e resiliência offline via Service Worker Workbox (`registerType: 'prompt'`) 🟢 CONFIRMADO (`vite.config.ts:13`, `PwaPrompt.tsx`).
- Exibir barra de status de rede (offline / reconectado) e toast de atualização de nova versão do Service Worker 🟢 CONFIRMADO (`PwaPrompt.tsx:44-90`).

## Regras de Negócio
- **RN-LI-01 (Rate Limiting Público de Leads):** A rota `POST /api/leads/investor` possui middleware `throttle:10,1` (máximo 10 requisições por minuto por IP) 🟢 CONFIRMADO (`backend/routes/api.php:149`).
- **RN-LI-02 (Taxonomia de Investidor e Origem Fixa):** `tipo_investidor` aceita exclusivamente `anjo`, `fundo_vc`, `arena_liga` ou `outro`; o backend grava `origem: 'landing_page'`, `status: 'novo'` e `ip_address` da requisição 🟢 CONFIRMADO (`InvestorLeadController.php:21, 33-35`).
- **RN-LI-03 (Cache Offline Workbox):** Assets estáticos (`js, css, html, ico, png, svg, woff2`) são cacheados no precache; Google Fonts usam `StaleWhileRevalidate`/`CacheFirst`; chamadas `/api/partidas/.*` usam `NetworkFirst` com timeout de 3s e expiração de 7 dias 🟢 CONFIRMADO (`vite.config.ts:51-94`).
- **RN-LI-04 (Atualização Controlada do Service Worker):** `registerType: 'prompt'` evita recarga abrupta durante o dia de jogo, exibindo toast interativo em `PwaPrompt.tsx` 🟢 CONFIRMADO (`vite.config.ts:13`, `PwaPrompt.tsx:73-90`).

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|------------|-------------------|
| RF-LI-01 | Vitrine pública + Calculadora de ROI + Acesso Demo | Must | Renderizar landing page responsiva com transição para sandbox operacional |
| RF-LI-02 | Captação validada de leads (`POST /api/leads/investor`) | Must | Validar campos obrigatórios, gravar lead e retornar `201` |
| RF-LI-03 | Manifest PWA e ícones instaláveis | Must | Manifest com `display: 'standalone'`, `orientation: 'portrait'` e ícones 192/512/maskable |
| RF-LI-04 | Banner offline/online e prompt de atualização SW | Should | Exibir barra âmbar offline, barra verde ao reconectar (4s) e toast de update |

## Requisitos Não Funcionais

| Tipo | Requisito inferido | Evidência no código | Confiança |
|------|--------------------|---------------------|-----------|
| Segurança | Rate limit `throttle:10,1` contra spam no formulário público de leads | `backend/routes/api.php:149` | 🟢 |
| Disponibilidade | `NetworkFirst` com `networkTimeoutSeconds: 3` para `/api/partidas/.*` offline | `vite.config.ts:80-92` | 🟢 |
| Performance | `CacheFirst` de 1 ano para fontes `fonts.gstatic.com` | `vite.config.ts:66-76` | 🟢 |

## Critérios de Aceitação

```gherkin
Dado um investidor preenchendo o LandingLeadModal
Quando envia POST /api/leads/investor com tipo_investidor "fundo_vc" e campos válidos
Então recebe HTTP 201 com success: true e o lead é gravado com status "novo"

Dado o dispositivo sem conexão de rede após visita prévia
Quando o usuário abre o app instalado (PWA) e consulta /api/partidas/*
Então o Service Worker responde com o cache Workbox após timeout de 3s e exibe barra de Modo Offline
```

## Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|-----------|--------|---------------|
| Captação de leads e landing page | Must | Porta de entrada comercial e conversão |
| Manifest PWA e Workbox offline | Must | Operação em campos/vestiários sem sinal 4G/5G |
| Toast de nova versão e feedback de reconexão | Should | Experiência contínua sem perda de estado |

## Rastreabilidade de Código

| Arquivo | Função / Classe | Cobertura |
|---------|-----------------|-----------|
| `backend/app/Http/Controllers/Api/InvestorLeadController.php` | `InvestorLeadController` | 🟢 |
| `src/components/landing/*.tsx` | `LandingPage` e seções | 🟢 |
| `src/components/PwaPrompt.tsx` | `PwaPrompt` | 🟢 |
| `src/hooks/usePwa.ts` | `usePwa` | 🟢 |
| `vite.config.ts` | `VitePWA` / Workbox | 🟢 |


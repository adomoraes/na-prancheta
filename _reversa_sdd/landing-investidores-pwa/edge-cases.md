# Landing Page, Investidores & PWA, Casos Extremos (Edge Cases)

> Casos de borda identificados na captação de leads e na camada PWA/Workbox (`doc_level = detalhado`).

## Matriz de Casos Extremos

| ID | Cenário Extremo | Entrada / Condição | Comportamento Atual no Código | Evidência | Confiança |
|----|-----------------|--------------------|-------------------------------|-----------|-----------|
| EC-LI-01 | Excesso de envios no formulário de leads | `> 10` requisições `POST /api/leads/investor` em 1 minuto | Middleware `throttle:10,1` bloqueia com HTTP `429` | `backend/routes/api.php:149` | 🟢 CONFIRMADO |
| EC-LI-02 | `tipo_investidor` fora da enumeração | Valor diferente de `anjo`, `fundo_vc`, `arena_liga`, `outro` | Rejeitado com `422` pela regra `in:anjo,fundo_vc,arena_liga,outro` | `InvestorLeadController.php:21` | 🟢 CONFIRMADO |
| EC-LI-03 | Rede instável no vestiário ao consultar partida | Latência `> 3s` em `GET /api/partidas/*` | Workbox `NetworkFirst` cai para `api-partidas-cache` após 3s (máx. 10 entradas por 7 dias); mutações (`POST`/`PUT`/`PATCH`) não são enfileiradas em Background Sync | `vite.config.ts:80-93` | 🟢 CONFIRMADO |
| EC-LI-04 | Reconexão rápida após queda de rede | Transição `offline → online` em `PwaPrompt.tsx` | Exibe toast verde `"Conexão restabelecida!"` com timer de 4000ms e `cleanup` no unmount | `PwaPrompt.tsx:28-39, 58-69` | 🟢 CONFIRMADO |
| EC-LI-05 | Submissão duplicada do mesmo e-mail de investidor | Mesmo investidor envia o modal duas vezes | `InvestorLeadController::store` não aplica `unique:investor_leads,email`; cria dois registros separados com `status: 'novo'` | `InvestorLeadController.php:19, 26-36` | 🟢 CONFIRMADO |


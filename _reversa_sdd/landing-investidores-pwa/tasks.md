# Tasks — Landing Page, Investidores & PWA (`landing-investidores-pwa`)

> Tarefas implementadas no sistema legado com rastreabilidade ao código-fonte.

## Lista de Tarefas

- [x] **T-LI-01**: Implementar `POST /api/leads/investor` com validação e rate limit `throttle:10,1` (`InvestorLeadController.php:15-48`, `backend/routes/api.php:149`)
  - Critério de pronto: Persistir lead com `origem: 'landing_page'` e `status: 'novo'`, retornando `201`.
  - Confiança: 🟢 CONFIRMADO

- [x] **T-LI-02**: Implementar `GET /api/admin/leads/investor` paginado e filtrável para ROOT (`InvestorLeadController.php:53-71`, `backend/routes/api.php:140`)
  - Critério de pronto: Filtrar por `tipo_investidor` e `status`, paginando de 20 em 20 registros.
  - Confiança: 🟢 CONFIRMADO

- [x] **T-LI-03**: Construir vitrine comercial e calculadora de ROI (`src/components/landing/*.tsx`)
  - Critério de pronto: Exibir tese de mercado, 5 pilares, calculadora de ROI e modal de captação.
  - Confiança: 🟢 CONFIRMADO

- [x] **T-LI-04**: Configurar `VitePWA` (manifest + Workbox) e UI `PwaPrompt` (`vite.config.ts:12-96`, `src/components/PwaPrompt.tsx`)
  - Critério de pronto: Precache de assets, `NetworkFirst` em `/api/partidas/.*` (3s) e prompt de atualização controlada.
  - Confiança: 🟢 CONFIRMADO


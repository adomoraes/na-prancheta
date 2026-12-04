# Landing Page, Investidores & PWA, Contratos Externos (HTTP & Cache)

> Contratos operacionais expostos pela unit `landing-investidores-pwa`.

## Visão Geral dos Contratos

| Tipo | Identificador | Autenticação / Limite | Direção | Confiança |
|------|---------------|-----------------------|---------|-----------|
| HTTP REST | `POST /api/leads/investor` | Pública + `throttle:10,1` | Body JSON → `201 Created` | 🟢 CONFIRMADO |
| HTTP REST | `GET /api/admin/leads/investor` | `auth:sanctum` + `role:root` | Query (`tipo_investidor`, `status`, `page`) → Lista paginada (20/pág.) | 🟢 CONFIRMADO |
| Service Worker | Workbox `NetworkFirst` `/api/partidas/.*` | Cliente (PWA) | Timeout 3s, maxEntries 10, TTL 7 dias | 🟢 CONFIRMADO |

---

## 1. `POST /api/leads/investor`

- **Schema de Entrada:**
  - `nome` (`required|string|max:255`)
  - `email` (`required|email|max:255`)
  - `telefone` (`required|string|max:50`)
  - `tipo_investidor` (`required|string|in:anjo,fundo_vc,arena_liga,outro`)
  - `ticket_estimado` (`nullable|string|max:100`)
  - `mensagem` (`nullable|string|max:2000`) 🟢 CONFIRMADO (`InvestorLeadController.php:17-24`).
- **Resposta `201 Created`:**
  ```json
  {
    "success": true,
    "message": "Lead registrado com sucesso. Nossa equipe entrará em contato em breve.",
    "data": { "id": 1, "nome": "...", "tipo_investidor": "fundo_vc", "created_at": "..." }
  }
  ```
- **Resposta `429 Too Many Requests`:** acima de 10 requisições/minuto por IP (`throttle:10,1`).


# Pontos de Atenção & Monitoramento de Regressão

## Checklist de Regressão
1. **Regra Canônica PT-006 (Exclusividade de MVP):**
   - Ao eleger um atleta como MVP na partida, nenhum outro atleta na mesma partida pode continuar com `foi_mvp = true`.
2. **Restrição de Unicidade (`partida_id`, `atleta_id`):**
   - Criações de scout repetidas para o mesmo atleta na mesma partida devem atualizar o registro existente em vez de causar violação de chave única.
3. **Validação de Não-Negatividade:**
   - Valores estatísticos não podem ser negativos (`min:0`).
4. **Isolamento de Permissões RBAC:**
   - Apenas usuários com papel `root` podem acessar os endpoints `/api/admin/scouts*`. Usuários anônimos recebem 401 e usuários com outro papel recebem 403.
5. **Integração Frontend:**
   - Build do Vite deve compilar sem erros de tipos em `AdminDashboard.tsx`, `types.ts` e `api.ts`.

---

## Histórico de re-extrações

### Re-extração 2026-12-06 18:10

| ID | Veredito | Observação |
|----|----------|------------|
| PT-006 | 🟢 verde | Exclusividade transacional de MVP por partida preservada no backend |
| UK-Scout | 🟢 verde | Upsert por `(partida_id, atleta_id)` preservado |
| Min-0 | 🟢 verde | Validação não-negativa (`min:0`) preservada na API e UI M3 |
| RBAC-Root | 🟢 verde | `/api/admin/scouts*` protegido por `role:root` |
| Vite-Build | 🟢 verde | Build Vite e `tsc --noEmit` aprovados após redesign M3 |

### Re-extração 2026-12-03 17:06

| ID | Veredito | Observação |
|----|----------|------------|
| PT-006 | 🟢 verde | Regra preservada e confirmada na re-extração de 2026-12-03 em `_reversa_sdd/` |
| UK-Scout | 🟢 verde | Regra preservada e confirmada na re-extração de 2026-12-03 em `_reversa_sdd/` |
| Min-0 | 🟢 verde | Regra preservada e confirmada na re-extração de 2026-12-03 em `_reversa_sdd/` |
| RBAC-Root | 🟢 verde | Regra preservada e confirmada na re-extração de 2026-12-03 em `_reversa_sdd/` |
| Vite-Build | 🟢 verde | Regra preservada e confirmada na re-extração de 2026-12-03 em `_reversa_sdd/` |

# Relatório de Confiança — na-prancheta

> Gerado pelo Revisor em 2026-12-06 (Re-extração pós-redesign Material Design 3 — PR #27)  
> Nível de Documentação: **Detalhado**  
> Escopo: **12 módulos** (60 arquivos de spec SDD de unit + artefatos globais + OpenAPI)

---

## Resumo Geral

| Nível | Quantidade | Percentual |
|-------|-----------|------------|
| 🟢 CONFIRMADO | 683 | 96.3% |
| 🟡 INFERIDO   | 13 | 1.8% |
| 🔴 LACUNA     | 13 | 1.8% |
| **Total**     | **709** | **100%** |

**Confiança geral:** **97.2%** (`(683 + 13 * 0.5) / 709 * 100 = 97.25%`)

---

## Por Módulo (Unit)

| Unit (5 arquivos cada) | 🟢 | 🟡 | 🔴 | Total | Confiança |
|------------------------|----|----|-----|-------|-----------|
| `protocolo-vestiario` | 62 | 2 | 2 | 66 | 95.5% |
| `confirmacao-presenca` | 57 | 1 | 1 | 59 | 97.5% |
| `prancheta-tatica` | 55 | 2 | 2 | 59 | 94.9% |
| `tesoureiro-vaquinha` | 74 | 2 | 2 | 78 | 96.2% |
| `scout-pos-jogo` | 72 | 2 | 2 | 76 | 96.1% |
| `almoxarifado-patrimonio` | 69 | 1 | 2 | 72 | 96.5% |
| `onboarding-elenco` | 51 | 2 | 2 | 55 | 94.5% |
| `autenticacao-rbac` | 53 | 0 | 0 | 53 | 100.0% |
| `painel-admin-backoffice` | 48 | 0 | 0 | 48 | 100.0% |
| `whitelabel-assinaturas` | 51 | 0 | 0 | 51 | 100.0% |
| `landing-investidores-pwa` | 37 | 0 | 0 | 37 | 100.0% |
| `design-system-m3` | 54 | 1 | 0 | 55 | 99.1% |

---

## Lacunas e Regressões Pendentes

- **Regressão Semântica Detectada (🔴 `W005`):** [`M3SegmentedButton.tsx:46`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/ui/M3SegmentedButton.tsx#L46) usa `min-h-[40px]` para os botões de presença em `MatchCardConfirmacao.tsx`, violando o mínimo de `48px` da regra RN-04.
- **Resolvidos desde 2026-12-03:**
  - `code-spec-matrix.md` expandida para cobrir os **12 módulos** e controllers Laravel (`backend/`).
  - `EC-AP-07` e `EC-AP-09` resolvidos em `AlmoxarifadoView.tsx`.
  - `EC-OE-01` resolvido em `SelfOnboardingModal.tsx`.

---

## Recomendações

- [ ] Restaurar `min-h-[48px]` (`.touch-target`) nos botões de presença em `M3SegmentedButton.tsx` / `MatchCardConfirmacao.tsx` para eliminar a regressão **🔴 `W005`**.
- [ ] Avaliar com o usuário o encurtamento de rótulo `"Vitrine"` (`hidden md:inline`) em `Header.tsx:278` (**🟡 `W002`**).
- [ ] Aplicar no backend Laravel as 3 decisões validadas em [`questions.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/questions.md#L79-L116): débito automático por déficit na vaquinha, rejeição `422` para scout de atleta não confirmado e guarda `local`/`testing` em `dev-login`/`demo-google-token:`.

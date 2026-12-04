# Relatório de Confiança — na-prancheta

> Gerado pelo Revisor em 2026-12-03  
> Nível de Documentação: **Detalhado**  
> Escopo: 11 módulos (55 arquivos de spec SDD)

---

## Resumo Geral

| Nível | Quantidade | Percentual |
|-------|-----------|------------|
| 🟢 CONFIRMADO | 629 | 96.2% |
| 🟡 INFERIDO   | 12 | 1.8% |
| 🔴 LACUNA     | 13 | 2.0% |
| **Total**     | **654** | **100%** |

**Confiança geral:** **97.1%** (`(629 + 12 * 0.5) / 654 * 100 = 97.09%`)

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

---

## Lacunas Pendentes 🔴

As 3 lacunas operacionais novas da re-extração (Perguntas 7–9 em [`questions.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/questions.md)) foram respondidas pelo usuário. Os 13 marcadores 🔴 restantes correspondem a evoluções pendentes já catalogadas em `design.md` e `tasks.md` dos 7 módulos originais (detalhadas por severidade em [`gaps.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/gaps.md)).

---

## Recomendações

- [ ] Atualizar [`traceability/code-spec-matrix.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/traceability/code-spec-matrix.md) para incluir os 4 módulos novos (`autenticacao-rbac`, `painel-admin-backoffice`, `whitelabel-assinaturas`, `landing-investidores-pwa`) e os arquivos do `backend/`.
- [ ] Aplicar no backend Laravel as 3 decisões validadas pelo usuário em [`questions.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_sdd/questions.md#L79-L116): débito automático por déficit na vaquinha, rejeição `422` para scout de atleta não confirmado e guarda `local`/`testing` em `dev-login`/`demo-google-token:`.
- [ ] Limpar referências residuais a `localStorage` nos `tasks.md` de `prancheta-tatica` e `almoxarifado-patrimonio`, já que a persistência oficial é via backend.

---

## Histórico de Reclassificações (Sessão 2026-12-03)

| De | Para | Afirmação | Evidência |
|----|------|-----------|-----------|
| 🟡 | 🟢 | `mock_time` inválido retorna `500` sem `Request::validate()` | `PartidaController.php:50-52` |
| 🟡 | 🟢 | `POST /presencas/{atletaId}/chegada` exige apenas `auth:sanctum` sem `role:tecnico,geral` | `backend/routes/api.php:69-73` |
| 🟡 | 🟢 | `count()` em `PresencaController` sem `lockForUpdate()` dentro de `DB::transaction` | `PresencaController.php:29-59` |
| 🟡 | 🟢 | Fallback `where('role', 'admin')->orWhere('role', 'tesoureiro')` em `encerrarVaquinha` | `VaquinhaController.php:83-86` |
| 🟡 | 🟢 | `POST /scouts/{atletaId}` sem validação `exists:atletas,id` | `ScoutController.php:29-74` |
| 🟡 | 🟢 | Índice `idx_scout_partida_mvp` é `index` não-único | `2026_09_18_000012_create_scouts_partida_table.php:25` |
| 🔴 | 🟢 | Déficit da vaquinha abaixo da meta deve lançar débito automático no caixa | Confirmação do usuário (`questions.md#pergunta-7`) |
| 🔴 | 🟢 | Backend deve rejeitar com `422` scout para atleta não confirmado | Confirmação do usuário (`questions.md#pergunta-8`) |
| 🔴 | 🟢 | `dev-login` e `demo-google-token:` devem ser bloqueados fora de `local`/`testing` | Confirmação do usuário (`questions.md#pergunta-9`) |

# NotebookLM Bundle — Na Prancheta

> **Gerado em:** 2026-12-06  
> **Origem:** Documentação ativa de `_reversa_sdd/`, `PRODUCT.md` e `DESIGN.md` (pós-PR #28 / Material Design 3)  
> **Total consolidado:** **11 arquivos** temáticos (97 fontes originais, 54,394 palavras, 445.1 KB)

Este diretório agrupa as fontes curadas do Reversa em arquivos Markdown temáticos para upload rápido no **NotebookLM**, evitando bater no limite de fontes individuais e mantendo fora do contexto os documentos históricos já superados.

---

## Arquivos do Bundle

| Arquivo | Fontes | Palavras | Tamanho | Público-alvo |
| :--- | :---: | :---: | :---: | :--- |
| `01-visao-produto-e-dominio.md` | 2 | 2,360 | 17.8 KB | Toda a equipe (Produto, Operações, QA e Engenharia) |
| `02-jornadas-personas-permissoes-estados.md` | 3 | 3,301 | 23.1 KB | Capacitação da equipe, Operações, QA e Engenharia |
| `03-requisitos-operacao-dia-de-jogo.md` | 7 | 6,726 | 47.1 KB | Capacitação da equipe de campo, Produto e QA |
| `04-requisitos-plataforma-saas-e-ui.md` | 5 | 3,581 | 28.5 KB | Produto, Suporte/Backoffice, QA e Engenharia |
| `05-fluxogramas-e2e-mermaid.md` | 19 | 2,545 | 24.9 KB | Capacitação visual, Onboarding, QA e Engenharia |
| `06-qa-edge-cases-e-regras-de-borda.md` | 12 | 5,735 | 45.1 KB | Time de QA, Testes E2E e Engenharia |
| `07-qa-contratos-e-openapi.md` | 13 | 9,529 | 80.4 KB | QA de API, Frontend e Backend |
| `08-qa-lacunas-decisoes-e-rastreabilidade.md` | 3 | 1,787 | 21.6 KB | QA, Tech Lead e Product Owner |
| `09-arquitetura-c4-dados-e-deploy.md` | 10 | 8,656 | 76.6 KB | Engenharia, DevOps e Tech Leads |
| `10-decisoes-arquiteturais-adrs.md` | 10 | 3,586 | 27.4 KB | Engenharia e Onboarding Técnico |
| `11-design-tecnico-e-design-system-m3.md` | 13 | 6,588 | 52.8 KB | Engenharia Frontend/Backend e UI/UX |

*(Todos os arquivos estão muito abaixo do limite de 500.000 palavras por fonte do NotebookLM.)*

---

## Como montar seus Cadernos no NotebookLM

### Opção 1 — Caderno Único Completo (Recomendado para maioria das equipes)
Suba **todos os 11 arquivos (`01` a `11`)** em um único caderno. Como são apenas 11 fontes, você terá o sistema inteiro indexado com folga para adicionar manuais internos, atas ou planilhas extras depois.

### Opção 2 — Cadernos Segmentados por Perfil
* **Capacitação da Equipe, Produto & Operação:** `01`, `02`, `03`, `04`, `05`
* **QA, Testes E2E & Validação de Regras:** `02`, `06`, `07`, `08` (adicione `05` para consultar fluxogramas de trava)
* **Engenharia, Dados, Deploy & Design System M3:** `07`, `09`, `10`, `11`

---

## Itens Excluídos Intencionalmente

Para evitar alucinações sobre código legado já substituído ou poluição com metadados de controle interno, não foram incluídos neste bundle:
- `_reversa_sdd/addenda/` — 11 adendos históricos de nov/2026 já incorporados às specs principais.
- `_reversa_sdd/migration/` — plano antigo de migração PoC -> Laravel (set/2026).
- `_reversa_sdd/screens/` — inventário de telas pré-redesign Material Design 3.
- `_reversa_sdd/*/tasks.md` — listas operacionais de tarefas de implementação.
- `_reversa_sdd/confidence-report.md` e `_reversa_sdd/traceability/spec-impact-matrix.md` — métricas internas de auditoria do Reversa.

---

## Sugestões de Prompts no NotebookLM

1. **Onboarding de equipe interna:**
   > *"Explique a jornada completa do Dia de Jogo no Na Prancheta em ordem cronológica (T-70 min até o pós-jogo), destacando o papel do Atleta, Técnico, Tesoureiro, Almoxarife e Gestor."*
2. **Criação de plano de testes (QA):**
   > *"Com base nos cenários de borda, travas de horário/resenha e contratos de API, gere um checklist de testes E2E priorizado por risco, separando testes positivos, negativos (HTTP 422/403) e lacunas já documentadas em gaps.md."*
3. **Treinamento de permissões e SaaS Whitelabel:**
   > *"Compare o que cada nível de acesso (`atleta`, `tecnico`, `financeiro`, `almoxarifado`, `geral`, `gestor`, `root`) pode ver e fazer, incluindo como funciona a impersonação no Backoffice ROOT e a ativação de assinaturas via PIX."*
4. **Dúvidas rápidas de arquitetura e M3:**
   > *"Resuma como funciona o isolamento multi-tenant no Laravel 11 + Sanctum e quais são os tokens/componentes críticos do redesign Material Design 3."*

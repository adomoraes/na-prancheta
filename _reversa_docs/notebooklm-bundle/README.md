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

> **Importante:** **não suba este `README.md`** como fonte do caderno — ele é apenas o guia de configuração e operação para a equipe. Sempre que o bundle for atualizado após novas releases, remova os arquivos antigos no NotebookLM antes de subir os novos para evitar mistura de versões.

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

## Configuração Recomendada do Chat (Instruções Personalizadas)

No painel do Chat no NotebookLM, clique em **Configurar chat (*Configure Notebook*)**:
- **Estilo / Objetivo da conversa:** **Personalizado (*Custom*)**
- **Tamanho da resposta:** **Mais longa (*Longer*)** para capacitação e criação de planos de teste (ou **Padrão** para dúvidas rápidas)
- **Instruções personalizadas (copie e cole):**

```text
Você é o Especialista Técnico, de Produto e QA do sistema "Na Prancheta" (plataforma SaaS multi-tenant para gestão de times de futebol amador/várzea).

Regras obrigatórias de resposta:
1. Responda sempre em português do Brasil, de forma clara, estruturada e orientada à prática da equipe interna.
2. Baseie-se exclusivamente nas fontes carregadas. Sempre cite os identificadores exatos quando existirem (ex.: US-*, RF-*, RN-*, EC-*, ADR-*, endpoints /api/*, tabelas do banco e níveis de acesso).
3. Respeite rigorosamente a hierarquia RBAC do sistema: atleta, tecnico, financeiro, almoxarifado, geral, gestor e root. Sempre informe qual perfil tem permissão para executar cada ação.
4. CRÍTICO — Diferencie sempre:
   - Comportamento ATUAL implementado em produção;
   - Regras validadas mas PENDENTES no backend (presentes em questions.md);
   - Bugs/regressões/lacunas CONHECIDAS (presentes em gaps.md).
   Nunca trate uma lacuna conhecida ou pendência como funcionalidade já pronta.
5. Para dúvidas de fluxo, apresente o passo a passo em ordem cronológica (ex.: T-70 até pós-jogo) destacando travas de negócio (ex.: trava de atraso, trava de resenha HTTP 422, isolamento multi-tenant).
6. Para pedidos de QA/testes, entregue cenários testáveis separados em: Caminho Feliz, Casos Negativos/Erro (401/403/422) e Casos de Borda (EC-*).
```

---

## Filtros por Checkbox de Fontes (Foco por Sessão)

Mesmo mantendo as 11 fontes no mesmo caderno, marque na barra lateral esquerda apenas os arquivos do contexto atual para maximizar a precisão:

| Objetivo da Sessão | Fontes que devem ficar marcadas |
| :--- | :--- |
| **Treinamento de Operação / Dia de Jogo** | `01`, `02`, `03`, `05` |
| **Treinamento SaaS, Whitelabel, PIX e Backoffice ROOT** | `01`, `02`, `04`, `05` |
| **Montar Planos de Teste / QA / Regressão** | `02`, `05`, `06`, `07`, `08` |
| **Dúvidas de Arquitetura, Banco, Deploy e M3** | `07`, `09`, `10`, `11` |

---

## Configurações do Painel Studio (Áudios e Materiais)

Use o botão **Personalizar (*Customize*)** no painel **Studio** antes de gerar os artefatos para a equipe:

- **Resumo em Áudio — Episódio 1 (Onboarding da Equipe)**
  - *Fontes marcadas:* `01`, `02`, `03`, `04`, `05`
  - *Instrução:* `"Fale em português do Brasil em tom didático de onboarding interno. Foque na jornada prática do Dia de Jogo (protocolo do vestiário T-70 até pós-jogo), explique as regras de negócio que geram mais dúvidas (trava de atraso na escalação, rateio da vaquinha, trava de resenha do almoxarifado) e termine resumindo como funciona o modelo SaaS multi-tenant com Whitelabel e Backoffice ROOT."`
- **Resumo em Áudio — Episódio 2 (Briefing de QA e Riscos)**
  - *Fontes marcadas:* `02`, `06`, `07`, `08`
  - *Instrução:* `"Fale em português do Brasil voltado para o time de QA. Foque nos principais pontos de falha, validações HTTP 403/422, isolamento entre tenants, regressões conhecidas em gaps.md (como touch target M3) e regras validadas em questions.md que ainda precisam ser testadas quando entrarem no backend."`
- **Mapa Mental e Guia de Estudo:**
  - Gere o **Mapa Mental** com `01`–`05` marcados para visão geral dos módulos e fluxos.
  - Gere o **Guia de Estudo / Quiz** com `02`, `03`, `04`, `06` para validar absorção das regras de negócio e permissões pelos novos integrantes.

---

## Prompts Prontos para Salvar nas Notas da Equipe

Execute no chat e clique em **Salvar na nota (*Save to note*)** para montar uma base de referência rápida:

1. **Onboarding de equipe interna (jornada cronológica):**
   > *"Explique a jornada completa do Dia de Jogo no Na Prancheta em ordem cronológica (T-70 min até o pós-jogo), destacando o papel do Atleta, Técnico, Tesoureiro, Almoxarife e Gestor."*
2. **Guia rápido por função (RBAC):**
   > *"Crie um guia rápido de onboarding em 1 página separado por papel (`atleta`, `tecnico`, `financeiro`, `almoxarifado`, `gestor`, `root`): o que cada um faz antes, durante e depois do jogo, quais telas acessa e quais bloqueios pode encontrar."*
3. **Triagem "É Bug ou Regra de Negócio?":**
   > *"Um membro da equipe relatou o seguinte comportamento: [DESCREVER AQUI]. Verifique nos requisitos, edge-cases, gaps.md e questions.md se isso é: (a) comportamento esperado, (b) bug/regressão conhecida ou (c) bug novo, citando a fonte exata."*
4. **Criação de plano de testes (QA) geral:**
   > *"Com base nos cenários de borda, travas de horário/resenha e contratos de API, gere um checklist de testes E2E priorizado por risco, separando testes positivos, negativos (HTTP 422/403) e lacunas já documentadas em gaps.md."*
5. **Roteiro de teste exploratório / E2E por módulo:**
   > *"Gere um roteiro de teste passo a passo para o módulo [NOME DO MÓDULO] contendo: pré-condições (perfil RBAC e estado da partida), massa de dados, passos na UI, resposta esperada da API (OpenAPI) e pelo menos 5 testes negativos baseados nos EC-*."*
6. **Checklist de regressão pós-deploy (15 min):**
   > *"Monte um smoke test enxuto de 15 minutos pós-deploy em produção cobrindo login, isolamento multi-tenant, fluxo crítico do Dia de Jogo, fechamento de malas, vaquinha/PIX, tema Dark/Light M3 e validação das lacunas críticas listadas em gaps.md."*
7. **Treinamento de permissões e SaaS Whitelabel:**
   > *"Compare o que cada nível de acesso (`atleta`, `tecnico`, `financeiro`, `almoxarifado`, `geral`, `gestor`, `root`) pode ver e fazer, incluindo como funciona a impersonação no Backoffice ROOT e a ativação de assinaturas via PIX."*
8. **Dúvidas rápidas de arquitetura e M3:**
   > *"Resuma como funciona o isolamento multi-tenant no Laravel 11 + Sanctum e quais são os tokens/componentes críticos do redesign Material Design 3."*

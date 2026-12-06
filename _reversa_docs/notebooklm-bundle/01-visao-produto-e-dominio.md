# 01 — Visão de Produto e Domínio (Na Prancheta)

> **Gerado em:** 2026-12-06  
> **Público-alvo:** Toda a equipe (Produto, Operações, QA e Engenharia)  
> **Fontes consolidadas:** 2

## Índice de fontes incluídas

- `PRODUCT.md`
- `_reversa_sdd/domain.md`

---

> **Fonte original:** `PRODUCT.md`

# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Atletas (Elenco):** Jogadores de futebol amador que confirmam presença no jogo, acompanham horários de vestiário, pagam cota de arbitragem via PIX e consultam escalação e estatísticas (geralmente no celular, inclusive em campos/vestiários com sinal instável).
- **Comissão Técnica (`tecnico`):** Treinadores e auxiliares que montam a escalação 4-3-3, aplicam o corte disciplinar de atraso (T-35), registram scouts pós-jogo e elegem o MVP da partida.
- **Tesoureiro do Dia (`financeiro`):** Responsável pelo rateio da taxa de arbitragem, cobrança via PIX/WhatsApp e encerramento com crédito no Caixa Geral.
- **Almoxarifado (`almoxarifado`):** Roupeiro/custodiante responsável pelo inventário de materiais e pela tríplice conferência de fechamento de malas (Trava da Resenha).
- **Gestão Geral / Gestor de Agremiação (`geral`, `gestor`):** Diretoria operacional do dia de jogo e gestores de clubes whitelabel (assinatura e branding).
- **Superusuário ROOT (`root`):** Administração master multi-tenant (CRUD de usuários, atletas, partidas, locais, adversários, caixa, patrimônio, scouts, leads e suporte via impersonation).
- **Visitantes & Investidores:** Convidados que acessam a ficha pública da partida (WhatsApp) e investidores/parceiros na Landing Page.

## Product Purpose
Digitalizar e dar governança aos rituais reais do futebol amador brasileiro — do pré-jogo no vestiário à resenha pós-jogo — conectando presença, disciplina, tática, finanças e patrimônio em uma SPA PWA conectada à API Laravel 11.

## Positioning
Única plataforma de gestão esportiva amadora desenhada em torno dos rituais reais de vestiário: régua horária T-50/T-35/T-25 com corte disciplinar automático para o banco de reservas, teto regulamentar de 14 confirmados com lista de espera, rateio PIX restrito aos confirmados e "Trava da Resenha" vinculada à tríplice conferência de materiais.

## Operating Context
- Uso predominante mobile-first em vestiários e campos amadores com conectividade intermitente (PWA instalável com cache offline Workbox).
- Compartilhamento frequente de links públicos de partida e resumos formatados via WhatsApp.
- Autenticação via credenciais (e-mail/telefone + senha), Google Identity Services (GIS) e troca rápida de perfis em desenvolvimento, com RBAC estrito no backend Laravel Sanctum.
- Multi-tenancy whitelabel com branding por agremiação (`sigla`, `escudo_url`, `cor_primaria`, `cor_secundaria`) e assinaturas com checkout PIX.

## Capabilities and Constraints
- Preservar integralmente todos os contratos REST da API Laravel 11 (`backend/routes/api.php` e `_reversa_sdd/openapi/na-prancheta-api.yaml`) e regras de negócio documentadas em `_reversa_sdd/`.
- Superfícies em escopo: App Operacional do Dia de Jogo (Vestiário, Presença, Prancheta 4-3-3, Vaquinha PIX, Almoxarifado, Scout/MVP, Self-Onboarding, Whitelabel/Assinaturas), Painel Admin ROOT (`/api/admin/*`) e Landing Page Comercial (`/`).
- Resiliência offline para leitura de dados da partida via Service Worker (`vite-plugin-pwa`).

## Brand Commitments
- **Nome:** Na Prancheta — Gestão Esportiva & Vestiário Amador.
- **Referência de Design System vinculante (definida pelo usuário):** Redesign completo do frontend seguindo a documentação oficial do **Material Design 3** (`https://m3.material.io/`).

## Evidence on Hand
- Repositório full-stack funcional: SPA React 19 + Vite 6 + Tailwind CSS v4 (`src/`) e API Laravel 11 + Sanctum (`backend/`).
- Especificações SDD completas em `_reversa_sdd/` (11 units funcionais + OpenAPI).
- Documentação comercial e regras em `README.md`.

## Product Principles
- **Fidelidade aos rituais do vestiário:** Nenhuma regra disciplinar, financeira ou de custódia (T-35, teto de 14, Trava da Resenha, MVP único) pode ser relaxada pela interface.
- **Governança visível por papel:** Cada usuário vê e opera exatamente o que seu papel RBAC permite, com feedback claro quando uma ação é restrita.
- **Prontidão de campo (Mobile & Offline-first):** Fluxos críticos devem ser operáveis com uma mão em telas pequenas e resilientes a quedas de sinal.
- **Preservação de contratos de API:** O redesign de UI consome os endpoints existentes da API Laravel sem exigir quebra de contrato.

## Accessibility & Inclusion
- Suporte a operação em campo/vestiário sob iluminação variável, alvos de toque adequados para uso mobile com uma mão e conformidade com os padrões de acessibilidade do Material Design 3 (contraste, estados de foco, rótulos semânticos).

---

> **Fonte original:** `_reversa_sdd/domain.md`

# Modelo de Domínio e Regras de Negócio — Na Prancheta

> Gerado pelo **Reversa Detetive** em 06/12/2026 (Re-extração pós-redesign M3)  
> Nível de Documentação: **Detalhado**  
> Escala de Confiança: 🟢 CONFIRMADO | 🟡 INFERIDO | 🔴 LACUNA

---

## 1. Glossário Ubíquo de Domínio

| Termo de Domínio | Definição no Sistema | Confiança | Evidência no Código |
|---|---|---|---|
| **Agremiação / Tenant (`Time`)** | Clube ou equipe esportiva isolada em arquitetura multi-tenant, detentora de elenco, partidas, caixa, patrimônio, identidade visual própria e assinatura SaaS. | 🟢 CONFIRMADO | `backend/app/Models/Time.php:13-39` |
| **Gestor da Agremiação (`gestor`)** | Administrador local do clube criado no auto-cadastro whitelabel, responsável por personalizar escudo/cores e contratar planos de assinatura. | 🟢 CONFIRMADO | `OnboardingController.php:60-67`, `TenantBrandingController.php:58` |
| **Operador Global (`root`)** | Superusuário mestre da plataforma com acesso exclusivo ao Backoffice (`/api/admin/*`) e permissão de personificação auditada de qualquer clube. | 🟢 CONFIRMADO | `User.php:71-74`, `AdminController.php:846-886` |
| **Protocolo T-X** | Cronograma regressivo pré-jogo em minutos até o apito inicial ($T-0$), estruturado nos marcos $T-70$, $T-50$, $T-35$ e $T-25$. | 🟢 CONFIRMADO | `PartidaController.php:56-78`, `VestiarioTimeline.tsx` |
| **Regra Fundamental do Atraso ($T-35$)** | Norma disciplinar inegociável que bloqueia a escalação entre os 11 titulares de qualquer atleta que chegue ao vestiário após o fechamento das portas para a preleção ($T-35$). | 🟢 CONFIRMADO | `EscalacaoController.php:75-79`, `PranchetaTecnica.tsx` |
| **Sequência Fisiológica** | Aquecimento neuromuscular obrigatório de 25 minutos em campo ($T-25$), dividido em 4 fases: Ativação (5m), Mobilidade (7m), Deslocamentos/Saltos (6m) e Ações Técnicas com Bola (7m). | 🟢 CONFIRMADO | `PartidaController.php:80-85` |
| **Fila de Espera (`lista_espera`)** | Estado atribuído automaticamente ao atleta que confirma presença após a partida atingir seu `limite_confirmados` (padrão 22 atletas), numerado sequencialmente por `ordem_fila_espera`. | 🟢 CONFIRMADO | `PresencaController.php:46-59` |
| **Vaquinha / Cota do Jogo** | Rateio financeiro individual em centavos (`valor_cota_centavos`, padrão R$ 25,00) cobrado dos atletas confirmados para quitar a `meta_arrecadacao_centavos` (arbitragem/campo, padrão R$ 300,00). | 🟢 CONFIRMADO | `VaquinhaController.php:16-37`, `TesoureiroColeta.tsx` |
| **Excedente de Partida** | Saldo arrecadado na vaquinha acima da meta de arbitragem que, no encerramento, é creditado automaticamente no `CaixaMovimentacao` da agremiação (`credito_excedente_partida`). | 🟢 CONFIRMADO | `VaquinhaController.php:79-98` |
| **Scout Expresso & MVP** | Súmula estatística pós-jogo (gols, assistências, cartões, gols sofridos, minutagem) com eleição exclusiva de um único Craque do Jogo (`foi_mvp = true`) por partida. | 🟢 CONFIRMADO | `ScoutController.php:49-75`, `ScoutPosJogo.tsx` |
| **Trava da Resenha Social** | Regra pós-jogo que mantém a confraternização bloqueada até a quádrupla conferência do almoxarife: $\ge 22$ camisas recolhidas, todas desviradas, $\ge 6$ bolas recolhidas e mala trancada no carro. | 🟢 CONFIRMADO | `AlmoxarifadoController.php:50-105`, `AlmoxarifadoView.tsx` |
| **Personificação (`Impersonation`)** | Sessão temporária auditada (`impersonation_logs`) na qual um operador `root` assume o contexto visual e operacional de um clube específico para suporte técnico. | 🟢 CONFIRMADO | `AdminController.php:846-906`, `ImpersonationBanner.tsx` |
| **Lead de Investidor (`InvestorLead`)** | Proposta comercial ou de aporte captada na Landing Page pública (`anjo`, `fundo_vc`, `arena_liga`, `outro`) com simulação de ARR/ROI. | 🟢 CONFIRMADO | `InvestorLeadController.php:15-48`, `LandingPage.tsx` |

---

## 2. Inventário Completo de Regras de Negócio

### 2.1 Protocolo de Vestiário, Presença e Escalação Tática
- **RN-01 (Elegibilidade Restrita a Confirmados)** 🟢 CONFIRMADO: Somente atletas com `status = 'confirmado'` em `confirmacoes_presenca` podem ser escalados como titulares na `PranchetaTecnica` / `EscalacaoController` ou incluídos na cobrança da vaquinha.
- **RN-02 (Corte Disciplinar Inegociável em $T-35$)** 🟢 CONFIRMADO: Atletas com `atrasado_prelecao_t35 = true` (ou indicação de atraso) são bloqueados na API (`HTTP 422`) e na UI de compor os 11 titulares, permanecendo compulsoriamente no banco de reservas.
- **RN-03 (Teto Regulamentar de 11 Titulares)** 🟢 CONFIRMADO: `EscalacaoController::salvarEscalacao` e `PranchetaTecnica.tsx` impedem o registro de mais de 11 titulares na formação 4-3-3 (`HTTP 422`).
- **RN-04 (Ergonomia Mobile-First e Thumb Zone)** 🟢 CONFIRMADO: Botões críticos de baixa de PIX mantêm área mínima de toque $\ge 48 \times 48\text{px}$ (`.touch-target`), navegação inferior fixa de 5 abas em viewports `< 768px` (`MobileNavigation.tsx`), gaveta deslizável `BottomSheet.tsx` para a aba "Mais", campo 4-3-3 sem scroll horizontal a partir de 360px e ocultação automática da barra inferior quando o teclado virtual abre (`.keyboard-open`). *(⚠️ Regressão detectada no PR #27: os botões "Vou / Não Vou / Dúvida" em `MatchCardConfirmacao.tsx` passaram a usar `M3SegmentedButton` com `min-h-[40px]`, abaixo dos 48px previstos originalmente.)*
- **RN-25 (Theming Dual Material Design 3)** 🟢 CONFIRMADO: A interface opera por padrão em M3 Dark Tonal (`#0F1512`) com alternador para M3 Light Tonal (`#F5FBF5`) persistido em `localStorage` (`naprancheta_m3_theme`), preservando os papéis tonais M3 (`primary`, `secondary`, `tertiary`, `error`) e overrides whitelabel (`ThemeContext.tsx`, `src/index.css`).
- **RN-05 (Transbordo Automático para Fila de Espera)** 🟢 CONFIRMADO: Se `confirmados >= limite_confirmados` da partida, uma nova confirmação é gravada como `lista_espera` com `ordem_fila_espera` sequencial.
- **RN-06 (Ficha de Jogo Pública para Links de WhatsApp)** 🟢 CONFIRMADO: As rotas de leitura `GET /api/partidas/{id}` (e sub-recursos de leitura) e a aba `jogo` permanecem públicas para visualização rápida via link compartilhado no WhatsApp, sem exigir login prévio.

### 2.2 Finanças da Rodada e Caixa Geral
- **RN-07 (Provisionamento Automático e Precisão em Centavos)** 🟢 CONFIRMADO: Toda confirmação de presença gera automaticamente um `VaquinhaLancamento` pendente no valor de `valor_cota_centavos`, e toda aritmética financeira opera em inteiros (centavos).
- **RN-08 (Transferência Automática de Excedente ao Caixa)** 🟢 CONFIRMADO: No encerramento da vaquinha (`POST /partidas/{id}/vaquinha/encerrar`), se o total pago superar `meta_arrecadacao_centavos`, a diferença positiva gera um lançamento `credito_excedente_partida` em `caixa_movimentacoes`.
- **RN-09 (Boletim de Transparência para WhatsApp)** 🟢 CONFIRMADO: O Tesoureiro do Dia gera resumo textual segmentando pagantes e pendentes com chave PIX para colagem direta no grupo do WhatsApp.

### 2.3 Patrimônio, Uniformes e Fechamento de Malas
- **RN-10 (Quádrupla Trava da Resenha Social)** 🟢 CONFIRMADO: `AlmoxarifadoController::fecharMalas` recusa (`HTTP 422`, `resenha_liberada: false`) o encerramento pós-jogo caso `camisas_recolhidas < 22`, `!todas_camisas_desviradas`, `bolas_recolhidas < 6` ou `!mala_trancada_no_carro`.
- **RN-11 (Tipagem Condicional de Uniformes)** 🟢 CONFIRMADO: Itens do almoxarifado com categoria `uniforme`/`uniformes`/`fardamento` suportam metadados específicos (`tipo_uniforme`: camisa/calção/meião, `tamanho`, `cor`, `numero`), enquanto materiais gerais (bolas, cones) dispensam esses campos.

### 2.4 Scouts Pós-Jogo e Estatísticas
- **RN-12 (Integridade Não-Negativa da Súmula)** 🟢 CONFIRMADO: Gols, assistências, cartões amarelos/vermelhos, gols sofridos e minutos jogados rejeitam números negativos (`min:0`).
- **RN-13 (Exclusividade Estrita do MVP — PT-006)** 🟢 CONFIRMADO: Apenas um atleta por partida pode possuir `foi_mvp = true`. Eleger um novo MVP tanto no módulo pós-jogo quanto no painel Admin revoga transacionalmente o flag dos demais atletas da mesma partida.

### 2.5 Cadastros de Elenco, Locais e Adversários
- **RN-14 (Unicidade de Camisa por Clube e Numeração de Calçado)** 🟢 CONFIRMADO: `numero_camisa` (1..99) é único por `time_id`. O campo opcional `numero_calcado` aceita numeração inteira validada entre `25` e `50` e pode ser omitido sem afetar atualizações parciais.
- **RN-15 (Integridade Referencial e Unicidade de Locais e Adversários)** 🟢 CONFIRMADO: `locais.nome` e `adversarios.nome` são únicos por `time_id`. As FKs `partidas.local_id` e `partidas.adversario_id` usam `nullOnDelete` e desativação lógica (`ativo = false`), preservando o snapshot histórico textual na partida (`local_nome`, `adversario`) e filtrando apenas ativos nas listagens públicas (`/api/locais`, `/api/adversarios`).

### 2.6 Autenticação, RBAC e Backoffice ROOT
- **RN-16 (Bloqueio Estrito de Mutações Anônimas)** 🟢 CONFIRMADO: Todas as rotas mutatórias da API exigem `auth:sanctum` (retornando `HTTP 401` para anônimos), e ações no frontend sem sessão ativa abrem `LoginModal.tsx`.
- **RN-17 (Isolamento Estrito do Papel ROOT)** 🟢 CONFIRMADO: Todas as rotas `/api/admin/*` exigem `role:root` (`HTTP 403` para qualquer outro perfil, inclusive `geral` e `gestor`). O `AdminDashboard` é renderizado em visão dedicada (`currentView === 'admin'`), desacoplado das abas operacionais de vestiário.
- **RN-18 (Inativação Segura e Autoproteção ROOT)** 🟢 CONFIRMADO: Atletas são inativados logicamente (`ativo = false`) sem deleção física; o operador `root` não pode excluir a própria conta (`HTTP 422`), e redefinições administrativas de senha revogam todos os tokens Sanctum anteriores do usuário alvo.

### 2.7 SaaS Multi-Tenant (Whitelabel), Assinaturas e PWA/Comercial
- **RN-19 (Onboarding com Trial Gratuito de 14 Dias)** 🟢 CONFIRMADO: O auto-cadastro de clube (`POST /api/onboarding`) cria a agremiação em `status = 'trial'` com `trial_ends_at = +14 dias` vinculada ao Plano Campeão sem exigir cartão de crédito, emitindo token imediato para o novo `gestor`. Clube fundador legado permanece ativo com `trial_ends_at = null`.
- **RN-20 (Personalização Dinâmica de Marca — Branding)** 🟢 CONFIRMADO: Cada clube define `sigla`, `escudo_url`, `cor_primaria` e `cor_secundaria` (hexadecimal `#RRGGBB`), injetados dinamicamente como CSS variables no `:root` do frontend.
- **RN-21 (Suspensão Operacional HTTP 402 por Inadimplência/Expiração)** 🟢 CONFIRMADO: O middleware `EnsureTenantContext` bloqueia qualquer mutação (`POST`/`PUT`/`PATCH`/`DELETE`) de clubes suspensos ou com trial vencido com `HTTP 402 Payment Required`, exceto rotas de autenticação e contratação/pagamento de assinatura.
- **RN-22 (Idempotência Estrita de Webhooks de Pagamento)** 🟢 CONFIRMADO: `WebhookController` valida unicidade de `event_id` na tabela `webhook_events`; notificações repetidas retornam `200 already_processed` sem duplicar renovações de assinatura.
- **RN-23 (Personificação ROOT Auditada)** 🟢 CONFIRMADO: Apenas `root` pode acionar `/api/auth/impersonate`, gerando log obrigatório em `impersonation_logs` (`start`/`stop`, IP, User-Agent) e exibindo `ImpersonationBanner` fixo no topo da interface.
- **RN-24 (Landing Page Padrão, Leads Rate-Limited e Ciclo PWA)** 🟢 CONFIRMADO: A rota raiz renderiza a `LandingPage` comercial por padrão (com botão de retorno "Vitrine" no `Header` do app); `POST /api/leads/investor` é público com `throttle:10,1`, gravando `origem = 'landing_page'` e `status = 'novo'`; o PWA gera manifesto `standalone`, Service Worker Workbox com banner offline e atualização controlada por prompt (`needRefresh`).

---

## 3. Lacunas e Pontos de Atenção Identificados

1. **Escopo Multi-Tenant Parcial em Consultas Públicas Legadas** 🟡 INFERIDO:
   - Endpoints públicos como `GET /api/atletas`, `GET /api/locais` e `GET /api/adversarios` aceitam `time_id` via query string com fallback para o time fundador padrão quando acessados sem sessão autenticada. Em cenários multi-clube públicos (links externos), recomenda-se passar sempre o `slug` ou `time_id` da agremiação na URL da ficha compartilhada.
2. **Enforce dos Limites de Plano (`max_atletas`, `max_elencos`)** 🔴 LACUNA:
   - Embora a tabela `planos` armazene `max_elencos` e `max_atletas` (25 no Amador, 80 no Campeão, ilimitado no Liga), `AtletaController::store` e `AdminController::storeAtleta` ainda não bloqueiam programaticamente o cadastro do 26º/81º atleta com base no teto do plano ativo.
3. **Gateway PIX em Modo Transparente Simulado** 🟡 INFERIDO:
   - `BillingController::checkout` gera um payload BR Code PIX estruturado localmente e concilia via `WebhookController`. Para liquidação bancária real em produção, falta apenas plugar as credenciais de API de um PSP nacional (Asaas, Efí, Pagar.me ou Mercado Pago) e validação HMAC de assinatura no header do webhook.

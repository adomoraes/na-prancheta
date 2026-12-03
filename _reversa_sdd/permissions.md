# Matriz de Permissões e Controle de Acesso (RBAC & Multi-Tenant) — Na Prancheta

> Gerado pelo **Reversa Detetive** em 05/11/2026  
> Nível de Documentação: **Detalhado**  
> Escopo: Papéis de usuário (`NivelAcesso`), guardas de frontend (`AuthContext`) e middlewares de backend (`auth:sanctum`, `CheckRole`, `EnsureTenantContext`)

---

## 1. Hierarquia de Perfis (`NivelAcesso`)

| Papel (`role`) | Escopo | Descrição Operacional | Evidência |
|---|---|---|---|
| **Visitante (Anônimo)** | Público (Somente Leitura) | Acessa a Landing Page comercial, envia leads de investidor, cria novo clube (onboarding) e consulta fichas públicas de partidas compartilhadas no WhatsApp (`GET /api/partidas/{id}`). | `routes/api.php:21-67`, `AuthContext.tsx:174-177` 🟢 |
| **`atleta`** | Agremiação (`time_id`) | Confirma própria presença em 1 toque, registra chegada ao vestiário, consulta cronômetro $T-X$, visualiza scouts e realiza auto-cadastro de elenco. | `routes/api.php:50,71-72`, `AuthContext.tsx:190-192` 🟢 |
| **`tecnico`** | Agremiação (`time_id`) | Comissão técnica: monta e salva a escalação 4-3-3 na Prancheta Tática (respeitando a trava $T-35$) e registra scouts/MVP pós-jogo. | `routes/api.php:75,85` 🟢 |
| **`financeiro`** *(alias `tesoureiro`)* | Agremiação (`time_id`) | Tesoureiro do Dia: dá baixa individual nos pagamentos PIX da vaquinha, gera resumo para WhatsApp e encerra a vaquinha transferindo excedente ao caixa. | `routes/api.php:78-79`, `User.php:60` 🟢 |
| **`almoxarifado`** | Agremiação (`time_id`) | Custodiante das malas: executa o checklist pós-jogo (`fechar-malas`) que destrava a resenha social. | `routes/api.php:82` 🟢 |
| **`geral`** *(alias `admin`)* | Agremiação (`time_id`) | Diretoria operacional do clube: acesso irrestrito a todas as abas e mutações de jogo do clube (`tatica`, `financeiro`, `almoxarifado`, `scout`) e branding, **exceto** rotas exclusivas `root`. | `User.php:59,77-82`, `AuthContext.tsx:185-187` 🟢 |
| **`gestor`** | Agremiação (`time_id`) | Administrador contratante da agremiação criado no onboarding whitelabel: configura identidade visual (escudo/cores) e gerencia planos e faturas PIX/Cartão. | `OnboardingController.php:66`, `TenantBrandingController.php:58` 🟢 |
| **`root`** | Global (Plataforma) | Superusuário mestre da plataforma: único autorizado em `/api/admin/*` (9 módulos de backoffice global) e em `/api/auth/impersonate` (suporte auditado a qualquer agremiação). | `User.php:71-74`, `routes/api.php:90`, `AdminController.php:850` 🟢 |

---

## 2. Matriz Completa de Permissões (RBAC)

| Recurso / Endpoint / Tela | Ação | Anônimo | `atleta` | `tecnico` | `financeiro` | `almoxarifado` | `gestor` | `geral` | `root` | Confiança |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|---|
| **Landing Page & ROI** | Visualizar vitrine e simular ROI | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟢 CONFIRMADO |
| **Leads Comerciais** | `POST /api/leads/investor` (`throttle:10,1`) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟢 CONFIRMADO |
| **Onboarding Whitelabel** | `POST /api/onboarding` e `GET /api/planos` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟢 CONFIRMADO |
| **Ficha & Protocolo T-X** | `GET /api/partidas/{id}` e `/protocolo-vestiario` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟢 CONFIRMADO |
| **Leitura da Rodada** | `GET .../escalacao`, `/vaquinha`, `/almoxarifado`, `/scouts` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟢 CONFIRMADO |
| **Presença & Chegada** | `POST /api/partidas/{id}/presencas` e `/chegada` | 🚫 (401) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟢 CONFIRMADO |
| **Auto-cadastro Elenco** | `POST /api/atletas` | 🚫 (401) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟢 CONFIRMADO |
| **Prancheta Tática 4-3-3** | `POST /api/partidas/{id}/escalacao` | 🚫 (401) | 🚫 (403) | ✅ | 🚫 (403) | 🚫 (403) | 🚫 (403) | ✅ | ✅ | 🟢 CONFIRMADO |
| **Burlar Trava Atraso T-35** | Escalar atrasado como titular | 🚫 | 🚫 | 🚫 (422) | 🚫 | 🚫 | 🚫 | 🚫 (422) | 🚫 (422) | 🟢 CONFIRMADO |
| **Vaquinha & Caixa** | `POST .../vaquinha/{atletaId}/baixa` e `/encerrar` | 🚫 (401) | 🚫 (403) | 🚫 (403) | ✅ | 🚫 (403) | 🚫 (403) | ✅ | ✅ | 🟢 CONFIRMADO |
| **Almoxarifado / Malas** | `POST .../almoxarifado/fechar-malas` | 🚫 (401) | 🚫 (403) | 🚫 (403) | 🚫 (403) | ✅ | 🚫 (403) | ✅ | ✅ | 🟢 CONFIRMADO |
| **Scout Pós-Jogo & MVP** | `POST .../scouts/{atletaId}` | 🚫 (401) | 🚫 (403) | ✅ | 🚫 (403) | 🚫 (403) | 🚫 (403) | ✅ | ✅ | 🟢 CONFIRMADO |
| **Branding do Clube** | `PUT /api/tenant/branding` | 🚫 (401) | 🚫 (403) | 🚫 (403) | 🚫 (403) | 🚫 (403) | ✅ | ✅ | ✅ | 🟢 CONFIRMADO |
| **Assinatura & Checkout** | `POST /api/assinaturas/checkout` & `GET /minha` | 🚫 (401) | ✅* | ✅* | ✅* | ✅* | ✅ | ✅ | ✅ | 🟢 CONFIRMADO |
| **Backoffice Global** | Todas as rotas `/api/admin/*` | 🚫 (401) | 🚫 (403) | 🚫 (403) | 🚫 (403) | 🚫 (403) | 🚫 (403) | 🚫 (403) | ✅ | 🟢 CONFIRMADO |
| **Personificação Suporte** | `POST /api/auth/impersonate` | 🚫 (401) | 🚫 (403) | 🚫 (403) | 🚫 (403) | 🚫 (403) | 🚫 (403) | 🚫 (403) | ✅ | 🟢 CONFIRMADO |

*\*Nota: Qualquer usuário autenticado vinculado a um `time_id` consegue consultar/quitar a fatura do próprio clube em `BillingController`, destravando o clube caso esteja suspenso.*

---

## 3. Guardas Transversais de Segurança

1. **Autenticação Bearer Token (`Laravel Sanctum`)** 🟢 CONFIRMADO:
   - Tokens emitidos em `personal_access_tokens` e enviados via header `Authorization: Bearer <token>`.
   - Respostas `401 Unauthorized` acionam o evento global `auth:session-expired` no frontend, limpando credenciais obsoletas e exibindo o `LoginModal`.
2. **Guarda de Inadimplência / Trial Expirado (`EnsureTenantContext`)** 🟢 CONFIRMADO:
   - Se `$time->isSuspenso()` for verdadeiro, qualquer requisição mutatória (`POST`, `PUT`, `PATCH`, `DELETE`) de usuários não-ROOT fora de `/api/assinaturas/*` e `/api/auth/*` é bloqueada com `HTTP 402 Payment Required`.
3. **Auditoria de Personificação (`ImpersonationLog`)** 🟢 CONFIRMADO:
   - Toda entrada e saída de modo suporte por um operador `root` grava `root_user_id`, `time_id`, `action` (`start`/`stop`), `ip_address` e `user_agent`.

# 02 — Jornadas de Usuário, Personas, Permissões (RBAC) e Máquinas de Estado

> **Gerado em:** 2026-12-06  
> **Público-alvo:** Capacitação da equipe, Operações, QA e Engenharia  
> **Fontes consolidadas:** 3

## Índice de fontes incluídas

- `_reversa_sdd/user-stories/jornada-dia-de-jogo.md`
- `_reversa_sdd/permissions.md`
- `_reversa_sdd/state-machines.md`

---

> **Fonte original:** `_reversa_sdd/user-stories/jornada-dia-de-jogo.md`

# Histórias de Usuário: Jornada Completa do Dia de Jogo & Plataforma SaaS

> Nível de Documentação: **Detalhado**  
> Contexto: `na-prancheta` (Atualizado em 2026-12-06 pós-redesign M3)  
> Status: 🟢 CONFIRMADO

---

## 1. Personas Mapeadas

| Persona | Perfil / Papel RBAC | Escopo | Responsabilidade Crítica |
|---|---|---|---|
| **Comissão Técnica / Treinador** | `tecnico` | Agremiação | Define formação 4-3-3, respeita a trava de atraso `T-35`, comanda a preleção e registra scouts/MVP. |
| **Atleta Mensalista** | `atleta` | Agremiação | Confirma presença em 1 toque, cumpre o horário `T-50` e quita sua vaquinha. |
| **Atleta Convidado** | `atleta` (`convidado`) | Agremiação | Realiza self-onboarding rápido, recebe badge de convidado e participa do rateio. |
| **Tesoureiro do Dia** | `financeiro` | Agremiação | Cobra os confirmados, copia chave PIX, compartilha resumo no WhatsApp e encerra a vaquinha creditando o Caixa Geral. |
| **Custodiante do Almoxarifado** | `almoxarifado` | Agremiação | Confere 22 camisas desviradas, 6 bolas e tranca da mala para liberar a resenha via API. |
| **Diretoria / Gestão Geral** | `geral` | Agremiação | Visão operacional completa da rodada (inclui simulador de visão por papel no menu do Header). |
| **Gestor da Agremiação** | `gestor` | Agremiação (Whitelabel) | Configura identidade visual (escudo, sigla, cores) e contrata/gerencia assinatura PIX do clube. |
| **Superusuário ROOT** | `root` | Global (Plataforma) | Administra o Backoffice (`/api/admin/*`) com 9 abas mestras e inicia suporte via personificação auditada (`impersonate`). |
| **Visitante / Investidor** | Anônimo | Público | Explora a Vitrine Comercial (`/`), simula ROI, envia lead de investidor ou abre ficha pública da partida via WhatsApp. |

---

## 2. Épicos e Histórias de Usuário (User Stories)

### Épico 1: Convocação e Confirmação de Presença ($T-24h$ a $T-2h$)

#### US-01: Confirmação de Presença em 1 Toque
- **Como** atleta do elenco,
- **Quero** visualizar a ficha completa do confronto (adversário, local com GPS e fardamento) e tocar em "Vou", "Não Vou" ou "Dúvida",
- **Para que** a comissão técnica e o tesoureiro saibam com precisão se eu participarei do jogo (ou se entrei na Lista de Espera ao atingir o teto).
- **Critérios de Aceite**:
  - Exibição de rota via Google Maps em link externo direto.
  - Alternância imediata via `M3SegmentedButton` e filtros `M3Chip` (`Todos`, `Confirmados`, `Dúvidas`).
  - Atualização instantânea dos contadores e transbordo automático para `lista_espera` na API quando `confirmados >= limite_confirmados`.

#### US-02: Entrada de Convidado de Última Hora (Self-Onboarding)
- **Como** atleta convidado que acabou de chegar ao clube,
- **Quero** preencher meu nome, posição (sigla canônica), contato, tamanhos de uniforme, número de calçado (`25–50`) e vínculo em um modal rápido,
- **Para que** eu seja incluído imediatamente no elenco, com presença confirmada e vaga na vaquinha.
- **Critérios de Aceite**:
  - Modal M3 acessível via FAB do `NavigationRail` (desktop) ou botão no `Header`/`BottomSheet`.
  - Inserção automática em `atletas`, `presencas` e `coletas` com persistência em `POST /api/atletas`.

---

### Épico 2: Protocolo de Vestiário e Cronômetro de Pontualidade ($T-50$ a $T-25$ min)

#### US-03: Monitoramento do Horário de Vestiário
- **Como** membro do elenco presente no vestiário,
- **Quero** visualizar a contagem regressiva e os marcos temporais da partida ($T-70$, $T-50$, $T-35$, $T-25$),
- **Para que** todos saibam exatamente o momento da troca de uniforme e o prazo limite para não perder a vaga de titular.
- **Critérios de Aceite**:
  - Linha do tempo visual tonal M3 com card expansível/recolhível (`naprancheta_protocolo_expanded`).
  - Destaque ao marco $T-35$ como prazo limite de chegada para a preleção.

#### US-04: Aplicação da Trava de Atraso Compulsória
- **Como** comissão técnica comprometida com a disciplina do grupo,
- **Quero** que o sistema impeça que atletas que chegaram após $T-35$ min iniciem entre os 11 titulares,
- **Para que** a regra combinada no vestiário seja soberana no frontend e no backend (`HTTP 422`).
- **Critérios de Aceite**:
  - Atletas com `atrasado_prelecao_t35` ficam bloqueados de entrar na titularidade.
  - Exibição de feedback via `M3Snackbar` ao tentar escalá-los e badge `"Atrasado"` no banco de reservas.

---

### Épico 3: Estratégia e Prancheta Tática

#### US-05: Escalação no Gramado Virtual 4-3-3
- **Como** treinador da equipe (`tecnico` / `geral`),
- **Quero** visualizar o gramado tático e alternar jogadores titulares e reservas com 1 toque, salvando na API,
- **Para que** a preleção oficial de $T-35$ min seja clara e persistida.
- **Critérios de Aceite**:
  - Campo tático tonal M3 com nós por setor (Goleiro, Zaga, Meio e Ataque).
  - Teto estrito de 11 titulares (`M3Snackbar` e `HTTP 422` ao tentar adicionar o 12º).
  - Ação `"Liberar Escalação (T-35)"` persistindo via `POST /api/partidas/{id}/escalacao`.

---

### Épico 4: Arrecadação e Vaquinha da Arbitragem

#### US-06: Rateio Financeiro Exclusivo dos Confirmados & Encerramento
- **Como** tesoureiro do dia (`financeiro` / `geral`),
- **Quero** que o cálculo da arrecadação considere estritamente os atletas confirmados e que, ao encerrar a vaquinha, o excedente seja creditado no Caixa Geral,
- **Para que** as finanças da partida fechem com precisão contábil em centavos.
- **Critérios de Aceite**:
  - Barra de progresso linear M3 acompanhando a meta de arbitragem.
  - Ação `"Encerrar & Creditar Caixa"` (`POST /api/partidas/{id}/vaquinha/encerrar`) com confirmação e `M3Snackbar`.

#### US-07: Cobrança Rápida e Cobrança Social no WhatsApp
- **Como** tesoureiro do dia,
- **Quero** alternar o status de pagamento de cada atleta em 1 toque (`Cobrar` / `Pago`) e copiar resumo formatado para o WhatsApp,
- **Para que** a arrecadação ocorra com transparência comunitária.
- **Critérios de Aceite**:
  - Botão tátil `.touch-target` ($\ge 48\text{px}$) que alterna entre `Cobrar` e `Pago` na API.
  - Botão `"Copiar Chave PIX"` e `"Resumo WhatsApp"` com confirmação via `M3Snackbar`.

---

### Épico 5: Scout Pós-Jogo e Premiações

#### US-08: Lançamento Expresso das Estatísticas da Partida
- **Como** integrante da comissão técnica (`tecnico` / `geral`),
- **Quero** lançar gols, assistências e minutagem em botões táteis (`+` / `-`) em menos de 2 minutos,
- **Para que** o histórico de desempenho do time fique registrado na API.
- **Critérios de Aceite**:
  - Carrossel horizontal de atletas confirmados com indicador de scout lançado.
  - Proteção estrita contra valores negativos na UI e no backend (`HTTP 422`).

#### US-09: Eleição do Craque do Jogo (MVP)
- **Como** comissão técnica,
- **Quero** eleger o melhor jogador da partida através do botão `"Eleger Craque (MVP)"`,
- **Para que** apenas 1 atleta por jogo fique marcado como MVP (`PT-006`).
- **Critérios de Aceite**:
  - Transação no backend revoga `foi_mvp` dos demais atletas da mesma partida ao eleger o novo MVP.
  - Exibição em destaque do nome do MVP no placar superior.

---

### Épico 6: Almoxarifado, Custódia e Trava da Resenha

#### US-10: Checklist Tríplice de Fechamento de Malas
- **Como** responsável pela custódia do almoxarifado (`almoxarifado` / `geral`),
- **Quero** validar o recolhimento das 22 camisas desviradas, 6 bolas oficiais e fechamento da mala 1 no veículo e registrar na API,
- **Para que** nenhum material esportivo se perca entre uma rodada e outra.
- **Critérios de Aceite**:
  - Três checkboxes em cards tonais M3 exibindo o nome dinâmico do custodiante.
  - Inventário ativo do clube listado logo abaixo.

#### US-11: Trava Social da Resenha
- **Como** diretor do clube,
- **Quero** que a resenha permaneça formalmente bloqueada na UI e na API (`HTTP 422`) até que todas as condições obrigatórias sejam confirmadas,
- **Para que** haja compromisso coletivo na guarda dos materiais antes da comemoração.
- **Critérios de Aceite**:
  - Distinção visual clara entre `"BLOQUEADA (Aguardando malas)"`, `"Checklist pronto (clique em Registrar)"` e `"LIBERADA (Confirmada na API)"`.

---

### Épico 7: Autenticação, RBAC & Governança

#### US-12: Login Multi-Provedor e Proteção por Papel
- **Como** usuário da plataforma,
- **Quero** autenticar via e-mail/telefone + senha, Google Identity Services (GIS) ou troca rápida dev,
- **Para que** minhas permissões sejam aplicadas com segurança entre UI (`AcessoRestrito`) e API (`auth:sanctum` + `CheckRole`).
- **Critérios de Aceite**:
  - Consultas públicas de partida (`GET /api/partidas/{id}*`) abertas para links de WhatsApp.
  - Mutações anônimas retornam `401` e abrem `LoginModal`; papéis sem permissão recebem `403` e tela `AcessoRestrito`.

---

### Épico 8: Painel Administrativo Backoffice ROOT

#### US-13: Gestão Global pelo Superusuário ROOT
- **Como** operador `root`,
- **Quero** acessar um dashboard administrativo isolado da barra de jogo para gerenciar usuários, atletas (soft delete), partidas (`T-70`/`T-35`), locais, adversários, caixa geral, patrimônio, scouts, leads e agremiações,
- **Para que** a plataforma opere com governança centralizada e suporte auditado.
- **Critérios de Aceite**:
  - Rotas `/api/admin/*` exclusivas para `role:root` (bloqueando inclusive `geral`).
  - Suporte via `impersonate` registrando auditoria em `impersonation_logs` e exibindo `ImpersonationBanner`.

---

### Épico 9: Whitelabel, Branding & Assinaturas PIX

#### US-14: Onboarding de Novo Clube, Branding e Assinatura
- **Como** gestor de uma agremiação (`gestor`),
- **Quero** cadastrar meu clube com trial gratuito de 14 dias, personalizar escudo/sigla/cores e contratar planos via PIX,
- **Para que** meu elenco utilize o app com a identidade visual do clube e ativação automática via webhook idempotente.
- **Critérios de Aceite**:
  - Auto-cadastro em `POST /api/onboarding` gera slug único e usuário `gestor`.
  - Clubes suspensos/expirados têm mutações bloqueadas com `HTTP 402` (`EnsureTenantContext`) até quitação via webhook.

---

### Épico 10: Vitrine de Investidores, PWA Offline & Tema M3 Dark/Light

#### US-15: Captação Comercial, Uso Offline e Alternância de Tema M3
- **Como** visitante, investidor ou atleta em campo sem sinal 4G/5G,
- **Quero** navegar na Landing Page (`/`), simular ROI, enviar interesse (`POST /api/leads/investor`), instalar o PWA e alternar entre **M3 Dark** e **M3 Light**,
- **Para que** o acesso seja ágil em qualquer iluminação e resiliente a quedas de conexão.
- **Critérios de Aceite**:
  - Toggle Dark/Light no `Header` e na `LandingNavbar` persistindo em `naprancheta_m3_theme`.
  - Workbox `NetworkFirst` em `/api/partidas/*` (timeout 3s) e barra offline/reconexão em `PwaPrompt`.

---

> **Fonte original:** `_reversa_sdd/permissions.md`

# Matriz de Permissões e Controle de Acesso (RBAC & Multi-Tenant) — Na Prancheta

> Gerado pelo **Reversa Detetive** em 06/12/2026  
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

---

> **Fonte original:** `_reversa_sdd/state-machines.md`

# Máquinas de Estado — Na Prancheta

> Gerado pelo **Reversa Detetive** em 06/12/2026  
> Nível de Documentação: **Detalhado**  
> Escopo: Ciclos de vida de entidades operacionais, financeiras, disciplinares e SaaS Multi-Tenant

---

## 1. Máquina de Estados: Ciclo de Vida da Partida (`Partida.status`)

```mermaid
stateDiagram-v2
    [*] --> agendada: Criação no Admin ou Seeder
    
    agendada --> em_andamento: Abertura do vestiário / início do protocolo T-70
    agendada --> cancelada: Cancelamento administrativo (chuva, W.O., interdição)
    
    em_andamento --> encerrada: Apito final, registro de scouts, encerramento da vaquinha e fechamento de malas
    em_andamento --> cancelada: Interrupção definitiva
    
    encerrada --> [*]
    cancelada --> [*]
```

---

## 2. Máquina de Estados: Protocolo Regressivo do Vestiário (`PartidaController::protocoloVestiario`)

```mermaid
stateDiagram-v2
    [*] --> AberturaT70: minutosRestantes > 50
    
    AberturaT70 --> FardamentoT50: 35 < minutosRestantes <= 50
    FardamentoT50 --> PrelecaoT35: 25 < minutosRestantes <= 35 (Portas fechadas / Trava T-35 ativa)
    PrelecaoT35 --> AquecimentoT25: 0 <= minutosRestantes <= 25 (4 fases fisiológicas em campo)
    AquecimentoT25 --> BolaRolando: minutosRestantes < 0
    
    BolaRolando --> [*]
```

---

## 3. Máquina de Estados: Confirmação de Presença e Fila de Espera (`ConfirmacaoPresenca.status`)

```mermaid
stateDiagram-v2
    [*] --> SemResposta
    
    SemResposta --> confirmado: Clica 'Vou' (confirmados < limite_confirmados)
    SemResposta --> lista_espera: Clica 'Vou' (confirmados >= limite_confirmados)
    SemResposta --> duvida: Clica 'Dúvida'
    SemResposta --> ausente: Clica 'Não Vou'
    
    duvida --> confirmado: Confirma vaga disponível
    duvida --> lista_espera: Confirma após lotação
    duvida --> ausente: Declina convocação
    
    confirmado --> ausente: Comunica imprevisto
    confirmado --> duvida: Reavalia disponibilidade
    
    lista_espera --> confirmado: Promovido após desistência
    lista_espera --> ausente: Retira nome da fila
    
    ausente --> confirmado: Reverte ausência (com vaga)
    ausente --> lista_espera: Reverte ausência (lotado)
```

---

## 4. Máquina de Estados: Elegibilidade Tática do Atleta (`EscalacaoController`)

```mermaid
stateDiagram-v2
    [*] --> Inelegivel: status != 'confirmado'
    [*] --> ConfirmadoPontual: status == 'confirmado' && !atrasado_prelecao_t35
    [*] --> ConfirmadoAtrasado: status == 'confirmado' && atrasado_prelecao_t35
    
    ConfirmadoPontual --> Titular433: Escalado na Prancheta (total titulares <= 11)
    ConfirmadoPontual --> ReservaTatico: Mantido à disposição no banco
    
    ReservaTatico --> Titular433: Promovido pelo Técnico (total <= 11)
    Titular433 --> ReservaTatico: Removido dos 11 iniciais
    
    ConfirmadoAtrasado --> ReservaDisciplinarCompulsorio: Corte automático Regra T-35 (HTTP 422 se tentar titularidade)
```

---

## 5. Máquina de Estados: Vaquinha da Partida e Excedente (`VaquinhaLancamento.status`)

```mermaid
stateDiagram-v2
    [*] --> pendente: Gerado automaticamente ao confirmar presença
    
    pendente --> pago: Tesoureiro registra baixa (PIX / Dinheiro)
    pago --> ConciliadoCaixa: Tesoureiro aciona encerrarVaquinha()
    
    note right of ConciliadoCaixa
        Se total_arrecadado > meta_arrecadacao:
        Gera CaixaMovimentacao (credito_excedente_partida)
    end note
    
    ConciliadoCaixa --> [*]
```

---

## 6. Máquina de Estados: Trava da Resenha Social (`ConferenciaMala`)

```mermaid
stateDiagram-v2
    [*] --> ResenhaBloqueada: Fim do jogo (resenha_liberada = false)
    
    ResenhaBloqueada --> ResenhaBloqueada: fecharMalas() com < 22 camisas, avesso, < 6 bolas ou mala destrancada (HTTP 422)
    ResenhaBloqueada --> ResenhaLiberada: camisas >= 22 && todas_camisas_desviradas && bolas >= 6 && mala_trancada_no_carro
    
    ResenhaLiberada --> [*]: Confraternização autorizada (liberada_em preenchido)
```

---

## 7. Máquina de Estados: Ciclo de Vida SaaS da Agremiação (`Time.status` & `Assinatura`)

```mermaid
stateDiagram-v2
    [*] --> trial: Auto-cadastro em POST /api/onboarding (14 dias no Plano Campeão)
    
    trial --> ativo: Liquidação de fatura confirmada via Webhook PIX/Cartão
    trial --> suspenso: Expiração de trial_ends_at sem assinatura ativa (bloqueio HTTP 402 em mutações)
    
    ativo --> carencia: Atraso na renovação periódica (janela de 5 dias)
    carencia --> ativo: Quitação confirmada via Webhook
    carencia --> suspenso: Fim da carência sem pagamento (bloqueio HTTP 402 em mutações)
    
    suspenso --> ativo: Nova fatura gerada no checkout e liquidada via Webhook
    ativo --> cancelado: Cancelamento formal solicitado pelo gestor
    suspenso --> cancelado: Encerramento definitivo da conta
```

---

## 8. Máquina de Estados: Fatura de Cobrança (`FaturaCobranca.status`) e Leads (`InvestorLead.status`)

```mermaid
stateDiagram-v2
    state "FaturaCobranca" as Fatura {
        [*] --> f_pendente: POST /api/assinaturas/checkout (QR Code PIX 24h)
        f_pendente --> paga: POST /api/webhooks/pagamentos (event_id único)
        f_pendente --> vencida: Expiração sem pagamento
        f_pendente --> f_cancelada: Substituída / cancelada
    }

    state "InvestorLead" as Lead {
        [*] --> novo: POST /api/leads/investor
        novo --> em_contato: Triagem pelo time comercial/ROOT
        em_contato --> qualificado: Reunião/proposta avançada
        em_contato --> arquivado: Sem fit no momento
    }
```

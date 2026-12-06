# 05 — Fluxogramas E2E e Regras Críticas (19 Diagramas Mermaid)

> **Gerado em:** 2026-12-06  
> **Público-alvo:** Capacitação visual, Onboarding, QA e Engenharia  
> **Fontes consolidadas:** 19

## Índice de fontes incluídas

- `_reversa_sdd/flowcharts/protocolo-vestiario.md`
- `_reversa_sdd/flowcharts/protocolo-vestiario-regra-atraso.md`
- `_reversa_sdd/flowcharts/confirmacao-presenca.md`
- `_reversa_sdd/flowcharts/prancheta-tatica.md`
- `_reversa_sdd/flowcharts/prancheta-tatica-trava-atraso.md`
- `_reversa_sdd/flowcharts/tesoureiro-vaquinha.md`
- `_reversa_sdd/flowcharts/tesoureiro-vaquinha-resumo-whatsapp.md`
- `_reversa_sdd/flowcharts/scout-pos-jogo.md`
- `_reversa_sdd/flowcharts/almoxarifado-patrimonio.md`
- `_reversa_sdd/flowcharts/almoxarifado-trava-resenha.md`
- `_reversa_sdd/flowcharts/onboarding-elenco.md`
- `_reversa_sdd/flowcharts/autenticacao-rbac.md`
- `_reversa_sdd/flowcharts/autenticacao-rbac-check-role.md`
- `_reversa_sdd/flowcharts/painel-admin-backoffice.md`
- `_reversa_sdd/flowcharts/painel-admin-backoffice-impersonate.md`
- `_reversa_sdd/flowcharts/whitelabel-assinaturas.md`
- `_reversa_sdd/flowcharts/whitelabel-assinaturas-webhook.md`
- `_reversa_sdd/flowcharts/landing-investidores-pwa.md`
- `_reversa_sdd/flowcharts/design-system-m3.md`

---

> **Fonte original:** `_reversa_sdd/flowcharts/protocolo-vestiario.md`

# Fluxograma — Protocolo Oficial de Vestiário

> Módulo: `protocolo-vestiario`  
> Componente: `src/components/VestiarioTimeline.tsx`

```mermaid
graph TD
    Start([Início da Simulação / Carregamento do Evento]) --> CheckTime[Verificar Minutos Restantes para o Jogo: T - X]
    
    CheckTime --> Cond70{Minutos <= 70?}
    Cond70 -- Sim --> State70["T-1h10: Comissão & Malas<br/>Abertura do vestiário e organização dos kits"]
    Cond70 -- Não --> Wait70[Aguardando Abertura Oficial]
    
    State70 --> Cond50{Minutos <= 50?}
    Cond50 -- Sim --> State50["T-50 min: Chegada Obrigatória<br/>Apresentação de todos os atletas para troca"]
    Cond50 -- Não --> Wait50[Aguardando Elenco]
    
    State50 --> Cond35{Minutos <= 35?}
    Cond35 -- Sim --> State35["T-35 min: Preleção & Escalação<br/>Fechamento de portas e corte de atrasados"]
    Cond35 -- Não --> Wait35[Troca de Uniforme em Andamento]
    
    State35 --> Cond25{Minutos <= 25?}
    Cond25 -- Sim --> State25["T-25 min: Aquecimento Fisiológico<br/>Saída ao campo para protocolo em 4 etapas"]
    Cond25 -- Não --> Wait25[Preleção e Orientação Tática]
    
    State25 --> SeqWarmup[Sequência de Campo: 1. Ativação -> 2. Mobilidade -> 3. Dinâmica -> 4. Técnica]
    SeqWarmup --> Kickoff([T-0: Apito Inicial])
```

---

> **Fonte original:** `_reversa_sdd/flowcharts/protocolo-vestiario-regra-atraso.md`

# Fluxograma de Função — Regra Fundamental do Atraso (T-35)

> Módulo: `protocolo-vestiario`  
> Regra: Corte compulsório de titularidade por atraso no vestiário

```mermaid
flowchart TD
    AtletaChega([Atleta Apresenta-se no Vestiário]) --> ChecaHorario{Chegada ocorreu antes de T-35 min?}
    
    ChecaHorario -- Sim (<= T-35) --> TrocaRoupa[Atleta troca roupa, calça chuteiras e caneleiras]
    TrocaRoupa --> RegistraPontual[Registrado: No Horário]
    RegistraPontual --> AptoTitular[Status: Elegível para os 11 Titulares da Partida]
    
    ChecaHorario -- Não (> T-35) --> MarcaAtraso[Registrado: Atrasado - T-35 Expirado]
    MarcaAtraso --> AcionaRegra["Regra Fundamental Ativada:<br/>Corte Compulsório de Titularidade"]
    AcionaRegra --> ForcaBanco["Status: Banco de Reservas Obrigatório<br/>(Sem exceção para titulares habituais)"]
```

---

> **Fonte original:** `_reversa_sdd/flowcharts/confirmacao-presenca.md`

# Fluxograma — Confirmação de Presença de 1 Toque

> Módulo: `confirmacao-presenca`  
> Componente: `src/components/MatchCardConfirmacao.tsx`

```mermaid
flowchart TD
    OpenCard([Atleta Acessa Ficha do Jogo]) --> VisualizaInfo[Visualiza Adversário, Data, Local e Link GPS]
    VisualizaInfo --> IdentificaStatusAtual[Recupera Status Atual da Presença]
    
    IdentificaStatusAtual --> UserAction{Toque do Usuário nos Botões de 52px}
    
    UserAction -- Toque 'Vou' --> SetConfirmado[Define status = 'confirmado']
    UserAction -- Toque 'Não Vou' --> SetRecusado[Define status = 'recusado']
    UserAction -- Toque 'Dúvida' --> SetDuvida[Define status = 'duvida']
    
    SetConfirmado --> UpdateTimestamp[Carimba respondido_em = ISO Date Atual]
    SetRecusado --> UpdateTimestamp
    SetDuvida --> UpdateTimestamp
    
    UpdateTimestamp --> PersistLocalStorage[Persiste naprancheta_presencas no LocalStorage]
    PersistLocalStorage --> RecalculaTotalizadores[Recalcula Confirmados, Dúvidas e Recusas no Card]
    RecalculaTotalizadores --> UpdatePrancheta[Atualiza Lista de Elegíveis na Prancheta Tática]
    RecalculaTotalizadores --> UpdateTesoureiro[Atualiza Participantes da Vaquinha do Jogo]
```

---

> **Fonte original:** `_reversa_sdd/flowcharts/prancheta-tatica.md`

# Fluxograma — Prancheta Tática e Gestão de Titulares

> Módulo: `prancheta-tatica`  
> Componente: `src/components/PranchetaTecnica.tsx`

```mermaid
flowchart TD
    InitPrancheta([Carregamento da Prancheta Tática]) --> FiltraConfirmados[Filtra Atletas com status = 'confirmado']
    FiltraConfirmados --> MontaEscalacaoInicial[Carrega 11 Titulares Iniciais na Formação 4-3-3]
    MontaEscalacaoInicial --> RenderCampo[Renderiza Gramado Sintético com Posicionamento Visual]
    RenderCampo --> RenderBanco[Renderiza Lista de Reservas Disponíveis]
    
    ClickAtleta([Comissão T técnica Clica em um Atleta]) --> CheckOrigem{Atleta já é Titular?}
    
    CheckOrigem -- Sim --> RemoveTitular[Remove Atleta dos 11 Titulares]
    RemoveTitular --> MoveParaBanco[Atleta passa a constar no Banco de Reservas]
    
    CheckOrigem -- Não (Está no Banco) --> CheckAtraso{Atleta chegou após T-35?}
    CheckAtraso -- Sim --> BloqueioAtraso[Exibe Alerta: Trava T-35 Ativa - Banco Compulsório]
    CheckAtraso -- Não --> CheckLimite{Titulares já somam 11?}
    
    CheckLimite -- Sim --> AlertaLimite[Exibe Alerta: Limite de 11 Titulares Atingido]
    CheckLimite -- Não --> AdicionaTitular[Adiciona Atleta à lista de Titulares]
    AdicionaTitular --> AtualizaCampo[Atualiza Visualização no Campo]
    
    AtualizaCampo --> DivulgarPrelecao([Comissão Clica em 'Liberar Escalação T-35'])
    DivulgarPrelecao --> FeedbackLiberado[Altera Botão para 'Escalação Liberada no Vestiário!' por 3s]
```

---

> **Fonte original:** `_reversa_sdd/flowcharts/prancheta-tatica-trava-atraso.md`

# Fluxograma de Função — Algoritmo `toggleTitular` e Trava de Atraso

> Módulo: `prancheta-tatica`  
> Função: `toggleTitular(atleta: Atleta)` em `src/components/PranchetaTecnica.tsx`

```mermaid
flowchart TD
    InvokeToggle([toggleTitular é chamada para o atleta]) --> CheckStringAtraso{atleta.chegou_em contem 'Atrasado'?}
    
    CheckStringAtraso -- Sim --> ShowPopup["alert('Regra do Vestiário (T-35): Chegou após o horário obrigatório...')"]
    ShowPopup --> AbortExecution([Interrompe execução sem alterar escalação])
    
    CheckStringAtraso -- Não --> CheckIsAlreadyTitular{titularesIds.includes(atleta.id)?}
    
    CheckIsAlreadyTitular -- Sim --> FilterOut["setTitularesIds(titularesIds.filter(id !== atleta.id))"]
    FilterOut --> SuccessExit([Atleta removido da titularidade])
    
    CheckIsAlreadyTitular -- Não --> Check11Limit{titularesIds.length >= 11?}
    Check11Limit -- Sim --> ShowLimitAlert["alert('Limite de 11 titulares atingido...')"]
    ShowLimitAlert --> AbortExecution
    
    Check11Limit -- Não --> AppendTitular["setTitularesIds([...titularesIds, atleta.id])"]
    AppendTitular --> SuccessExit
```

---

> **Fonte original:** `_reversa_sdd/flowcharts/tesoureiro-vaquinha.md`

# Fluxograma — Painel do Tesoureiro e Vaquinha do Jogo

> Módulo: `tesoureiro-vaquinha`  
> Componente: `src/components/TesoureiroColeta.tsx`

```mermaid
flowchart TD
    InitTesoureiro([Abertura do Painel do Tesoureiro]) --> ObterConfirmados[Filtra Presenças Confirmadas no Evento]
    ObterConfirmados --> CalculaMetricas[Calcula: Total Esperado, Total Arrecadado e Pendente]
    CalculaMetricas --> RenderCards[Exibe Cards de Totais e Barra de Progresso da Arbitragem]
    
    RenderCards --> UserAction{Ação do Usuário}
    
    UserAction -- Clique 'Cobrar / Pago' --> ToggleStatus[Inverte booleano pago do atleta selecionado]
    ToggleStatus --> UpdateTimestamp[Registra ou remove pago_em]
    UpdateTimestamp --> PersistColetas[Salva naprancheta_coletas no LocalStorage]
    PersistColetas --> CalculaMetricas
    
    UserAction -- Clique 'Copiar Chave PIX' --> CopyPix[Copia chave PIX para o Clipboard]
    CopyPix --> FeedbackPix[Exibe 'PIX Copiado!' por 2 segundos]
    
    UserAction -- Clique 'Resumo WhatsApp' --> BuildText[Monta texto com cabeçalho, valores, lista de pendentes e pagos]
    BuildText --> CopyWhatsApp[Copia texto completo formatado para o Clipboard]
    CopyWhatsApp --> FeedbackZap[Exibe 'Copiado p/ Zap!' por 2 segundos]
```

---

> **Fonte original:** `_reversa_sdd/flowcharts/tesoureiro-vaquinha-resumo-whatsapp.md`

# Fluxograma de Função — Algoritmo `handleCopyResumoWhatsApp`

> Módulo: `tesoureiro-vaquinha`  
> Função: `handleCopyResumoWhatsApp()` em `src/components/TesoureiroColeta.tsx`

```mermaid
flowchart TD
    ClickBotao([Usuário clica em 'Resumo WhatsApp']) --> HeaderString["Inicializa text com título, partida, taxa e totais arrecadados/esperados"]
    HeaderString --> AddPix["Concatena chave PIX e nome do tesoureiro do dia"]
    
    AddPix --> FilterPendentes["Filtra coletas confirmadas onde c.pago === false"]
    FilterPendentes --> AppendPendentes["Para cada pendente: adiciona linha '❌ [Nome/Apelido]'"]
    
    AppendPendentes --> FilterPagos["Filtra coletas confirmadas onde c.pago === true"]
    FilterPagos --> AppendPagos["Para cada pago: adiciona linha '✅ [Nome/Apelido]'"]
    
    AppendPagos --> WriteClipboard["navigator.clipboard.writeText(text)"]
    WriteClipboard --> SetFeedbackState["setCopiedResumo(true)"]
    SetFeedbackState --> StartTimer["setTimeout(() => setCopiedResumo(false), 2000)"]
    StartTimer --> Done([Fim])
```

---

> **Fonte original:** `_reversa_sdd/flowcharts/scout-pos-jogo.md`

# Fluxograma — Lançamento Expresso de Scout Pós-Jogo

> Módulo: `scout-pos-jogo`  
> Componente: `src/components/ScoutPosJogo.tsx`

```mermaid
flowchart TD
    OpenScout([Abertura do Módulo de Scout]) --> FiltraConfirmados[Carrega Atletas Confirmados na Partida]
    FiltraConfirmados --> SelectDefault[Seleciona Primeiro Atleta por Padrão]
    SelectDefault --> RenderHorizontalList[Renderiza Barra Horizontal de Atletas com Marcadores de Dados]
    
    RenderHorizontalList --> UserSelectAtleta{Usuário Clica em um Atleta}
    UserSelectAtleta --> LoadScoutData[Carrega Registro EventoScout do Atleta]
    
    LoadScoutData --> RenderCounters[Renderiza Contadores: Gols, Assistências, Minutagem e Cartões]
    
    RenderCounters --> UserScoutAction{Ação de Lançamento}
    
    UserScoutAction -- Clique '+' ou '-' --> UpdateField["updateField(field, delta): Valida val >= 0"]
    UpdateField --> SaveScoutState[Salva novo valor em scoutList e LocalStorage]
    SaveScoutState --> RecalculaTotaisTime[Recalcula Gols e Assistências Totais do Time]
    
    UserScoutAction -- Clique 'Eleger Craque (MVP)' --> ToggleMvp["toggleMvp(): Alterna status foi_mvp"]
    ToggleMvp --> SaveScoutState
    
    RecalculaTotaisTime --> ProtocoloAviso[Exibe Lembrete: Roda de 3 min e Uniformes Entregues Desvirados]
```

---

> **Fonte original:** `_reversa_sdd/flowcharts/almoxarifado-patrimonio.md`

# Fluxograma — Almoxarifado e Checklist de Malas

> Módulo: `almoxarifado-patrimonio`  
> Componente: `src/components/AlmoxarifadoView.tsx`

```mermaid
flowchart TD
    InitAlmoxarifado([Abertura do Almoxarifado]) --> RenderInventario[Exibe Catálogo de Patrimônio Ativo com Disponibilidade]
    RenderInventario --> RenderRegraOuro[Exibe Regra de Ouro: Fechamento de Malas e Trava da Resenha]
    RenderRegraOuro --> RenderChecklist[Renderiza 3 Checkboxes de Devolução Pós-Jogo]
    
    RenderChecklist --> UserCheckItem{Usuário Marca ou Desmarca Item}
    
    UserCheckItem --> Item1[1. Camisas depositadas do lado correto na mala]
    UserCheckItem --> Item2[2. Bolsão de 6 bolas oficiais recolhido e conferido]
    UserCheckItem --> Item3[3. Mala oficial fechada e guardada no veículo]
    
    Item1 --> AvaliaTriplice{malaConferida && uniformesLadoCorreto && bolasRecolhidas?}
    Item2 --> AvaliaTriplice
    Item3 --> AvaliaTriplice
    
    AvaliaTriplice -- Não --> BloqueiaResenha["Status da Resenha: BLOQUEADA (Aguardando malas) ⏳"]
    AvaliaTriplice -- Sim --> LiberaResenha["Status da Resenha: LIBERADA ✅"]
```

---

> **Fonte original:** `_reversa_sdd/flowcharts/almoxarifado-trava-resenha.md`

# Fluxograma de Função — Trava da Resenha Social e Fechamento de Malas

> Módulo: `almoxarifado-patrimonio`  
> Lógica: Algoritmo booleano tríplice de liberação da resenha

```mermaid
flowchart TD
    CheckIniciada([Avaliação da Condição da Resenha]) --> CheckCamisas{uniformesLadoCorreto === true?}
    
    CheckCamisas -- Não --> Bloqueio["A resenha social e bebidas permanecem BLOQUEADAS"]
    CheckCamisas -- Sim --> CheckBolas{bolasRecolhidas === true?}
    
    CheckBolas -- Não --> Bloqueio
    CheckBolas -- Sim --> CheckMala{malaConferida === true?}
    
    CheckMala -- Não --> Bloqueio
    CheckMala -- Sim --> LiberaSocial["tudoConferido === true<br/>Resenha Social e Bebidas LIBERADAS ✅"]
```

---

> **Fonte original:** `_reversa_sdd/flowcharts/onboarding-elenco.md`

# Fluxograma — Self-Onboarding do Atleta

> Módulo: `onboarding-elenco`  
> Componente: `src/components/SelfOnboardingModal.tsx`

```mermaid
flowchart TD
    ClickNovoAtleta([Usuário Clica em 'Novo Atleta / Cadastrar']) --> OpenModal[Abre Modal de Auto-Cadastro]
    OpenModal --> FillForm[Preenche Nome, Apelido, WhatsApp, Nº Camisa, Posições e Tamanhos P/M/G/GG]
    
    FillForm --> SubmitForm([Usuário Clica em 'Concluir Cadastro no Elenco'])
    SubmitForm --> ValidateNome{nome.trim() !== ''?}
    
    ValidateNome -- Não --> AlertError["alert('Informe ao menos o nome do atleta.')"]
    AlertError --> FillForm
    
    ValidateNome -- Sim --> GenerateAtleta["Gera Atleta com id = 'atl-${Date.now()}', ativo = true"]
    GenerateAtleta --> TriggerAppHandler[Dispara handleAddAtleta no componente raiz App.tsx]
    
    TriggerAppHandler --> Step1[1. Adiciona Atleta no estado de Atletas]
    TriggerAppHandler --> Step2[2. Adiciona EventoPresenca confirmada no evento ativo]
    TriggerAppHandler --> Step3[3. Adiciona EventoColetaDia com valor_taxa_jogo e pago = false]
    
    Step1 --> CloseModal[Fecha Modal e Persiste no LocalStorage]
    Step2 --> CloseModal
    Step3 --> CloseModal
```

---

> **Fonte original:** `_reversa_sdd/flowcharts/autenticacao-rbac.md`

# Fluxograma — Módulo `autenticacao-rbac`

> Fluxo de Autenticação Multi-Provedor (Sanctum, Google GIS, Dev Login) e Guardas RBAC

```mermaid
flowchart TD
    Start(["Usuário acessa aba restrita ou clica em Entrar"]) --> CheckAuth{"Possui token Sanctum válido?"}
    CheckAuth -- "Não" --> OpenModal["Exibe LoginModal.tsx ou AcessoRestrito.tsx"]
    OpenModal --> ChooseMethod{"Método escolhido"}
    ChooseMethod -- "Credenciais" --> PostLogin["POST /api/auth/login (email/phone + password)"]
    ChooseMethod -- "Google OAuth" --> PostGoogle["POST /api/auth/google (id_token GIS)"]
    ChooseMethod -- "Dev Profile" --> PostDev["POST /api/auth/dev-login (role)"]

    PostLogin --> ValidateHash{"Hash::check válido?"}
    ValidateHash -- "Não" --> Err401["Retorna HTTP 401 Credenciais inválidas"]
    ValidateHash -- "Sim" --> IssueToken["Emite Personal Access Token Sanctum"]

    PostGoogle --> VerifyGIS["Valida id_token em oauth2.googleapis.com/tokeninfo"]
    VerifyGIS --> UpsertUser["Localiza/Cria User + Vincula Atleta homônimo"]
    UpsertUser --> IssueToken

    PostDev --> IssueToken

    IssueToken --> HydrateCtx["Salva na_prancheta_token e naprancheta_user no LocalStorage"]
    HydrateCtx --> CheckRole["Avalia canAccessTab(tab) e Middleware CheckRole"]
    CheckAuth -- "Sim" --> CheckRole
    CheckRole --> Allowed{"Possui role exigida?"}
    Allowed -- "Sim" --> RenderModule(["Libera visualização e mutações na API"])
    Allowed -- "Não" --> Deny403(["Retorna HTTP 403 / Exibe AcessoRestrito"])
```

---

> **Fonte original:** `_reversa_sdd/flowcharts/autenticacao-rbac-check-role.md`

# Fluxograma por Função — `CheckRole::handle` & `User::hasRole`

> Algoritmo de autorização hierárquica por papéis no Backend Laravel 11 (`backend/app/Http/Middleware/CheckRole.php` e `backend/app/Models/User.php`)

```mermaid
flowchart TD
    Req(["Requisição HTTP em rota protegida por role:..."]) --> GetUser["Obtém $request->user('sanctum')"]
    GetUser --> HasUser{"Usuário autenticado?"}
    HasUser -- "Não" --> Ret401(["Retorna HTTP 401 Unauthenticated"])
    HasUser -- "Sim" --> NormalizeRole["Normaliza role: 'admin' -> 'geral', 'tesoureiro' -> 'financeiro'"]
    NormalizeRole --> IsRoot{"$user->role === 'root'?"}
    IsRoot -- "Sim" --> Allow(["Autoriza requisição ($next)"])
    IsRoot -- "Não" --> IsGeral{"$user->role === 'geral'?"}
    IsGeral -- "Sim" --> RequiresRootOnly{"Rota exige exclusivamente 'root'?"}
    RequiresRootOnly -- "Sim" --> Ret403(["Retorna HTTP 403 Acesso restrito"])
    RequiresRootOnly -- "Não" --> Allow
    IsGeral -- "Não" --> InRoles{"$user->role está em $roles?"}
    InRoles -- "Sim" --> Allow
    InRoles -- "Não" --> Ret403
```

---

> **Fonte original:** `_reversa_sdd/flowcharts/painel-admin-backoffice.md`

# Fluxograma — Módulo `painel-admin-backoffice`

> Governança Administrativa Global pelo Superusuário ROOT (`AdminDashboard.tsx` & `AdminController.php`)

```mermaid
flowchart TD
    RootUser(["Operador autenticado com role = 'root'"]) --> OpenAdmin["Alterna currentView para 'admin' no Header"]
    OpenAdmin --> SelectTab{"Seleciona aba no AdminDashboard"}
    SelectTab -- "1. Usuários" --> CrudUsers["CRUD /api/admin/users + Reset de Senha c/ revogação de tokens"]
    SelectTab -- "2. Atletas" --> CrudAtletas["CRUD /api/admin/atletas + Vínculo User + Número Calçado (25-50)"]
    SelectTab -- "3. Partidas" --> CrudPartidas["CRUD /api/admin/partidas + Seleção de Local e Adversário"]
    SelectTab -- "4. Caixa" --> CrudCaixa["GET/POST /api/admin/caixa + Cálculo de Saldo em Centavos"]
    SelectTab -- "5. Patrimônio" --> CrudPatrimonio["CRUD /api/admin/patrimonio + Metadados de Uniforme (cor, tamanho, número)"]
    SelectTab -- "6. Locais" --> CrudLocais["CRUD /api/admin/locais + Toggle Ativo (bloqueia exclusão com partidas)"]
    SelectTab -- "7. Adversários" --> CrudAdversarios["CRUD /api/admin/adversarios + Histórico de Confrontos"]
    SelectTab -- "8. Scouts" --> CrudScouts["CRUD /api/admin/scouts + Leaderboard Agregado e Exclusividade MVP"]
    SelectTab -- "9. Clubes & Whitelabel" --> ManageTimes["GET /api/admin/times + Aciona Personificação de Suporte"]
```

---

> **Fonte original:** `_reversa_sdd/flowcharts/painel-admin-backoffice-impersonate.md`

# Fluxograma por Função — `AdminController::impersonate`

> Personificação de Agremiação para Suporte Técnico com Auditoria (`backend/app/Http/Controllers/Api/AdminController.php`)

```mermaid
flowchart TD
    Start(["POST /api/auth/impersonate { time_id }"]) --> CheckRoot{"$user && $user->isRoot()?"}
    CheckRoot -- "Não" --> Forbidden(["Retorna HTTP 403 Acesso negado"])
    CheckRoot -- "Sim" --> ValidateTime["Valida time_id existente na tabela times"]
    ValidateTime --> AuditLog["Grava ImpersonationLog (action='start', root_user_id, time_id, ip, user_agent)"]
    AuditLog --> IssueToken["Emite token Sanctum 'impersonate-{time_id}'"]
    IssueToken --> ReturnTenant["Retorna token + dados de branding do tenant"]
    ReturnTenant --> FrontendBanner(["Frontend aplica CSS vars do clube e exibe ImpersonationBanner fixo"])
```

---

> **Fonte original:** `_reversa_sdd/flowcharts/whitelabel-assinaturas.md`

# Fluxograma — Módulo `whitelabel-assinaturas`

> Onboarding Multi-Tenant, Trial de 14 Dias, Branding Dinâmico, Checkout PIX e Middleware `EnsureTenantContext`

```mermaid
flowchart TD
    Visitor(["Novo Gestor acessa auto-cadastro do clube"]) --> PostOnboarding["POST /api/onboarding (nome_clube, sigla, modalidade, gestor)"]
    PostOnboarding --> CreateTenant["Cria Time (status='trial', trial_ends_at=+14d, plano='campeao') + User (role='gestor')"]
    CreateTenant --> ApplyTheme["Hidrata TenantBranding e aplica --club-primary / --club-secondary no :root"]
    ApplyTheme --> UseSystem["Gestor e atletas operam o sistema durante o Trial"]
    UseSystem --> MiddlewareCheck{"EnsureTenantContext: $time->isSuspenso()?"}
    MiddlewareCheck -- "Não (Trial vigente ou Ativo)" --> AllowRequest(["Permite leitura e mutações operacionais"])
    MiddlewareCheck -- "Sim (Trial expirado ou Suspenso)" --> IsMutation{"Método POST/PUT/PATCH/DELETE fora de /assinaturas?"}
    IsMutation -- "Sim" --> Block402["Retorna HTTP 402 Payment Required e abre PlansCheckoutModal"]
    IsMutation -- "Não (GET ou rota de billing)" --> AllowRequest
    Block402 --> CheckoutPix["POST /api/assinaturas/checkout gera FaturaCobranca e QR Code PIX"]
    CheckoutPix --> WebhookPay["POST /api/webhooks/pagamentos concilia fatura e ativa Assinatura"]
    WebhookPay --> ReactivateClub(["Atualiza Time.status = 'ativo' e libera mutações"])
```

---

> **Fonte original:** `_reversa_sdd/flowcharts/whitelabel-assinaturas-webhook.md`

# Fluxograma por Função — `WebhookController::handle`

> Processamento Assíncrono e Idempotente de Pagamentos (`backend/app/Http/Controllers/Api/WebhookController.php`)

```mermaid
flowchart TD
    Start(["POST /api/webhooks/pagamentos"]) --> ExtractId["Extrai event_id do payload/header ou calcula 'EVT-' + md5(payload)"]
    ExtractId --> CheckDup{"WebhookEvent::where('event_id', $eventId)->exists()?"}
    CheckDup -- "Sim" --> RetAlready(["Retorna HTTP 200 status='already_processed' (Idempotente)"])
    CheckDup -- "Não" --> BeginTx["Inicia DB::transaction e cria registro em webhook_events"]
    BeginTx --> FindFatura{"Localiza FaturaCobranca por fatura_id / externalReference?"}
    FindFatura -- "Não" --> CommitNoFatura(["Commit e retorna HTTP 200 status='processed'"])
    FindFatura -- "Sim" --> MarkPaid["Atualiza FaturaCobranca (status='paga', data_pagamento=now())"]
    MarkPaid --> UpsertSub["Assinatura::updateOrCreate (status='ativa', +30d mensal ou +365d anual)"]
    UpsertSub --> ActivateTime["Atualiza Time (status='ativo', plano_id)"]
    ActivateTime --> CommitOk(["Commit e retorna HTTP 200 'Pagamento processado e assinatura ativada'"])
```

---

> **Fonte original:** `_reversa_sdd/flowcharts/landing-investidores-pwa.md`

# Fluxograma — Módulo `landing-investidores-pwa`

> Vitrine Institucional, Calculadora de ROI, Captação de Leads, Instalação PWA e Navegação Mobile-First

```mermaid
flowchart TD
    Entry(["Acesso à URL raiz do Na Prancheta"]) --> CheckViewMode{"viewMode ('landing' vs 'app')"}
    CheckViewMode -- "'landing'" --> RenderLanding["Exibe LandingPage (Hero, Tese, Calculadora ROI, Planos)"]
    RenderLanding --> ActionChoice{"Ação do visitante"}
    ActionChoice -- "Criar Meu Clube (14 dias grátis)" --> OpenClubOnboarding["Abre ClubOnboardingModal.tsx"]
    ActionChoice -- "Quero Investir / Parceria" --> OpenLeadModal["Abre LandingLeadModal.tsx -> POST /api/leads/investor (throttle:10,1)"]
    ActionChoice -- "Entrar no App" --> SwitchToApp["Muda viewMode para 'app'"]

    CheckViewMode -- "'app'" --> SwitchToApp
    SwitchToApp --> CheckViewport{"Viewport < 768px?"}
    CheckViewport -- "Sim (Mobile-First)" --> RenderMobileNav["Exibe MobileNavigation fixa (5 abas) + BottomSheet na aba 'Mais'"]
    CheckViewport -- "Não (Desktop)" --> RenderDesktopNav["Exibe barra de abas superior no Header"]
    RenderMobileNav --> KeyboardWatch["Monitora window.visualViewport: aplica .keyboard-open se teclado > 120px"]
    KeyboardWatch --> PwaWatch(["Hook usePwa gerencia Service Worker Workbox, cache offline e PwaPrompt"])
```

---

> **Fonte original:** `_reversa_sdd/flowcharts/design-system-m3.md`

# Fluxograma de Módulo — Design System Material Design 3 (`design-system-m3`)

> Módulo: `design-system-m3`  
> Lógica: Resolução de tema Dark/Light M3 e shell de navegação responsivo (`NavigationRail` vs `MobileNavigation`)

```mermaid
flowchart TD
    Boot([Bootstrap src/main.tsx]) --> TP[ThemeProvider lê localStorage: naprancheta_m3_theme]
    TP -->|"'light' ou 'dark'"| Attr["Aplica data-theme em document.documentElement"]
    TP -->|Vazio / Erro storage| Default["Usa padrão 'dark'"] --> Attr
    Attr --> Meta["Atualiza meta[name='theme-color'] (#0F1512 / #F5FBF5)"]
    Meta --> App[App.tsx renderiza Shell M3]
    App --> TopBar["Header.tsx (M3 Top App Bar + Toggle Sun/Moon)"]
    App --> VP{Viewport >= 768px?}
    VP -- Sim --> Rail["NavigationRail.tsx (88px + FAB 56x56dp + pílula 56x32dp)"]
    VP -- Não --> NavBar["MobileNavigation.tsx (76px + pílula 64x32dp) + BottomSheet.tsx"]
```

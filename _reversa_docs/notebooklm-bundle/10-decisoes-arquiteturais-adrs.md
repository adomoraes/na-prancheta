# 10 — Registro de Decisões Arquiteturais (ADRs 001–010)

> **Gerado em:** 2026-12-06  
> **Público-alvo:** Engenharia e Onboarding Técnico  
> **Fontes consolidadas:** 10

## Índice de fontes incluídas

- `_reversa_sdd/adrs/001-arquitetura-spa-local-first.md`
- `_reversa_sdd/adrs/002-protocolo-vestiario-regra-atraso.md`
- `_reversa_sdd/adrs/003-rateio-vaquinha-tesoureiro-dia.md`
- `_reversa_sdd/adrs/004-trava-resenha-fechamento-malas.md`
- `_reversa_sdd/adrs/005-scout-expresso-eleicao-mvp.md`
- `_reversa_sdd/adrs/006-migracao-backend-laravel-sanctum-rbac.md`
- `_reversa_sdd/adrs/007-arquitetura-pwa-mobile-first-thumb-zone.md`
- `_reversa_sdd/adrs/008-multi-tenancy-whitelabel-billing-pix-idempotente.md`
- `_reversa_sdd/adrs/009-blindagem-deploy-coolify-docker.md`
- `_reversa_sdd/adrs/010-redesign-material-design-3-dark-light.md`

---

> **Fonte original:** `_reversa_sdd/adrs/001-arquitetura-spa-local-first.md`

# ADR-001: Adoção de Arquitetura SPA Local-First com Persistência em LocalStorage

> Status: **Aprovado / Implementado** 🟢 CONFIRMADO  
> Data: 18/09/2026  
> Contexto: Fase de Prova de Conceito (PoC v1.0) do Na Prancheta

---

## Contexto

A gestão de equipes de futebol amador frequentemente ocorre em ambientes com conectividade de internet móvel instável (campos de várzea, complexos esportivos suburbanos e vestiários com paredes grossas). Além disso, a agilidade no teste inicial de valor e adoção pelo elenco exigia uma solução de baixíssima fricção que não demandasse setup complexo de servidores, banco de dados ou autenticação obrigatória prévia.

## Decisão

Implementar o Na Prancheta como uma Single Page Application (SPA) em **React 19**, **TypeScript** e **Vite**, com dados persistidos localmente no navegador via `window.localStorage` sob as chaves `naprancheta_atletas`, `naprancheta_evento`, `naprancheta_presencas`, `naprancheta_coletas` e `naprancheta_scout`, provendo uma base de dados mock completa via `src/data/initialData.ts` como semente e fallback.

## Alternativas Consideradas

1. **Arquitetura Tradicional com Backend API REST + PostgreSQL**:
   - *Prós*: Sincronização multi-dispositivo em tempo real entre todos os atletas e a comissão técnica.
   - *Contras*: Custo de infraestrutura de banco de dados e servidor, exigência de autenticação imediata e vulnerabilidade a falhas de conectividade durante a preleção no vestiário.
2. **Backend Serverless Firebase / Supabase**:
   - *Prós*: Suporte a sincronização em tempo real e offline persistence nativa.
   - *Contras*: Complexidade de regras de segurança e dependência de serviços externos no primeiro estágio de PoC.

## Consequências

- **Positivas**:
  - Aplicação 100% responsiva e instantânea no vestiário sem dependência de rede estável.
  - Custo zero de infraestrutura de backend no primeiro ciclo.
  - Carregamento e renderização ultrarrápidos com Vite e Tailwind CSS v4.
- **Negativas / Débitos Técnicos**:
  - Dados isolados no navegador do operador atual; não há compartilhamento em tempo real entre aparelhos distintos dos atletas sem uso de pontes manuais (ex: resumo via WhatsApp).
  - Risco de perda de dados caso o usuário limpe o cache/armazenamento do navegador.

---

> **Fonte original:** `_reversa_sdd/adrs/002-protocolo-vestiario-regra-atraso.md`

# ADR-002: Instituição do Protocolo Rígido de Vestiário (T-50/T-35/T-25) e Regra do Atraso

> Status: **Aprovado / Implementado** 🟢 CONFIRMADO  
> Data: 18/09/2026  
> Contexto: Gestão de disciplina e rotina de jogo do Na Prancheta

---

## Contexto

Um dos problemas mais crônicos no futebol amador é a desorganização pré-jogo: atletas chegando em cima da hora, atrasos no apito inicial, preleções atropeladas e aquecimentos inadequados que resultam em lesões musculares frequentes. Para elevar o nível competitivo e a disciplina da equipe, fez-se imperativo instituir um protocolo temporal padronizado.

## Decisão

Estabelecer um protocolo rígido de vestiário ancorado em uma contagem regressiva viva com 4 marcos explícitos:
1. **$T-70$ min**: Abertura do vestiário e organização dos fardamentos pela comissão.
2. **$T-50$ min**: Chegada obrigatória de todos os atletas para troca de roupa e calçados.
3. **$T-35$ min**: Início da preleção técnica e **Regra Fundamental do Atraso**: atleta que não estiver pronto no vestiário até $T-35$ min perde a titularidade e inicia compulsoriamente no banco de reservas, com trava algorítmica na prancheta que impede sua escalação inicial.
4. **$T-25$ min**: Saída para aquecimento neuromuscular em 4 fases obrigatórias (Ativação, Mobilidade, Dinâmica e Técnica).

## Alternativas Consideradas

1. **Multa Financeira por Atraso**:
   - *Prós*: Arrecada fundos adicionais para a equipe.
   - *Contras*: Não resolve a injustiça tática com quem chegou pontual e gera atritos interpessoais.
2. **Critério Subjetivo do Treinador**:
   - *Prós*: Flexibilidade para imprevistos no trânsito.
   - *Contras*: Gera acusação de favorecimento a "estrelas" da equipe que chegam atrasadas e ainda assim entram como titulares.

## Consequências

- **Positivas**:
  - Paridade absoluta e transparência: a trava no software elimina discussões de favoritismo com a comissão técnica.
  - Redução comprovada de atrasos e preparação física adequada com aquecimento neuromuscular de 25 minutos.
- **Negativas**:
  - Rigidez que pode gerar descontentamento pontual em atletas com imprevistos legítimos de trânsito ou trabalho.

---

> **Fonte original:** `_reversa_sdd/adrs/003-rateio-vaquinha-tesoureiro-dia.md`

# ADR-003: Rateio da Vaquinha da Rodada com Tesoureiro Rotativo do Dia e Integração WhatsApp

> Status: **Aprovado / Implementado** 🟢 CONFIRMADO  
> Data: 18/09/2026  
> Contexto: Gestão financeira e rateio de custos de arbitragem

---

## Contexto

As partidas de futebol amador demandam pagamento à vista do trio de arbitragem e locação do campo (em média R$ 300,00 por jogo). A cobrança informal frequentemente sobrecarregava sempre a mesma pessoa da diretoria, gerando inadimplência, constrangimento e prejuízos cobertos do próprio bolso.

## Decisão

Instituir o modelo de **Tesoureiro do Dia** rotativo, integrando a vaquinha diretamente à ficha do jogo:
1. O rateio é calculado automaticamente dividindo os custos pelos atletas que confirmaram presença.
2. O tesoureiro da rodada possui painel exclusivo com botões táteis de 1 toque (mínimo 44px) para alternar entre "Pago" e "Cobrar".
3. Cópia instantânea da chave PIX do tesoureiro para a área de transferência.
4. Gerador de resumo textual formatado com emojis estruturado em lista de pendentes e pagantes para compartilhamento imediato no grupo de WhatsApp da agremiação.

## Alternativas Consideradas

1. **Mensalidade Fixa Única Prévia**:
   - *Prós*: Previsibilidade de receita no início do mês.
   - *Contras*: Não contempla atletas convidados e gera sensação de injustiça para quem falta por lesão ou compromisso familiar.
2. **Integração com Gateway de Pagamento / Split de PIX via API Bancária**:
   - *Prós*: Baixa automática do pagamento sem intervenção humana.
   - *Contras*: Custos de taxas de intermediação bancária por transação e burocracia de abertura de conta jurídica (CNPJ) para agremiação amadora.

## Consequências

- **Positivas**:
  - Eliminação da inadimplência oculta através da transparência social no grupo de WhatsApp.
  - Baixa fricção com cópia rápida de PIX e conferência tátil em segundos pelo tesoureiro.
  - Rotatividade da função, descentralizando a responsabilidade financeira da agremiação.
- **Negativas**:
  - Necessidade de conferência manual pelo tesoureiro no aplicativo do banco antes de acionar o botão "Pago" no Na Prancheta.

---

> **Fonte original:** `_reversa_sdd/adrs/004-trava-resenha-fechamento-malas.md`

# ADR-004: Condicionamento Programático da Resenha Social ao Checklist Tríplice do Almoxarifado

> Status: **Aprovado / Implementado** 🟢 CONFIRMADO  
> Data: 18/09/2026  
> Contexto: Governança e conservação do patrimônio esportivo

---

## Contexto

Um dos problemas operacionais mais recorrentes no futebol amador é o extravio de materiais (bolas esquecidas no campo após o jogo, camisas oficiais levadas inadvertidamente para casa por atletas ou devolvidas do avesso, danificando os números na lavagem). Após o apito final, a dispersão para a resenha social e consumo de bebidas costuma provocar negligência na guarda dos equipamentos.

## Decisão

Instituir no software a **Regra de Ouro do Vestiário**, que bloqueia a resenha social do clube até a conclusão de uma validação booleana tríplice operada pelo responsável de almoxarifado/custódia:
1. Todas as 22 camisas da mala depositadas do lado correto (não do avesso) para lavagem.
2. Bolsão completo com as 6 bolas oficiais recolhido e conferido no gramado.
3. Mala 1 conferida, trancada e guardada no veículo oficial de transporte.

O status da resenha no sistema permanece como `"BLOQUEADA (Aguardando malas) ⏳"` e só comuta para `"LIBERADA ✅"` quando `tudoConferido === true`.

## Alternativas Consideradas

1. **Confiança Mútua Sem Checklist Formal**:
   - *Prós*: Nenhuma burocracia no pós-jogo.
   - *Contras*: Histórico comprovado de camisas e bolas perdidas ao longo da temporada, gerando prejuízos de reposição.
2. **Cobrança de Caução Individual por Fardamento**:
   - *Prós*: Garantia financeira do material.
   - *Contras*: Excessivamente burocrático e hostil para a cultura do futebol de várzea / amador.

## Consequências

- **Positivas**:
  - Preservação total do patrimônio da agremiação esportiva.
  - O condicionamento da resenha cria pressão social positiva entre o próprio elenco para agilizar a organização dos kits.
  - Aumento da vida útil dos fardamentos oficiais pelo cuidado de desvirar antes da lavagem.
- **Negativas**:
  - O almoxarife deve permanecer focado nos primeiros 10 minutos após o jogo para conferir e dar baixa no checklist antes de relaxar.

---

> **Fonte original:** `_reversa_sdd/adrs/005-scout-expresso-eleicao-mvp.md`

# ADR-005: Scout Pós-Jogo Simplificado de Baixa Fricção com Eleição de MVP Único

> Status: **Aprovado / Implementado** 🟢 CONFIRMADO  
> Data: 18/09/2026  
> Contexto: Estatísticas e engajamento do elenco esportivo

---

## Contexto

Softwares profissionais de scout (como Wyscout, InStat) são impraticáveis para o futebol amador devido ao nível excessivo de detalhamento (dezenas de eventos por minuto, exigência de análise de vídeo e dedicação exclusiva durante a partida). Por outro lado, a total ausência de números desmotiva atletas que buscam acompanhar sua evolução (artilharia, assistências e disciplina).

## Decisão

Projetar uma ferramenta de **Scout Expresso** preenchível em menos de 2 minutos logo após o apito final:
1. Foco em métricas essenciais e de alto impacto: gols, assistências, cartões e minutagem em campo ($\pm 5$ min).
2. Interface com carrossel horizontal de atletas confirmados e botões `+`/`-` com trava de valores negativos.
3. Eleição de um único **Craque da Partida (MVP)** por jogo, garantindo prestígio e valorização individual.
4. Totalizadores automáticos do time no topo do módulo para conferência rápida de placar.

## Alternativas Consideradas

1. **Scout em Tempo Real com Marcação Lance a Lance**:
   - *Prós*: Riqueza de detalhes de posse de bola e desarmes.
   - *Contras*: Exige uma pessoa da comissão sem poder assistir ao jogo, com alta probabilidade de abandono do uso no meio da partida.
2. **Votação Aberta do Elenco para Escolha do MVP**:
   - *Prós*: Democrático.
   - *Contras*: Gera votação combinada entre amigos/"panelinhas" e atrasa a conclusão do fechamento do jogo.

## Consequências

- **Positivas**:
  - Adoção imediata: o scout é lançado ainda no calor do vestiário em poucos toques.
  - Alimenta o engajamento e a resenha saudável sobre artilharia e prêmio de MVP.
- **Negativas**:
  - Métricas táticas refinadas (ex: passes certos, desarmes, defesas difíceis) não são rastreadas nesta versão.

---

> **Fonte original:** `_reversa_sdd/adrs/006-migracao-backend-laravel-sanctum-rbac.md`

# ADR-006: Migração para Backend Centralizado Laravel 11 com Sanctum, Google GIS e RBAC Estrito

> Status: **Aprovado / Implementado** 🟢 CONFIRMADO  
> Data: 05/11/2026 (extraído retroativamente dos PRs #2 a #15)  
> Contexto: Evolução de PoC Local-First para Plataforma Sincronizada Multi-Dispositivo

---

## Contexto

Na versão inicial (ADR-001), todos os dados ficavam restritos ao `window.localStorage` de um único aparelho, e a troca de perfil no cabeçalho era meramente visual (client-side trust). Para operar partidas reais onde atletas confirmam presença de seus próprios celulares, o técnico escala na prancheta, o tesoureiro dá baixa no PIX e a diretoria administra o histórico, tornou-se indispensável uma API centralizada com persistência transacional e controle real de permissões.

## Decisão

Adotar **Laravel 11 (PHP 8.2+)** como backend REST API oficial (`backend/`), utilizando:
1. **Laravel Sanctum 4** para emissão de Bearer Tokens stateless compatíveis com SPA/PWA.
2. **Autenticação Híbrida (`AuthController`)**: login tradicional (e-mail ou telefone + senha) e login social em 1 clique com **Google Identity Services (`id_token`)** validado junto a `oauth2.googleapis.com/tokeninfo`.
3. **Middleware `CheckRole` (`role:...`)** impondo RBAC estrito no servidor (`root`, `gestor`, `geral`, `tecnico`, `financeiro`, `almoxarifado`, `atleta`), mantendo `GET /api/partidas/{id}` público para preservar o compartilhamento sem fricção via links no WhatsApp.
4. **Dedoc Scramble** para geração automática de documentação OpenAPI 3.1.0 (`/docs/api`).

## Alternativas Consideradas

1. **Backend Node.js / Express + Prisma**:
   - *Prós*: Mesma linguagem TypeScript do frontend (`express` já constava no `package.json` inicial).
   - *Contras*: Menor produtividade out-of-the-box para autenticação, migrations, seeders ricos, rate limiting, validação declarativa e suíte integrada de testes de integração (`RefreshDatabase`).
2. **BaaS (Supabase / Firebase)**:
   - *Prós*: Setup rápido de banco e autenticação social.
   - *Contras*: Regras complexas de domínio (trava $T-35$, quádrupla conferência de malas, rateio em centavos com excedente no caixa e webhooks idempotentes) ficariam fragmentadas em triggers SQL ou Edge Functions difíceis de testar localmente.

## Consequências

- **Positivas**:
  - Sincronização transacional real (`DB::transaction`) entre atletas, comissão técnica, tesoureiro e almoxarifado.
  - Preservação do fallback em `localStorage` no frontend (`App.tsx`) quando o backend está offline.
  - Cobertura automatizada robusta com 82 testes e 425 asserções no PHPUnit 11.
- **Negativas / Trade-offs**:
  - Operação e deploy passam a envolver dois runtimes (Frontend estático/Nginx + Backend PHP-FPM/Nginx + Banco Relacional).

---

> **Fonte original:** `_reversa_sdd/adrs/007-arquitetura-pwa-mobile-first-thumb-zone.md`

# ADR-007: Adoção de PWA Instalável e Ergonomia 100% Mobile-First na Thumb Zone

> Status: **Aprovado / Implementado** 🟢 CONFIRMADO  
> Data: 05/11/2026 (extraído retroativamente dos PRs #1, #16 e #18)  
> Contexto: Experiência de Uso à Beira do Campo sob Sol, Pressa e Conectividade Instável

---

## Contexto

Mais de 90% dos acessos de atletas e comissão técnica ocorrem em smartphones à beira do gramado ou dentro do vestiário, muitas vezes usando apenas o polegar com uma mão ocupada e sob rede 3G/4G intermitente. Menus superiores de desktop, tabelas largas, recargas abruptas de Service Worker e barras inferiores sobrepostas ao teclado virtual prejudicavam a operação rápida em dia de jogo.

## Decisão

1. **Infraestrutura PWA (`vite-plugin-pwa` + `workbox-window`)**: Manifesto `standalone` em português, ícones maskable, precaching de assets estáticos, runtime caching de fontes e prompt controlado de atualização (`registerType: 'prompt'` com `PwaPrompt.tsx`), além de detecção ativa de estado `online`/`offline`.
2. **Navegação Mobile-First (`MobileNavigation.tsx` & `BottomSheet.tsx`)**: Em viewports `< 768px`, substituir abas superiores por uma Bottom Navigation Bar fixa de 5 destinos (`Vestiário`, `Presença`, `Tática`, `Caixa`, `Mais`) respeitando `env(safe-area-inset-bottom)`, abrindo recursos secundários em gaveta inferior deslizável.
3. **Ergonomia Tátil e Teclado Virtual**: Garantir alvos mínimos de $48\times 48\text{px}$ (`.touch-target`), campo 4-3-3 fluido sem scroll horizontal a partir de 360px e listener em `window.visualViewport` que aplica `.keyboard-open` (ocultando a Bottom Bar quando o teclado encolhe o viewport em $> 120\text{px}$).

## Alternativas Consideradas

1. **Aplicativo Nativo React Native / Flutter**:
   - *Prós*: Acesso irrestrito a APIs nativas e lojas Apple/Google.
   - *Contras*: Fricção altíssima de download em lojas para atletas convidados da rodada que só clicam no link do WhatsApp para confirmar presença.
2. **Auto-update silencioso do Service Worker (`autoUpdate`)**:
   - *Prós*: Usuário sempre recebe o bundle novo imediatamente.
   - *Contras*: Risco de recarregar a página no meio da escalação tática na preleção ($T-35$), perdendo estado em edição.

## Consequências

- **Positivas**:
  - Zero fricção via URL compartilhada no WhatsApp combinada com instalação opcional na tela inicial.
  - Operação fluida com uma única mão na *Thumb Zone* e proteção contra sobreposição do teclado virtual.
- **Negativas / Trade-offs**:
  - Manutenção dupla de componentes de navegação (barra superior em desktop `>= 768px` e barra inferior + Bottom Sheet em mobile `< 768px`).

---

> **Fonte original:** `_reversa_sdd/adrs/008-multi-tenancy-whitelabel-billing-pix-idempotente.md`

# ADR-008: Arquitetura SaaS Multi-Tenant (Whitelabel) em URL Única com Billing PIX e Webhooks Idempotentes

> Status: **Aprovado / Implementado** 🟢 CONFIRMADO  
> Data: 05/11/2026 (extraído retroativamente do PR #20 — Feature 012)  
> Contexto: Escalabilidade Comercial do Na Prancheta para Múltiplas Agremiações

---

## Contexto

O sistema precisava evoluir do atendimento a um único time fundador para um produto SaaS comercializável para centenas de clubes amadores, ligas e arenas, oferecendo identidade visual própria (escudo e cores do clube), período de teste gratuito sem barreira de entrada, cobrança recorrente via PIX/Cartão e suporte técnico centralizado pela equipe da plataforma.

## Decisão

1. **Multi-Tenancy em Banco Compartilhado com Escopo por `time_id`**: Isolamento lógico na coluna `time_id` mediado pelo middleware `EnsureTenantContext`, com resolução dinâmica a partir do usuário autenticado em **URL unificada** (sem exigir provisionamento DNS de subdomínios por clube).
2. **Theming Dinâmico via CSS Variables**: Hidratação de `TenantBranding` no carregamento da sessão aplicando `--club-primary` e `--club-secondary` no `:root` do DOM.
3. **Trial de 14 Dias sem Cartão e Bloqueio Suave (`HTTP 402`)**: Auto-cadastro em `/api/onboarding` ativa 14 dias no Plano Campeão; após vencimento sem assinatura ativa, leituras continuam disponíveis mas mutações operacionais retornam `402 Payment Required` direcionando ao checkout.
4. **Conciliação Assíncrona Idempotente (`webhook_events`)** e **Personificação Auditada (`impersonation_logs`)**: Controle de chave única `event_id` para evitar dupla renovação financeira e registro rastreável de sessões de suporte `ROOT`.

## Alternativas Consideradas

1. **Banco de Dados Separado por Clube (Database-per-Tenant) + Subdomínios (`clube.naprancheta.com.br`)**:
   - *Prós*: Isolamento físico absoluto entre clubes.
   - *Contras*: Complexidade operacional desproporcional de certificados TLS curinga, migrações multiplicadas por centenas de bancos e maior custo de infraestrutura para tickets médios de futebol amador.
2. **Exigência de Cartão de Crédito no Onboarding**:
   - *Prós*: Maior taxa de conversão automática pós-trial.
   - *Contras*: No mercado brasileiro de futebol amador, o PIX é o meio dominante dos tesoureiros de times e exigir cartão reduz drasticamente o cadastro inicial.

## Consequências

- **Positivas**:
  - Onboarding instantâneo em menos de 1 minuto com identidade visual própria do clube.
  - Clube fundador legado preservado sem regressão (`PlanosSeeder` garante status ativo permanente).
- **Negativas / Trade-offs**:
  - Exige disciplina rigorosa de filtro `where('time_id', ...)` em todas as novas queries e relatórios futuros.

---

> **Fonte original:** `_reversa_sdd/adrs/009-blindagem-deploy-coolify-docker.md`

# ADR-009: Blindagem de Deploy Contínuo em Produção com Docker e Coolify

> Status: **Aprovado / Implementado** 🟢 CONFIRMADO  
> Data: 05/11/2026 (extraído retroativamente dos PRs #14, #16, #21, #22 e #23)  
> Contexto: Estabilidade de Implantação em VPS via Coolify e Proxy Reverso HTTPS

---

## Contexto

Durante a publicação da arquitetura full-stack em VPS gerenciada pelo **Coolify** atrás de proxy reverso TLS, surgiram desafios operacionais reais evidenciados no histórico Git:
1. Injeção automática de variáveis de ambiente `REDIS_HOST=coolify-redis` pela plataforma PaaS, derrubando o boot do Laravel quando nenhum container Redis estava vinculado ao serviço.
2. Bloqueio de *Mixed Content* nos navegadores e no Service Worker PWA quando `API_BASE_URL` era resolvida com `http://` em páginas servidas sob `https://`.
3. Ambientes recém-provisionados subindo sem o catálogo inicial de planos (`planos` vazio) e builds lentos de extensões PHP no `Dockerfile`.

## Decisão

1. **Sanitização Defensiva no `backend/docker/entrypoint.sh`**: Forçar neutralização de `REDIS_HOST`/`REDIS_URL` e fallback automático de `CACHE_STORE`, `SESSION_DRIVER` e `QUEUE_CONNECTION` para `database` quando apontarem para `redis` sem infraestrutura dedicada.
2. **Auto-Discovery de Migrations e Auto-Seed Idempotente**: O `entrypoint.sh` aguarda o banco com retry de 15 tentativas, aplica `php artisan migrate --force` e executa automaticamente `LegacyInitialDataSeeder` (se `Partida::count() == 0`) e `PlanosSeeder` (se `Plano::count() == 0`).
3. **Auto-Upgrade HTTPS**: Inclusão da diretiva CSP `upgrade-insecure-requests` no `index.html`/Nginx e upgrade automático de `http://` para `https://` em `src/services/api.ts` quando `window.location.protocol === 'https:'`.
4. **Build Rápido de Imagem PHP**: Uso de `install-php-extensions` pré-compilado no `backend/Dockerfile` com Nginx + PHP-FPM orquestrados por `supervisord`.

## Alternativas Consideradas

1. **Provisionar Cluster Redis Obrigatório em Toda Instância**:
   - *Prós*: Menor latência para cache e filas de alto volume.
   - *Contras*: Consumo extra de RAM na VPS e ponto adicional de falha desnecessário para o perfil atual de tráfego, onde o driver `database` do Laravel 11 atende plenamente.
2. **Execução Manual de Seeders Pós-Deploy via SSH**:
   - *Prós*: Entrypoint mais enxuto.
   - *Contras*: Propenso a esquecimento humano em novos ambientes de homologação ou recuperação de desastres, quebrando o onboarding whitelabel por falta de registros em `planos`.

## Consequências

- **Positivas**:
  - Deploy *zero-touch* resiliente em Coolify/Docker Compose, imune a variáveis órfãs de Redis e a erros de Mixed Content em HTTPS.
- **Negativas / Trade-offs**:
  - Caso o projeto decida adotar Redis dedicado no futuro, será necessário ajustar explicitamente a trava de sanitização no `backend/docker/entrypoint.sh`.

---

> **Fonte original:** `_reversa_sdd/adrs/010-redesign-material-design-3-dark-light.md`

# ADR-010: Redesign Completo do Frontend em Material Design 3 (Dark/Light Tonal)

> Data do Registro: 2026-12-06  
> Status: **Aceito e Implementado** (PR #27, commits `59c2fd4` / `50fa464`)  
> Contexto Técnico: [`src/index.css`](file:///home/eduardo-moraes/Projects/na-prancheta/src/index.css), [`src/contexts/ThemeContext.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/contexts/ThemeContext.tsx), [`src/components/navigation/NavigationRail.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/navigation/NavigationRail.tsx), [`src/components/ui/`](file:///home/eduardo-moraes/Projects/na-prancheta/src/components/ui/), [`DESIGN.md`](file:///home/eduardo-moraes/Projects/na-prancheta/DESIGN.md)

---

## 1. Contexto e Problema

A interface original do **Na Prancheta** utilizava classes utilitárias estáticas em `Zinc 950`/`Zinc 900` e fontes `Cabinet Grotesk` + `Plus Jakarta Sans` espalhadas pelos componentes, sem suporte a alternância Dark/Light e sem uma biblioteca de primitivas canônicas compartilhada entre App Operacional, Painel ROOT e Landing Page 🟢 CONFIRMADO.

O usuário solicitou o redesign completo do frontend seguindo a documentação oficial do **Material Design 3** (`https://m3.material.io/`), mantendo 100% dos contratos REST da API Laravel 11 e regras de negócio de vestiário 🟢 CONFIRMADO (`PRODUCT.md`).

---

## 2. Decisão Arquitetural

1. **Tokens Tonais M3 em CSS Custom Properties (`src/index.css`):**
   - Adoção dos papéis semânticos M3 (`--md-sys-color-primary`, `secondary`, `tertiary`, `error`) e da hierarquia tonal de superfícies (`--md-sys-color-surface` até `--md-sys-color-surface-container-highest`) a partir da cor-semente verde-gramado (`#10B981`).
   - Definição de state layers padronizados (`.m3-state-layer`: `8%` hover / `12%` active) e escala de cantos/elevação M3.
2. **Suporte Dual M3 Dark (padrão) e M3 Light (`ThemeContext.tsx`):**
   - `ThemeProvider` lê/grava `naprancheta_m3_theme` no `localStorage`, aplica `data-theme="dark" | "light"` em `<html>` e sincroniza `<meta name="theme-color">`.
   - Alternador disponível no Top App Bar (`Header.tsx`) e na `LandingNavbar.tsx`.
3. **Tipografia M3 (`index.html`):**
   - Substituição de `Cabinet Grotesk` + `Plus Jakarta Sans` por `Outfit` (Display/Brand) e `Roboto` (Plain/UI).
4. **Shell de Navegação M3 (`NavigationRail.tsx` + `MobileNavigation.tsx` + `BottomSheet.tsx`):**
   - Em desktop (`md:`+), substituição das abas horizontais no topo por um **M3 Navigation Rail** lateral (`88px`, FAB `56x56dp`, pílula `56x32dp` em `secondary-container`).
   - Em mobile (`< md`), **M3 Navigation Bar** inferior com pílula `64x32dp` e **M3 Modal Bottom Sheet** (`rounded-t-[28px]`, drag handle `32x4dp`).
5. **Primitivas Reutilizáveis (`src/components/ui/`):**
   - Criação de `M3Button`, `M3Card`, `M3Chip`, `M3SegmentedButton` e `M3Snackbar` (substituindo alertas nativos `alert()` em `PranchetaTecnica.tsx` e `TesoureiroColeta.tsx`).

---

## 3. Consequências

### Positivas
- Consistência visual em 100% das superfícies (App Operacional, Auth, Whitelabel, Backoffice ROOT e Landing Page) e suporte imediato a M3 Dark e Light 🟢 CONFIRMADO.
- Separação clara de feedback operacional via `M3Snackbar` e resolução de discrepâncias antigas em `AlmoxarifadoView.tsx` (custodiante dinâmico + status API vs checklist) e `SelfOnboardingModal.tsx` (siglas `<= 10` chars) 🟢 CONFIRMADO.

### Negativas e Riscos Identificados
- **Regressão de Touch Target em `M3SegmentedButton.tsx` (`min-h-[40px]`):** Os botões "Vou", "Não Vou" e "Dúvida" em `MatchCardConfirmacao.tsx` passaram a usar `M3SegmentedButton`, reduzindo a altura mínima de `52px` para `40px` — abaixo do piso de `48px` exigido pela regra **RN-04** (`_reversa_forward/011-refatoracao-mobile-first/regression-watch.md#W005`) 🟢 CONFIRMADO.
- **Rótulo curto em `Header.tsx` mobile:** O botão de retorno à landing agora exibe `"Vitrine"` dentro de `hidden md:inline`, ficando apenas com o ícone de estrela em telas `< 768px` 🟢 CONFIRMADO (`Header.tsx:253`).

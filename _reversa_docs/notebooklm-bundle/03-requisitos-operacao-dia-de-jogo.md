# 03 — Requisitos Funcionais: Operação do Dia de Jogo (7 Módulos)

> **Gerado em:** 2026-12-06  
> **Público-alvo:** Capacitação da equipe de campo, Produto e QA  
> **Fontes consolidadas:** 7

## Índice de fontes incluídas

- `_reversa_sdd/protocolo-vestiario/requirements.md`
- `_reversa_sdd/confirmacao-presenca/requirements.md`
- `_reversa_sdd/prancheta-tatica/requirements.md`
- `_reversa_sdd/tesoureiro-vaquinha/requirements.md`
- `_reversa_sdd/scout-pos-jogo/requirements.md`
- `_reversa_sdd/almoxarifado-patrimonio/requirements.md`
- `_reversa_sdd/onboarding-elenco/requirements.md`

---

> **Fonte original:** `_reversa_sdd/protocolo-vestiario/requirements.md`

# Requisitos da Feature: Protocolo de Vestiário

> Nível de Documentação: **Detalhado**  
> Unit: `protocolo-vestiario`  
> Status: 🟢 CONFIRMADO

---

## 1. Visão Geral

A feature de **Protocolo de Vestiário** gerencia o cronograma temporal estrito pré-jogo do elenco, estabelecendo marcos obrigatórios de pontualidade ($T-70$, $T-50$, $T-35$, $T-25$), aplicando a Regra Fundamental do Atraso com corte de titularidade para atletas impontuais e estruturando o protocolo neuromuscular de aquecimento de campo em 4 etapas.

---

## 2. Responsabilidades

- Rastrear e exibir a contagem regressiva em minutos em tempo real até o início do jogo ($T-0$).
- Identificar e sinalizar visualmente as fases de preparação ($T-70$: Comissão & Malas, $T-50$: Chegada Obrigatória, $T-35$: Preleção & Escalação, $T-25$: Aquecimento Fisiológico).
- Aplicar e comunicar a penalidade disciplinar obrigatória de banco de reservas para atletas que não estiverem trocados no vestiário até $T-35$.
- Apresentar o guia passo a passo da sequência fisiológica de 25 minutos de prevenção de lesões musculares.

---

## 3. Regras de Negócio

- **RN-PV-01 (Marco T-70 min)** 🟢 CONFIRMADO: Comissão técnica e responsáveis pelas malas oficiais devem acessar o vestiário 70 minutos antes da partida para descarregar os uniformes e calibrar materiais (`src/components/VestiarioTimeline.tsx:85-104`).
- **RN-PV-02 (Marco T-50 min - Presença Mandatória)** 🟢 CONFIRMADO: Todos os atletas convocados devem estar presentes no vestiário com antecedência mínima de 50 minutos para retirada do fardamento, caneleiras e calçados (`src/components/VestiarioTimeline.tsx:107-125`).
- **RN-PV-03 (Marco T-35 min - Regra Fundamental do Atraso)** 🟢 CONFIRMADO: Às $T-35$ min iniciam-se a preleção técnica e o anúncio da escalação. Qualquer atleta que não esteja com uniforme e calçado trocados neste horário perde a condição de titularidade e iniciará a partida compulsoriamente no banco de reservas (`src/components/VestiarioTimeline.tsx:70-81`).
- **RN-PV-04 (Marco T-25 min - Aquecimento em 4 Etapas)** 🟢 CONFIRMADO: Saída a campo para execução da sequência fisiológica obrigatória: (1) Ativação neuromuscular (5-8 min), (2) Mobilidade articular (5 min), (3) Dinâmica e rondo com 2 toques (8 min) e (4) Finalizações e cruzamentos táticos (8 min) (`src/components/VestiarioTimeline.tsx:180-199`).

---

## 4. Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|---|---|---|---|
| **RF-PV-01** | Exibir cronômetro regressivo dinâmico $T-X$ | Must | Atualizar os minutos restantes até o jogo com indicativo visual e textual da fase ativa. |
| **RF-PV-02** | Exibir banner destacado da Regra do Atraso | Must | Conter aviso em destaque vermelho com texto explícito do corte de titularidade após $T-35$. |
| **RF-PV-03** | Permitir expansão detalhada dos marcos da timeline | Should | Permitir clique nos cards de $T-70$, $T-50$, $T-35$ e $T-25$ para ver orientações específicas. |
| **RF-PV-04** | Exibir card guia da sequência fisiológica de campo | Must | Apresentar as 4 etapas de aquecimento com minutagem sugerida e foco em prevenção de estiramentos. |

---

## 5. Requisitos Não Funcionais

| Tipo | Requisito Inferido | Evidência no Código | Confiança |
|---|---|---|---|
| **Performance** | Atualização intervalada fluida sem consumo excessivo de CPU | `src/components/VestiarioTimeline.tsx:15-21` (`setInterval` a cada 15s) | 🟢 |
| **Ergonomia** | Visualização contrastante em alto contraste e dark mode | `src/components/VestiarioTimeline.tsx:38` (`bg-zinc-900`, `text-zinc-100`) | 🟢 |
| **Acessibilidade** | Badges semânticos com animação pulsante nos marcos críticos | `src/components/VestiarioTimeline.tsx:28-31` (`animate-pulse`) | 🟢 |

---

## 6. Critérios de Aceitação (Gherkin)

```gherkin
Cenário: Atleta pontual chega antes de T-35
  Dado que o evento tem horário de jogo marcado para as 16:00
  E o relógio do vestiário marca 15:15 (T-45 min)
  Quando o atleta Lucas Silva ingressa no vestiário com chuteiras e caneleiras prontas
  Então seu status deve ser registrado como "No Horário"
  E o atleta deve permanecer elegível para figurar entre os 11 titulares na Prancheta Técnica

Cenário: Atleta chega após T-35 e sofre corte compulsório
  Dado que o evento tem preleção agendada para T-35 min
  E o relógio do vestiário já ultrapassou o marco T-35 (ex: T-20 min)
  Quando o atleta Leonardo Prado ingressa no vestiário
  Então seu status deve ser gravado com a etiqueta "Atrasado"
  E qualquer tentativa de escalá-lo como titular na Prancheta Técnica deve disparar bloqueio compulsório
```

---

## 7. Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|---|---|---|
| Cronômetro e marcos de vestiário ($T-70$, $T-50$, $T-35$, $T-25$) | **Must** | Linha do tempo central que governa todo o ritual da agremiação. |
| Aplicação da Regra Fundamental do Atraso | **Must** | Regra disciplinar inegociável do vestiário sem exceção. |
| Sequência fisiológica de 4 etapas de aquecimento | **Should** | Importante para saúde física e prevenção de lesões do elenco. |
| Simulação de contagem acelerada | **Could** | Útil para demonstração e PoC, secundária em produção. |

---

## 8. Rastreabilidade de Código

| Arquivo do Legado | Linhas | Símbolo / Responsabilidade | Confiança |
|---|---|---|---|
| [`src/components/VestiarioTimeline.tsx`](src/components/VestiarioTimeline.tsx) | 1-204 | Componente `VestiarioTimeline`, estados de contagem e badges | 🟢 CONFIRMADO |
| [`src/types.ts`](src/types.ts) | 42-44 | Definições de horários $T-50$, $T-35$ e $T-25$ em `Evento` | 🟢 CONFIRMADO |

---

> **Fonte original:** `_reversa_sdd/confirmacao-presenca/requirements.md`

# Requisitos da Feature: Confirmação de Presença e Ficha do Jogo

> Nível de Documentação: **Detalhado**  
> Unit: `confirmacao-presenca`  
> Status: 🟢 CONFIRMADO

---

## 1. Visão Geral

A feature de **Confirmação de Presença e Ficha do Jogo** centraliza as informações logísticas da partida (data/hora, local, adversário, link GPS, kit de fardamento e tesoureiro responsável) e fornece uma interface mobile-first de 1 toque para que os atletas declarem sua disponibilidade ("Vou", "Não Vou", "Dúvida"), mantendo contadores reativos do elenco em tempo real.

---

## 2. Responsabilidades

- Apresentar o cabeçalho oficial do confronto com tipo de evento, data, horário, adversário e rota no Google Maps.
- Disponibilizar mecanismo de confirmação de presença expressa com botões táteis de altura mínima de 52px.
- Computar e exibir o totalizador de atletas confirmados, em dúvida e ausentes.
- Renderizar a lista completa de atletas convocados com número da camisa, posição, distinção de convidados e indicação de penalidade de atraso.

---

## 3. Regras de Negócio

- **RN-CP-01 (Mecanismo de Resposta de 1 Toque)** 🟢 CONFIRMADO: O atleta pode alternar instantaneamente sua intenção de comparecimento entre `'confirmado'`, `'recusado'` e `'duvida'`, com carimbo automático de timestamp `respondido_em` (`src/components/MatchCardConfirmacao.tsx:146-183`).
- **RN-CP-02 (Base de Elegibilidade Tática e Financeira)** 🟢 CONFIRMADO: Apenas atletas com status `'confirmado'` são habilitados para escalação na prancheta tática e incluídos na vaquinha do tesoureiro (`src/components/PranchetaTecnica.tsx:17-20`, `src/components/TesoureiroColeta.tsx:23-27`).
- **RN-CP-03 (Sinalização de Vínculo de Convidado)** 🟢 CONFIRMADO: Atletas com `tipo_vinculo === 'convidado'` devem exibir uma tag visual roxa distintiva no quadro de presenças (`src/components/MatchCardConfirmacao.tsx:234-238`).
- **RN-CP-04 (Alerta Visual de Atraso no Quadro)** 🟢 CONFIRMADO: Atletas cujo registro textual indicar atraso no vestiário devem exibir o aviso destacado `"Atrasou (Banco)"` (`src/components/MatchCardConfirmacao.tsx:252-256`).
- **RN-CP-05 (Teto de Presenças e Lista de Espera)** 🟢 CONFIRMADO: A partida possui limite de vagas para confirmados; ao atingir o teto estipulado para o evento, confirmações subsequentes transbordam compulsoriamente para o status `'lista_espera'` (validado com o usuário em `questions.md#pergunta-5`).

---

## 4. Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|---|---|---|---|
| **RF-CP-01** | Exibir banner com dados completos do jogo | Must | Mostrar título, tipo, data/hora formatada em pt-BR, adversário, local e link GPS. |
| **RF-CP-02** | Oferecer 3 botões mobile de confirmação rápida | Must | Botões 'Vou' (verde), 'Não Vou' (vermelho) e 'Dúvida' (âmbar) com feedback visual imediato do status atual. |
| **RF-CP-03** | Totalizar presenças dinamicamente | Must | Exibir contadores atualizados de atletas confirmados, dúvidas e recusas. |
| **RF-CP-04** | Filtrar lista de atletas por status | Should | Permitir filtrar a visualização do elenco entre 'todos', 'confirmados' e 'dúvidas'. |

---

## 5. Requisitos Não Funcionais

| Tipo | Requisito Inferido | Evidência no Código | Confiança |
|---|---|---|---|
| **Ergonomia Mobile** | Botões com área de toque mínima de 52px de altura | `src/components/MatchCardConfirmacao.tsx:149,161,174` (`min-h-[52px]`) | 🟢 |
| **Usabilidade** | Microinterações de escala ao toque | `src/components/MatchCardConfirmacao.tsx:149` (`active:scale-[0.98]`) | 🟢 |
| **Performance** | Filtros de lista instantâneos sem recarregar tela | `src/components/MatchCardConfirmacao.tsx:38-42` (`Array.filter`) | 🟢 |

---

## 6. Critérios de Aceitação (Gherkin)

```gherkin
Cenário: Confirmação de presença em 1 toque
  Dado que o atleta está autenticado/selecionado com ID "atl-1"
  E seu status inicial na partida é "duvida"
  Quando o atleta toca no botão "Vou"
  Então seu status deve ser atualizado para "confirmado"
  E o contador de Confirmados deve ser incrementado em 1
  E o botão "Vou" deve receber destaque visual com anel esmeralda

Cenário: Atleta convidado visualiza indicação de vínculo
  Dado que o atleta Leonardo Prado possui vinculo "convidado"
  Quando a lista do elenco é renderizada no Match Card
  Então deve ser exibida uma tag roxa "Convidado" ao lado do seu nome
```

---

## 7. Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|---|---|---|
| Confirmação de presença de 1 toque ('Vou', 'Não Vou', 'Dúvida') | **Must** | Entrada de dados primária do elenco para viabilizar escalação e vaquinha. |
| Banner com dados logísticos da partida e link GPS | **Must** | Comunicação essencial para orientação de deslocamento dos atletas. |
| Totalizadores e badges de status | **Must** | Permite à comissão técnica e ao tesoureiro saber quantos atletas jogarão. |
| Filtros por status ('todos', 'confirmados', 'dúvidas') | **Should** | Facilita a consulta visual rápida em elencos extensos. |

---

## 8. Rastreabilidade de Código

| Arquivo do Legado | Linhas | Símbolo / Responsabilidade | Confiança |
|---|---|---|---|
| [`src/components/MatchCardConfirmacao.tsx`](src/components/MatchCardConfirmacao.tsx) | 1-276 | Componente `MatchCardConfirmacao` e handlers de presença | 🟢 CONFIRMADO |
| [`src/types.ts`](src/types.ts) | 57-64 | Interface `EventoPresenca` e enum `StatusConfirmacao` | 🟢 CONFIRMADO |

---

> **Fonte original:** `_reversa_sdd/prancheta-tatica/requirements.md`

# Requisitos da Feature: Prancheta Tática e Gestão de Titulares

> Nível de Documentação: **Detalhado**  
> Unit: `prancheta-tatica`  
> Status: 🟢 CONFIRMADO

---

## 1. Visão Geral

A feature **Prancheta Tática e Gestão de Titulares** é o módulo operacional e estratégico utilizado pela comissão técnica para definir a formação tática oficial (formação base 4-3-3), visualizar a disposição dos atletas sobre um campo de futebol sintético estilizado em alta definição, gerenciar os 11 titulares e o banco de reservas, e aplicar compulsoriamente a **Regra de Vestiário T-35** (bloqueio de titularidade por atraso na chegada), além de disparar a liberação oficial da escalação para preleção.

---

## 2. Responsabilidades

- Filtrar exclusivamente os atletas com presença confirmada (`status === 'confirmado'`) para disponibilização tática.
- Renderizar a representação visual do gramado com 4 setores táticos: Goleiro (1), Defesa (4), Meio-Campo (3) e Ataque (3).
- Permitir a promoção e rebaixamento dinâmico de atletas entre titularidade e banco de reservas via clique/toque de 1 interação.
- Assegurar o teto máximo regulamentar de 11 titulares em campo.
- Executar a validação impeditiva de atraso: impedir que atletas que chegaram após $T-35$ sejam escalados como titulares.
- Oferecer o botão de divulgação/liberação da escalação no vestiário com feedback de confirmação temporário de 3 segundos.

---

## 3. Regras de Negócio

- **RN-PT-01 (Elegibilidade Exclusiva de Confirmados)** 🟢 CONFIRMADO: Apenas atletas cujo registro em `EventoPresenca` possua `status === 'confirmado'` podem compor os titulares ou o banco de reservas (`src/components/PranchetaTecnica.tsx:17-20`).
- **RN-PT-02 (Teto Regulamentar de 11 Titulares)** 🟢 CONFIRMADO: O time titular é estritamente limitado a 11 atletas. Ao tentar adicionar um 12º titular, a ação deve ser rejeitada com mensagem de aviso orientando a substituição prévia (`src/components/PranchetaTecnica.tsx:51-54`).
- **RN-PT-03 (Trava de Atraso T-35 - Banco Compulsório)** 🟢 CONFIRMADO: Se `atleta.chegou_em` contiver a substring `"Atrasado"`, o atleta fica terminantemente impedido de ingressar na lista de titulares, devendo iniciar compulsoriamente no banco de reservas com aviso modal explícito (`src/components/PranchetaTecnica.tsx:40-46`).
- **RN-PT-04 (Alternância Dinâmica / Toggle)** 🟢 CONFIRMADO: Clicar sobre um atleta titular remove-o da escalação principal e o transfere para o banco de reservas. Clicar sobre um reserva apto promove-o à titularidade, respeitado o limite de 11 (`src/components/PranchetaTecnica.tsx:48-56`).
- **RN-PT-05 (Notificação de Liberação da Preleção)** 🟢 CONFIRMADO: O acionamento do botão "Liberar Escalação (T-35)" ativa o estado de preleção confirmada por 3.000 ms, alternando o rótulo para "Escalação Liberada no Vestiário!" acompanhado de ícone de validação (`src/components/PranchetaTecnica.tsx:62-65, 89-99`).

---

## 4. Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|---|---|---|---|
| **RF-PT-01** | Renderizar gramado tático 4-3-3 | Must | Exibir representação gráfica de campo com linhas regulamentares e nós posicionados para 1 Goleiro, 4 Defensores, 3 Meio-campistas e 3 Atacantes. |
| **RF-PT-02** | Exibir identificação do atleta no campo | Must | Cada nó no campo deve exibir número da camisa, apelido/nome abreviado e sigla da posição tática com código cromático por setor. |
| **RF-PT-03** | Alternar titularidade com validação | Must | Ao tocar em um atleta, alternar entre titular e reserva; bloquear se o atleta estiver atrasado ou se a cota de 11 já estiver preenchida. |
| **RF-PT-04** | Listar banco de reservas com alertas | Must | Renderizar todos os atletas confirmados não-titulares em grade responsiva, destacando em vermelho atletas sancionados pela Regra T-35. |
| **RF-PT-05** | Disparar liberação de escalação | Should | Permitir que o treinador notifique o vestiário com feedback visual temporário de 3 segundos. |

---

## 5. Requisitos Não Funcionais

| Tipo | Requisito Inferido | Evidência no Código | Confiança |
|---|---|---|---|
| **Usabilidade & Acessibilidade** | Nós de jogadores no campo com target tátil de 40x40px | `src/components/PranchetaTecnica.tsx:134,153,172,191` (`w-10 h-10`) | 🟢 |
| **Feedback Visual** | Animação suave e scale em hover nos atletas | `src/components/PranchetaTecnica.tsx:132,151,170,189` (`transition transform hover:scale-105`) | 🟢 |
| **Responsividade** | Layout adaptativo para campo e grid de banco em 1, 2 e 4 colunas | `src/components/PranchetaTecnica.tsx:214` (`grid-cols-1 sm:grid-cols-2 md:grid-cols-4`) | 🟢 |
| **Diferenciação Cromática Setorial** | Bordas setoriais: Roxo (Goleiro), Âmbar (Zaga/Laterais), Azul (Meio), Esmeralda (Ataque) | `src/components/PranchetaTecnica.tsx:134,153,172,191` | 🟢 |

---

## 6. Critérios de Aceitação (Gherkin)

```gherkin
Cenário: Atleta pontual promovido a titular com vaga aberta
  Dado que existem 10 titulares selecionados na prancheta
  E o atleta "Thiaguinho" está no banco de reservas
  E o horário de chegada de "Thiaguinho" não possui marcação de "Atrasado"
  Quando a comissão técnica clica no card de "Thiaguinho" no banco
  Então "Thiaguinho" deve ser incluído na lista de titulares
  E o contador de titulares deve exibir "11/11 Titulares definidos"
  E o card de "Thiaguinho" deve ser renderizado na linha defensiva do campo

Cenário: Tentativa de escalar atleta que chegou após T-35
  Dado que o atleta "Vitinho" chegou com anotação "Atrasado (19:42)"
  E ele está listado no banco de reservas com o badge "Regra T-35"
  Quando a comissão técnica clica no card de "Vitinho" para promovê-lo
  Então deve ser exibido um alerta bloqueando a ação:
    "Regra do Vestiário (T-35): Vitinho chegou após o horário obrigatório de troca. Por protocolo oficial do clube, o atleta deve iniciar a partida compulsoriamente no banco de reservas."
  E a lista de titulares não deve ser alterada

Cenário: Tentativa de adicionar 12º titular
  Dado que já existem 11 titulares definidos
  E o atleta "Deco" está no banco de reservas sem pendência de atraso
  Quando a comissão técnica clica no card de "Deco"
  Então deve ser exibido um alerta: "Limite de 11 titulares atingido. Remova um titular antes de adicionar outro."
  E "Deco" deve permanecer no banco de reservas
```

---

## 7. Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|---|---|---|
| Campo tático interativo com posicionamento 4-3-3 | **Must** | Interface primária de visualização da estratégia do jogo. |
| Bloqueio compulsório de atletas atrasados (Regra T-35) | **Must** | Regra central de disciplina e governança do vestiário amador. |
| Controle estrito de 11 titulares máximos | **Must** | Integridade da regra básica do futebol de campo. |
| Grid de reservas com diferenciação de atrasados | **Must** | Visibilidade clara de opções de banco e sanções disciplinares. |
| Ação de divulgação da preleção com feedback transitório | **Should** | Sincronia de comunicação do anúncio da escalação. |

---

## 8. Rastreabilidade de Código

| Arquivo do Legado | Linhas | Símbolo / Responsabilidade | Confiança |
|---|---|---|---|
| [`src/components/PranchetaTecnica.tsx`](src/components/PranchetaTecnica.tsx) | 1-254 | Componente `PranchetaTecnica`, lógica de formação 4-3-3 e trava T-35 | 🟢 CONFIRMADO |
| [`src/types.ts`](src/types.ts) | 1-32 | Tipos `Atleta`, `Evento`, `EventoPresenca`, `PosicaoCampo` | 🟢 CONFIRMADO |
| [`src/data/initialData.ts`](src/data/initialData.ts) | 1-133 | Definição do elenco base com posições táticas e números de camisa | 🟢 CONFIRMADO |

---

> **Fonte original:** `_reversa_sdd/tesoureiro-vaquinha/requirements.md`

# Requisitos da Feature: Painel do Tesoureiro e Vaquinha do Jogo

> Nível de Documentação: **Detalhado**  
> Unit: `tesoureiro-vaquinha`  
> Status: 🟢 CONFIRMADO

---

## 1. Visão Geral

A feature **Painel do Tesoureiro e Vaquinha do Jogo** gerencia a arrecadação financeira do dia da partida (rateio de arbitragem e custos operacionais de jogo). A cobrança é direcionada exclusivamente aos atletas com presença confirmada no evento. O módulo consolida métricas financeiras em tempo real (total arrecadado, total pendente e meta de cobertura da arbitragem estipulada em R$ 300,00), disponibiliza interface rápida com alternância de status de pagamento (1 toque), gera texto formatado com marcadores visuais para compartilhamento direto no grupo de WhatsApp e disponibiliza a chave PIX do tesoureiro para cópia imediata.

---

## 2. Responsabilidades

- Isolar a lista de cobrança para contemplar estritamente os atletas com status de presença `'confirmado'`.
- Computar dinamicamente os valores totais esperados, arrecadados e o montante pendente com base na taxa individual da partida (`evento.valor_taxa_jogo`).
- Exibir a barra de progresso da meta de arbitragem (meta fixa de R$ 300,00).
- Fornecer filtros rápidos para listagem de cobrança: `'todos'`, `'pendentes'` e `'pagos'`.
- Permitir ao tesoureiro alternar o status de pagamento de cada atleta com botão tátil ergonômico de 1 toque (mínimo 44px).
- Disponibilizar ferramenta de cópia da chave PIX do tesoureiro para a área de transferência.
- Compilar e copiar resumo padronizado para WhatsApp com contadores e listas nominais separadas entre pendentes (❌) e pagos (✅).

---

## 3. Regras de Negócio

- **RN-TV-01 (Rateio Exclusivo dos Confirmados)** 🟢 CONFIRMADO: Apenas atletas com `EventoPresenca.status === 'confirmado'` são elegíveis para cobrança da taxa do jogo. Dúvidas e ausências não geram expectativa financeira ativa na partida (`src/components/TesoureiroColeta.tsx:22-27`).
- **RN-TV-02 (Cálculo Financeiro Dinâmico)** 🟢 CONFIRMADO: O valor total esperado é calculado multiplicando a quantidade de confirmados pelo valor da taxa individual (`coletasConfirmados.length * evento.valor_taxa_jogo`). O montante pendente é a diferença exata entre o esperado e o total pago (`src/components/TesoureiroColeta.tsx:29-33`).
- **RN-TV-03 (Meta Fixa de Arbitragem)** 🟢 CONFIRMADO: O custo de arbitragem é fixado em R$ 300,00 para aferição da cobertura percentual das despesas essenciais do confronto amador (`src/components/TesoureiroColeta.tsx:38-39`).
- **RN-TV-04 (Alternância de Pagamento / Toggle)** 🟢 CONFIRMADO: Ao acionar o botão de pagamento de um atleta, seu estado booleano `pago` é invertido. Caso transite para `true`, registra-se o timestamp ISO corrente em `pago_em`; caso reverta para `false`, `pago_em` é limpo para `undefined` (`src/App.tsx:112-127`, `src/components/TesoureiroColeta.tsx:234-254`).
- **RN-TV-05 (Geração de Resumo WhatsApp Padronizado)** 🟢 CONFIRMADO: O texto gerado deve conter cabeçalho da partida, taxa individual, montantes acumulados, chave PIX com nome do tesoureiro, e as seções de atletas pendentes (prefixadas por ❌) e atletas pagos (prefixadas por ✅) (`src/components/TesoureiroColeta.tsx:49-73`).

---

## 4. Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|---|---|---|---|
| **RF-TV-01** | Painel de métricas financeiras | Must | Exibir 3 cards: Total Arrecadado (verde), Pendente de Pagamento (âmbar) e Meta de Arbitragem com barra de progresso percentual. |
| **RF-TV-02** | Botão de cópia de chave PIX | Must | Copiar chave para o clipboard e exibir feedback transitório "PIX Copiado!" por 2 segundos. |
| **RF-TV-03** | Botão de resumo para WhatsApp | Must | Montar mensagem padronizada no clipboard e exibir feedback transitório "Copiado p/ Zap!" por 2 segundos. |
| **RF-TV-04** | Filtro de lista de cobrança | Should | Permitir alternar visualização entre 'Todos', 'Pendentes' e 'Pagos' com contadores no label dos botões. |
| **RF-TV-05** | Alternância rápida de pagamento por atleta | Must | Botão tátil para cada atleta: quando pendente exibe 'Cobrar' (âmbar); quando liquidado exibe 'Pago' (verde). |

---

## 5. Requisitos Não Funcionais

| Tipo | Requisito Inferido | Evidência no Código | Confiança |
|---|---|---|---|
| **Ergonomia Mobile** | Botão de alternância com área de toque mínima de 44px de altura | `src/components/TesoureiroColeta.tsx:235` (`min-h-[44px]`) | 🟢 |
| **Tipografia Financeira** | Valores monetários renderizados com fonte monoespaçada e alto contraste | `src/components/TesoureiroColeta.tsx:124,136,148` (`font-mono text-xl font-black`) | 🟢 |
| **Feedback Transitório** | Confirmação de cópia temporizada com timeout de 2.000 ms | `src/components/TesoureiroColeta.tsx:46,72` (`setTimeout(..., 2000)`) | 🟢 |
| **Performance de Scroll** | Lista de cobrança com scroll interno otimizado e altura máxima de 384px | `src/components/TesoureiroColeta.tsx:195` (`max-h-96 overflow-y-auto`) | 🟢 |

---

## 6. Critérios de Aceitação (Gherkin)

```gherkin
Cenário: Tesoureiro registra recebimento de taxa de atleta pendente
  Dado que o atleta "Vitinho" confirmou presença no jogo
  E sua taxa de R$ 15,00 consta como pendente (pago = false)
  Quando o tesoureiro clica no botão "Cobrar" do card de "Vitinho"
  Então o status do atleta deve ser atualizado para pago = true
  E o timestamp pago_em deve ser registrado com a hora atual
  E o card deve alternar o botão para "Pago" com badge verde
  E o Total Arrecadado deve ser acrescido de R$ 15,00
  E o Pendente de Pagamento deve ser reduzido de R$ 15,00

Cenário: Geração e cópia de resumo para grupo de WhatsApp
  Dado que existem 3 atletas pendentes e 15 atletas com taxa paga
  Quando o tesoureiro clica no botão "Resumo WhatsApp"
  Então a área de transferência deve receber o texto estruturado:
    Contendo o título "NA PRANCHETA — VAQUINHA DO JOGO"
    Contendo a chave PIX do tesoureiro
    Listando os 3 atletas pendentes com o emoji ❌
    Listando os 15 atletas quitados com o emoji ✅
  E o botão deve exibir temporariamente o rótulo "Copiado p/ Zap!"
```

---

## 7. Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|---|---|---|
| Rateio restrito aos confirmados e cálculo dinâmico de totais | **Must** | Evita distorções de cobrança sobre atletas ausentes. |
| Toggle de status de pagamento (1 toque mobile) | **Must** | Operação de campo no vestiário com alta agilidade. |
| Geração e cópia do resumo para WhatsApp | **Must** | Canal principal de transparência e cobrança social no futebol amador. |
| Cópia instantânea da chave PIX | **Must** | Facilita a transferência imediata no momento do encontro. |
| Filtros por status de quitação ('todos', 'pendentes', 'pagos') | **Should** | Melhora a produtividade do tesoureiro em grupos volumosos. |

---

## 8. Rastreabilidade de Código

| Arquivo do Legado | Linhas | Símbolo / Responsabilidade | Confiança |
|---|---|---|---|
| [`src/components/TesoureiroColeta.tsx`](src/components/TesoureiroColeta.tsx) | 1-262 | Componente `TesoureiroColeta`, métricas e resumo WhatsApp | 🟢 CONFIRMADO |
| [`src/App.tsx`](src/App.tsx) | 112-127 | Handler `handleTogglePago` e persistência em `localStorage` | 🟢 CONFIRMADO |
| [`src/types.ts`](src/types.ts) | 66-74 | Interface `EventoColetaDia` | 🟢 CONFIRMADO |

---

> **Fonte original:** `_reversa_sdd/scout-pos-jogo/requirements.md`

# Requisitos da Feature: Scout Pós-Jogo Simplificado

> Nível de Documentação: **Detalhado**  
> Unit: `scout-pos-jogo`  
> Status: 🟢 CONFIRMADO

---

## 1. Visão Geral

A feature **Scout Pós-Jogo Simplificado** oferece uma interface mobile ágil de lançamento expresso (meta de operação em menos de 2 minutos) para registro dos acontecimentos individuais da partida amadora: gols anotados, assistências distribuídas, minutagem jogada, cartões amarelos e a eleição do Craque do Jogo (MVP). O módulo consolida automaticamente os números ofensivos da equipe no cabeçalho e reforça as diretrizes disciplinares do vestiário pós-apito (roda de conversa de 3 minutos e entrega organizada do fardamento).

---

## 2. Responsabilidades

- Restringir a lista de lançamento aos atletas que efetivamente confirmaram presença na partida.
- Fornecer seletor horizontal deslizante (touch scroll) para escolha rápida de atletas com badge numérico e indicador visual de scouts já preenchidos.
- Exibir placar consolidado do time no topo: total de gols acumulados, total de assistências e badge com nome do MVP eleito.
- Disponibilizar botões incrementais rápidos (+ / -) com target tátil mobile para ajuste de gols, assistências, minutos jogados (em saltos de $\pm 5$ min) e cartões amarelos.
- Permitir a atribuição e alternância do prêmio de Craque do Jogo (MVP).
- Renderizar o banner informativo do protocolo obrigatório pós-jogo.

---

## 3. Regras de Negócio

- **RN-SPJ-01 (Elegibilidade de Scout aos Confirmados)** 🟢 CONFIRMADO: Apenas atletas com status de presença `'confirmado'` são exibidos no seletor de scout pós-jogo (`src/components/ScoutPosJogo.tsx:24-27`).
- **RN-SPJ-02 (Piso Não Negativo em Contadores Estatísticos)** 🟢 CONFIRMADO: Nenhuma métrica numérica de scout (gols, assistências, minutagem, cartões) pode assumir valor inferior a zero. O decremento abaixo de zero deve ser ignorado (`src/components/ScoutPosJogo.tsx:44-45`).
- **RN-SPJ-03 (Granularidade de Minutagem em Saltos de 5 Minutos)** 🟢 CONFIRMADO: Para acelerar a digitação na beira do campo, a minutagem disputada pelo atleta é ajustada em blocos de $\pm 5$ minutos, iniciando no padrão de 40 minutos (`src/components/ScoutPosJogo.tsx:34, 237-248`).
- **RN-SPJ-04 (Craque do Jogo - MVP Estritamente Exclusivo)** 🟢 CONFIRMADO: O status `foi_mvp` é estritamente exclusivo por partida (apenas 1 atleta eleito). A atribuição do título desmarca compulsoriamente qualquer atleta previamente condecorado na rodada (`src/components/ScoutPosJogo.tsx:50-54`, validado com o usuário em `questions.md#pergunta-4`).
- **RN-SPJ-05 (Consolidação Agregada Ofensiva)** 🟢 CONFIRMADO: O total de gols e assistências do time é recalculado dinamicamente pela soma dos scouts de todos os atletas participantes (`src/components/ScoutPosJogo.tsx:59-60`).

---

## 4. Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|---|---|---|---|
| **RF-SPJ-01** | Cabeçalho de estatísticas coletivas | Must | Exibir o total de gols e assistências da equipe e o nome do MVP eleito em destaque. |
| **RF-SPJ-02** | Seletor horizontal de atletas com indicador | Must | Barra de scroll horizontal com fotos/camisas dos atletas; atletas com scout já lançado exibem ponto indicador âmbar. |
| **RF-SPJ-03** | Contadores incrementais (+ / -) | Must | Ajustar gols, assistências e cartões em passos de 1 unidade, e minutagem em passos de 5 minutos, com proteção contra valores negativos. |
| **RF-SPJ-04** | Eleição de MVP da rodada | Must | Botão para alternar status de Craque do Jogo com feedback visual dourado com ícone de estrela preenchida. |
| **RF-SPJ-05** | Banner de protocolo pós-jogo | Should | Exibir aviso permanente sobre roda de 3 min, uniformes desvirados e trava da resenha. |

---

## 5. Requisitos Não Funcionais

| Tipo | Requisito Inferido | Evidência no Código | Confiança |
|---|---|---|---|
| **Ergonomia de Lançamento** | Botões de incremento e decremento táteis com tamanho mínimo de 36x36px (`w-9 h-9`) | `src/components/ScoutPosJogo.tsx:194, 200, 238, 244` | 🟢 |
| **Agilidade de Seleção** | Carrossel horizontal com barra de rolagem oculta (`scrollbar-none`) para fluidez mobile | `src/components/ScoutPosJogo.tsx:115` (`overflow-x-auto`) | 🟢 |
| **Tempo de Execução** | Fluxo simplificado desenhado para operação em menos de 2 minutos | `src/components/ScoutPosJogo.tsx:79` | 🟢 |
| **Tipografia Estatística** | Números dos contadores em fonte monoespaçada com 24px (`text-2xl font-mono`) | `src/components/ScoutPosJogo.tsx:188, 210, 232, 254` | 🟢 |

---

## 6. Critérios de Aceitação (Gherkin)

```gherkin
Cenário: Lançamento de gol e assistência para atleta selecionado
  Dado que o atleta "Theus" (#9, Centroavante) está selecionado no seletor de scout
  E seu scout inicial registra 0 gols e 0 assistências
  Quando o operador clica no botão "+" de Gols
  E o operador clica no botão "+" de Assistências
  Então o card de "Theus" deve exibir 1 Gol e 1 Assistência
  E o placar agregado do time no topo deve incrementar 1 Gol e 1 Assistência
  E o botão do atleta no carrossel superior deve passar a exibir a bolinha âmbar de scout lançado

Cenário: Proteção contra números negativos
  Dado que o atleta selecionado possui 0 Cartões Amarelos
  Quando o operador clica no botão "-" de Cartão Amarelo
  Então o contador deve permanecer em 0 sem alterar o estado

Cenário: Eleição do Craque do Jogo (MVP)
  Dado que o atleta "Deco" está selecionado e ainda não é MVP
  Quando o operador clica em "Eleger Craque (MVP)"
  Então o status foi_mvp deve mudar para true
  E o botão deve mudar para "Eleito MVP do Jogo!" com fundo âmbar e estrela preenchida
  E o cabeçalho superior deve exibir o card de MVP com o nome "Deco"
```

---

## 7. Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|---|---|---|
| Contadores táteis rápidos (+ / -) de gols, passes e cartões | **Must** | Dados nucleares para histórico e premiações do time. |
| Seletor horizontal com marcação de scouts concluídos | **Must** | Ergonomia necessária para não esquecer nenhum participante. |
| Eleição de MVP com visibilidade no topo | **Must** | Engajamento comunitário e valorização do atleta destaque. |
| Consolidação dinâmica de gols e assistências do time | **Must** | Visão agregada imediata do resultado da partida. |
| Banner de protocolo de vestiário e camisas desviradas | **Should** | Reforço cultural de civilidade e preservação de patrimônio. |

---

## 8. Rastreabilidade de Código

| Arquivo do Legado | Linhas | Símbolo / Responsabilidade | Confiança |
|---|---|---|---|
| [`src/components/ScoutPosJogo.tsx`](src/components/ScoutPosJogo.tsx) | 1-295 | Componente `ScoutPosJogo`, contadores e eleição de MVP | 🟢 CONFIRMADO |
| [`src/App.tsx`](src/App.tsx) | 129-142 | Handler `handleUpdateScout` e persistência em `localStorage` | 🟢 CONFIRMADO |
| [`src/types.ts`](src/types.ts) | 76-88 | Interface `EventoScout` | 🟢 CONFIRMADO |

---

> **Fonte original:** `_reversa_sdd/almoxarifado-patrimonio/requirements.md`

# Requisitos da Feature: Almoxarifado, Custódia de Malas e Patrimônio

> Nível de Documentação: **Detalhado**  
> Unit: `almoxarifado-patrimonio`  
> Status: 🟢 CONFIRMADO

---

## 1. Visão Geral

A feature **Almoxarifado, Custódia de Malas e Patrimônio** estabelece a governança física dos materiais esportivos do clube amador (conjuntos de uniformes oficiais, bolas de jogo, coletes de treino e mala de transporte). O módulo implementa a **Regra de Ouro do Vestiário** através de um checklist de 3 condições mandatórias pós-jogo (22 camisas desviradas, 6 bolas recolhidas e mala guardada no veículo de transporte), mantendo a confraternização social ("resenha") e o consumo de bebidas bloqueados até a quitação integral do checklist pelo custodiante oficial.

---

## 2. Responsabilidades

- Apresentar a identificação formal do responsável pela custódia do patrimônio na rodada (ex: Carlos Eduardo - Kadu).
- Exibir com destaque a diretriz disciplinar institucional da "Regra de Ouro de Fechamento de Malas".
- Disponibilizar um checklist interativo pós-jogo composto por 3 validações físicas críticas.
- Avaliar a conjunção lógica tríplice (`AND`) dos itens de devolução para alternar reativamente o status da resenha entre `BLOQUEADA` e `LIBERADA`.
- Renderizar o catálogo de inventário de patrimônio ativo, indicando quantidades totais, disponíveis e notas de conservação.

---

## 3. Regras de Negócio

- **RN-AP-01 (Trava da Resenha Social / Condição Tríplice)** 🟢 CONFIRMADO: A liberação da resenha social e do consumo de bebidas para o elenco é estritamente condicionada à marcação simultânea das 3 etapas de devolução: `uniformesLadoCorreto === true && bolasRecolhidas === true && malaConferida === true`. Se qualquer item estiver pendente, o status permanece `"BLOQUEADA (Aguardando malas) ⏳"` (`src/components/AlmoxarifadoView.tsx:15, 99-105`).
- **RN-AP-02 (Custódia Designada)** 🟢 CONFIRMADO: A guarda e a condução da mala oficial de fardamento recaem sobre um membro específico designado, com identificação visível no topo do módulo (`src/components/AlmoxarifadoView.tsx:36-39`).
- **RN-AP-03 (Protocolo de Lavagem - Camisas Desviradas)** 🟢 CONFIRMADO: As 22 camisas oficiais devem ser depositadas na mala obrigatoriamente do lado correto (não do avesso), sob pena de não validação da devolução pelo responsável da lavanderia (`src/components/AlmoxarifadoView.tsx:48-50, 68-69`).
- **RN-AP-04 (Conferência do Bolsão de Bolas)** 🟢 CONFIRMADO: Todas as 6 bolas oficiais utilizadas no aquecimento e na partida devem ser recolhidas e contadas no gramado antes da liberação do vestiário (`src/components/AlmoxarifadoView.tsx:80-81`).
- **RN-AP-05 (Visibilidade de Disponibilidade de Patrimônio)** 🟢 CONFIRMADO: Cada item do patrimônio deve expressar sua fração de disponibilidade (`quantidade_disponivel / quantidade_total`) acompanhada das observações de conservação (`src/components/AlmoxarifadoView.tsx:118-123`).

---

## 4. Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|---|---|---|---|
| **RF-AP-01** | Exibir banner da Regra de Ouro do Vestiário | Must | Apresentar texto institucional de alta visibilidade alertando sobre a dependência da conferência da mala para abertura da resenha. |
| **RF-AP-02** | Checklist com 3 validações de devolução | Must | Checkboxes individuais para: camisas desviradas, bolsão de 6 bolas e mala guardada no veículo oficial. |
| **RF-AP-03** | Indicador dinâmico de status da resenha | Must | Exibir "BLOQUEADA (Aguardando malas) ⏳" em âmbar quando houver pendência; exibir "LIBERADA ✅" em verde esmeralda quando os 3 itens estiverem marcados. |
| **RF-AP-04** | Grade de catálogo de patrimônio ativo | Should | Listar todos os itens cadastrados com nome, badge de quantidade disponível vs. total e observações. |

---

## 5. Requisitos Não Funcionais

| Tipo | Requisito Inferido | Evidência no Código | Confiança |
|---|---|---|---|
| **Acessibilidade Tátil** | Labels de checkbox com padding e área clicável expandida (`p-2.5 rounded-lg`) | `src/components/AlmoxarifadoView.tsx:60, 72, 84` | 🟢 |
| **Clareza Semântica de Alertas** | Cores contrastantes: Âmbar para resenha bloqueada e Esmeralda para liberada | `src/components/AlmoxarifadoView.tsx:101-103` | 🟢 |
| **Layout Adaptativo** | Grid de patrimônio em 1 coluna mobile e 2 colunas desktop (`grid-cols-1 sm:grid-cols-2`) | `src/components/AlmoxarifadoView.tsx:113` | 🟢 |

---

## 6. Critérios de Aceitação (Gherkin)

```gherkin
Cenário: Tentativa de liberar resenha com bolas ainda em campo
  Dado que o almoxarifado conferiu as 22 camisas desviradas na mala (uniformesLadoCorreto = true)
  E a mala oficial já foi guardada no veículo (malaConferida = true)
  Mas o bolsão de 6 bolas ainda não foi recolhido (bolasRecolhidas = false)
  Quando a tela do almoxarifado avalia o status da resenha
  Então o status deve exibir "BLOQUEADA (Aguardando malas) ⏳" com tipografia em âmbar
  E a resenha não deve ser considerada autorizada

Cenário: Cumprimento integral do checklist de devolução
  Dado que os itens de camisas desviradas, bolsão de bolas e mala fechada estão todos checados (true)
  Quando o terceiro checkbox é marcado
  Então o status da resenha deve alternar imediatamente para "LIBERADA ✅" com cor verde esmeralda
```

---

## 7. Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|---|---|---|
| Checklist tríplice de devolução pós-jogo | **Must** | Mecanismo nuclear de combate à perda de materiais e camisas extraviadas. |
| Indicador visual de bloqueio/liberação da resenha | **Must** | Comunicação social clara para alinhamento entre elenco e diretoria. |
| Banner explicativo da Regra de Ouro | **Should** | Reforço cultural pedagógico para novatos e convidados. |
| Catálogo de patrimônio e estoque disponível | **Should** | Rastreabilidade do acervo patrimonial do clube. |

---

## 8. Rastreabilidade de Código

| Arquivo do Legado | Linhas | Símbolo / Responsabilidade | Confiança |
|---|---|---|---|
| [`src/components/AlmoxarifadoView.tsx`](src/components/AlmoxarifadoView.tsx) | 1-129 | Componente `AlmoxarifadoView`, checklist tríplice e trava da resenha | 🟢 CONFIRMADO |
| [`src/data/initialData.ts`](src/data/initialData.ts) | 179-204 | Mock do inventário inicial de patrimônio (`initialPatrimonio`) | 🟢 CONFIRMADO |
| [`src/types.ts`](src/types.ts) | 90-99 | Interface `PatrimonioItem` | 🟢 CONFIRMADO |

---

> **Fonte original:** `_reversa_sdd/onboarding-elenco/requirements.md`

# Requisitos da Feature: Self-Onboarding do Atleta

> Nível de Documentação: **Detalhado**  
> Unit: `onboarding-elenco`  
> Status: 🟢 CONFIRMADO

---

## 1. Visão Geral

A feature **Self-Onboarding do Atleta** permite a integração cadastral expressa de novos jogadores ao elenco (atletas mensalistas ou convidados de última hora da rodada). Através de um formulário modal otimizado para dispositivos móveis, o jogador informa seus dados pessoais, apelido de vestiário, contato WhatsApp, camisa preferida, posições táticas (primária e secundária), tamanhos de fardamento (camisa e calção) e modalidade de vínculo. A conclusão do cadastro aciona um efeito cascata que insere o atleta no elenco ativo, confirma automaticamente sua presença no jogo e gera seu registro de débito na vaquinha do dia.

---

## 2. Responsabilidades

- Apresentar formulário modal com backdrop blur e fechamento seguro por botão ou cancelamento.
- Coletar informações cadastrais essenciais e preferências esportivas do atleta.
- Validar obrigatoriedade do nome completo antes do envio.
- Gerar identificador único (`atl-${Date.now()}`) e carimbo de criação em formato ISO.
- Configurar status padrão de pontualidade no vestiário (`chegou_vestiario: true` e `chegou_em: 'T-50 min (No Horário)'`).
- Propagar o novo atleta para o estado central, disparando a criação simultânea de registros em `EventoPresenca` e `EventoColetaDia`.

---

## 3. Regras de Negócio

- **RN-OE-01 (Validação Mandatória de Nome)** 🟢 CONFIRMADO: O campo de nome completo é obrigatório. O envio de formulário com nome em branco ou composto apenas por espaços é bloqueado com alerta (`src/components/SelfOnboardingModal.tsx:42-45`).
- **RN-OE-02 (Definição de Vínculo Institucional)** 🟢 CONFIRMADO: O atleta deve ser categorizado como `'mensalista'` (membro fixo da equipe) ou `'convidado'` (participante avulso da partida) (`src/components/SelfOnboardingModal.tsx:24, 247-270`).
- **RN-OE-03 (Posições Táticas e Uniformes)** 🟢 CONFIRMADO: O atleta escolhe sua posição primária entre 9 opções do campo de futebol e pode optar por uma posição secundária. Os tamanhos de camisa e calção são selecionados entre P, M, G e GG com padrão 'G' (`src/components/SelfOnboardingModal.tsx:19-23, 28-38, 200-238`).
- **RN-OE-04 (Integração em Cascata no Dia do Jogo)** 🟢 CONFIRMADO: Ao salvar o atleta, o sistema gera automaticamente:
  1. Cadastro do atleta no elenco em `naprancheta_atletas`.
  2. Presença confirmada (`status: 'confirmado'`) em `naprancheta_presencas`.
  3. Cobrança pendente (`pago: false`) no rateio do tesoureiro em `naprancheta_coletas`.
  4. Marcação de pontualidade em `chegou_em: 'T-50 min (No Horário)'`, habilitando-o para escalação tática (`src/App.tsx:94-110`, `src/components/SelfOnboardingModal.tsx:61-63`).
- **RN-OE-05 (Unicidade de Número de Camisa)** 🟢 CONFIRMADO: O número de camisa é estritamente exclusivo por atleta no elenco ativo. O sistema deve validar a existência prévia do número no cadastro e rejeitar números duplicados (validado com o usuário em `questions.md#pergunta-6`).

---

## 4. Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|---|---|---|---|
| **RF-OE-01** | Formulário modal de cadastro rápido | Must | Exibir modal com campos de nome, apelido, WhatsApp, camisa preferida, posições e grade de tamanhos. |
| **RF-OE-02** | Seleção de tamanhos de fardamento (P, M, G, GG) | Must | Botões de toque para seleção rápida de tamanho de camisa e calção, com destaque visual esmeralda na opção ativa. |
| **RF-OE-03** | Alternador de vínculo (Mensalista vs. Convidado) | Must | Botões de seleção exclusiva com estilização cromática distintiva (verde para mensalista, roxo para convidado). |
| **RF-OE-04** | Propagação automática de presença e vaquinha | Must | Ao concluir o cadastro, o jogador deve constar imediatamente na lista de confirmados, no rateio do tesoureiro e apto para a prancheta. |

---

## 5. Requisitos Não Funcionais

| Tipo | Requisito Inferido | Evidência no Código | Confiança |
|---|---|---|---|
| **Ergonomia Mobile** | Botão de conclusão com altura mínima de 48px (`min-h-[48px]`) | `src/components/SelfOnboardingModal.tsx:276` | 🟢 |
| **Experiência de Uso (UX)** | Animação de entrada suave (`animate-in fade-in`) e backdrop escurecido com blur | `src/components/SelfOnboardingModal.tsx:70` (`bg-black/80 backdrop-blur-sm`) | 🟢 |
| **Responsividade de Tela** | Formulário rolável verticalmente com teto de 90% da viewport (`max-h-[90vh] overflow-y-auto`) | `src/components/SelfOnboardingModal.tsx:71, 94` | 🟢 |

---

## 6. Critérios de Aceitação (Gherkin)

```gherkin
Cenário: Cadastro com sucesso de atleta convidado
  Dado que o modal de Self-Onboarding está aberto
  Quando o usuário preenche o nome "Marcelo Rezende"
  E seleciona o vínculo "Convidado da Rodada"
  E seleciona a posição "Zagueiro"
  E clica no botão "Concluir Cadastro no Elenco"
  Então um novo atleta com ID prefixado por "atl-" deve ser gerado
  E uma nova presença confirmada deve ser criada para o jogo atual
  E uma nova coleta de vaquinha pendente no valor da taxa deve ser atribuída ao atleta
  E o modal deve ser fechado

Cenário: Tentativa de cadastro com nome vazio
  Dado que o modal de Self-Onboarding está aberto
  Quando o usuário submete o formulário com o campo de nome em branco
  Então deve ser exibido o alerta "Informe ao menos o nome do atleta."
  E nenhum registro deve ser gravado
```

---

## 7. Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|---|---|---|
| Formulário de entrada com campos essenciais de futebol amador | **Must** | Permite acolher reforços e convidados diretamente no vestiário. |
| Integração em cascata (presença automática e vaquinha) | **Must** | Elimina retrabalho manual para o treinador e para o tesoureiro. |
| Seleção de tamanhos de uniformes | **Should** | Facilita a distribuição dos kits de fardamento pelo almoxarifado. |
| Atribuição de pontualidade padrão (T-50 min) | **Should** | Garante elegibilidade tática imediata para recém-cadastrados. |

---

## 8. Rastreabilidade de Código

| Arquivo do Legado | Linhas | Símbolo / Responsabilidade | Confiança |
|---|---|---|---|
| [`src/components/SelfOnboardingModal.tsx`](src/components/SelfOnboardingModal.tsx) | 1-287 | Componente `SelfOnboardingModal` e validação do formulário | 🟢 CONFIRMADO |
| [`src/App.tsx`](src/App.tsx) | 94-110 | Handler `handleAddAtleta` e criação em cascata de presença/coleta | 🟢 CONFIRMADO |
| [`src/types.ts`](src/types.ts) | 1-24 | Interfaces `Atleta`, `TipoVinculo`, `NivelAcesso` | 🟢 CONFIRMADO |

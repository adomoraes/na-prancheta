# 11 — Design Técnico por Módulo e Design System Material Design 3

> **Gerado em:** 2026-12-06  
> **Público-alvo:** Engenharia Frontend/Backend e UI/UX  
> **Fontes consolidadas:** 13

## Índice de fontes incluídas

- `DESIGN.md`
- `_reversa_sdd/design-system-m3/design.md`
- `_reversa_sdd/protocolo-vestiario/design.md`
- `_reversa_sdd/confirmacao-presenca/design.md`
- `_reversa_sdd/prancheta-tatica/design.md`
- `_reversa_sdd/tesoureiro-vaquinha/design.md`
- `_reversa_sdd/scout-pos-jogo/design.md`
- `_reversa_sdd/almoxarifado-patrimonio/design.md`
- `_reversa_sdd/onboarding-elenco/design.md`
- `_reversa_sdd/autenticacao-rbac/design.md`
- `_reversa_sdd/painel-admin-backoffice/design.md`
- `_reversa_sdd/whitelabel-assinaturas/design.md`
- `_reversa_sdd/landing-investidores-pwa/design.md`

---

> **Fonte original:** `DESIGN.md`

# Design System — Na Prancheta (Material Design 3)

> Documentação viva do sistema visual implementado em `src/index.css`, `index.html` e `src/components/ui/`, seguindo a especificação oficial do **Material Design 3** (`https://m3.material.io/`).

## 1. Color System (Tonal Palettes & Roles)

A paleta é derivada da semente **Verde-Gramado (`#10B981`)**, com suporte nativo a **M3 Dark Tonal** (padrão) e **M3 Light Tonal** via `ThemeContext` (`data-theme="light"` em `<html>`) e override dinâmico para branding whitelabel dos clubes.

| Role Token | Dark (`:root`) | Light (`[data-theme="light"]`) | Uso |
|---|---|---|---|
| `--md-sys-color-primary` | `#78dcaa` | `#006c47` | Ações primárias (Filled Buttons, badges ativos, progresso) |
| `--md-sys-color-on-primary` | `#003823` | `#ffffff` | Texto/ícone sobre `primary` |
| `--md-sys-color-primary-container` | `#005235` | `#94f9c5` | FAB, badges de confirmação, protocolo ativo |
| `--md-sys-color-secondary` | `#b4ccb9` | `#4d6354` | Elementos de suporte e métricas secundárias |
| `--md-sys-color-secondary-container` | `#364b3d` | `#d0e8d5` | Pílula ativa da Navigation Bar/Rail, Tonal Buttons, Chips selecionados |
| `--md-sys-color-tertiary` | `#f3c476` | `#7d5700` | Alertas T-35, cobrança PIX pendente, MVP |
| `--md-sys-color-error` | `#ffb4ab` | `#ba1a1a` | Corte disciplinar T-35, assinatura suspensa, exclusão |

### Hierarquia de Superfícies Tonais (`Surface Containers`)
- `surface`: `#0f1512` (Dark) / `#f5fbf5` (Light)
- `surface-container-lowest`: `#0a0f0d` / `#ffffff`
- `surface-container-low`: `#171d1a` / `#eff5ef` (Navigation Rail, cards internos)
- `surface-container`: `#1b211e` / `#e9efea` (Top App Bar, Navigation Bar, Cards padrão)
- `surface-container-high`: `#262c28` / `#e4eae4` (Dialogs, banners PWA, itens interativos)
- `surface-container-highest`: `#303633` / `#dee4df` (Trilhas de progresso, hover)

## 2. Typography Scale
- **Display / Brand (`--md-sys-typescale-brand`, `.font-m3-display`):** `Outfit` (500–800) — títulos de módulo, placares e Landing Page.
- **Plain / UI (`--md-sys-typescale-plain`):** `Roboto` (400, 500, 700) — corpo, rótulos, tabelas, chips e navegação.

## 3. Shape & Elevation
- **Shape Scale:** `extra-small` (`4px`), `small` (`8px` — Filter Chips), `medium` (`12px` — inputs), `large` (`16px` — FAB, ícones), `extra-large` (`24px–28px` — Cards, Dialogs, Bottom Sheets), `full` (`9999px` — Buttons, Badges, Segmented Buttons, Nav Pills).
- **Elevation:** Separação primária por contraste tonal entre `surface` e `surface-container-*`; sombras (`--md-sys-elevation-1` a `3`) reservadas a FAB, Menus, Snackbars, Dialogs e Bottom Sheets.
- **State Layers (`.m3-state-layer`):** Overlay de `currentColor` a `8%` no hover e `12%` no press, com transição `cubic-bezier(0.2, 0, 0, 1)`.

## 4. Navigation & Canonical Components
- **Mobile (`< md`):** `MobileNavigation.tsx` (M3 Navigation Bar com pílula `64x32dp` em `secondary-container`) + `BottomSheet.tsx` (M3 Modal Bottom Sheet `rounded-t-[28px]` com drag handle `32x4dp`).
- **Desktop (`md:`+):** `NavigationRail.tsx` (M3 Navigation Rail `88px` com FAB `56x56dp` e pílula `56x32dp`).
- **Top App Bar:** `Header.tsx` (`64px`, `surface-container`, alternador M3 Dark/Light, status de rede, menu de perfil e acesso Admin ROOT).
- **Primitivas em `src/components/ui/`:** `M3Button`, `M3Card`, `M3Chip`, `M3SegmentedButton`, `M3Snackbar`, `BottomSheet`.

---

> **Fonte original:** `_reversa_sdd/design-system-m3/design.md`

# Design — Design System Material Design 3 (`design-system-m3`)

> Descreve COMO o sistema de tokens M3, a propagação de tema e a composição de primitivas operam em runtime.

## Fluxo Principal

1. [`src/main.tsx`](file:///home/eduardo-moraes/Projects/na-prancheta/src/main.tsx) envolve `<App />` com `<ThemeProvider>`.
2. `ThemeProvider` inicializa `theme` lendo `localStorage.getItem('naprancheta_m3_theme')` (fallback `'dark'`) e, em `useEffect`, aplica `data-theme` em `document.documentElement` além de atualizar `<meta name="theme-color">` (`#0F1512` / `#F5FBF5`) 🟢 CONFIRMADO (`src/contexts/ThemeContext.tsx:18-41`).
3. As folhas de estilo em [`src/index.css`](file:///home/eduardo-moraes/Projects/na-prancheta/src/index.css) expõem os tokens `--md-sys-color-*`, `--md-sys-shape-corner-*`, `--md-sys-elevation-*` e `--md-sys-typescale-*`, consumidos diretamente pelas primitivas `M3*` e pelas classes Tailwind arbitrárias (`bg-[var(--md-sys-color-...)]`) nos módulos `auth/`, `whitelabel/`, `admin/` e `landing/` 🟢 CONFIRMADO.
4. No shell do App Operacional (`src/App.tsx`), `Header.tsx` renderiza a M3 Top App Bar (`64px`) com toggle Dark/Light; em `md:`+ `NavigationRail.tsx` ocupa a lateral esquerda (`88px`) com FAB `56x56dp`, enquanto em `< md` `MobileNavigation.tsx` fixa a barra inferior com `BottomSheet.tsx` 🟢 CONFIRMADO (`App.tsx`, `Header.tsx`, `NavigationRail.tsx`, `MobileNavigation.tsx`).

```mermaid
flowchart LR
    CSS["src/index.css\n(--md-sys-color-*, shape, elevation)"] --> UI["Primitivas M3\n(M3Button, M3Card, M3Chip, M3SegmentedButton, M3Snackbar, BottomSheet)"]
    TC["ThemeContext.tsx\n(data-theme + localStorage)"] --> CSS
    UI --> Shell["Shell M3\n(Header + NavigationRail + MobileNavigation)"]
    Shell --> Modules["Módulos Operacionais + AdminDashboard + LandingPage"]
    WL["whitelabelService.ts\n(--club-primary / --club-secondary)"] -.->|"Override de marca"| Header["Header.tsx"]
```

## Componentes e Responsabilidades

| Componente | Arquivo | Responsabilidade | Confiança |
|---|---|---|---|
| `ThemeProvider` / `useTheme` | `src/contexts/ThemeContext.tsx` | Estado global Dark/Light e persistência local | 🟢 |
| `M3Button` | `src/components/ui/M3Button.tsx` | Botões pill M3 (`filled`, `tonal`, `outlined`, `text`, `elevated`) e estado `disabled` M3 (12%/38%) | 🟢 |
| `M3Card` | `src/components/ui/M3Card.tsx` | Contêineres `elevated`, `filled` (`surface-container`) e `outlined` (`surface` + `outline-variant`) | 🟢 |
| `M3Chip` | `src/components/ui/M3Chip.tsx` | Chips de filtro/ação (`8px` radius) com ícone `Check` quando selecionado | 🟢 |
| `M3SegmentedButton` | `src/components/ui/M3SegmentedButton.tsx` | Grupo conectado pill com `Check` automático no item ativo | 🟢 |
| `M3Snackbar` | `src/components/ui/M3Snackbar.tsx` | Notificação transitória `inverse-surface` com `durationMs` padrão de 4000ms e ação opcional | 🟢 |
| `BottomSheet` | `src/components/ui/BottomSheet.tsx` | Modal Bottom Sheet M3 (`rounded-t-[28px]`, handle `32x4dp`, scrim 48%) | 🟢 |
| `NavigationRail` | `src/components/navigation/NavigationRail.tsx` | Rail lateral desktop (`88px`, FAB `56x56dp`, pílula `56x32dp`, badges e cadeado RBAC) | 🟢 |
| `MobileNavigation` | `src/components/navigation/MobileNavigation.tsx` | Navigation Bar mobile (`76px`, pílula `64x32dp`, badges numérico e ponto) | 🟢 |

---

> **Fonte original:** `_reversa_sdd/protocolo-vestiario/design.md`

# Design Técnico: Protocolo de Vestiário

> Nível de Documentação: **Detalhado**  
> Unit: `protocolo-vestiario`  
> Componente Base: [`src/components/VestiarioTimeline.tsx`](src/components/VestiarioTimeline.tsx)

---

## 1. Interface e Contratos

### 1.1 Assinatura do Componente React

| Símbolo | Propriedade | Tipo | Obrigatório | Descrição |
|---|---|---|:---:|---|
| `VestiarioTimeline` | `evento` | `Evento` | Sim | Objeto completo da partida com campos de data/hora e marcos. |

### 1.2 Estrutura da Entidade `Evento` Utilizada

```typescript
interface Evento {
  id: string;
  titulo: string;
  data_hora: string; // ISO 8601 do início da partida
  horario_vestiario_t50: string; // ISO 8601 da chegada do elenco
  horario_prelecao_t35?: string; // ISO 8601 da preleção
  horario_aquecimento_t25?: string; // ISO 8601 do aquecimento
}
```

---

## 2. Fluxo Principal

1. **Inicialização do Estado**:
   - `countdownMinutes` é inicializado em `38` (representando $T-38$ min, imediatamente antes da preleção crítica).
   - `isLiveSimulating` é inicializado como `true`.
2. **Ciclo de Atualização Reativo (`useEffect`)**:
   - Um `setInterval` de 15.000 ms (15 segundos) é instanciado.
   - A cada tick, decrementa `countdownMinutes` em 1 unidade até atingir o limite mínimo zero (`prev > 0 ? prev - 1 : 0`).
   - Ao desmontar o componente, o intervalo é limpo via `clearInterval(interval)`.
3. **Derivação de Indicadores Visuais e Badges**:
   - Se `countdownMinutes <= 25`: define `currentMilestone = 'T-25: Aquecimento em Campo'` e `badgeColor = 'bg-emerald-600 animate-pulse'`.
   - Senão, se `countdownMinutes <= 35`: define `currentMilestone = 'T-35: Preleção & Escalação'` e `badgeColor = 'bg-red-600 animate-pulse'`.
   - Senão, se `countdownMinutes <= 50`: define `currentMilestone = 'T-50: Vestiário Obrigatório'` e `badgeColor = 'bg-amber-600'`.
4. **Renderização dos 4 Blocos da Timeline**:
   - Bloco 1: $T-1h10$ (Comissão & Malas)
   - Bloco 2: $T-50$ (Chegada Obrigatória)
   - Bloco 3: $T-35$ (Preleção & Escalação — com aviso da Regra do Atraso)
   - Bloco 4: $T-25$ (Aquecimento Fisiológico de Campo)
5. **Renderização do Protocolo de Campo**:
   - 4 caixas descritivas: Ativação (5-8 min), Mobilidade (5 min), Dinâmica (8 min) e Técnica (8 min).

---

## 3. Fluxos Alternativos e Exceções

- **Atleta com Chegada Registrada Após $T-35$**:
  - O componente `VestiarioTimeline` comunica a regra institucional.
  - A aplicação prática do corte ocorre no componente parceiro [`src/components/PranchetaTecnica.tsx`](src/components/PranchetaTecnica.tsx) através da checagem da flag de atraso.
- **Pausa da Simulação de Tempo**:
  - Caso `isLiveSimulating` seja comutado para `false`, o `useEffect` interrompe os ticks do cronômetro.

---

## 4. Dependências

- `lucide-react`: Ícones `Clock`, `ShieldAlert`, `CheckCircle2`, `Flame`, `Activity`.
- `src/types.ts`: Tipo `Evento`.

---

## 5. Decisões de Design Identificadas

| Decisão | Evidência no Código | Confiança |
|---|---|:---:|
| Uso de decremento simulado em intervalo de 15s em vez de `Date.now()` para PoC | `src/components/VestiarioTimeline.tsx:15-21` | 🟢 |
| Acentos de cores semânticos no badge de acordo com o risco disciplinar | `src/components/VestiarioTimeline.tsx:24-35` | 🟢 |
| Divisão em 4 subfases explícitas para o aquecimento de 25 min | `src/components/VestiarioTimeline.tsx:182-199` | 🟢 |

---

## 6. Estado Interno

```typescript
const [selectedProtocolPhase, setSelectedProtocolPhase] = useState<number | null>(null);
const [countdownMinutes, setCountdownMinutes] = useState(38);
const [isLiveSimulating, setIsLiveSimulating] = useState(true);
```

---

## 7. Observabilidade

- Não há emissão de telemetria externa ou logs estruturados de auditoria no código legado. O estado é exclusivamente volátil em memória.

---

## 8. Riscos e Lacunas (🔴 / 🟡)

- 🔴 **LACUNA**: Ausência de cálculo baseado na hora real do sistema operacional (`Date.now()` contra `evento.data_hora`). Se a página for recarregada, o cronômetro volta para 38 minutos.
- 🟡 **INFERIDO**: A interação de clique nos cards (`setSelectedProtocolPhase`) altera estado local mas atualmente não expande um modal ou gaveta dedicada na PoC.

---

> **Fonte original:** `_reversa_sdd/confirmacao-presenca/design.md`

# Design Técnico: Confirmação de Presença e Ficha do Jogo

> Nível de Documentação: **Detalhado**  
> Unit: `confirmacao-presenca`  
> Componente Base: [`src/components/MatchCardConfirmacao.tsx`](src/components/MatchCardConfirmacao.tsx)

---

## 1. Interface e Contratos

### 1.1 Assinatura do Componente React

| Símbolo | Propriedade | Tipo | Obrigatório | Descrição |
|---|---|---|:---:|---|
| `MatchCardConfirmacao` | `evento` | `Evento` | Sim | Objeto completo da partida ativa. |
| `MatchCardConfirmacao` | `presencas` | `EventoPresenca[]` | Sim | Lista de presenças dos atletas associadas ao evento. |
| `MatchCardConfirmacao` | `onUpdatePresenca` | `(atletaId: string, status: StatusConfirmacao) => void` | Sim | Callback para persistir a alteração de presença no estado central. |
| `MatchCardConfirmacao` | `currentAtletaId` | `string` | Sim | ID do atleta logado/ativo no momento da sessão. |

---

## 2. Fluxo Principal

1. **Recuperação de Presença Pessoal**:
   - Localiza o objeto de presença do usuário atual:
     ```typescript
     const minhaPresenca = presencas.find((p) => p.atleta_id === currentAtletaId);
     const statusAtual = minhaPresenca?.status || 'duvida';
     ```
2. **Cálculo de Agregações em Tempo Real**:
   - `confirmadosCount`: Quantidade de presenças com `status === 'confirmado'`.
   - `duvidasCount`: Quantidade com `status === 'duvida'`.
   - `recusadosCount`: Quantidade com `status === 'recusado'`.
3. **Formatação de Data e Horário**:
   - `dataFormatada`: Formatado via `toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' })`.
   - `horaFormatada`: Formatado via `toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })`.
4. **Filtragem Dinâmica do Elenco**:
   - Filtra os atletas conforme o estado local `filter`: `'todos'`, `'confirmado'` ou `'duvida'`.
5. **Ação de Toque do Usuário (1 Toque)**:
   - Ao tocar em "Vou", "Não Vou" ou "Dúvida", dispara `onUpdatePresenca(currentAtletaId, novoStatus)`.
   - O componente raiz [`src/App.tsx`](src/App.tsx) atualiza o array de presenças e salva no `localStorage`.

---

## 3. Fluxos Alternativos e Exceções

- **Atleta com Atraso Registrado**:
  - Na listagem de confirmações, verifica se `atleta.chegou_em?.includes('Atrasado')`.
  - Caso positivo, renderiza um aviso sublinhado em vermelho: `"Atrasou (Banco)"` logo abaixo do badge de confirmado.
- **Atleta Convidado**:
  - Verifica `atleta.tipo_vinculo === 'convidado'` e renderiza badge roxo específico para facilitar identificação pela comissão técnica.

---

## 4. Dependências

- `lucide-react`: `MapPin`, `Shirt`, `Calendar`, `DollarSign`, `UserCheck`, `Check`, `X`, `HelpCircle`, `Shield`, `AlertCircle`.
- `src/types.ts`: `Evento`, `EventoPresenca`, `Atleta`, `StatusConfirmacao`.

---

## 5. Decisões de Design Identificadas

| Decisão | Evidência no Código | Confiança |
|---|---|:---:|
| Botões de confirmação com 52px de altura mínima para ergonomia touch | `src/components/MatchCardConfirmacao.tsx:149` | 🟢 |
| Link direto para Google Maps com URL deep link | `src/components/MatchCardConfirmacao.tsx:79-88` | 🟢 |
| Atualização otimista imediata sem bloqueio de tela | `src/components/MatchCardConfirmacao.tsx:148,160,173` | 🟢 |

---

## 6. Estado Interno

```typescript
const [filter, setFilter] = useState<'todos' | 'confirmado' | 'duvida'>('todos');
```

---

## 7. Observabilidade

- Não há logs de auditoria remotos. O timestamp da resposta é persistido no campo `respondido_em` de cada item de `EventoPresenca`.

---

## 8. Riscos e Lacunas (🔴 / 🟡 / 🟢)

- 🟢 **CONFIRMADO (Regra Validada)**: O sistema deve impor limite máximo de confirmados com fila de espera (`status: 'lista_espera'`), a ser incorporado na evolução do componente de confirmação.
- 🟡 **INFERIDO**: O `currentAtletaId` é simulado estaticamente em `App.tsx` baseado em flag booleana de tesoureiro em vez de sessão de autenticação real.

---

> **Fonte original:** `_reversa_sdd/prancheta-tatica/design.md`

# Design Técnico: Prancheta Tática e Gestão de Titulares

> Nível de Documentação: **Detalhado**  
> Unit: `prancheta-tatica`  
> Componente Base: [`src/components/PranchetaTecnica.tsx`](src/components/PranchetaTecnica.tsx)

---

## 1. Interface e Contratos

### 1.1 Assinatura do Componente React

| Símbolo | Propriedade | Tipo | Obrigatório | Descrição |
|---|---|---|:---:|---|
| `PranchetaTecnica` | `evento` | `Evento` | Sim | Objeto completo da partida ativa com dados de data, local e adversário. |
| `PranchetaTecnica` | `atletas` | `Atleta[]` | Sim | Lista completa de atletas cadastrados no elenco. |
| `PranchetaTecnica` | `presencas` | `EventoPresenca[]` | Sim | Lista de confirmações de presença da partida corrente. |

---

## 2. Fluxo Principal

1. **Derivação de Elegibilidade de Confirmados**:
   - Constrói um `Set` contendo apenas os IDs de atletas com confirmação positiva:
     ```typescript
     const confirmadosIds = new Set(
       presencas.filter((p) => p.status === 'confirmado').map((p) => p.atleta_id)
     );
     const atletasConfirmados = atletas.filter((a) => confirmadosIds.has(a.id));
     ```
2. **Carga e Separação de Titulares e Reservas**:
   - Com base no estado local `titularesIds`, particiona os atletas confirmados:
     ```typescript
     const titulares = atletasConfirmados.filter((a) => titularesIds.includes(a.id));
     const reservas = atletasConfirmados.filter((a) => !titularesIds.includes(a.id));
     ```
3. **Distribuição Espacial no Gramado (Esquema 4-3-3)**:
   - Os 11 titulares são divididos em 4 linhas por index slices:
     - **Goleiro**: `titulares.slice(0, 1)` — Nó individual centralizado com anel roxo (`border-purple-500/80`).
     - **Linha Defensiva**: `titulares.slice(1, 5)` — 4 nós horizontais (Laterais e Zagueiros) com anel âmbar (`border-amber-500/80`).
     - **Linha de Meio-Campo**: `titulares.slice(5, 8)` — 3 nós horizontais (Volante e Meias) com anel azul (`border-blue-500/80`).
     - **Linha de Ataque**: `titulares.slice(8, 11)` — 3 nós horizontais (Pontas e Centroavante) com anel verde-esmeralda (`border-emerald-500/80`).
4. **Mapeamento do Banco de Reservas**:
   - Renderiza os atletas em `reservas` em grade de cards, destacando o vínculo e o status de pontualidade.
5. **Ação de Alternância de Titularidade (`toggleTitular`)**:
   - O usuário toca em qualquer atleta no campo ou no banco para transferi-lo entre as listas, submetido às validações de regras de negócio.
6. **Divulgação da Escalação para Preleção (`handleDivulgar`)**:
   - Dispara `setNotifiedPrelecao(true)` com timer de 3.000 ms via `setTimeout` para retorno automático ao estado de espera.

---

## 3. Fluxos Alternativos e Exceções

### 3.1 Violação da Regra do Vestiário T-35 (Atraso Compulsório)
- Ao invocar `toggleTitular(atleta)`, avalia:
  ```typescript
  if (atleta.chegou_em?.includes('Atrasado')) {
    alert(
      `Regra do Vestiário (T-35): ${atleta.apelido || atleta.nome} chegou após o horário obrigatório de troca. Por protocolo oficial do clube, o atleta deve iniciar a partida compulsoriamente no banco de reservas.`
    );
    return;
  }
  ```
- O fluxo é abortado sem inclusão do atleta na lista de titulares.

### 3.2 Transbordamento de Limite de Titulares (> 11 Atletas)
- Caso o atleta não seja titular e `titularesIds.length >= 11`:
  ```typescript
  if (titularesIds.length >= 11) {
    alert('Limite de 11 titulares atingido. Remova um titular antes de adicionar outro.');
    return;
  }
  ```
- O fluxo é abortado sem exceder o teto regulamentar.

---

## 4. Dependências

- `lucide-react`: `Shield`, `AlertTriangle`, `Users`, `Share2`, `Sparkles`, `Check`, `ChevronDown`, `CheckCircle2`.
- `src/types.ts`: `Evento`, `Atleta`, `EventoPresenca`.

---

## 5. Decisões de Design Identificadas

| Decisão | Evidência no Código | Confiança |
|---|---|:---:|
| Visualização de campo vertical com gradiente escuro (`bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950`) | `src/components/PranchetaTecnica.tsx:116` | 🟢 |
| Elementos geométricos absolutos simulando linhas de marcação de campo de futebol | `src/components/PranchetaTecnica.tsx:118-122` | 🟢 |
| Cores temáticas por setor tático (Roxo=Goleiro, Âmbar=Defesa, Azul=Meio, Verde=Ataque) | `src/components/PranchetaTecnica.tsx:134,153,172,191` | 🟢 |
| Alertas nativos síncronos via `window.alert()` para bloqueios de regras de negócio | `src/components/PranchetaTecnica.tsx:42-45, 52` | 🟢 |
| Cartões de atletas sancionados no banco com fundo avermelhado translúcido (`bg-red-500/10 border-red-500/30`) | `src/components/PranchetaTecnica.tsx:224` | 🟢 |

---

## 6. Estado Interno

```typescript
// IDs dos atletas titulares (11 posições)
const [titularesIds, setTitularesIds] = useState<string[]>([
  'atl-1', // Lucão Goleiro
  'atl-3', // Felipinho LD
  'atl-2', // Digão ZAG
  'atl-4', // Biel ZAG
  'atl-5', // Thiaguinho LE
  'atl-6', // Danilão VOL
  'atl-7', // Bruninho MC
  'atl-8', // Deco MEI
  'atl-9', // Rafinha PD
  'atl-10', // Theus CA
  'atl-11', // Guga PE
]);

// Flag de confirmação transitória de liberação da preleção
const [notifiedPrelecao, setNotifiedPrelecao] = useState<boolean>(false);
```

---

## 7. Observabilidade e Persistência

- A formação oficial é persistida no backend Laravel via `POST /api/partidas/{id}/escalacao` (`EscalacaoController::salvarEscalacao` na tabela `partida_titulares`, exigindo `auth:sanctum` + `role:tecnico,geral`) 🟢 CONFIRMADO.
- Quando offline (`apiConnected === false`), o cliente mantém o estado otimista em `titularesIds` e `presencas` localmente; violações da regra T-35 ou do limite de 11 titulares são comunicadas via `M3Snackbar` 🟢 CONFIRMADO.

---

## 8. Riscos e Lacunas (🟢 / 🟡)

- 🟢 **CONFIRMADO (Resolvido no Backend)**: A persistência multi-sessão da escalação e a trava de atraso `T-35` (HTTP `422`) estão implementadas no backend (`EscalacaoController.php`).
- 🟡 **INFERIDO**: O posicionamento tático no gramado (`PranchetaTecnica.tsx`) depende da ordem do array (`slice(0,1)`, `slice(1,5)`, `slice(5,8)`, `slice(8,11)`), sem vínculo automático com a propriedade `posicao_principal` do atleta.
- 🟡 **INFERIDO**: A ação "Liberar Escalação (T-35)" persiste os titulares via API e exibe confirmação visual (`M3Snackbar` + botão por 3s), porém não dispara notificações push ou envio automático para WhatsApp.

---

> **Fonte original:** `_reversa_sdd/tesoureiro-vaquinha/design.md`

# Design Técnico: Painel do Tesoureiro e Vaquinha do Jogo

> Nível de Documentação: **Detalhado**  
> Unit: `tesoureiro-vaquinha`  
> Componente Base: [`src/components/TesoureiroColeta.tsx`](src/components/TesoureiroColeta.tsx)

---

## 1. Interface e Contratos

### 1.1 Assinatura do Componente React

| Símbolo | Propriedade | Tipo | Obrigatório | Descrição |
|---|---|---|:---:|---|
| `TesoureiroColeta` | `evento` | `Evento` | Sim | Dados da partida ativa, incluindo valor da taxa (`valor_taxa_jogo`) e nome do tesoureiro (`tesoureiro_nome`). |
| `TesoureiroColeta` | `coletas` | `EventoColetaDia[]` | Sim | Array de cobranças associadas ao evento. |
| `TesoureiroColeta` | `presencas` | `EventoPresenca[]` | Sim | Lista de confirmações de presença dos atletas. |
| `TesoureiroColeta` | `onTogglePago` | `(atletaId: string) => void` | Sim | Callback acionado ao alternar a situação de quitação de um atleta. |

---

## 2. Fluxo Principal

1. **Filtragem de Atletas Confirmados**:
   - Constrói o `Set` de atletas confirmados para filtrar o rateio:
     ```typescript
     const confirmadosIds = new Set(
       presencas.filter((p) => p.status === 'confirmado').map((p) => p.atleta_id)
     );
     const coletasConfirmados = coletas.filter((c) => confirmadosIds.has(c.atleta_id));
     ```
2. **Cálculo de Agregações Financeiras**:
   - `totalEsperado = coletasConfirmados.length * evento.valor_taxa_jogo;`
   - `totalArrecadado = coletasConfirmados.filter((c) => c.pago).reduce((sum, c) => sum + c.valor_pago, 0);`
   - `totalPendente = totalEsperado - totalArrecadado;`
   - `percentualArrecadado = totalEsperado > 0 ? (totalArrecadado / totalEsperado) * 100 : 0;`
3. **Renderização dos Cards de Totais**:
   - Exibe os 3 cards superiores: Total Arrecadado (verde), Pendente (âmbar) e Meta de Arbitragem com barra percentual (base R$ 300,00).
4. **Filtragem da Lista de Cobrança**:
   - Aplica o filtro de tela (`filter: 'todos' | 'pendentes' | 'pagos'`) sobre `coletasConfirmados`.
5. **Ação de Toque Rápido (`onTogglePago`)**:
   - O tesoureiro toca no botão "Cobrar" / "Pago" do atleta.
   - O callback eleva o evento para `App.tsx`, invertendo `pago`, gravando/removendo `pago_em` e persistindo a coleção no `localStorage` sob a chave `naprancheta_coletas`.

---

## 3. Fluxos Alternativos e Exceções

### 3.1 Cópia da Chave PIX (`handleCopyPix`)
- Invoca `navigator.clipboard.writeText(chavePixTesoureiro)`.
- Altera `copiedPix` para `true` e programa timeout de 2.000 ms para restauração.

### 3.2 Geração e Cópia do Resumo WhatsApp (`handleCopyResumoWhatsApp`)
- Compila a mensagem concatenando:
  1. Cabeçalho com título do evento e taxa individual.
  2. Arrecadado vs. Total Esperado e dados de PIX.
  3. Lista de atletas pendentes com prefixo `❌`.
  4. Lista de atletas pagos com prefixo `✅`.
- Grava no clipboard via `navigator.clipboard.writeText` e exibe feedback transitório `copiedResumo` por 2.000 ms.

---

## 4. Dependências

- `lucide-react`: `DollarSign`, `CheckCircle`, `Clock`, `Copy`, `Check`, `Users`, `Sparkles`, `AlertCircle`.
- `src/types.ts`: `Evento`, `EventoColetaDia`, `EventoPresenca`, `Atleta`.

---

## 5. Decisões de Design Identificadas

| Decisão | Evidência no Código | Confiança |
|---|---|:---:|
| Botão de ação de cobrança mobile com altura mínima de 44px (`min-h-[44px]`) | `src/components/TesoureiroColeta.tsx:235` | 🟢 |
| Formatação de moeda em Real brasileiro com 2 casas decimais (`toFixed(2)`) | `src/components/TesoureiroColeta.tsx:125,137` | 🟢 |
| Card de atleta pendente com realce sutil em âmbar (`bg-amber-500/5 border-amber-500/25`) | `src/components/TesoureiroColeta.tsx:206` | 🟢 |
| Resumo para WhatsApp estruturado com emojis para fácil leitura mobile | `src/components/TesoureiroColeta.tsx:50-68` | 🟢 |
| Persistência reativa no `localStorage` sob a chave `naprancheta_coletas` | `src/App.tsx:123` | 🟢 |

---

## 6. Estado Interno

```typescript
// Filtro visual da lista de cobrança
const [filter, setFilter] = useState<'todos' | 'pendentes' | 'pagos'>('todos');

// Indicador temporário de cópia da chave PIX
const [copiedPix, setCopiedPix] = useState<boolean>(false);

// Indicador temporário de cópia do resumo para WhatsApp
const [copiedResumo, setCopiedResumo] = useState<boolean>(false);
```

---

## 7. Observabilidade

- A persistência local reflete o estado de pagamento de cada atleta:
  ```json
  {
    "id": "col-1",
    "evento_id": "ev-1",
    "atleta_id": "atl-1",
    "valor_pago": 15.0,
    "pago": true,
    "pago_em": "2026-09-18T14:10:00.000Z"
  }
  ```

---

## 8. Riscos e Lacunas (🔴 / 🟡 / 🟢)

- 🟢 **CONFIRMADO (Decisão de Migração)**: A parametrização dinâmica da chave PIX do tesoureiro e dos custos de arbitragem foi definida para resolução na camada de backend durante a migração (`_reversa_migrate`), mantendo a chave atual como valor mock do legado.
- 🟡 **INFERIDO**: Não há conciliação com extrato bancário ou QR Code dinâmico do Banco Central (EMV/Pix Copia e Cola); a validação de quitação depende estritamente da conferência visual manual do tesoureiro.

---

> **Fonte original:** `_reversa_sdd/scout-pos-jogo/design.md`

# Design Técnico: Scout Pós-Jogo Simplificado

> Nível de Documentação: **Detalhado**  
> Unit: `scout-pos-jogo`  
> Componente Base: [`src/components/ScoutPosJogo.tsx`](src/components/ScoutPosJogo.tsx)

---

## 1. Interface e Contratos

### 1.1 Assinatura do Componente React

| Símbolo | Propriedade | Tipo | Obrigatório | Descrição |
|---|---|---|:---:|---|
| `ScoutPosJogo` | `evento` | `Evento` | Sim | Dados do confronto ativo para vinculação do scout (`evento_id`). |
| `ScoutPosJogo` | `atletas` | `Atleta[]` | Sim | Lista completa de atletas do elenco. |
| `ScoutPosJogo` | `presencas` | `EventoPresenca[]` | Sim | Presenças confirmadas para filtrar os participantes aptos. |
| `ScoutPosJogo` | `scoutList` | `EventoScout[]` | Sim | Coleção de estatísticas individuais acumuladas no evento. |
| `ScoutPosJogo` | `onUpdateScout` | `(scout: EventoScout) => void` | Sim | Callback acionado a cada mutação de contadores ou MVP. |

---

## 2. Fluxo Principal

1. **Seleção de Participantes**:
   - Isola os atletas com presença confirmada:
     ```typescript
     const confirmadosIds = new Set(
       presencas.filter((p) => p.status === 'confirmado').map((p) => p.atleta_id)
     );
     const atletasParticipantes = atletas.filter((a) => confirmadosIds.has(a.id));
     ```
2. **Carregamento ou Criação de Scout Padrão**:
   - Recupera o objeto do atleta selecionado (`selectedAtletaId`) ou inicializa estrutura padrão com 40 minutos jogados:
     ```typescript
     const currentScout: EventoScout =
       scoutList.find((s) => s.atleta_id === selectedAtletaId) || {
         id: `scout-${selectedAtletaId}`,
         evento_id: evento.id,
         atleta_id: selectedAtletaId,
         minutos_jogados: 40,
         gols: 0,
         assistencias: 0,
         cartao_amarelo: 0,
         cartao_vermelho: 0,
         foi_mvp: false,
         gols_sofridos: 0,
       };
     ```
3. **Agregação Coletiva no Placar**:
   - Soma total de gols (`reduce`), total de assistências e identificação do atleta premiado com `foi_mvp`.
4. **Interação com Contadores Táteis (`updateField`)**:
   - Ao tocar em `+` ou `-`, calcula o novo valor garantindo `val >= 0`.
   - Dispara `onUpdateScout(updated)`.
   - O componente raiz `src/App.tsx` atualiza o array de scouts e persiste no `localStorage` sob a chave `naprancheta_scout`.
5. **Alternância de Craque do Jogo (`toggleMvp`)**:
   - Inverte o booleano `foi_mvp` e dispara persistência imediata.

---

## 3. Fluxos Alternativos e Exceções

### 3.1 Proteção de Piso Zero
- Se `(currentScout[field] as number) + delta < 0`, o processamento é interrompido imediatamente sem disparar callbacks ou re-renderizações espúrias:
  ```typescript
  const val = (currentScout[field] as number) + delta;
  if (val < 0) return;
  ```

### 3.2 Indicação Visual de Scout Preenchido
- No carrossel horizontal de atletas, verifica-se:
  ```typescript
  const hasStats = scoutList.some(
    (s) => s.atleta_id === atleta.id && (s.gols > 0 || s.assistencias > 0 || s.foi_mvp)
  );
  ```
- Caso verdadeiro, exibe um ponto indicador circular âmbar (`bg-amber-400`) para alertar o operador de que o atleta já foi lançado.

---

## 4. Dependências

- `lucide-react`: `Trophy`, `Award`, `Plus`, `Minus`, `Check`, `Clock`, `ShieldCheck`, `Flame`, `Star`, `PackageCheck`.
- `src/types.ts`: `Evento`, `EventoScout`, `Atleta`, `EventoPresenca`.

---

## 5. Decisões de Design Identificadas

| Decisão | Evidência no Código | Confiança |
|---|---|:---:|
| Seletor horizontal deslizante com rolagem fluida e scrollbar oculta | `src/components/ScoutPosJogo.tsx:115` (`scrollbar-none overflow-x-auto`) | 🟢 |
| Botões de contadores com target de 36x36px (`w-9 h-9`) para touch na beira do campo | `src/components/ScoutPosJogo.tsx:194, 200, 216, 222, 238, 244, 260, 266` | 🟢 |
| Minutagem com passos de 5 minutos em vez de 1 minuto para rapidez operacional | `src/components/ScoutPosJogo.tsx:237-248` (`-5` e `+5`) | 🟢 |
| Badge do Craque (MVP) com realce dourado (`bg-amber-500 text-zinc-950 font-black`) | `src/components/ScoutPosJogo.tsx:174` | 🟢 |
| Banner fixo com protocolo ético de pós-jogo (roda de 3 min e uniformes desvirados) | `src/components/ScoutPosJogo.tsx:277-291` | 🟢 |

---

## 6. Estado Interno

```typescript
// Atleta em foco para inserção de estatísticas
const [selectedAtletaId, setSelectedAtletaId] = useState<string>(atletas[9]?.id || atletas[0]?.id);

// Flag de feedback de salvamento
const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
```

---

## 7. Observabilidade

- A persistência local em `localStorage` armazena o histórico sob a chave `naprancheta_scout`:
  ```json
  [
    {
      "id": "scout-atl-10",
      "evento_id": "ev-1",
      "atleta_id": "atl-10",
      "minutos_jogados": 45,
      "gols": 2,
      "assistencias": 1,
      "cartao_amarelo": 0,
      "cartao_vermelho": 0,
      "foi_mvp": true,
      "gols_sofridos": 0
    }
  ]
  ```

---

## 8. Riscos e Lacunas (🔴 / 🟡 / 🟢)

- 🟢 **CONFIRMADO (Regra Validada)**: O MVP é estritamente exclusivo por jogo. Na refatoração/evolução, a função `toggleMvp()` deve desmarcar automaticamente qualquer atleta com `foi_mvp === true` antes de aplicar ao atleta selecionado.
- 🟡 **INFERIDO**: Os campos `cartao_vermelho` e `gols_sofridos` existem no schema de dados de `EventoScout`, mas não contam com interface gráfica de entrada em `ScoutPosJogo.tsx`.
- 🟡 **INFERIDO**: Ausência de validação de coerência entre os gols lançados individualmente e o placar total de gols do jogo contra o adversário.

---

> **Fonte original:** `_reversa_sdd/almoxarifado-patrimonio/design.md`

# Design Técnico: Almoxarifado, Custódia de Malas e Patrimônio

> Nível de Documentação: **Detalhado**  
> Unit: `almoxarifado-patrimonio`  
> Componente Base: [`src/components/AlmoxarifadoView.tsx`](src/components/AlmoxarifadoView.tsx)

---

## 1. Interface e Contratos

### 1.1 Assinatura do Componente React

| Símbolo | Propriedade | Tipo | Obrigatório | Descrição |
|---|---|---|:---:|---|
| `AlmoxarifadoView` | `itens` | `PatrimonioItem[]` | Sim | Catálogo completo dos bens e materiais esportivos do clube. |
| `AlmoxarifadoView` | `evento` | `Evento` | Sim | Dados do evento associado à rodada. |

---

## 2. Fluxo Principal

1. **Apresentação Institucional e Custódia**:
   - Renderiza cabeçalho com ícone de caixa/patrimônio (`Package`) e indicação do custodiante designado.
2. **Exibição da Regra de Ouro do Vestiário**:
   - Bloco de alerta em tom púrpuro comunicando que o consumo social de bebidas e confraternização ("resenha") está restrito ao cumprimento das devoluções.
3. **Checklist Pós-Jogo de 3 Fases**:
   - Três elementos `<input type="checkbox">` encapsulados em labels táteis:
     - `uniformesLadoCorreto`: Conferência de 22 camisas dobradas/depositadas do lado correto.
     - `bolasRecolhidas`: Contagem do bolsão com 6 bolas oficiais.
     - `malaConferida`: Tranca da mala 1 e armazenamento no veículo oficial.
4. **Avaliação Booleana Reativa (`tudoConferido`)**:
   - Conjunção lógica instantânea:
     ```typescript
     const tudoConferido = malaConferida && uniformesLadoCorreto && bolasRecolhidas;
     ```
   - O indicador de rodapé do card alterna para:
     - `LIBERADA ✅` (verde esmeralda) se verdadeiro.
     - `BLOQUEADA (Aguardando malas) ⏳` (âmbar) se falso.
5. **Renderização do Catálogo de Patrimônio Ativo**:
   - Itera sobre o array `itens`, renderizando card individual com nome, contagem de disponibilidade (`quantidade_disponivel / quantidade_total`) e observações de estado físico.

---

## 3. Fluxos Alternativos e Exceções

### 3.1 Desmarcação de Item Já Conferido
- Se qualquer um dos três checkboxes for desmarcado pelo usuário após liberação, `tudoConferido` é reavaliado imediatamente para `false`, revertendo o indicador para o estado de bloqueio.

---

## 4. Dependências

- `lucide-react`: `Package`, `CheckCircle2`, `AlertTriangle`, `ShieldCheck`, `Shirt`, `Check`, `RefreshCw`.
- `src/types.ts`: `PatrimonioItem`, `Evento`.

---

## 5. Decisões de Design Identificadas

| Decisão | Evidência no Código | Confiança |
|---|---|:---:|
| Labels com preenchimento interno e hover suave para facilidade de clique no vestiário | `src/components/AlmoxarifadoView.tsx:60, 72, 84` (`p-2.5 rounded-lg hover:border-zinc-700`) | 🟢 |
| Avaliação booleana derivada sem efeitos colaterais assíncronos | `src/components/AlmoxarifadoView.tsx:15` (`const tudoConferido = ...`) | 🟢 |
| Cartões de inventário compactos com métrica fracionária de disponibilidade | `src/components/AlmoxarifadoView.tsx:114-124` | 🟢 |
| Identificação visual púrpura (`bg-purple-500/10 text-purple-400`) para a identidade do almoxarifado | `src/components/AlmoxarifadoView.tsx:23, 43` | 🟢 |

---

## 6. Estado Interno

```typescript
// Validação das camisas desviradas para lavanderia
const [uniformesLadoCorreto, setUniformesLadoCorreto] = useState<boolean>(false);

// Validação da contagem das 6 bolas de jogo
const [bolasRecolhidas, setBolasRecolhidas] = useState<boolean>(false);

// Validação do trancamento e guarda da mala oficial
const [malaConferida, setMalaConferida] = useState<boolean>(false);
```

---

## 7. Observabilidade e Persistência

- A conferência pós-jogo e a liberação da resenha são persistidas no backend Laravel via `POST /api/partidas/{id}/almoxarifado/fechar-malas` (`AlmoxarifadoController::fecharMalas` na tabela `conferencias_malas`, exigindo `auth:sanctum` + `role:almoxarifado,geral`) e lidas via `GET /api/partidas/{id}/almoxarifado` 🟢 CONFIRMADO.
- Na UI M3 (`AlmoxarifadoView.tsx`), há distinção explícita entre `"Checklist pronto (clique em Registrar)"` (local) e `"LIBERADA (Confirmada na API)"` (`resenha_liberada === true`), além de exibição dinâmica de `conferenciaInicial?.custodiante?.name` 🟢 CONFIRMADO.

---

## 8. Riscos e Lacunas (🟢 / 🟡)

- 🟢 **CONFIRMADO (Resolvido no Backend e M3)**: A persistência do checklist em `conferencias_malas`, a trava estrita com HTTP `422` no servidor e a exibição dinâmica do custodiante na UI estão implementadas.
- 🟡 **INFERIDO**: A UI utiliza checkboxes binários (`22` ou `0` camisas; `6` ou `0` bolas), não permitindo informar contagens parciais intermediárias pela tela (embora a API valide contagens inteiras).

---

> **Fonte original:** `_reversa_sdd/onboarding-elenco/design.md`

# Design Técnico: Self-Onboarding do Atleta

> Nível de Documentação: **Detalhado**  
> Unit: `onboarding-elenco`  
> Componente Base: [`src/components/SelfOnboardingModal.tsx`](src/components/SelfOnboardingModal.tsx)

---

## 1. Interface e Contratos

### 1.1 Assinatura do Componente React

| Símbolo | Propriedade | Tipo | Obrigatório | Descrição |
|---|---|---|:---:|---|
| `SelfOnboardingModal` | `isOpen` | `boolean` | Sim | Controla a renderização do modal sobre a tela. |
| `SelfOnboardingModal` | `onClose` | `() => void` | Sim | Callback para fechar a janela modal. |
| `SelfOnboardingModal` | `onAddAtleta` | `(novoAtleta: Atleta) => void` | Sim | Callback acionado ao submeter o formulário com o objeto do novo atleta. |

---

## 2. Fluxo Principal

1. **Abertura do Modal**:
   - Acionado via botão no componente `Header.tsx` ("Novo Atleta" / ícone `UserPlus`), alternando `isOnboardingOpen` para `true` em `App.tsx`.
2. **Preenchimento dos Campos de Entrada**:
   - O usuário insere nome completo (obrigatório), apelido de vestiário, telefone WhatsApp e número de camisa desejado (1 a 99).
3. **Seleção de Posições e Uniformes**:
   - Posição principal e secundária escolhidas a partir da lista fixa de 9 posições táticas.
   - Tamanhos de camisa e calção selecionados nos botões táteis (P, M, G, GG).
   - Tipo de vínculo com o clube: Mensalista Oficial ou Convidado da Rodada.
4. **Submissão do Formulário (`handleSubmit`)**:
   - Valida `nome.trim() !== ''`.
   - Constrói o objeto `Atleta` com ID temporal `atl-${Date.now()}` e timestamp de pontualidade `T-50 min (No Horário)`.
   - Invoca `onAddAtleta(novo)` e `onClose()`.
5. **Efeito Cascata no Estado Central (`App.tsx`)**:
   - Adiciona o atleta ao array `atletas` e salva em `naprancheta_atletas`.
   - Cria e anexa automaticamente um objeto `EventoPresenca` com `status: 'confirmado'` e salva em `naprancheta_presencas`.
   - Cria e anexa automaticamente um objeto `EventoColetaDia` com `pago: false` e valor da taxa do jogo, salvando em `naprancheta_coletas`.

---

## 3. Fluxos Alternativos e Exceções

### 3.1 Violação de Nome em Branco
- Se o campo nome for submetido vazio ou apenas com espaços:
  ```typescript
  if (!nome.trim()) {
    alert('Informe ao menos o nome do atleta.');
    return;
  }
  ```
- O formulário bloqueia a submissão e mantém o modal aberto com os demais campos intactos.

### 3.2 Cancelamento ou Fechamento
- O usuário pode fechar o modal a qualquer momento clicando no botão `X` do cabeçalho sem persistir alterações.

---

## 4. Dependências

- `lucide-react`: `X`, `UserPlus`, `Check`, `Shirt`, `Phone`, `User`, `Shield`.
- `src/types.ts`: `Atleta`, `TipoVinculo`, `NivelAcesso`, `EventoPresenca`, `EventoColetaDia`.

---

## 5. Decisões de Design Identificadas

| Decisão | Evidência no Código | Confiança |
|---|---|:---:|
| Modal com efeito blur de fundo escuro (`bg-black/80 backdrop-blur-sm`) | `src/components/SelfOnboardingModal.tsx:70` | 🟢 |
| Criação em cascata imediata de presença e cobrança para reduzir atrito no vestiário | `src/App.tsx:98-109` | 🟢 |
| Botões em grade para escolha rápida de tamanho (P, M, G, GG) sem menus dropdown | `src/components/SelfOnboardingModal.tsx:200-238` | 🟢 |
| Inserção padrão de pontualidade (`T-50 min (No Horário)`) habilitando o novato para a prancheta | `src/components/SelfOnboardingModal.tsx:62` | 🟢 |

---

## 6. Estado Interno

```typescript
const [nome, setNome] = useState<string>('');
const [apelido, setApelido] = useState<string>('');
const [telefone, setTelefone] = useState<string>('');
const [posicaoPrincipal, setPosicaoPrincipal] = useState<string>('MEI');
const [posicaoSecundaria, setPosicaoSecundaria] = useState<string>('VOL');
const [numeroCamisa, setNumeroCamisa] = useState<number | ''>('');
const [tamanhoCamisa, setTamanhoCamisa] = useState<string>('G');
const [tamanhoCalcao, setTamanhoCalcao] = useState<string>('G');
const [numeroCalcado, setNumeroCalcado] = useState<number | ''>(41);
const [tipoVinculo, setTipoVinculo] = useState<TipoVinculo>('mensalista');
```

---

## 7. Observabilidade e Persistência

- Quando conectado à API (`apiConnected === true`), `App.tsx::handleAddAtleta` persiste o novo atleta via `POST /api/atletas` (`AtletaController::store`) e confirma sua presença na partida via `POST /api/partidas/{id}/presencas` (`PresencaController::updatePresenca`) 🟢 CONFIRMADO.
- Em modo offline, os dados permanecem no estado otimista e em cache local do cliente (`naprancheta_atletas`, `naprancheta_presencas`, `naprancheta_coletas`) 🟢 CONFIRMADO.

---

## 8. Riscos e Lacunas (🟢 / 🟡)

- 🟢 **CONFIRMADO (Resolvido)**: Unicidade de `numero_camisa` por `time_id` validada no backend (`Rule::unique` em `AtletaController::store`), campo `numero_calcado` (`25..50`) suportado no modal/admin e siglas canônicas de posição (`GOL`, `ZAG`, `LD`, `LE`, `VOL`, `MEI`, `PD`, `PE`, `ATA`) alinhadas com `max:10`.
- 🟡 **INFERIDO**: Ausência de validação de máscara no campo de telefone WhatsApp; `handleAddAtleta` ainda não repassa `numero_calcado` na chamada pública `api.createAtleta` e não reconcilia o ID sintético `atl-*` com o UUID retornado pela API (`edge-cases.md#EC-OE-03` e `#EC-OE-05`).
- 🟡 **INFERIDO**: A pontualidade é atribuída compulsoriamente como `'T-50 min (No Horário)'` no modal, impedindo cadastrar um convidado que tenha chegado após T-35.

---

> **Fonte original:** `_reversa_sdd/autenticacao-rbac/design.md`

# Design — Autenticação & RBAC (`autenticacao-rbac`)

> Descreve COMO a unit implementa autenticação multi-provedor, emissão de tokens Sanctum e avaliação de papéis RBAC.

## Fluxo Principal

1. O usuário abre `LoginModal.tsx` e escolhe entre credenciais (`login` + `password`), botão Google GIS ou perfil de demonstração (`dev-login`) 🟢 CONFIRMADO (`LoginModal.tsx:1-90`).
2. O backend valida a credencial em `AuthController`, resolve ou provisiona o registro em `users` (carregando `atleta` via `with('atleta')`) e emite um `plainTextToken` Sanctum 🟢 CONFIRMADO (`AuthController.php:44-57, 158-164`).
3. Nas requisições autenticadas seguintes, `auth:sanctum` resolve `$request->user()` e o middleware `CheckRole` (`role:...`) verifica `$user->hasRole($roles)` 🟢 CONFIRMADO (`CheckRole.php:17-36`).
4. No frontend, `AuthContext` mantém `user` e `activeRole`; abas protegidas renderizam `AcessoRestrito.tsx` quando o papel ativo não atende ao módulo 🟢 CONFIRMADO (`AcessoRestrito.tsx:22-82`).

```mermaid
sequenceDiagram
    participant U as Usuário (SPA)
    participant API as AuthController
    participant G as Google TokenInfo
    participant DB as users / personal_access_tokens

    U->>API: POST /api/auth/google {credential}
    alt prefixo demo-google-token:
        API-->>API: Monta perfil simulado local
    else ID Token Google real
        API->>G: GET /tokeninfo?id_token=... (timeout 8s)
        G-->>API: 200 {sub, email, name, picture}
    end
    API->>DB: Busca por google_id/email ou cria User + vincula Atleta
    API->>DB: createToken('auth_token')
    API-->>U: 200 {token, user}
```

## Componentes e Responsabilidades

| Componente | Arquivo | Responsabilidade | Confiança |
|------------|---------|------------------|-----------|
| `AuthController` | `backend/app/Http/Controllers/Api/AuthController.php` | `login`, `loginGoogle`, `devLogin`, `me`, `logout` e `formatUserData` | 🟢 |
| `CheckRole` | `backend/app/Http/Middleware/CheckRole.php` | Guard de RBAC retornando `401` (sem usuário) ou `403` (papel inválido) | 🟢 |
| `User` | `backend/app/Models/User.php` | Accessor de papel canônico e `hasRole()` com hierarquia `root` / `geral` | 🟢 |
| `LoginModal` | `src/components/auth/LoginModal.tsx` | UI de login clássico, Google GIS e perfis demo | 🟢 |
| `AcessoRestrito` | `src/components/AcessoRestrito.tsx` | Tela de bloqueio RBAC com botão para login/troca de conta | 🟢 |

## Integrações e Dependências
- **Laravel Sanctum (`HasApiTokens`):** persistência de tokens pessoais em `personal_access_tokens` 🟢 CONFIRMADO (`User.php:10, 14`).
- **Google OAuth2 TokenInfo:** chamada síncrona `Http::timeout(8)->get('https://oauth2.googleapis.com/tokeninfo', ...)` 🟢 CONFIRMADO (`AuthController.php:85-87`).
- **Impersonation (`AdminController`):** rotas `/api/auth/impersonate` e `/api/auth/stop-impersonate` agrupadas sob `/api/auth` com `auth:sanctum` 🟢 CONFIRMADO (`backend/routes/api.php:35-36`).

---

> **Fonte original:** `_reversa_sdd/painel-admin-backoffice/design.md`

# Design — Painel Administrativo Backoffice (`painel-admin-backoffice`)

> Descreve COMO o backoffice ROOT estrutura seus endpoints, transações e interface isolada.

## Fluxo Principal

1. Na SPA, apenas usuários com papel `root` visualizam o acesso ao `AdminDashboard.tsx` (isolado em modo administrativo) 🟢 CONFIRMADO (`AdminDashboard.tsx`).
2. Cada aba do painel consome o grupo REST `/api/admin/*` autenticado com Bearer token Sanctum e protegido pelo middleware `role:root` 🟢 CONFIRMADO (`backend/routes/api.php:90-146`).
3. Operações sensíveis (exclusão de usuário, upsert de scout com exclusividade de MVP, impersonation) executam dentro de `DB::transaction` ou registram auditoria em `ImpersonationLog` 🟢 CONFIRMADO (`AdminController.php:140-145, 761-787, 861-867`).

```mermaid
flowchart LR
    U[Usuário ROOT] -->|Bearer Token| MW[auth:sanctum + role:root]
    MW -->|401/403 se inválido| ERR[Bloqueio]
    MW -->|OK| AC[AdminController]
    AC --> U1[Users / Atletas]
    AC --> U2[Partidas / Locais / Adversários]
    AC --> U3[Caixa / Patrimônio / Scouts]
    AC --> U4[Times / ImpersonationLog]
    MW -->|OK| ILC[InvestorLeadController::index]
```

## Componentes e Responsabilidades

| Componente | Arquivo | Responsabilidade | Confiança |
|------------|---------|------------------|-----------|
| `AdminController` | `backend/app/Http/Controllers/Api/AdminController.php` | 36 métodos de CRUD, ranking, listagem de times e impersonation | 🟢 |
| `InvestorLeadController` | `backend/app/Http/Controllers/Api/InvestorLeadController.php` | Listagem administrativa de leads captados na landing (`index`) | 🟢 |
| `AdminDashboard` | `src/components/admin/AdminDashboard.tsx` | Interface única com abas para os módulos do backoffice | 🟢 |

## Integrações e Dependências
- **Carbon:** cálculo de `horario_chegada_t70` e `horario_prelecao_t35` em `storePartida` (`AdminController.php:272-275`) 🟢 CONFIRMADO.
- **ImpersonationLog & Sanctum:** emissão de token `impersonate-{time_id}` com escopo `['*']` (`AdminController.php:861-870`) 🟢 CONFIRMADO.

---

> **Fonte original:** `_reversa_sdd/whitelabel-assinaturas/design.md`

# Design — Whitelabel & Assinaturas (`whitelabel-assinaturas`)

> Descreve COMO o fluxo multi-tenant, personalização visual e ciclo de faturamento operam entre SPA e Laravel 11.

## Fluxo Principal

1. O gestor cria sua agremiação em `ClubOnboardingModal.tsx` → `POST /api/onboarding`, recebendo `token` Sanctum e objeto `tenant` 🟢 CONFIRMADO (`OnboardingController.php:22-97`).
2. Na operação, a SPA consulta `GET /api/tenant/branding` para aplicar `cor_primaria`, `cor_secundaria`, `sigla` e `escudo_url`; o gestor pode editar via `TenantBrandingModal.tsx` → `PUT /api/tenant/branding` 🟢 CONFIRMADO (`TenantBrandingController.php:15-87`).
3. Para assinar ou fazer upgrade, `PlansCheckoutModal.tsx` lista `GET /api/planos` e solicita `POST /api/assinaturas/checkout`, exibindo PIX Copia e Cola e QR Code 🟢 CONFIRMADO (`BillingController.php:20-88`).
4. Quando o gateway envia `POST /api/webhooks/pagamentos`, `WebhookController::handle` valida idempotência em `webhook_events`, marca a fatura como `'paga'` e faz `updateOrCreate` na tabela `assinaturas` 🟢 CONFIRMADO (`WebhookController.php:22-115`).

```mermaid
sequenceDiagram
    participant G as Gestor (SPA)
    participant API as BillingController
    participant WH as WebhookController
    participant DB as faturas_cobranca / assinaturas

    G->>API: POST /api/assinaturas/checkout {plano_slug, ciclo}
    API->>DB: Cria FaturaCobranca (status: pendente)
    API-->>G: 200 {fatura_id, pix_copia_cola, pix_qrcode_url}
    WH->>DB: Verifica WebhookEvent(event_id)
    alt Já processado
        WH-->>WH: Retorna already_processed (200)
    else Inédito
        WH->>DB: Atualiza FaturaCobranca (paga) + Assinatura (ativa)
    end
```

## Componentes e Responsabilidades

| Componente | Arquivo | Responsabilidade | Confiança |
|------------|---------|------------------|-----------|
| `OnboardingController` | `backend/app/Http/Controllers/Api/OnboardingController.php` | Criação atômica de `Time` + `User` (`gestor`) + token | 🟢 |
| `TenantBrandingController` | `backend/app/Http/Controllers/Api/TenantBrandingController.php` | Leitura e atualização de identidade visual do tenant | 🟢 |
| `BillingController` | `backend/app/Http/Controllers/Api/BillingController.php` | Planos públicos, checkout PIX/cartão e status da assinatura | 🟢 |
| `WebhookController` | `backend/app/Http/Controllers/Api/WebhookController.php` | Processamento transacional e idempotente de pagamentos | 🟢 |
| Modais Whitelabel | `src/components/whitelabel/*.tsx` | UI de cadastro de clube, planos/checkout, branding e banner de impersonation | 🟢 |

---

> **Fonte original:** `_reversa_sdd/landing-investidores-pwa/design.md`

# Design — Landing Page, Investidores & PWA (`landing-investidores-pwa`)

> Descreve COMO a vitrine comercial, a persistência de leads e o Service Worker Workbox são estruturados.

## Fluxo Principal

1. O visitante acessa `/` e navega por `LandingPage.tsx` (Hero, Problem/Solution, Feature Showcase, Market Thesis, Business Model, ROI Calculator, Social Proof, Footer) 🟢 CONFIRMADO (`src/components/landing/`).
2. Ao submeter o `LandingLeadModal.tsx`, a SPA envia `POST /api/leads/investor`; o `InvestorLeadController::store` valida os dados, registra `origem = 'landing_page'` e retorna `201` 🟢 CONFIRMADO (`InvestorLeadController.php:15-48`).
3. Em paralelo, o plugin `VitePWA` gera o Service Worker Workbox (`registerType: 'prompt'`) e `usePwa` + `PwaPrompt.tsx` monitoram `isOnline`, `needRefresh` e eventos de instalação 🟢 CONFIRMADO (`vite.config.ts:12-96`, `PwaPrompt.tsx:10-90`).

```mermaid
flowchart TD
    V[Visitante / Investidor] --> LP[LandingPage.tsx]
    LP -->|Lead Modal| API["POST /api/leads/investor (throttle:10,1)"]
    API --> DB[(investor_leads)]
    LP -->|Acessar Demo| APP[SPA Operacional]
    APP --> SW[Service Worker Workbox]
    SW -->|Online| NET[API Laravel]
    SW -->|Offline / Timeout 3s| CACHE[api-partidas-cache]
```

## Componentes e Responsabilidades

| Componente | Arquivo | Responsabilidade | Confiança |
|------------|---------|------------------|-----------|
| `InvestorLeadController` | `backend/app/Http/Controllers/Api/InvestorLeadController.php` | `store` (público) e `index` (admin paginado) | 🟢 |
| `LandingPage` + seções | `src/components/landing/*.tsx` | Vitrine institucional, ROI e modal de lead | 🟢 |
| `PwaPrompt` | `src/components/PwaPrompt.tsx` | Barra offline/online, banner de instalação e toast de update SW | 🟢 |
| `VitePWA` | `vite.config.ts` | Manifest PWA e estratégias de cache Workbox | 🟢 |

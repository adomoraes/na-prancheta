# Matriz de Impacto entre Especificações (Spec Impact Matrix) — Na Prancheta

> Gerado pelo **Reversa Arquiteto** em 06/12/2026 (Re-extração pós-redesign M3)  
> Mapeia o acoplamento e propagação de impacto entre os 12 módulos funcionais do sistema

| Módulo Origem (Alterado) ↓ \ Impactado → | `protocolo-vestiario` | `confirmacao-presenca` | `prancheta-tatica` | `tesoureiro-vaquinha` | `scout-pos-jogo` | `almoxarifado-patrimonio` | `onboarding-elenco` | `autenticacao-rbac` | `painel-admin-backoffice` | `whitelabel-assinaturas` | `landing-investidores-pwa` | `design-system-m3` |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **`protocolo-vestiario`** | — | 🟡 Marco $T-35$ | 🔴 Trava $T-35$ | ⚪ | ⚪ | ⚪ | ⚪ | ⚪ | 🟡 Horários Partida | ⚪ | ⚪ | 🟡 Tokens `error`/`tertiary` |
| **`confirmacao-presenca`** | ⚪ | — | 🔴 Lista Elegíveis | 🔴 Base Rateio | 🟡 Atletas em Jogo | ⚪ | ⚪ | ⚪ | 🟡 Métricas Jogo | ⚪ | ⚪ | 🟡 `M3SegmentedButton` / `M3Chip` |
| **`prancheta-tatica`** | ⚪ | ⚪ | — | ⚪ | 🟡 Titulares/Minutos | ⚪ | ⚪ | ⚪ | ⚪ | ⚪ | ⚪ | 🟡 `M3Snackbar` |
| **`tesoureiro-vaquinha`** | ⚪ | ⚪ | ⚪ | — | ⚪ | ⚪ | ⚪ | ⚪ | 🔴 Saldo `CaixaMovimentacao` | ⚪ | ⚪ | 🟡 `M3Snackbar` / `M3Chip` |
| **`scout-pos-jogo`** | ⚪ | ⚪ | ⚪ | ⚪ | — | ⚪ | ⚪ | ⚪ | 🔴 Leaderboard & MVP | ⚪ | ⚪ | 🟡 `M3Button` / `M3Card` |
| **`almoxarifado-patrimonio`** | 🟡 Fardamento | 🟡 Uniforme Ficha | ⚪ | ⚪ | ⚪ | — | ⚪ | ⚪ | 🔴 CRUD Patrimônio | ⚪ | ⚪ | 🟡 `M3Card` / `M3Button` |
| **`onboarding-elenco`** | ⚪ | 🔴 Novo Confirmado | 🟡 Opções Banco | 🟡 Nova Cota | 🟡 Lista Atletas | 🟡 Tamanhos/Calçado | — | 🟡 Vínculo `user_id` | 🔴 CRUD Atletas | 🟡 Limite Plano | ⚪ | 🟡 Dialog M3 / FAB |
| **`autenticacao-rbac`** | ⚪ | 🔴 Guarda Mutação | 🔴 `role:tecnico` | 🔴 `role:financeiro` | 🔴 `role:tecnico` | 🔴 `role:almoxarifado` | 🔴 `auth:sanctum` | — | 🔴 `role:root` | 🔴 Sessão `gestor` | ⚪ | 🟡 `AcessoRestrito` / `Header` |
| **`painel-admin-backoffice`** | 🟡 Status Partida | 🟡 Locais/Adversários | ⚪ | 🟡 Lançamentos Caixa | 🔴 Edição Súmula | 🔴 Acervo Uniformes | 🔴 Status Atleta | 🔴 Reset Senha/Roles | — | 🔴 Personificação ROOT | 🟡 Triagem Leads | 🟡 Superfícies Tonais M3 |
| **`whitelabel-assinaturas`** | 🟡 Tema CSS | 🔴 Bloqueio `402` | 🔴 Bloqueio `402` | 🔴 Bloqueio `402` | 🔴 Bloqueio `402` | 🔴 Bloqueio `402` | 🔴 Escopo `time_id` | 🟡 Papel `gestor` | 🟡 Aba Clubes | — | 🔴 Modal Onboarding | 🔴 Override CSS Vars |
| **`landing-investidores-pwa`** | 🟡 Cache Offline | 🟡 Touch Targets | 🟡 Viewport 360px | 🟡 Bottom Nav | 🟡 Bottom Sheet | 🟡 Bottom Sheet | 🟡 Teclado Virtual | ⚪ | 🟡 Leads Admin | 🟡 CTA Criar Clube | — | 🔴 `ThemeContext` / `PwaPrompt` |
| **`design-system-m3`** | 🟡 `M3Card` / Tonal | 🔴 `M3SegmentedButton` | 🟡 `M3Snackbar` | 🟡 `M3Button`/`M3Chip` | 🟡 `M3Card` | 🟡 `M3Card`/`M3Button` | 🟡 M3 Dialog | 🟡 `M3Card` / `Header` | 🟡 Tokens `--md-sys-*` | 🟡 `ImpersonationBanner` | 🔴 `LandingNavbar` / `BottomSheet` | — |

**Legenda:** 🔴 Impacto Direto / Contrato Obrigatório | 🟡 Impacto Indireto / Visual ou Secundário | ⚪ Independente

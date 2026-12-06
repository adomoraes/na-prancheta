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


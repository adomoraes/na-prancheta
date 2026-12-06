# Design System Material Design 3, Contratos de Componentes & Tokens

> Contratos de interface TypeScript, tokens CSS públicos e chaves de armazenamento da unit `design-system-m3`.

## 1. Tokens CSS Públicos (`src/index.css`)

| Categoria | Tokens Principais | Dark Default | Light (`[data-theme="light"]`) | Confiança |
|---|---|---|---|---|
| Primary | `--md-sys-color-primary` / `--md-sys-color-on-primary` | `#78dcaa` / `#003823` | `#006c47` / `#ffffff` | 🟢 CONFIRMADO |
| Primary Container | `--md-sys-color-primary-container` / `--md-sys-color-on-primary-container` | `#005235` / `#94f9c5` | `#94f9c5` / `#002113` | 🟢 CONFIRMADO |
| Secondary / Container | `--md-sys-color-secondary` / `--md-sys-color-secondary-container` | `#b4ccb9` / `#364b3d` | `#4d6354` / `#d0e8d5` | 🟢 CONFIRMADO |
| Tertiary / Container | `--md-sys-color-tertiary` / `--md-sys-color-tertiary-container` | `#f3c476` / `#5f4100` | `#7d5700` / `#ffdea8` | 🟢 CONFIRMADO |
| Error / Container | `--md-sys-color-error` / `--md-sys-color-error-container` | `#ffb4ab` / `#93000a` | `#ba1a1a` / `#ffdad6` | 🟢 CONFIRMADO |
| Surface Hierarchy | `--md-sys-color-surface`, `surface-container-lowest` .. `highest` | `#0f1512`, `#0a0f0d` .. `#303633` | `#f5fbf5`, `#ffffff` .. `#dee4df` | 🟢 CONFIRMADO |
| Outlines & Inverse | `--md-sys-color-outline`, `outline-variant`, `inverse-surface`, `inverse-on-surface`, `inverse-primary` | `#89938c`, `#3f4943`, `#dee4df`, `#2c322e`, `#006c47` | `#707973`, `#bfc9c2`, `#2c322e`, `#ecf2ec`, `#78dcaa` | 🟢 CONFIRMADO |

---

## 2. Contratos de Componentes TypeScript (`src/components/ui/`, `navigation/`, `contexts/`)

| Símbolo | Props / Assinatura | Valores / Comportamento | Evidência | Confiança |
|---|---|---|---|---|
| `useTheme()` | `() => { theme: 'dark' \| 'light', toggleTheme: () => void, setTheme: (m) => void }` | Persiste em `naprancheta_m3_theme` | `ThemeContext.tsx:5-49` | 🟢 CONFIRMADO |
| `M3Button` | `variant?: 'filled' \| 'tonal' \| 'outlined' \| 'text' \| 'elevated'`, `size?: 'sm' \| 'md' \| 'lg'`, `icon?: ReactNode` | Pill `rounded-full`; disabled usa opacidade 12%/38% de `on-surface` | `M3Button.tsx:3-93` | 🟢 CONFIRMADO |
| `M3Card` | `variant?: 'elevated' \| 'filled' \| 'outlined'`, `interactive?: boolean` | `rounded-2xl`, elevação 1 ou borda `outline-variant` | `M3Card.tsx:3-51` | 🟢 CONFIRMADO |
| `M3Chip` | `selected?: boolean`, `icon?: ReactNode`, `variant?: 'filter' \| 'assist' \| 'suggestion'` | Altura `h-8`, `rounded-lg`, exibe `<Check />` quando `filter && selected` | `M3Chip.tsx:4-46` | 🟢 CONFIRMADO |
| `M3SegmentedButton<T>` | `options: SegmentedOption<T>[]`, `value: T`, `onChange: (value: T) => void` | Grupo `rounded-full`, cada segmento usa `min-h-[40px]` | `M3SegmentedButton.tsx:4-61` | 🟢 CONFIRMADO |
| `M3Snackbar` | `message: string \| null`, `actionLabel?: string`, `onAction?: () => void`, `onClose: () => void`, `durationMs?: number` | Auto-dismiss em `durationMs` (default `4000ms`) | `M3Snackbar.tsx:5-68` | 🟢 CONFIRMADO |
| `NavigationRail` | `activeTab: AppTab`, `onSelectTab`, `canAccessTab`, `onOpenOnboarding`, `confirmadosCount?`, `caixaPendente?` | Visível apenas `hidden md:flex`, largura `88px` | `NavigationRail.tsx:6-130` | 🟢 CONFIRMADO |


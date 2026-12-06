# Tasks — Design System Material Design 3 (`design-system-m3`)

> Tarefas implementadas no sistema atual (PR #27) com rastreabilidade direta ao código-fonte.

## Lista de Tarefas

- [x] **T-M3-01**: Definir tokens CSS Material Design 3 (Dark/Light), tipografia (`Outfit` + `Roboto`), state layers e foco acessível (`index.html`, `src/index.css`)
  - Critério de pronto: Todas as superfícies e papéis semânticos definidos via CSS custom properties para `:root` e `[data-theme="light"]`.
  - Confiança: 🟢 CONFIRMADO

- [x] **T-M3-02**: Implementar `ThemeProvider` e `useTheme` conectados ao bootstrap da aplicação (`src/contexts/ThemeContext.tsx`, `src/main.tsx`)
  - Critério de pronto: Alternância Dark/Light persistida em `naprancheta_m3_theme` com atualização de `data-theme` e `meta[name="theme-color"]`.
  - Confiança: 🟢 CONFIRMADO

- [x] **T-M3-03**: Criar primitivas canônicas M3 e atualizar `BottomSheet` (`src/components/ui/*.tsx`)
  - Critério de pronto: `M3Button`, `M3Card`, `M3Chip`, `M3SegmentedButton`, `M3Snackbar` e `BottomSheet` tipados e sem erros no `tsc --noEmit`.
  - Confiança: 🟢 CONFIRMADO

- [x] **T-M3-04**: Implementar shell de navegação M3 com `NavigationRail` (desktop), `MobileNavigation` (mobile) e Top App Bar (`Header.tsx`, `App.tsx`)
  - Critério de pronto: Rail `88px` com FAB `56x56dp` em `md:`+ e barra inferior `76px` com pílula `64x32dp` em `< md`.
  - Confiança: 🟢 CONFIRMADO

- [x] **T-M3-05**: Migrar módulos operacionais, modais Auth/Whitelabel, `AdminDashboard` e `LandingPage` para tokens M3 (`src/components/**`)
  - Critério de pronto: Build Vite + Workbox (`npm run build`) e detector `impeccable detect --json` aprovados sem erros.
  - Confiança: 🟢 CONFIRMADO


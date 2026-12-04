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


---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Surface Brief — Na Prancheta (Material Design 3 Redesign)

- **Mode:** Operate (App Operacional + Painel Admin ROOT) + Persuade (Landing Page)
- **Scope:** `src/index.css`, `index.html`, `src/components/ui/`, `src/components/navigation/`, `src/App.tsx`, `src/components/*.tsx`, `src/components/landing/*.tsx`, `src/components/admin/AdminDashboard.tsx`, `src/components/auth/`, `src/components/whitelabel/`

## Direction contract

THESIS: Substituir a estética escura genérica (`zinc-950` + bordas brilhantes) pela gramática tonal oficial do Material Design 3 (https://m3.material.io/), usando hierarquia de superfícies tonais (`surface` → `surface-container-highest`), papéis semânticos de cor (`primary`, `secondary`, `tertiary`, `error`), tipografia Roboto / Roboto Flex / Outfit ou Plus Jakarta Sans na escala M3 (`Display`, `Headline`, `Title`, `Body`, `Label`) e componentes canônicos M3 em todas as superfícies.

OWN-WORLD: Paleta M3 gerada a partir de verde-gramado (`#10B981` / tonalidade M3 `primary` `#78DCAA` no Dark, `#006C47` no Light), com superfícies tonais neutras levemente esverdeadas (`#0F1512` → `#29312D` no Dark; `#F5FBF5` → `#DFE5DF` no Light), `secondary` ardósia-campo, `tertiary` âmbar-vestiário para alertas T-35/PIX, e override dinâmico via CSS custom properties para branding whitelabel.

STORY: O atleta, técnico, tesoureiro ou roupeiro abre o app no vestiário ou campo, reconhece imediatamente sua posição via Navigation Rail (desktop) ou Navigation Bar com pílula `secondary-container` (mobile), executa o ritual da rodada (presença, corte T-35, 4-3-3, vaquinha PIX, Trava da Resenha, scout/MVP) com clareza tátil e feedback M3 (Snackbars, Segmented Buttons, Filter Chips, Dialogs).

FIRST VIEWPORT: No App Operacional, M3 Top App Bar (escudo/sigla whitelabel, seletor de partida, alternador Dark/Light M3, botão Login/Admin ROOT), M3 Navigation Rail lateral no desktop e Navigation Bar inferior no mobile, e área principal com card tonal de resumo da partida e o módulo ativo. Na Landing Page (`/`), Hero M3 Expressive com tipografia Display Large, tonal surface cards, calculadora de ROI com sliders M3 e CTA principal Filled Button.

FORM: Material Design 3 (https://m3.material.io/) — Design System pinned by user; seed:1ba3dd983f87b368.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

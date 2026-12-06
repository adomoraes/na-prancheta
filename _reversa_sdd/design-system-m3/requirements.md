# Design System Material Design 3 (`design-system-m3`)

> Especificação operacional da unit `design-system-m3` (`doc_level = detalhado`). Foca no QUE a camada visual, tokens tonais, alternância de tema e shell de navegação Material Design 3 fazem em todo o frontend.

## Visão Geral
Padroniza toda a interface do **Na Prancheta** (App Operacional, Painel Admin ROOT, modais Auth/Whitelabel e Landing Page) segundo a especificação oficial do **Material Design 3** (`https://m3.material.io/`), substituindo tokens estáticos `Zinc 950` por uma hierarquia tonal dinâmica com suporte a **M3 Dark** (padrão) e **M3 Light**, primitivas reutilizáveis e navegação adaptativa (`NavigationRail` no desktop e `MobileNavigation` + `BottomSheet` no mobile) 🟢 CONFIRMADO (`src/index.css`, `src/contexts/ThemeContext.tsx`, `DESIGN.md`).

## Responsabilidades
- Prover tokens CSS semânticos M3 (`primary`, `secondary`, `tertiary`, `error`, `surface` até `surface-container-highest`, `inverse-*`, formas, elevação e state layers) para temas Dark e Light 🟢 CONFIRMADO (`src/index.css:1-218`).
- Gerenciar e persistir a escolha de tema (`'dark' | 'light'`) via `ThemeProvider` / `useTheme`, atualizando `data-theme` no `<html>` e `<meta name="theme-color">` 🟢 CONFIRMADO (`src/contexts/ThemeContext.tsx:16-49`).
- Fornecer primitivas canônicas M3 (`M3Button`, `M3Card`, `M3Chip`, `M3SegmentedButton`, `M3Snackbar`, `BottomSheet`) 🟢 CONFIRMADO (`src/components/ui/*.tsx`).
- Prover navegação responsiva M3: `NavigationRail` lateral (`88px`, FAB `56x56dp`, pílula `56x32dp`) em `md:`+ e `MobileNavigation` (`76px`, pílula `64x32dp`) em `< md` 🟢 CONFIRMADO (`NavigationRail.tsx`, `MobileNavigation.tsx`).

## Regras de Negócio
- **RN-M3-01 (Dark Tonal como Padrão + Persistência):** Na ausência de preferência prévia em `localStorage` (`naprancheta_m3_theme`), o tema inicial é `'dark'` (`#0F1512`); a troca atualiza `data-theme` e `meta[name="theme-color"]` (`#0F1512` / `#F5FBF5`) 🟢 CONFIRMADO (`ThemeContext.tsx:18-41`).
- **RN-M3-02 (Tipografia M3 Canônica):** Títulos/Display usam `Outfit` (`.font-m3-display`) e corpo/rótulos usam `Roboto` carregadas via Google Fonts em `index.html` 🟢 CONFIRMADO (`index.html:21`, `src/index.css:101-102`).
- **RN-M3-03 (State Layers Universais):** Elementos interativos aplicam `.m3-state-layer` com overlay de `currentColor` a `8%` no hover e `12%` no press 🟢 CONFIRMADO (`src/index.css:195-218`).
- **RN-M3-04 (Preservação de RBAC na Navegação):** `NavigationRail` exibe cadeado (`Lock`) sobre destinos restritos e delega a guarda a `canAccessTab` em `App.tsx` 🟢 CONFIRMADO (`NavigationRail.tsx:37, 108-113`).

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|------------|-------------------|
| RF-M3-01 | Tokens de cor tonais Dark e Light (`--md-sys-color-*`) | Must | Alternar `data-theme` atualiza superfícies, textos e contêineres sem rebuild |
| RF-M3-02 | Alternador de tema persistente no `Header` e `LandingNavbar` | Must | Preferência salva em `naprancheta_m3_theme` e restaurada no reload |
| RF-M3-03 | `NavigationRail` desktop com FAB e pílula ativa | Must | Exibir 5 destinos + FAB de Self-Onboarding em `md:`+ |
| RF-M3-04 | Primitivas `M3Button`, `M3Card`, `M3Chip`, `M3SegmentedButton`, `M3Snackbar` e `BottomSheet` | Must | Componentes tipados cobrindo variantes M3 e feedback sem `alert()` |

## Requisitos Não Funcionais

| Tipo | Requisito inferido | Evidência no código | Confiança |
|------|--------------------|---------------------|-----------|
| Acessibilidade | Anel de foco `:focus-visible` (`2px solid var(--md-sys-color-primary)`, offset `2px`) | `src/index.css:130-133` | 🟢 |
| Responsividade | Breakpoint `md` (`768px`) comutando entre `MobileNavigation` e `NavigationRail` | `NavigationRail.tsx:46`, `MobileNavigation.tsx:59` | 🟢 |
| Usabilidade | Alvos `.touch-target` (`min-height: 48px`, `min-width: 48px`) e safe areas `pt-safe`/`pb-safe` | `src/index.css:154-169` | 🟢 |

## Critérios de Aceitação

```gherkin
Dado o usuário na página inicial ou app operacional
Quando clica no botão alternador de tema (Sol/Lua) no Header ou LandingNavbar
Então data-theme alterna entre "dark" e "light", a meta theme-color é atualizada e a escolha persiste em localStorage

Dado um dispositivo com largura >= 768px
Quando o usuário abre o App Operacional
Então o NavigationRail lateral com FAB e 5 destinos é exibido no lugar da MobileNavigation inferior
```

## Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|-----------|--------|---------------|
| Tokens M3 `--md-sys-color-*` e `ThemeContext` | Must | Fundação visual de todas as superfícies |
| `NavigationRail` + `MobileNavigation` + `BottomSheet` | Must | Estrutura de navegação dual mobile/desktop |
| Primitivas `M3Button`, `M3Card`, `M3Chip`, `M3SegmentedButton`, `M3Snackbar` | Must | Padronização dos módulos operacionais |

## Rastreabilidade de Código

| Arquivo | Função / Classe | Cobertura |
|---------|-----------------|-----------|
| `src/index.css` | CSS Custom Properties M3 (`:root`, `[data-theme="light"]`, `.m3-state-layer`) | 🟢 |
| `src/contexts/ThemeContext.tsx` | `ThemeProvider`, `useTheme` | 🟢 |
| `src/components/navigation/NavigationRail.tsx` | `NavigationRail` | 🟢 |
| `src/components/navigation/MobileNavigation.tsx` | `MobileNavigation` | 🟢 |
| `src/components/ui/M3Button.tsx` | `M3Button` | 🟢 |
| `src/components/ui/M3Card.tsx` | `M3Card` | 🟢 |
| `src/components/ui/M3Chip.tsx` | `M3Chip` | 🟢 |
| `src/components/ui/M3SegmentedButton.tsx` | `M3SegmentedButton` | 🟢 |
| `src/components/ui/M3Snackbar.tsx` | `M3Snackbar` | 🟢 |
| `src/components/ui/BottomSheet.tsx` | `BottomSheet` | 🟢 |


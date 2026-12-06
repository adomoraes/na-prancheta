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


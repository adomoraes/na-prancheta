# Fluxograma de Módulo — Design System Material Design 3 (`design-system-m3`)

> Módulo: `design-system-m3`  
> Lógica: Resolução de tema Dark/Light M3 e shell de navegação responsivo (`NavigationRail` vs `MobileNavigation`)

```mermaid
flowchart TD
    Boot([Bootstrap src/main.tsx]) --> TP[ThemeProvider lê localStorage: naprancheta_m3_theme]
    TP -->|"'light' ou 'dark'"| Attr["Aplica data-theme em document.documentElement"]
    TP -->|Vazio / Erro storage| Default["Usa padrão 'dark'"] --> Attr
    Attr --> Meta["Atualiza meta[name='theme-color'] (#0F1512 / #F5FBF5)"]
    Meta --> App[App.tsx renderiza Shell M3]
    App --> TopBar["Header.tsx (M3 Top App Bar + Toggle Sun/Moon)"]
    App --> VP{Viewport >= 768px?}
    VP -- Sim --> Rail["NavigationRail.tsx (88px + FAB 56x56dp + pílula 56x32dp)"]
    VP -- Não --> NavBar["MobileNavigation.tsx (76px + pílula 64x32dp) + BottomSheet.tsx"]
```


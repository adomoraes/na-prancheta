# Fluxograma — Módulo `landing-investidores-pwa`

> Vitrine Institucional, Calculadora de ROI, Captação de Leads, Instalação PWA e Navegação Mobile-First

```mermaid
flowchart TD
    Entry(["Acesso à URL raiz do Na Prancheta"]) --> CheckViewMode{"viewMode ('landing' vs 'app')"}
    CheckViewMode -- "'landing'" --> RenderLanding["Exibe LandingPage (Hero, Tese, Calculadora ROI, Planos)"]
    RenderLanding --> ActionChoice{"Ação do visitante"}
    ActionChoice -- "Criar Meu Clube (14 dias grátis)" --> OpenClubOnboarding["Abre ClubOnboardingModal.tsx"]
    ActionChoice -- "Quero Investir / Parceria" --> OpenLeadModal["Abre LandingLeadModal.tsx -> POST /api/leads/investor (throttle:10,1)"]
    ActionChoice -- "Entrar no App" --> SwitchToApp["Muda viewMode para 'app'"]

    CheckViewMode -- "'app'" --> SwitchToApp
    SwitchToApp --> CheckViewport{"Viewport < 768px?"}
    CheckViewport -- "Sim (Mobile-First)" --> RenderMobileNav["Exibe MobileNavigation fixa (5 abas) + BottomSheet na aba 'Mais'"]
    CheckViewport -- "Não (Desktop)" --> RenderDesktopNav["Exibe barra de abas superior no Header"]
    RenderMobileNav --> KeyboardWatch["Monitora window.visualViewport: aplica .keyboard-open se teclado > 120px"]
    KeyboardWatch --> PwaWatch(["Hook usePwa gerencia Service Worker Workbox, cache offline e PwaPrompt"])
```


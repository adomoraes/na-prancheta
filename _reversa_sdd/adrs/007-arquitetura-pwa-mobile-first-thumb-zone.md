# ADR-007: Adoção de PWA Instalável e Ergonomia 100% Mobile-First na Thumb Zone

> Status: **Aprovado / Implementado** 🟢 CONFIRMADO  
> Data: 05/11/2026 (extraído retroativamente dos PRs #1, #16 e #18)  
> Contexto: Experiência de Uso à Beira do Campo sob Sol, Pressa e Conectividade Instável

---

## Contexto

Mais de 90% dos acessos de atletas e comissão técnica ocorrem em smartphones à beira do gramado ou dentro do vestiário, muitas vezes usando apenas o polegar com uma mão ocupada e sob rede 3G/4G intermitente. Menus superiores de desktop, tabelas largas, recargas abruptas de Service Worker e barras inferiores sobrepostas ao teclado virtual prejudicavam a operação rápida em dia de jogo.

## Decisão

1. **Infraestrutura PWA (`vite-plugin-pwa` + `workbox-window`)**: Manifesto `standalone` em português, ícones maskable, precaching de assets estáticos, runtime caching de fontes e prompt controlado de atualização (`registerType: 'prompt'` com `PwaPrompt.tsx`), além de detecção ativa de estado `online`/`offline`.
2. **Navegação Mobile-First (`MobileNavigation.tsx` & `BottomSheet.tsx`)**: Em viewports `< 768px`, substituir abas superiores por uma Bottom Navigation Bar fixa de 5 destinos (`Vestiário`, `Presença`, `Tática`, `Caixa`, `Mais`) respeitando `env(safe-area-inset-bottom)`, abrindo recursos secundários em gaveta inferior deslizável.
3. **Ergonomia Tátil e Teclado Virtual**: Garantir alvos mínimos de $48\times 48\text{px}$ (`.touch-target`), campo 4-3-3 fluido sem scroll horizontal a partir de 360px e listener em `window.visualViewport` que aplica `.keyboard-open` (ocultando a Bottom Bar quando o teclado encolhe o viewport em $> 120\text{px}$).

## Alternativas Consideradas

1. **Aplicativo Nativo React Native / Flutter**:
   - *Prós*: Acesso irrestrito a APIs nativas e lojas Apple/Google.
   - *Contras*: Fricção altíssima de download em lojas para atletas convidados da rodada que só clicam no link do WhatsApp para confirmar presença.
2. **Auto-update silencioso do Service Worker (`autoUpdate`)**:
   - *Prós*: Usuário sempre recebe o bundle novo imediatamente.
   - *Contras*: Risco de recarregar a página no meio da escalação tática na preleção ($T-35$), perdendo estado em edição.

## Consequências

- **Positivas**:
  - Zero fricção via URL compartilhada no WhatsApp combinada com instalação opcional na tela inicial.
  - Operação fluida com uma única mão na *Thumb Zone* e proteção contra sobreposição do teclado virtual.
- **Negativas / Trade-offs**:
  - Manutenção dupla de componentes de navegação (barra superior em desktop `>= 768px` e barra inferior + Bottom Sheet em mobile `< 768px`).


# Design System Material Design 3, Casos Extremos (Edge Cases)

> Casos de borda, regressões identificadas na re-extração e interações com whitelabel/mobile (`doc_level = detalhado`).

## Matriz de Casos Extremos

| ID | Cenário Extremo | Entrada / Condição | Comportamento Atual no Código | Evidência | Confiança |
|---|---|---|---|---|---|
| EC-M3-01 | **Regressão de Touch Target em `M3SegmentedButton` (RN-04)** | Botões "Vou", "Não Vou", "Dúvida" em `MatchCardConfirmacao.tsx` em viewport mobile | `M3SegmentedButton` aplica `min-h-[40px]` sem propagar `.touch-target` (`>= 48px`), reduzindo a área vertical abaixo do mínimo de `48px` exigido pela RN-04 e monitorado em `011-refatoracao-mobile-first#W005` | `M3SegmentedButton.tsx:46`, `MatchCardConfirmacao.tsx:194-205` | 🟢 CONFIRMADO |
| EC-M3-02 | **Rótulo "Vitrine" oculto no `Header` em viewports `< 768px`** | Usuário mobile no App Operacional deseja retornar à Landing Page | `Header.tsx:278` usa `<span className="hidden md:inline">Vitrine</span>`, exibindo apenas o ícone `<Sparkles />` sem rótulo textual em smartphones | `Header.tsx:270-280` | 🟢 CONFIRMADO |
| EC-M3-03 | **`localStorage` indisponível (navegação privada restrita)** | `localStorage.getItem` / `setItem` lança exceção | `ThemeContext.tsx:20-34` captura o erro em `try/catch` e mantém o estado em memória com padrão `'dark'` sem quebrar a renderização | `ThemeContext.tsx:18-35` | 🟢 CONFIRMADO |
| EC-M3-04 | **Saturação de cor whitelabel vs contraste M3** | Clube cadastra `cor_primaria` muito clara ou muito escura no tema ativo | `Header.tsx:101-125` injeta `${tenant.cor_primaria}22` no container do escudo e `whitelabelService.ts` injeta `--club-primary` no `:root`; não há recálculo automático de paleta tonal HCT para garantir contraste 4.5:1 nos dois temas | `Header.tsx:101-125`, `whitelabelService.ts` | 🟡 INFERIDO |
| EC-M3-05 | **Mistura de classes utilitárias residuais na `LandingPage` em M3 Light** | Alternância para `data-theme="light"` na vitrine comercial | Embora `bg-[var(--md-sys-color-surface)]` e `text-[var(--md-sys-color-on-surface)]` tenham sido aplicados, alguns elementos decorativos nas seções de landing ainda usam cores fixas (`text-white` / `emerald-400`) desenhadas originalmente para contraste escuro | `LandingNavbar.tsx:58, 79`, `src/components/landing/*.tsx` | 🟢 CONFIRMADO |

---

## Recomendações Prioritárias
- **EC-M3-01 (Alta / Regressão RN-04):** Alterar `M3SegmentedButton.tsx:46` ou passar `touch-target` / `min-h-[48px]` nos botões de presença de `MatchCardConfirmacao.tsx` para restaurar conformidade integral com a RN-04 (`>= 48px`) 🟢 CONFIRMADO.
- **EC-M3-02 (Média / UX Mobile):** Restaurar rótulo curto visível (`Vitrine`) em telas `< md` no `Header.tsx` para eliminar ambiguidade do ícone isolado 🟢 CONFIRMADO.


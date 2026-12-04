# Adendo: Fluxo de Whitelabel com Onboarding, Autenticação, Planos e Pagamentos

> Feature: `012-whitelabel-onboarding-planos`  
> Data: 2026-11-05  
> Cenário: legado  

---

## Vigência

Vigente desde 2026-11-05.

---

Superado pela re-extração de 2026-12-03.
## Resumo da entrega

Introdução do modelo multi-tenant e whitelabel na plataforma Na Prancheta, permitindo o auto-cadastro guiado de múltiplas agremiações esportivas com período de avaliação gratuita (trial) de 14 dias sem exigência prévia de cartão de crédito, personalização dinâmica de identidade visual (escudo oficial, sigla e cores primária/secundária injetadas via CSS variables no `:root`), segregação de acesso para o perfil de Administrador da Agremiação (`gestor`), catálogo e contratação de planos recorrentes (`Amador`, `Campeão` e `Liga`) com checkout PIX Copia-e-Cola e conciliação via webhook idempotente, além de suporte técnico por personificação auditada para operadores globais `ROOT`. Foram concluídas **21 de 21 ações** planejadas em `actions.md` (registradas em `progress.jsonl`), mantendo 100% de compatibilidade com o clube fundador legado e com as rotas públicas de fichas de partida.

---

## Impacto por artefato da extração

| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| `_reversa_sdd/architecture.md` | `#1-visão-geral-da-arquitetura` | `regra-alterada` | A plataforma passa a operar em arquitetura multi-tenant com URL unificada e resolução dinâmica da agremiação a partir do contexto da sessão autenticada, ver `legacy-impact.md` da feature. |
| `_reversa_sdd/architecture.md` | `#21-padrão-single-page-application-spa-reativa` | `componente-novo` | Adição do serviço `src/services/whitelabelService.ts` e dos componentes `ClubOnboardingModal.tsx`, `TenantBrandingModal.tsx`, `PlansCheckoutModal.tsx` e `ImpersonationBanner.tsx`, integrados a `App.tsx`, `Header.tsx` e `AdminDashboard.tsx`, ver `legacy-impact.md` da feature. |
| `_reversa_sdd/architecture.md` | `#23-estilização-e-design-system-moderno` | `regra-nova` | O tema visual passa a hidratar dinamicamente o escudo e as variáveis CSS de cores (`cor_primaria`, `cor_secundaria`) da agremiação ativa, mantendo o tema padrão como fallback, ver `legacy-impact.md` da feature. |
| `_reversa_sdd/architecture.md` | `#3-mapa-de-integrações-externas` | `delta-de-contrato-externo` | Exposição das rotas REST de onboarding (`/api/onboarding`), branding (`/api/tenant/branding`), planos e checkout PIX (`/api/planos`, `/api/assinaturas/checkout`), webhook idempotente de pagamentos (`/api/webhooks/pagamentos`) e personificação ROOT (`/api/auth/impersonate`, `/api/auth/stop-impersonate`), ver `legacy-impact.md` da feature. |
| `_reversa_sdd/architecture.md` | `#4-dívidas-técnicas-e-riscos-arquiteturais` | `regra-nova` | Isolamento multi-tenant imposto pelo middleware `EnsureTenantContext` por `time_id` e bloqueio de mutações operacionais em clubes com assinatura suspensa, ver `legacy-impact.md` da feature. |
| `_reversa_sdd/domain.md` | `#22-regras-financeiras-e-rateio` | `regra-nova` | Inclusão das regras de monetização SaaS de agremiações (`RN-03WL` e `RN-04WL`): planos Amador, Campeão e Liga, trial de 14 dias, carência de 5 dias e ativação via webhook idempotente, ver `legacy-impact.md` da feature. |
| `_reversa_sdd/permissions.md` | `#1-descrição-dos-perfis-de-acesso-nivelacesso` | `regra-alterada` | Adição do papel `gestor` em `NivelAcesso` para administração local da agremiação (`RN-05WL`) e suporte à personificação temporária auditada pelo superusuário `ROOT` (`RN-07WL`), ver `legacy-impact.md` da feature. |
| `_reversa_sdd/erd-complete.md` | `#diagrama-entidade-relacionamento-completo-erd--na-prancheta` | `delta-de-dados` | Extensão não-destrutiva das tabelas `times` (`sigla`, `escudo_url`, `cor_primaria`, `cor_secundaria`, `modalidade`, `status`, `trial_ends_at`, `plano_id`) e `users` (`time_id`), e criação das tabelas `planos`, `assinaturas`, `faturas_cobranca`, `webhook_events` e `impersonation_logs`, ver `legacy-impact.md` da feature. |

---

## Regras sob vigilância

Watch items monitorados: `W001`, `W002`, `W003`, `W004`, `W005`, `W006` (isolamento entre clubes, preservação do clube fundador legado, rotas públicas de partidas, idempotência de webhook, segurança de personificação ROOT e build frontend).

Apontador para a definição completa: [`_reversa_forward/012-whitelabel-onboarding-planos/regression-watch.md`](file:///home/eduardo-moraes/Projects/na-prancheta/_reversa_forward/012-whitelabel-onboarding-planos/regression-watch.md).

---

## Fontes

- `_reversa_forward/012-whitelabel-onboarding-planos/legacy-impact.md`
- `_reversa_forward/012-whitelabel-onboarding-planos/regression-watch.md`
- `_reversa_forward/012-whitelabel-onboarding-planos/requirements.md`
- `_reversa_forward/012-whitelabel-onboarding-planos/actions.md`
- `_reversa_forward/012-whitelabel-onboarding-planos/progress.jsonl`


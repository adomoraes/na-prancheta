# ADR-008: Arquitetura SaaS Multi-Tenant (Whitelabel) em URL Única com Billing PIX e Webhooks Idempotentes

> Status: **Aprovado / Implementado** 🟢 CONFIRMADO  
> Data: 05/11/2026 (extraído retroativamente do PR #20 — Feature 012)  
> Contexto: Escalabilidade Comercial do Na Prancheta para Múltiplas Agremiações

---

## Contexto

O sistema precisava evoluir do atendimento a um único time fundador para um produto SaaS comercializável para centenas de clubes amadores, ligas e arenas, oferecendo identidade visual própria (escudo e cores do clube), período de teste gratuito sem barreira de entrada, cobrança recorrente via PIX/Cartão e suporte técnico centralizado pela equipe da plataforma.

## Decisão

1. **Multi-Tenancy em Banco Compartilhado com Escopo por `time_id`**: Isolamento lógico na coluna `time_id` mediado pelo middleware `EnsureTenantContext`, com resolução dinâmica a partir do usuário autenticado em **URL unificada** (sem exigir provisionamento DNS de subdomínios por clube).
2. **Theming Dinâmico via CSS Variables**: Hidratação de `TenantBranding` no carregamento da sessão aplicando `--club-primary` e `--club-secondary` no `:root` do DOM.
3. **Trial de 14 Dias sem Cartão e Bloqueio Suave (`HTTP 402`)**: Auto-cadastro em `/api/onboarding` ativa 14 dias no Plano Campeão; após vencimento sem assinatura ativa, leituras continuam disponíveis mas mutações operacionais retornam `402 Payment Required` direcionando ao checkout.
4. **Conciliação Assíncrona Idempotente (`webhook_events`)** e **Personificação Auditada (`impersonation_logs`)**: Controle de chave única `event_id` para evitar dupla renovação financeira e registro rastreável de sessões de suporte `ROOT`.

## Alternativas Consideradas

1. **Banco de Dados Separado por Clube (Database-per-Tenant) + Subdomínios (`clube.naprancheta.com.br`)**:
   - *Prós*: Isolamento físico absoluto entre clubes.
   - *Contras*: Complexidade operacional desproporcional de certificados TLS curinga, migrações multiplicadas por centenas de bancos e maior custo de infraestrutura para tickets médios de futebol amador.
2. **Exigência de Cartão de Crédito no Onboarding**:
   - *Prós*: Maior taxa de conversão automática pós-trial.
   - *Contras*: No mercado brasileiro de futebol amador, o PIX é o meio dominante dos tesoureiros de times e exigir cartão reduz drasticamente o cadastro inicial.

## Consequências

- **Positivas**:
  - Onboarding instantâneo em menos de 1 minuto com identidade visual própria do clube.
  - Clube fundador legado preservado sem regressão (`PlanosSeeder` garante status ativo permanente).
- **Negativas / Trade-offs**:
  - Exige disciplina rigorosa de filtro `where('time_id', ...)` em todas as novas queries e relatórios futuros.


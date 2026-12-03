# ADR-006: Migração para Backend Centralizado Laravel 11 com Sanctum, Google GIS e RBAC Estrito

> Status: **Aprovado / Implementado** 🟢 CONFIRMADO  
> Data: 05/11/2026 (extraído retroativamente dos PRs #2 a #15)  
> Contexto: Evolução de PoC Local-First para Plataforma Sincronizada Multi-Dispositivo

---

## Contexto

Na versão inicial (ADR-001), todos os dados ficavam restritos ao `window.localStorage` de um único aparelho, e a troca de perfil no cabeçalho era meramente visual (client-side trust). Para operar partidas reais onde atletas confirmam presença de seus próprios celulares, o técnico escala na prancheta, o tesoureiro dá baixa no PIX e a diretoria administra o histórico, tornou-se indispensável uma API centralizada com persistência transacional e controle real de permissões.

## Decisão

Adotar **Laravel 11 (PHP 8.2+)** como backend REST API oficial (`backend/`), utilizando:
1. **Laravel Sanctum 4** para emissão de Bearer Tokens stateless compatíveis com SPA/PWA.
2. **Autenticação Híbrida (`AuthController`)**: login tradicional (e-mail ou telefone + senha) e login social em 1 clique com **Google Identity Services (`id_token`)** validado junto a `oauth2.googleapis.com/tokeninfo`.
3. **Middleware `CheckRole` (`role:...`)** impondo RBAC estrito no servidor (`root`, `gestor`, `geral`, `tecnico`, `financeiro`, `almoxarifado`, `atleta`), mantendo `GET /api/partidas/{id}` público para preservar o compartilhamento sem fricção via links no WhatsApp.
4. **Dedoc Scramble** para geração automática de documentação OpenAPI 3.1.0 (`/docs/api`).

## Alternativas Consideradas

1. **Backend Node.js / Express + Prisma**:
   - *Prós*: Mesma linguagem TypeScript do frontend (`express` já constava no `package.json` inicial).
   - *Contras*: Menor produtividade out-of-the-box para autenticação, migrations, seeders ricos, rate limiting, validação declarativa e suíte integrada de testes de integração (`RefreshDatabase`).
2. **BaaS (Supabase / Firebase)**:
   - *Prós*: Setup rápido de banco e autenticação social.
   - *Contras*: Regras complexas de domínio (trava $T-35$, quádrupla conferência de malas, rateio em centavos com excedente no caixa e webhooks idempotentes) ficariam fragmentadas em triggers SQL ou Edge Functions difíceis de testar localmente.

## Consequências

- **Positivas**:
  - Sincronização transacional real (`DB::transaction`) entre atletas, comissão técnica, tesoureiro e almoxarifado.
  - Preservação do fallback em `localStorage` no frontend (`App.tsx`) quando o backend está offline.
  - Cobertura automatizada robusta com 82 testes e 425 asserções no PHPUnit 11.
- **Negativas / Trade-offs**:
  - Operação e deploy passam a envolver dois runtimes (Frontend estático/Nginx + Backend PHP-FPM/Nginx + Banco Relacional).


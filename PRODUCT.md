# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Atletas (Elenco):** Jogadores de futebol amador que confirmam presença no jogo, acompanham horários de vestiário, pagam cota de arbitragem via PIX e consultam escalação e estatísticas (geralmente no celular, inclusive em campos/vestiários com sinal instável).
- **Comissão Técnica (`tecnico`):** Treinadores e auxiliares que montam a escalação 4-3-3, aplicam o corte disciplinar de atraso (T-35), registram scouts pós-jogo e elegem o MVP da partida.
- **Tesoureiro do Dia (`financeiro`):** Responsável pelo rateio da taxa de arbitragem, cobrança via PIX/WhatsApp e encerramento com crédito no Caixa Geral.
- **Almoxarifado (`almoxarifado`):** Roupeiro/custodiante responsável pelo inventário de materiais e pela tríplice conferência de fechamento de malas (Trava da Resenha).
- **Gestão Geral / Gestor de Agremiação (`geral`, `gestor`):** Diretoria operacional do dia de jogo e gestores de clubes whitelabel (assinatura e branding).
- **Superusuário ROOT (`root`):** Administração master multi-tenant (CRUD de usuários, atletas, partidas, locais, adversários, caixa, patrimônio, scouts, leads e suporte via impersonation).
- **Visitantes & Investidores:** Convidados que acessam a ficha pública da partida (WhatsApp) e investidores/parceiros na Landing Page.

## Product Purpose
Digitalizar e dar governança aos rituais reais do futebol amador brasileiro — do pré-jogo no vestiário à resenha pós-jogo — conectando presença, disciplina, tática, finanças e patrimônio em uma SPA PWA conectada à API Laravel 11.

## Positioning
Única plataforma de gestão esportiva amadora desenhada em torno dos rituais reais de vestiário: régua horária T-50/T-35/T-25 com corte disciplinar automático para o banco de reservas, teto regulamentar de 14 confirmados com lista de espera, rateio PIX restrito aos confirmados e "Trava da Resenha" vinculada à tríplice conferência de materiais.

## Operating Context
- Uso predominante mobile-first em vestiários e campos amadores com conectividade intermitente (PWA instalável com cache offline Workbox).
- Compartilhamento frequente de links públicos de partida e resumos formatados via WhatsApp.
- Autenticação via credenciais (e-mail/telefone + senha), Google Identity Services (GIS) e troca rápida de perfis em desenvolvimento, com RBAC estrito no backend Laravel Sanctum.
- Multi-tenancy whitelabel com branding por agremiação (`sigla`, `escudo_url`, `cor_primaria`, `cor_secundaria`) e assinaturas com checkout PIX.

## Capabilities and Constraints
- Preservar integralmente todos os contratos REST da API Laravel 11 (`backend/routes/api.php` e `_reversa_sdd/openapi/na-prancheta-api.yaml`) e regras de negócio documentadas em `_reversa_sdd/`.
- Superfícies em escopo: App Operacional do Dia de Jogo (Vestiário, Presença, Prancheta 4-3-3, Vaquinha PIX, Almoxarifado, Scout/MVP, Self-Onboarding, Whitelabel/Assinaturas), Painel Admin ROOT (`/api/admin/*`) e Landing Page Comercial (`/`).
- Resiliência offline para leitura de dados da partida via Service Worker (`vite-plugin-pwa`).

## Brand Commitments
- **Nome:** Na Prancheta — Gestão Esportiva & Vestiário Amador.
- **Referência de Design System vinculante (definida pelo usuário):** Redesign completo do frontend seguindo a documentação oficial do **Material Design 3** (`https://m3.material.io/`).

## Evidence on Hand
- Repositório full-stack funcional: SPA React 19 + Vite 6 + Tailwind CSS v4 (`src/`) e API Laravel 11 + Sanctum (`backend/`).
- Especificações SDD completas em `_reversa_sdd/` (11 units funcionais + OpenAPI).
- Documentação comercial e regras em `README.md`.

## Product Principles
- **Fidelidade aos rituais do vestiário:** Nenhuma regra disciplinar, financeira ou de custódia (T-35, teto de 14, Trava da Resenha, MVP único) pode ser relaxada pela interface.
- **Governança visível por papel:** Cada usuário vê e opera exatamente o que seu papel RBAC permite, com feedback claro quando uma ação é restrita.
- **Prontidão de campo (Mobile & Offline-first):** Fluxos críticos devem ser operáveis com uma mão em telas pequenas e resilientes a quedas de sinal.
- **Preservação de contratos de API:** O redesign de UI consome os endpoints existentes da API Laravel sem exigir quebra de contrato.

## Accessibility & Inclusion
- Suporte a operação em campo/vestiário sob iluminação variável, alvos de toque adequados para uso mobile com uma mão e conformidade com os padrões de acessibilidade do Material Design 3 (contraste, estados de foco, rótulos semânticos).


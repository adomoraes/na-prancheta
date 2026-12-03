# Matriz de Impacto entre Especificações (Spec Impact Matrix) — Na Prancheta

> Gerado pelo **Reversa Arquiteto** em 05/11/2026  
> Mapeia o acoplamento e propagação de impacto entre os 11 módulos funcionais do sistema

| Módulo Origem (Alterado) ↓ \ Impactado → | `protocolo-vestiario` | `confirmacao-presenca` | `prancheta-tatica` | `tesoureiro-vaquinha` | `scout-pos-jogo` | `almoxarifado-patrimonio` | `onboarding-elenco` | `autenticacao-rbac` | `painel-admin-backoffice` | `whitelabel-assinaturas` | `landing-investidores-pwa` |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **`protocolo-vestiario`** | — | 🟡 Marco $T-35$ | 🔴 Trava $T-35$ | ⚪ | ⚪ | ⚪ | ⚪ | ⚪ | 🟡 Horários Partida | ⚪ | ⚪ |
| **`confirmacao-presenca`** | ⚪ | — | 🔴 Lista Elegíveis | 🔴 Base Rateio | 🟡 Atletas em Jogo | ⚪ | ⚪ | ⚪ | 🟡 Métricas Jogo | ⚪ | ⚪ |
| **`prancheta-tatica`** | ⚪ | ⚪ | — | ⚪ | 🟡 Titulares/Minutos | ⚪ | ⚪ | ⚪ | ⚪ | ⚪ | ⚪ |
| **`tesoureiro-vaquinha`** | ⚪ | ⚪ | ⚪ | — | ⚪ | ⚪ | ⚪ | ⚪ | 🔴 Saldo `CaixaMovimentacao` | ⚪ | ⚪ |
| **`scout-pos-jogo`** | ⚪ | ⚪ | ⚪ | ⚪ | — | ⚪ | ⚪ | ⚪ | 🔴 Leaderboard & MVP | ⚪ | ⚪ |
| **`almoxarifado-patrimonio`** | 🟡 Fardamento | 🟡 Uniforme Ficha | ⚪ | ⚪ | ⚪ | — | ⚪ | ⚪ | 🔴 CRUD Patrimônio | ⚪ | ⚪ |
| **`onboarding-elenco`** | ⚪ | 🔴 Novo Confirmado | 🟡 Opções Banco | 🟡 Nova Cota | 🟡 Lista Atletas | 🟡 Tamanhos/Calçado | — | 🟡 Vínculo `user_id` | 🔴 CRUD Atletas | 🟡 Limite Plano | ⚪ |
| **`autenticacao-rbac`** | ⚪ | 🔴 Guarda Mutação | 🔴 `role:tecnico` | 🔴 `role:financeiro` | 🔴 `role:tecnico` | 🔴 `role:almoxarifado` | 🔴 `auth:sanctum` | — | 🔴 `role:root` | 🔴 Sessão `gestor` | ⚪ |
| **`painel-admin-backoffice`** | 🟡 Status Partida | 🟡 Locais/Adversários | ⚪ | 🟡 Lançamentos Caixa | 🔴 Edição Súmula | 🔴 Acervo Uniformes | 🔴 Status Atleta | 🔴 Reset Senha/Roles | — | 🔴 Personificação ROOT | 🟡 Triagem Leads |
| **`whitelabel-assinaturas`** | 🟡 Tema CSS | 🔴 Bloqueio `402` | 🔴 Bloqueio `402` | 🔴 Bloqueio `402` | 🔴 Bloqueio `402` | 🔴 Bloqueio `402` | 🔴 Escopo `time_id` | 🟡 Papel `gestor` | 🟡 Aba Clubes | — | 🔴 Modal Onboarding |
| **`landing-investidores-pwa`** | 🟡 Cache Offline | 🟡 Touch Targets | 🟡 Viewport 360px | 🟡 Bottom Nav | 🟡 Bottom Sheet | 🟡 Bottom Sheet | 🟡 Teclado Virtual | ⚪ | 🟡 Leads Admin | 🟡 CTA Criar Clube | — |

**Legenda:** 🔴 Impacto Direto / Contrato Obrigatório | 🟡 Impacto Indireto / Visual ou Secundário | ⚪ Independente

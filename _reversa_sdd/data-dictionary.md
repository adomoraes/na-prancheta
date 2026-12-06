# Dicionário de Dados — Na Prancheta

> Gerado pelo **Reversa Arqueólogo** em 06/12/2026  
> Nível de Documentação: **Detalhado**  
> Escopo: Schema Relacional (20 Models Eloquent / 23 Migrações) + Tipos e DTOs TypeScript (`src/types.ts`) + Chaves `localStorage` M3

---

## 1. Enums e Tipos de Domínio (`src/types.ts` & Banco de Dados)

| Enum / Tipo | Valores Permitidos | Origem Confirmada |
|---|---|---|
| `NivelAcesso` / `User.role` | `'root'`, `'gestor'`, `'geral'`, `'tecnico'`, `'financeiro'`, `'almoxarifado'`, `'atleta'` (aliases: `'admin'`, `'tesoureiro'`) | `src/types.ts:1`, `backend/app/Models/User.php:57-89` 🟢 |
| `TipoVinculo` | `'mensalista'`, `'convidado'`, `'inativo'` | `src/types.ts:2`, `atletas.tipo_vinculo` 🟢 |
| `StatusConfirmacao` | `'confirmado'`, `'ausente'` (`'recusado'` no legado local), `'duvida'`, `'lista_espera'` | `src/types.ts:4`, `PresencaController.php:20` 🟢 |
| `StatusPartida` | `'agendada'`, `'em_andamento'`, `'encerrada'`, `'cancelada'` | `AdminPartidaDTO`, `partidas.status` 🟢 |
| `StatusTimeWhitelabel` | `'trial'`, `'ativo'`, `'carencia'`, `'suspenso'`, `'cancelado'` | `src/types.ts:338`, `Time.php:76-93` 🟢 |
| `SlugPlano` | `'amador'`, `'campeao'`, `'liga'` | `src/types.ts:346`, `PlanosSeeder.php` 🟢 |
| `TipoInvestidor` | `'anjo'`, `'fundo_vc'`, `'arena_liga'`, `'outro'` | `src/types.ts:280`, `InvestorLeadController.php:21` 🟢 |

---

## 2. Tabelas e Entidades do Banco de Dados Relacional (Laravel 11)

### 2.1 `times` (`App\Models\Time`)
Representa cada agremiação esportiva (tenant) cadastrada na plataforma.

| Coluna | Tipo | Obrigatório | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `uuid` (PK) | Sim | UUID v4 | Identificador único da agremiação. |
| `nome` | `string(100)` | Sim | - | Nome oficial do clube esportivo. |
| `slug` | `string(100)` | Sim (Unique) | - | Identificador amigável único do clube. |
| `sigla` | `string(10)` | Não | `substr(slug,0,3)` | Sigla de 2 a 10 caracteres exibida no emblema/header. |
| `escudo_url` | `string` | Não | `null` | URL ou Data URI do escudo oficial do clube. |
| `cor_primaria` | `string(20)` | Sim | `'#10b981'` | Cor hexadecimal primária injetada em `--club-primary`. |
| `cor_secundaria` | `string(20)` | Sim | `'#0f172a'` | Cor hexadecimal secundária injetada em `--club-secondary`. |
| `modalidade` | `string(50)` | Sim | `'futebol_campo'` | Modalidade principal (`futebol_campo`, `society`, `futsal`). |
| `status` | `string(30)` | Sim | `'trial'` | Estado da conta: `trial`, `ativo`, `carencia`, `suspenso`, `cancelado`. |
| `trial_ends_at` | `timestamp` | Não | `+14 dias` | Data/hora de término do período de avaliação gratuita. |
| `plano_id` | `bigint` (FK) | Não | `planos.id` | Referência para o plano associado à agremiação. |

### 2.2 `users` (`App\Models\User`)
Contas de acesso autenticáveis via Sanctum ou Google OAuth.

| Coluna | Tipo | Obrigatório | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `uuid` (PK) | Sim | UUID v4 | Identificador único do usuário. |
| `time_id` | `uuid` (FK) | Não | `times.id` | Agremiação à qual o usuário pertence (`null` permitido para `root`). |
| `name` | `string(255)` | Sim | - | Nome completo do usuário. |
| `email` | `string(255)` | Sim (Unique) | - | Endereço de e-mail de login. |
| `phone` | `string(30)` | Não | `null` | Telefone celular / WhatsApp para login alternativo. |
| `password` | `string` | Sim | Bcrypt Hash | Senha criptografada. |
| `role` | `string(30)` | Sim | `'atleta'` | Papel RBAC (`root`, `gestor`, `geral`, `tecnico`, `financeiro`, `almoxarifado`, `atleta`). |
| `google_id` | `string` | Não | `null` | Identificador `sub` da conta Google (GIS). |
| `avatar_url` | `string` | Não | `null` | URL da foto de perfil do usuário. |

### 2.3 `atletas` (`App\Models\Atleta`)
Jogadores do elenco vinculados a uma agremiação.

| Coluna | Tipo | Obrigatório | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `uuid` (PK) | Sim | UUID v4 | Identificador único do atleta. |
| `time_id` | `uuid` (FK) | Sim | `times.id` | Agremiação do atleta. |
| `user_id` | `uuid` (FK) | Não | `null` | Conta de usuário vinculada ao atleta (1:1 opcional). |
| `nome` | `string(100)` | Sim | - | Nome completo do jogador. |
| `apelido` | `string(50)` | Sim | - | Apelido exibido na prancheta e lista de presença. |
| `numero_camisa` | `integer` | Sim | 1..99 | Número da camisa (único por `time_id`). |
| `posicao_principal` | `string(10)` | Sim | - | Sigla da posição principal (`GOL`, `ZAG`, `LAT`, `VOL`, `MEI`, `ATA`). |
| `posicao_secundaria` | `string(10)` | Não | `null` | Sigla da posição secundária. |
| `tipo_vinculo` | `string(20)` | Sim | `'mensalista'` | `mensalista` ou `convidado`. |
| `numero_calcado` | `integer` | Não | `null` | Numeração do calçado/chuteira (25 a 50). |
| `ativo` | `boolean` | Sim | `true` | Indica se o atleta está ativo para convocações. |

### 2.4 `locais` (`App\Models\Local`) e `adversarios` (`App\Models\Adversario`)
Cadastros auxiliares de arenas esportivas e equipes rivais.

| Entidade | Campos Principais |
|---|---|
| `Local` (`locais`) | `id` (UUID PK), `time_id` (FK), `nome`, `endereco`, `maps_url`, `tipo_piso` (`grama_natural`, `grama_sintetica`, `terra`, `quadra`), `observacoes`, `ativo` (`boolean`). |
| `Adversario` (`adversarios`) | `id` (UUID PK), `time_id` (FK), `nome`, `responsavel_nome`, `responsavel_telefone`, `cor_uniforme_principal`, `escudo_url`, `observacoes`, `ativo` (`boolean`). |

### 2.5 `partidas` (`App\Models\Partida`)
Evento de jogo agendado para uma agremiação.

| Coluna | Tipo | Obrigatório | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `uuid` (PK) | Sim | UUID v4 | Identificador único da partida. |
| `time_id` | `uuid` (FK) | Sim | `times.id` | Agremiação mandante. |
| `local_id` | `uuid` (FK) | Não | `locais.id` | Referência ao local cadastrado. |
| `adversario_id` | `uuid` (FK) | Não | `adversarios.id` | Referência ao adversário cadastrado. |
| `adversario` | `string(100)` | Sim | - | Nome do adversário (sincronizado com `Adversario.nome`). |
| `data_partida` | `date` | Sim | - | Data do confronto (`YYYY-MM-DD`). |
| `horario_inicio` | `time` | Sim | - | Horário do apito inicial ($T-0$). |
| `local_nome` | `string(150)` | Sim | - | Nome da arena/campo. |
| `local_endereco` | `string(255)` | Não | `null` | Endereço físico completo. |
| `local_maps_url` | `string` | Não | `null` | Link direto para Google Maps. |
| `cor_uniforme` | `string(100)` | Sim | - | Descrição do fardamento escalado para o jogo. |
| `limite_confirmados` | `integer` | Sim | `22` | Teto de atletas confirmados antes de ativar a fila de espera. |
| `valor_cota_centavos` | `integer` | Sim | `2500` | Valor individual da vaquinha em centavos (ex: `2500` = R$ 25,00). |
| `meta_arrecadacao_centavos` | `integer` | Sim | `30000` | Meta de arbitragem/custos em centavos (ex: `30000` = R$ 300,00). |
| `chave_pix_cobranca` | `string` | Não | `null` | Chave PIX do Tesoureiro do Dia. |
| `status` | `string(20)` | Sim | `'agendada'` | `agendada`, `em_andamento`, `encerrada`, `cancelada`. |

### 2.6 Entidades Operacionais da Partida

| Tabela / Model | Campos e Chaves |
|---|---|
| `confirmacoes_presenca` (`ConfirmacaoPresenca`) | `id` (UUID PK), `partida_id` (FK), `atleta_id` (FK), `status` (`confirmado`, `ausente`, `duvida`, `lista_espera`), `ordem_fila_espera` (`int?`), `chegou_vestiario_em` (`datetime?`), `atrasado_prelecao_t35` (`bool`), `respondido_em` (`datetime`). |
| `posicoes_campo` (`PosicaoCampo`) | `id` (int PK, 1..11), `codigo` (`GOL`, `LD`, `ZAG_D`, `ZAG_E`, `LE`, `VOL`, `MC_D`, `MC_E`, `PD`, `PE`, `CA`), `nome`, `ordem_exibicao`. |
| `partida_titulares` (`PartidaTitular`) | `id` (UUID PK), `partida_id` (FK), `atleta_id` (FK), `posicao_campo_id` (FK), `escalado_em` (`datetime`). |
| `vaquinha_lancamentos` (`VaquinhaLancamento`) | `id` (UUID PK), `partida_id` (FK), `atleta_id` (FK), `tesoureiro_id` (FK `users.id`), `valor_devido_centavos` (`int`), `status` (`pendente`, `pago`), `metodo_pagamento` (`pix`, `dinheiro`), `pago_em` (`datetime?`). |
| `caixa_movimentacoes` (`CaixaMovimentacao`) | `id` (UUID PK), `time_id` (FK), `partida_id` (FK nullable), `responsavel_id` (FK `users.id`), `tipo` (`entrada`, `saida`, `credito_excedente_partida`), `valor_centavos` (`int`), `descricao`, `data_movimentacao`. |
| `itens_almoxarifado` (`ItemAlmoxarifado`) | `id` (UUID PK), `time_id` (FK), `nome`, `categoria`, `tipo_uniforme` (`camisa`, `calcao`, `meiao`, null), `quantidade_total` (`int`), `tamanho` (`P`, `M`, `G`, `GG`, `XG`, `Único`), `cor`, `numero`, `estado_conservacao` (`novo`, `bom`, `regular`, `desgastado`), `observacoes`, `ativo` (`bool`). |
| `conferencias_malas` (`ConferenciaMala`) | `id` (UUID PK), `partida_id` (FK unique), `custodiante_id` (FK `atletas.id`), `camisas_recolhidas` (`int`), `todas_camisas_desviradas` (`bool`), `bolas_recolhidas` (`int`), `kit_cones_recolhido` (`bool`), `mala_trancada_no_carro` (`bool`), `resenha_liberada` (`bool`), `liberada_em` (`datetime?`). |
| `scouts_partida` (`ScoutPartida`) | `id` (UUID PK), `partida_id` (FK), `atleta_id` (FK), `gols` (`int`), `assistencias` (`int`), `cartoes_amarelos` (`int`), `cartoes_vermelhos` (`int`), `gols_sofridos_goleiro` (`int`), `minutos_jogados` (`int`), `foi_mvp` (`bool`). |

### 2.7 Entidades SaaS Whitelabel, Billing e Comercial

| Tabela / Model | Campos e Chaves |
|---|---|
| `planos` (`Plano`) | `id` (bigint PK), `slug` (`amador`, `campeao`, `liga`), `nome`, `descricao`, `preco_mensal_centavos`, `preco_anual_centavos`, `max_elencos`, `max_atletas`, `recursos` (`json`), `ativo` (`bool`). |
| `assinaturas` (`Assinatura`) | `id` (UUID PK), `time_id` (FK), `plano_id` (FK), `ciclo` (`mensal`, `anual`), `status` (`ativa`, `carencia`, `suspensa`, `cancelada`), `valor_centavos`, `forma_pagamento_preferida`, `data_inicio`, `data_proxima_cobranca`, `data_cancelamento`. |
| `faturas_cobranca` (`FaturaCobranca`) | `id` (UUID PK), `time_id` (FK), `assinatura_id` (FK nullable), `valor_centavos`, `status` (`pendente`, `paga`, `vencida`, `cancelada`), `metodo_pagamento` (`pix`, `cartao_credito`), `pix_copia_cola`, `pix_qrcode`, `transacao_provedor_id`, `data_vencimento`, `data_pagamento`, `webhook_payload` (`json`). |
| `webhook_events` (`WebhookEvent`) | `id` (bigint PK), `event_id` (`string` unique), `provedor`, `tipo_evento`, `processado` (`bool`), `payload` (`json`). |
| `impersonation_logs` (`ImpersonationLog`) | `id` (bigint PK), `root_user_id` (FK `users.id`), `time_id` (FK `times.id`), `action` (`start`, `stop`), `ip_address`, `user_agent`, `created_at`. |
| `investor_leads` (`InvestorLead`) | `id` (bigint PK), `nome`, `email`, `telefone`, `tipo_investidor` (`anjo`, `fundo_vc`, `arena_liga`, `outro`), `ticket_estimado`, `mensagem`, `origem` (`landing_page`), `ip_address`, `status` (`novo`, `em_contato`, `qualificado`, `arquivado`). |

---

## 3. Persistência Local de Cliente (`localStorage`)

| Chave | Tipo / Valores | Padrão | Origem | Confiança |
|---|---|---|---|---|
| `naprancheta_m3_theme` | `'dark' \| 'light'` | `'dark'` | `src/contexts/ThemeContext.tsx:16-39` | 🟢 |
| `naprancheta_protocolo_expanded` | `'true' \| 'false'` | `'true'` | `src/components/VestiarioTimeline.tsx:17-34` | 🟢 |

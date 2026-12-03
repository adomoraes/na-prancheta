# Diagrama Entidade-Relacionamento Completo (ERD) — Na Prancheta

> Modelo relacional completo das 20 entidades do sistema (`backend/database/migrations/`)

```mermaid
erDiagram
    PLANO ||--o{ TIME : "define limites padrao de"
    PLANO ||--o{ ASSINATURA : "contratado em"
    TIME ||--o{ ASSINATURA : "mantem"
    TIME ||--o{ FATURA_COBRANCA : "recebe cobranca em"
    ASSINATURA ||--o{ FATURA_COBRANCA : "quita vigencia via"
    TIME ||--o{ IMPERSONATION_LOG : "auditado em suporte"
    USER ||--o{ IMPERSONATION_LOG : "opera como root"

    TIME ||--o{ USER : "possui membros"
    TIME ||--o{ ATLETA : "possui elenco"
    USER ||--o| ATLETA : "vinculado a perfil esportivo"

    TIME ||--o{ LOCAL : "cadastra arenas"
    TIME ||--o{ ADVERSARIO : "cadastra rivais"
    TIME ||--o{ PARTIDA : "agenda jogos"
    LOCAL ||--o{ PARTIDA : "sedia (nullOnDelete)"
    ADVERSARIO ||--o{ PARTIDA : "enfrenta (nullOnDelete)"

    PARTIDA ||--o{ CONFIRMACAO_PRESENCA : "recebe respostas"
    ATLETA ||--o{ CONFIRMACAO_PRESENCA : "confirma presenca"

    PARTIDA ||--o{ PARTIDA_TITULAR : "escala ate 11"
    ATLETA ||--o{ PARTIDA_TITULAR : "atua como titular"
    POSICAO_CAMPO ||--o{ PARTIDA_TITULAR : "ocupa slot 4-3-3"

    PARTIDA ||--o{ VAQUINHA_LANCAMENTO : "cobra cota em"
    ATLETA ||--o{ VAQUINHA_LANCAMENTO : "paga cota"
    USER ||--o{ VAQUINHA_LANCAMENTO : "da baixa como tesoureiro"

    TIME ||--o{ CAIXA_MOVIMENTACAO : "acumula saldo em"
    PARTIDA ||--o{ CAIXA_MOVIMENTACAO : "transfere excedente"

    TIME ||--o{ ITEM_ALMOXARIFADO : "custodia patrimonio"
    PARTIDA ||--o| CONFERENCIA_MALA : "destrava resenha por"
    ATLETA ||--o{ CONFERENCIA_MALA : "assina custodia"

    PARTIDA ||--o{ SCOUT_PARTIDA : "consolida sumula"
    ATLETA ||--o{ SCOUT_PARTIDA : "acumula estatisticas"

    TIME {
        uuid id PK
        string nome
        string slug UK
        string sigla
        string escudo_url
        string cor_primaria
        string cor_secundaria
        string modalidade
        string status "trial | ativo | carencia | suspenso | cancelado"
        datetime trial_ends_at
        bigint plano_id FK
    }

    PLANO {
        bigint id PK
        string slug UK "amador | campeao | liga"
        string nome
        int preco_mensal_centavos
        int preco_anual_centavos
        int max_elencos
        int max_atletas
        json recursos
        boolean ativo
    }

    ASSINATURA {
        uuid id PK
        uuid time_id FK
        bigint plano_id FK
        string ciclo "mensal | anual"
        string status "ativa | carencia | suspensa | cancelada"
        int valor_centavos
        datetime data_inicio
        datetime data_proxima_cobranca
    }

    FATURA_COBRANCA {
        uuid id PK
        uuid time_id FK
        uuid assinatura_id FK
        int valor_centavos
        string status "pendente | paga | vencida | cancelada"
        string metodo_pagamento "pix | cartao_credito"
        text pix_copia_cola
        datetime data_vencimento
        datetime data_pagamento
    }

    WEBHOOK_EVENT {
        bigint id PK
        string event_id UK
        string provedor
        string tipo_evento
        boolean processado
        json payload
    }

    IMPERSONATION_LOG {
        bigint id PK
        uuid root_user_id FK
        uuid time_id FK
        string action "start | stop"
        string ip_address
    }

    USER {
        uuid id PK
        uuid time_id FK
        string name
        string email UK
        string phone
        string role "root | gestor | geral | tecnico | financeiro | almoxarifado | atleta"
        string google_id
    }

    ATLETA {
        uuid id PK
        uuid time_id FK
        uuid user_id FK
        string nome
        string apelido
        int numero_camisa "UK por time_id"
        string posicao_principal
        string tipo_vinculo "mensalista | convidado"
        int numero_calcado "25..50 nullable"
        boolean ativo
    }

    LOCAL {
        uuid id PK
        uuid time_id FK
        string nome "UK por time_id"
        string endereco
        string maps_url
        string tipo_piso
        boolean ativo
    }

    ADVERSARIO {
        uuid id PK
        uuid time_id FK
        string nome "UK por time_id"
        string cor_uniforme_principal
        boolean ativo
    }

    PARTIDA {
        uuid id PK
        uuid time_id FK
        uuid local_id FK
        uuid adversario_id FK
        string adversario
        date data_partida
        time horario_inicio
        string local_nome
        int limite_confirmados
        int valor_cota_centavos
        int meta_arrecadacao_centavos
        string status
    }

    CONFIRMACAO_PRESENCA {
        uuid id PK
        uuid partida_id FK
        uuid atleta_id FK
        string status "confirmado | ausente | duvida | lista_espera"
        int ordem_fila_espera
        boolean atrasado_prelecao_t35
    }

    PARTIDA_TITULAR {
        uuid id PK
        uuid partida_id FK
        uuid atleta_id FK
        int posicao_campo_id FK
    }

    VAQUINHA_LANCAMENTO {
        uuid id PK
        uuid partida_id FK
        uuid atleta_id FK
        uuid tesoureiro_id FK
        int valor_devido_centavos
        string status "pendente | pago"
    }

    CAIXA_MOVIMENTACAO {
        uuid id PK
        uuid time_id FK
        uuid partida_id FK
        string tipo "entrada | saida | credito_excedente_partida"
        int valor_centavos
    }

    ITEM_ALMOXARIFADO {
        uuid id PK
        uuid time_id FK
        string nome
        string categoria
        string tipo_uniforme
        string tamanho
        string cor
        string numero
        int quantidade_total
    }

    CONFERENCIA_MALA {
        uuid id PK
        uuid partida_id FK
        int camisas_recolhidas
        boolean todas_camisas_desviradas
        int bolas_recolhidas
        boolean mala_trancada_no_carro
        boolean resenha_liberada
    }

    SCOUT_PARTIDA {
        uuid id PK
        uuid partida_id FK
        uuid atleta_id FK
        int gols
        int assistencias
        int cartoes_amarelos
        int cartoes_vermelhos
        int gols_sofridos_goleiro
        int minutos_jogados
        boolean foi_mvp
    }

    INVESTOR_LEAD {
        bigint id PK
        string nome
        string email
        string tipo_investidor
        string ticket_estimado
        string origem "landing_page"
        string status "novo | em_contato | qualificado | arquivado"
    }
```

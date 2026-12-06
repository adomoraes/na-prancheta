# Máquinas de Estado — Na Prancheta

> Gerado pelo **Reversa Detetive** em 06/12/2026  
> Nível de Documentação: **Detalhado**  
> Escopo: Ciclos de vida de entidades operacionais, financeiras, disciplinares e SaaS Multi-Tenant

---

## 1. Máquina de Estados: Ciclo de Vida da Partida (`Partida.status`)

```mermaid
stateDiagram-v2
    [*] --> agendada: Criação no Admin ou Seeder
    
    agendada --> em_andamento: Abertura do vestiário / início do protocolo T-70
    agendada --> cancelada: Cancelamento administrativo (chuva, W.O., interdição)
    
    em_andamento --> encerrada: Apito final, registro de scouts, encerramento da vaquinha e fechamento de malas
    em_andamento --> cancelada: Interrupção definitiva
    
    encerrada --> [*]
    cancelada --> [*]
```

---

## 2. Máquina de Estados: Protocolo Regressivo do Vestiário (`PartidaController::protocoloVestiario`)

```mermaid
stateDiagram-v2
    [*] --> AberturaT70: minutosRestantes > 50
    
    AberturaT70 --> FardamentoT50: 35 < minutosRestantes <= 50
    FardamentoT50 --> PrelecaoT35: 25 < minutosRestantes <= 35 (Portas fechadas / Trava T-35 ativa)
    PrelecaoT35 --> AquecimentoT25: 0 <= minutosRestantes <= 25 (4 fases fisiológicas em campo)
    AquecimentoT25 --> BolaRolando: minutosRestantes < 0
    
    BolaRolando --> [*]
```

---

## 3. Máquina de Estados: Confirmação de Presença e Fila de Espera (`ConfirmacaoPresenca.status`)

```mermaid
stateDiagram-v2
    [*] --> SemResposta
    
    SemResposta --> confirmado: Clica 'Vou' (confirmados < limite_confirmados)
    SemResposta --> lista_espera: Clica 'Vou' (confirmados >= limite_confirmados)
    SemResposta --> duvida: Clica 'Dúvida'
    SemResposta --> ausente: Clica 'Não Vou'
    
    duvida --> confirmado: Confirma vaga disponível
    duvida --> lista_espera: Confirma após lotação
    duvida --> ausente: Declina convocação
    
    confirmado --> ausente: Comunica imprevisto
    confirmado --> duvida: Reavalia disponibilidade
    
    lista_espera --> confirmado: Promovido após desistência
    lista_espera --> ausente: Retira nome da fila
    
    ausente --> confirmado: Reverte ausência (com vaga)
    ausente --> lista_espera: Reverte ausência (lotado)
```

---

## 4. Máquina de Estados: Elegibilidade Tática do Atleta (`EscalacaoController`)

```mermaid
stateDiagram-v2
    [*] --> Inelegivel: status != 'confirmado'
    [*] --> ConfirmadoPontual: status == 'confirmado' && !atrasado_prelecao_t35
    [*] --> ConfirmadoAtrasado: status == 'confirmado' && atrasado_prelecao_t35
    
    ConfirmadoPontual --> Titular433: Escalado na Prancheta (total titulares <= 11)
    ConfirmadoPontual --> ReservaTatico: Mantido à disposição no banco
    
    ReservaTatico --> Titular433: Promovido pelo Técnico (total <= 11)
    Titular433 --> ReservaTatico: Removido dos 11 iniciais
    
    ConfirmadoAtrasado --> ReservaDisciplinarCompulsorio: Corte automático Regra T-35 (HTTP 422 se tentar titularidade)
```

---

## 5. Máquina de Estados: Vaquinha da Partida e Excedente (`VaquinhaLancamento.status`)

```mermaid
stateDiagram-v2
    [*] --> pendente: Gerado automaticamente ao confirmar presença
    
    pendente --> pago: Tesoureiro registra baixa (PIX / Dinheiro)
    pago --> ConciliadoCaixa: Tesoureiro aciona encerrarVaquinha()
    
    note right of ConciliadoCaixa
        Se total_arrecadado > meta_arrecadacao:
        Gera CaixaMovimentacao (credito_excedente_partida)
    end note
    
    ConciliadoCaixa --> [*]
```

---

## 6. Máquina de Estados: Trava da Resenha Social (`ConferenciaMala`)

```mermaid
stateDiagram-v2
    [*] --> ResenhaBloqueada: Fim do jogo (resenha_liberada = false)
    
    ResenhaBloqueada --> ResenhaBloqueada: fecharMalas() com < 22 camisas, avesso, < 6 bolas ou mala destrancada (HTTP 422)
    ResenhaBloqueada --> ResenhaLiberada: camisas >= 22 && todas_camisas_desviradas && bolas >= 6 && mala_trancada_no_carro
    
    ResenhaLiberada --> [*]: Confraternização autorizada (liberada_em preenchido)
```

---

## 7. Máquina de Estados: Ciclo de Vida SaaS da Agremiação (`Time.status` & `Assinatura`)

```mermaid
stateDiagram-v2
    [*] --> trial: Auto-cadastro em POST /api/onboarding (14 dias no Plano Campeão)
    
    trial --> ativo: Liquidação de fatura confirmada via Webhook PIX/Cartão
    trial --> suspenso: Expiração de trial_ends_at sem assinatura ativa (bloqueio HTTP 402 em mutações)
    
    ativo --> carencia: Atraso na renovação periódica (janela de 5 dias)
    carencia --> ativo: Quitação confirmada via Webhook
    carencia --> suspenso: Fim da carência sem pagamento (bloqueio HTTP 402 em mutações)
    
    suspenso --> ativo: Nova fatura gerada no checkout e liquidada via Webhook
    ativo --> cancelado: Cancelamento formal solicitado pelo gestor
    suspenso --> cancelado: Encerramento definitivo da conta
```

---

## 8. Máquina de Estados: Fatura de Cobrança (`FaturaCobranca.status`) e Leads (`InvestorLead.status`)

```mermaid
stateDiagram-v2
    state "FaturaCobranca" as Fatura {
        [*] --> f_pendente: POST /api/assinaturas/checkout (QR Code PIX 24h)
        f_pendente --> paga: POST /api/webhooks/pagamentos (event_id único)
        f_pendente --> vencida: Expiração sem pagamento
        f_pendente --> f_cancelada: Substituída / cancelada
    }

    state "InvestorLead" as Lead {
        [*] --> novo: POST /api/leads/investor
        novo --> em_contato: Triagem pelo time comercial/ROOT
        em_contato --> qualificado: Reunião/proposta avançada
        em_contato --> arquivado: Sem fit no momento
    }
```

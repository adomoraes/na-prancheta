# Fluxograma por Função — `WebhookController::handle`

> Processamento Assíncrono e Idempotente de Pagamentos (`backend/app/Http/Controllers/Api/WebhookController.php`)

```mermaid
flowchart TD
    Start(["POST /api/webhooks/pagamentos"]) --> ExtractId["Extrai event_id do payload/header ou calcula 'EVT-' + md5(payload)"]
    ExtractId --> CheckDup{"WebhookEvent::where('event_id', $eventId)->exists()?"}
    CheckDup -- "Sim" --> RetAlready(["Retorna HTTP 200 status='already_processed' (Idempotente)"])
    CheckDup -- "Não" --> BeginTx["Inicia DB::transaction e cria registro em webhook_events"]
    BeginTx --> FindFatura{"Localiza FaturaCobranca por fatura_id / externalReference?"}
    FindFatura -- "Não" --> CommitNoFatura(["Commit e retorna HTTP 200 status='processed'"])
    FindFatura -- "Sim" --> MarkPaid["Atualiza FaturaCobranca (status='paga', data_pagamento=now())"]
    MarkPaid --> UpsertSub["Assinatura::updateOrCreate (status='ativa', +30d mensal ou +365d anual)"]
    UpsertSub --> ActivateTime["Atualiza Time (status='ativo', plano_id)"]
    ActivateTime --> CommitOk(["Commit e retorna HTTP 200 'Pagamento processado e assinatura ativada'"])
```


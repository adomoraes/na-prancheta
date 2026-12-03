# Diagrama C4 — Nível 1: Contexto do Sistema — Na Prancheta

> Visão macro de personas, fronteira da plataforma SaaS e ecossistema externo

```mermaid
flowchart TB
    subgraph Personas["Personas e Atores"]
        Visitor["Visitante / Investidor\n(Acessa vitrine, simula ROI ou consulta link público do jogo)"]
        Gestor["Gestor da Agremiação\n(Cadastra clube, personaliza marca e assina plano)"]
        Atleta["Atleta do Elenco\n(Confirma presença em 1 toque, vê rota GPS e protocolo T-X)"]
        Comissao["Comissão Técnica / Tesoureiro / Almoxarife\n(Escala 4-3-3, cobra vaquinha PIX, confere malas e lança scouts)"]
        RootOp["Operador Global ROOT\n(Administra plataforma e presta suporte via personificação)"]
    end

    NaPrancheta["⚽ Plataforma Na Prancheta\n(SaaS Multi-Tenant Mobile-First / PWA + REST API)"]

    subgraph Externos["Sistemas Externos"]
        GoogleAuth["Google Identity Services\n(Autenticação OAuth 2.0 / id_token)"]
        PaymentGateway["Gateway de Pagamentos Nacional\n(Liquidação PIX / Cartão & Webhooks)"]
        WhatsApp["WhatsApp\n(Links de convocação e boletim da vaquinha)"]
        GoogleMaps["Google Maps / Waze\n(Navegação GPS até a arena)"]
        Gemini["Google Gemini API\n(Apoio tático generativo opcional)"]
    end

    Visitor -->|"Navega na vitrine, envia lead ou abre link de jogo"| NaPrancheta
    Gestor -->|"Cria clube (trial 14d), define escudo/cores e paga PIX"| NaPrancheta
    Atleta -->|"Autentica e confirma presença"| NaPrancheta
    Comissao -->|"Opera prancheta T-35, caixa, malas e scouts"| NaPrancheta
    RootOp -->|"Gerencia clubes, cadastros globais e personifica tenants"| NaPrancheta

    NaPrancheta -->|"Valida id_token HTTPS"| GoogleAuth
    PaymentGateway -->|"Notifica pagamento via Webhook POST"| NaPrancheta
    NaPrancheta -->|"Copia boletim / compartilha ficha"| WhatsApp
    NaPrancheta -->|"Abre rota do campo"| GoogleMaps
    NaPrancheta -.->|"Consultas generativas"| Gemini
```

# Fluxograma — Módulo `painel-admin-backoffice`

> Governança Administrativa Global pelo Superusuário ROOT (`AdminDashboard.tsx` & `AdminController.php`)

```mermaid
flowchart TD
    RootUser(["Operador autenticado com role = 'root'"]) --> OpenAdmin["Alterna currentView para 'admin' no Header"]
    OpenAdmin --> SelectTab{"Seleciona aba no AdminDashboard"}
    SelectTab -- "1. Usuários" --> CrudUsers["CRUD /api/admin/users + Reset de Senha c/ revogação de tokens"]
    SelectTab -- "2. Atletas" --> CrudAtletas["CRUD /api/admin/atletas + Vínculo User + Número Calçado (25-50)"]
    SelectTab -- "3. Partidas" --> CrudPartidas["CRUD /api/admin/partidas + Seleção de Local e Adversário"]
    SelectTab -- "4. Caixa" --> CrudCaixa["GET/POST /api/admin/caixa + Cálculo de Saldo em Centavos"]
    SelectTab -- "5. Patrimônio" --> CrudPatrimonio["CRUD /api/admin/patrimonio + Metadados de Uniforme (cor, tamanho, número)"]
    SelectTab -- "6. Locais" --> CrudLocais["CRUD /api/admin/locais + Toggle Ativo (bloqueia exclusão com partidas)"]
    SelectTab -- "7. Adversários" --> CrudAdversarios["CRUD /api/admin/adversarios + Histórico de Confrontos"]
    SelectTab -- "8. Scouts" --> CrudScouts["CRUD /api/admin/scouts + Leaderboard Agregado e Exclusividade MVP"]
    SelectTab -- "9. Clubes & Whitelabel" --> ManageTimes["GET /api/admin/times + Aciona Personificação de Suporte"]
```


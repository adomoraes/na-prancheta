# Painel Administrativo Backoffice, Casos Extremos (Edge Cases)

> Casos de borda identificados em `AdminController.php` e rotas administrativas (`doc_level = detalhado`).

## Matriz de Casos Extremos

| ID | Cenário Extremo | Entrada / Condição | Comportamento Atual no Código | Evidência | Confiança |
|----|-----------------|--------------------|-------------------------------|-----------|-----------|
| EC-PA-01 | Auto-exclusão do ROOT conectado | `DELETE /api/admin/users/{id_do_proprio_root}` | Rejeitado com `422` (`"Não é permitido excluir o usuário ROOT atualmente conectado."`) | `AdminController.php:134-138` | 🟢 CONFIRMADO |
| EC-PA-02 | Criação de partida em ambiente multi-tenant | `POST /api/admin/partidas` sem `time_id` no payload | `storePartida` associa automaticamente a `Time::first()?->id`, ignorando eventual `time_id` do contexto ou de outras agremiações | `AdminController.php:270, 278` | 🟢 CONFIRMADO |
| EC-PA-03 | Redefinição de senha com sessões ativas | `PATCH /api/admin/users/{id}/password` | Altera a senha e executa `$user->tokens()->delete()`, invalidando imediatamente todos os tokens Bearer ativos daquele usuário | `AdminController.php:121-122` | 🟢 CONFIRMADO |
| EC-PA-04 | `impersonate` retorna token do próprio ROOT | `POST /api/admin/impersonate` com `time_id` válido | Emite novo token Sanctum para o próprio `$user` (`root`) com nome `impersonate-{time_id}` sem alterar `$user->time_id` no banco; o cliente deve enviar o contexto de tenant ou usar o payload `tenant` retornado | `AdminController.php:870-885` | 🟢 CONFIRMADO |
| EC-PA-05 | `POST /api/admin/scouts` sobre par `(partida, atleta)` já existente | Envio parcial apenas com `gols` | `firstOrNew` + `?? 0` sobrescreve e zera todos os campos estatísticos omitidos (incluindo `foi_mvp = false`) | `AdminController.php:763-777` | 🟢 CONFIRMADO |
| EC-PA-06 | `AdminDashboard.tsx` monolítico (~185 KB) | Manutenção/evolução para Material Design 3 | Todo o backoffice de 10 abas concentra-se em um único arquivo (`AdminDashboard.tsx`, 185.376 bytes), exigindo componentização modular na nova versão M3 | `src/components/admin/AdminDashboard.tsx` | 🟢 CONFIRMADO |


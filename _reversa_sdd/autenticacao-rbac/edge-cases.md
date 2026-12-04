# Autenticação & RBAC, Casos Extremos (Edge Cases)

> Casos de borda identificados em `AuthController.php`, `CheckRole.php` e `User.php` para a unit `autenticacao-rbac` (`doc_level = detalhado`).

## Matriz de Casos Extremos

| ID | Cenário Extremo | Entrada / Condição | Comportamento Atual no Código | Evidência | Confiança |
|----|-----------------|--------------------|-------------------------------|-----------|-----------|
| EC-AR-01 | Rota `POST /api/auth/dev-login` exposta sem guarda de ambiente | Chamada em produção (`APP_ENV=production`) | A rota está registrada incondicionalmente em `routes/api.php:30` e `AuthController::devLogin` cria usuário se não existir; não há verificação de `app()->isLocal()` | `backend/routes/api.php:30`, `AuthController.php:170-207` | 🟢 CONFIRMADO |
| EC-AR-02 | Prefixo `demo-google-token:<role>` em `POST /api/auth/google` | Envio de `credential: "demo-google-token:root"` | Aceito sem validar `APP_ENV`, permitindo criar/autenticar usuário com o papel embutido após `:` caso não exista usuário prévio | `AuthController.php:73-81, 133-143` | 🟢 CONFIRMADO |
| EC-AR-03 | `role: "geral"` tentando acessar rotas de `root` | Usuário `geral` (ou `admin` legado) chama `/api/admin/*` | `User::hasRole(['root'])` retorna `false` especificamente quando `$roles` é `'root'` ou `['root']`, resultando em `403 Forbidden` | `User.php:77-81`, `CheckRole.php:28-34` | 🟢 CONFIRMADO |
| EC-AR-04 | Vínculo automático de `Atleta` no primeiro login Google por nome | Novo usuário Google com `name: "Silva"` | Busca usa `Atleta::whereNull('user_id')->where('nome', 'ILIKE', "%{$name}%")->first()`, podendo vincular homônimo parcial se houver mais de um atleta com mesmo sobrenome | `AuthController.php:146-154` | 🟢 CONFIRMADO |
| EC-AR-05 | Falha de rede/timeout na API Google TokenInfo | Indisponibilidade ou timeout (`> 8s`) em `oauth2.googleapis.com` | Captura `\Exception` e retorna `500` com mensagem técnica (`$e->getMessage()`) | `AuthController.php:85, 97-101` | 🟢 CONFIRMADO |
| EC-AR-06 | `login` com `phone` contendo máscara ou apenas dígitos | `"(11) 99999-8888"` vs `"11999998888"` | `preg_replace('/\D/', '', $loginInput)` testa tanto o texto original quanto somente dígitos | `AuthController.php:36-44` | 🟢 CONFIRMADO |

---

## Pontos de Atenção para Evolução / Produção
- **EC-AR-01 & EC-AR-02:** Para uso em produção pública, restringir `dev-login` e `demo-google-token:` a `app()->environment('local', 'testing')` 🟢 CONFIRMADO (validação humana em 2026-12-03: bloquear fora de `local`/`testing`).


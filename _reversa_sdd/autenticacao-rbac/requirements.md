# Autenticação & RBAC (`autenticacao-rbac`)

> Especificação operacional da unit `autenticacao-rbac` (`doc_level = detalhado`). Foca no QUE a unit faz para proteger rotas HTTP, autenticar usuários (credenciais clássicas, Google GIS e Dev Login) e aplicar controle de acesso baseado em papéis (RBAC).

## Visão Geral
Gerencia a identidade do usuário, emissão/revogação de tokens Bearer via Laravel Sanctum e governança de acesso por papéis canônicos (`atleta`, `tecnico`, `financeiro`, `almoxarifado`, `geral`, `gestor`, `root`), garantindo defesa em profundidade entre UI React e API Laravel 11 🟢 CONFIRMADO (`AuthController.php:14-256`, `CheckRole.php:9-38`, `User.php:54-89`).

## Responsabilidades
- Autenticar usuários via e-mail/telefone + senha (`POST /api/auth/login`), Google Identity Services (`POST /api/auth/google`) e atalho de desenvolvimento (`POST /api/auth/dev-login`) 🟢 CONFIRMADO.
- Emitir e revogar tokens pessoais Sanctum (`createToken`, `currentAccessToken()->delete()`) 🟢 CONFIRMADO.
- Normalizar papéis legados (`admin` → `geral`, `tesoureiro` → `financeiro`) e aplicar hierarquia de permissões (`root` superusuário, `geral` diretoria operacional sem acesso a `/api/admin/*`) 🟢 CONFIRMADO (`User.php:57-89`).
- Bloquear rotas protegidas no frontend com `AcessoRestrito.tsx` e no backend com `401 Unauthorized` / `403 Forbidden` via middleware `CheckRole` 🟢 CONFIRMADO.

## Regras de Negócio
- **RN-AR-01 (Login Flexível por E-mail ou Telefone):** O endpoint `/api/auth/login` aceita `login`, `email` ou `phone`, sanitiza dígitos do telefone (`preg_replace('/\D/', '', ...)`) e busca correspondência em `email` ou `phone` 🟢 CONFIRMADO (`AuthController.php:28-44`).
- **RN-AR-02 (Google Identity Services + Auto-Provisionamento):** Tokens Google são validados via `https://oauth2.googleapis.com/tokeninfo` (com timeout de 8s). Se o usuário não existir, é criado com `role` padrão `'atleta'` e senha aleatória, tentando vínculo automático com `Atleta` sem `user_id` por `ILIKE` no nome 🟢 CONFIRMADO (`AuthController.php:84-156`).
- **RN-AR-03 (Token Demo Google):** Tokens com prefixo `demo-google-token:<role>` simulam login Google localmente sem chamada externa 🟢 CONFIRMADO (`AuthController.php:73-81`).
- **RN-AR-04 (Taxonomia Canônica e Hierarquia RBAC):** `root` tem acesso irrestrito (inclusive rotas `role:root`); `geral` acessa todas as rotas operacionais (`tecnico`, `financeiro`, `almoxarifado`, `atleta`), mas é bloqueado em rotas exclusivas de `root` (`403`) 🟢 CONFIRMADO (`User.php:67-89`).
- **RN-AR-05 (Aliasing Transparente):** Papéis `'admin'` e `'tesoureiro'` gravados no banco são convertidos pelo accessor `User::getRoleAttribute` para `'geral'` e `'financeiro'` 🟢 CONFIRMADO (`User.php:57-62`).

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|------------|-------------------|
| RF-AR-01 | Login clássico (e-mail/telefone + senha) | Must | Retorna `200` com `token` e `user` formatado, ou `401` em credenciais inválidas |
| RF-AR-02 | Login com Google (GIS) | Must | Valida `id_token` no Google TokenInfo, cria ou atualiza usuário e retorna Bearer token |
| RF-AR-03 | Troca rápida de perfil (`dev-login`) | Should | Emite token para o papel solicitado, criando usuário demo se não existir |
| RF-AR-04 | Consulta de sessão (`GET /api/auth/me`) e Logout (`POST /api/auth/logout`) | Must | `/me` retorna perfil + vínculo `atleta`; `/logout` revoga o token atual |
| RF-AR-05 | Proteção RBAC em rotas HTTP e abas da SPA | Must | Middleware `role:...` retorna `401` (anônimo) ou `403` (papel insuficiente); UI renderiza `AcessoRestrito` |

## Requisitos Não Funcionais

| Tipo | Requisito inferido | Evidência no código | Confiança |
|------|--------------------|---------------------|-----------|
| Performance | Timeout explícito de 8s na validação externa do Google TokenInfo | `AuthController.php:85` | 🟢 |
| Segurança | Hash de senha via `Hash::check` / cast `hashed` e tokens Sanctum Bearer | `AuthController.php:46, 52`, `User.php:40` | 🟢 |
| Segurança | Ocultação de `password` e `remember_token` na serialização do modelo `User` | `User.php:31-34` | 🟢 |
| Governança | Separação estrita entre `geral` (operacional) e `root` (backoffice) | `User.php:71-82`, `CheckRole.php:28-34` | 🟢 |

## Critérios de Aceitação

```gherkin
Dado um usuário cadastrado com e-mail ou telefone e senha válidos
Quando envia POST /api/auth/login com credenciais corretas
Então recebe HTTP 200 com token Bearer Sanctum e dados do usuário com papel canônico

Dado um usuário autenticado com papel "atleta"
Quando tenta acessar POST /api/partidas/{id}/almoxarifado/fechar-malas (role:almoxarifado,geral)
Então recebe HTTP 403 com required_roles e user_role no JSON
```

## Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|-----------|--------|---------------|
| Login clássico, `/me`, `/logout` e middleware `CheckRole` | Must | Base de segurança de todas as rotas de mutação |
| Login Google GIS | Must | Provedor primário de onboarding rápido no modal |
| `AcessoRestrito` na SPA | Should | Feedback visual claro de governança de vestiário |
| `dev-login` e `demo-google-token:` | Could | Apoio a testes locais e demonstrações |

## Rastreabilidade de Código

| Arquivo | Função / Classe | Cobertura |
|---------|-----------------|-----------|
| `backend/app/Http/Controllers/Api/AuthController.php` | `AuthController` | 🟢 |
| `backend/app/Http/Middleware/CheckRole.php` | `CheckRole` | 🟢 |
| `backend/app/Models/User.php` | `User::hasRole`, `User::getRoleAttribute` | 🟢 |
| `src/components/auth/LoginModal.tsx` | `LoginModal` | 🟢 |
| `src/components/AcessoRestrito.tsx` | `AcessoRestrito` | 🟢 |


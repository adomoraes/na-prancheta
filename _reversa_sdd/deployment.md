# Infraestrutura e Deployment — Na Prancheta

> Gerado pelo **Reversa Arquiteto** em 05/11/2026  
> Fontes: `Dockerfile`, `backend/Dockerfile`, `backend/docker/entrypoint.sh`, `docker-compose.yml`, `docker-compose.prod.yml` e `deploy/coolify-setup-guide.md`

---

## 1. Topologia de Produção (VPS + Coolify + Docker Compose)

```mermaid
flowchart TB
    Internet(["Usuários & Gateways de Pagamento (HTTPS 443)"])
    DNS["DNS (Cloudflare / Registro.br)\napp.dominio -> VPS IP\napi.dominio -> VPS IP"]
    Internet --> DNS --> CoolifyProxy

    subgraph VPS["Servidor Linux VPS (Ubuntu 24.04 LTS — 2+ vCPU / 4GB RAM)"]
        CoolifyProxy["Coolify / Traefik Proxy\nTerminação SSL Let's Encrypt"]

        subgraph DockerNet["Rede Bridge: na_prancheta_net"]
            WebProd["na_prancheta_web_prod\n(Dockerfile multi-stage: Node 22 build -> Nginx Alpine)\nPorta interna 80 / host WEB_PORT:3000"]
            ApiProd["na_prancheta_api_prod\n(backend/Dockerfile: PHP 8.2-FPM + Nginx + Supervisord)\nPorta interna 80 / host API_PORT:8001"]
            DbProd[("na_prancheta_db_prod\n(postgres:16-alpine)\nHealthcheck pg_isready 5s")]
        end

        VolDb[("Volume: postgres_data")]
        VolStorage[("Volume: backend_storage")]
    end

    CoolifyProxy -->|"app.*"| WebProd
    CoolifyProxy -->|"api.*"| ApiProd
    ApiProd -->|"pgsql :5432"| DbProd
    DbProd --- VolDb
    ApiProd --- VolStorage
```

---

## 2. Pipeline de Inicialização do Container Backend (`backend/docker/entrypoint.sh`)

1. **Blindagem de Variáveis de Ambiente**:
   - Neutraliza `REDIS_HOST="127.0.0.1"` e `REDIS_URL=""` e converte `CACHE_STORE`, `SESSION_DRIVER` e `QUEUE_CONNECTION` para `database` quando definidos como `redis` ou vazios, prevenindo falhas de boot por injeção automática do host `coolify-redis`.
2. **Permissões e Descoberta de Pacotes**:
   - Ajusta `chown www-data:www-data` em `storage` e `bootstrap/cache`, limpa manifests cacheados e executa `php artisan package:discover` (com `laravel/pail` listado em `dont-discover` no `composer.json` para não quebrar produção).
3. **Otimização de Produção (`APP_ENV=production`)**:
   - Executa `config:cache`, `route:cache` e `view:cache`.
4. **Migrations com Retry e Auto-Seed Idempotente**:
   - Tenta `php artisan migrate --force` por até 15 ciclos (intervalo de 2s) aguardando o PostgreSQL.
   - Se `Partida::count() == 0`, executa `LegacyInitialDataSeeder`.
   - Se `Plano::count() == 0`, executa `PlanosSeeder` (garantindo planos Amador, Campeão e Liga disponíveis no primeiro boot).
5. **Execução**: Entrega o PID 1 ao `supervisord` coordenando `php-fpm` e `nginx`.

---

## 3. Segurança de Transporte e PWA

- **Prevenção contra Mixed Content**: Diretiva `Content-Security-Policy: upgrade-insecure-requests` aplicada e upgrade automático de `API_BASE_URL` para `https://` quando a SPA roda sob HTTPS (`src/services/api.ts`).
- **Desenvolvimento Local Unificado**: O script `./start.sh` (`npm start`) valida extensões PHP/SQLite, sobe `php artisan serve` na porta `8000` e `vite` na porta `3000` com proxy `/api`.

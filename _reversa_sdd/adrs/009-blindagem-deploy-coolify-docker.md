# ADR-009: Blindagem de Deploy Contínuo em Produção com Docker e Coolify

> Status: **Aprovado / Implementado** 🟢 CONFIRMADO  
> Data: 05/11/2026 (extraído retroativamente dos PRs #14, #16, #21, #22 e #23)  
> Contexto: Estabilidade de Implantação em VPS via Coolify e Proxy Reverso HTTPS

---

## Contexto

Durante a publicação da arquitetura full-stack em VPS gerenciada pelo **Coolify** atrás de proxy reverso TLS, surgiram desafios operacionais reais evidenciados no histórico Git:
1. Injeção automática de variáveis de ambiente `REDIS_HOST=coolify-redis` pela plataforma PaaS, derrubando o boot do Laravel quando nenhum container Redis estava vinculado ao serviço.
2. Bloqueio de *Mixed Content* nos navegadores e no Service Worker PWA quando `API_BASE_URL` era resolvida com `http://` em páginas servidas sob `https://`.
3. Ambientes recém-provisionados subindo sem o catálogo inicial de planos (`planos` vazio) e builds lentos de extensões PHP no `Dockerfile`.

## Decisão

1. **Sanitização Defensiva no `backend/docker/entrypoint.sh`**: Forçar neutralização de `REDIS_HOST`/`REDIS_URL` e fallback automático de `CACHE_STORE`, `SESSION_DRIVER` e `QUEUE_CONNECTION` para `database` quando apontarem para `redis` sem infraestrutura dedicada.
2. **Auto-Discovery de Migrations e Auto-Seed Idempotente**: O `entrypoint.sh` aguarda o banco com retry de 15 tentativas, aplica `php artisan migrate --force` e executa automaticamente `LegacyInitialDataSeeder` (se `Partida::count() == 0`) e `PlanosSeeder` (se `Plano::count() == 0`).
3. **Auto-Upgrade HTTPS**: Inclusão da diretiva CSP `upgrade-insecure-requests` no `index.html`/Nginx e upgrade automático de `http://` para `https://` em `src/services/api.ts` quando `window.location.protocol === 'https:'`.
4. **Build Rápido de Imagem PHP**: Uso de `install-php-extensions` pré-compilado no `backend/Dockerfile` com Nginx + PHP-FPM orquestrados por `supervisord`.

## Alternativas Consideradas

1. **Provisionar Cluster Redis Obrigatório em Toda Instância**:
   - *Prós*: Menor latência para cache e filas de alto volume.
   - *Contras*: Consumo extra de RAM na VPS e ponto adicional de falha desnecessário para o perfil atual de tráfego, onde o driver `database` do Laravel 11 atende plenamente.
2. **Execução Manual de Seeders Pós-Deploy via SSH**:
   - *Prós*: Entrypoint mais enxuto.
   - *Contras*: Propenso a esquecimento humano em novos ambientes de homologação ou recuperação de desastres, quebrando o onboarding whitelabel por falta de registros em `planos`.

## Consequências

- **Positivas**:
  - Deploy *zero-touch* resiliente em Coolify/Docker Compose, imune a variáveis órfãs de Redis e a erros de Mixed Content em HTTPS.
- **Negativas / Trade-offs**:
  - Caso o projeto decida adotar Redis dedicado no futuro, será necessário ajustar explicitamente a trava de sanitização no `backend/docker/entrypoint.sh`.


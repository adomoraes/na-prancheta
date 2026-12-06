# Dependências do Sistema — Na Prancheta

> Gerado pelo **Reversa Scout** em 06/12/2026 (Re-extração pós-M3; fontes externas atualizadas para Google Fonts `Outfit` + `Roboto`)  
> Origem: `package.json` (Frontend), `index.html` (Fontes/GIS) e `backend/composer.json` (Backend)

---

## 1. Visão Geral

- **Gerenciadores de Pacotes**: `npm` (Frontend) e `composer` (Backend PHP)
- **Ambientes de Execução**:
  - **Frontend**: Node.js 22+ (build) + Navegador Web Moderno / PWA (Service Worker Workbox)
  - **Backend**: PHP `^8.2` + Laravel `^11.31` (API REST + SQLite/PostgreSQL)
- **Containers & Orquestração**: Docker (`Dockerfile`, `backend/Dockerfile`, `docker-compose.yml`, `docker-compose.prod.yml`)

---

## 2. Dependências do Frontend (`package.json`)

### 2.1 Produção (`dependencies`)

| Pacote | Versão Declarada | Finalidade / Papel no Sistema |
|---|---|---|
| `react` | `^19.0.1` | Biblioteca principal de interface reativa e gerenciamento de componentes. |
| `react-dom` | `^19.0.1` | Renderizador DOM do React 19 montado em `#root`. |
| `vite` | `^6.2.3` | Bundler ESM e servidor de desenvolvimento com proxy `/api` para o backend Laravel (`:8000`). |
| `@tailwindcss/vite` | `^4.1.14` | Plugin oficial de compilação nativa do Tailwind CSS v4 no Vite. |
| `@vitejs/plugin-react` | `^5.0.4` | Suporte a JSX/TSX e Fast Refresh para React 19. |
| `lucide-react` | `^0.546.0` | Biblioteca de ícones vetoriais utilizada em todas as telas, modais e barras de navegação. |
| `motion` | `^12.23.24` | Animações fluidas e transições de estado (Bottom Sheets, modais, banners e timelines). |
| `@google/genai` | `^2.4.0` | SDK oficial do Google Gemini para recursos generativos de apoio tático. |
| `express` | `^4.21.2` | Servidor HTTP Node utilitário disponível para empacotamento standalone. |
| `dotenv` | `^17.2.3` | Leitura de variáveis de ambiente `.env`. |

### 2.2 Desenvolvimento e PWA (`devDependencies`)

| Pacote | Versão Declarada | Finalidade |
|---|---|---|
| `typescript` | `~5.8.2` | Compilador e verificador estático de tipos (`tsc --noEmit`). |
| `vite-plugin-pwa` | `^1.3.0` | Geração automática de Web App Manifest e Service Worker Workbox para funcionamento PWA instalável. |
| `workbox-window` | `^7.4.1` | Comunicação cliente-Service Worker para detecção de modo offline e atualização do app (`usePwa.ts`). |
| `tailwindcss` | `^4.1.14` | Motor CSS utilitário Tailwind v4. |
| `autoprefixer` | `^10.4.21` | Prefixos de compatibilidade CSS entre navegadores. |
| `esbuild` | `^0.25.0` | Transpilador e minificador de alta performance usado pelo Vite. |
| `tsx` | `^4.21.0` | Executor de arquivos TypeScript em Node.js. |
| `@types/node` | `^22.14.0` | Definições de tipos do Node.js. |
| `@types/express` | `^4.17.21` | Definições de tipos do Express. |

---

## 3. Dependências do Backend (`backend/composer.json`)

### 3.1 Produção (`require`)

| Pacote | Versão Declarada | Finalidade / Papel no Sistema |
|---|---|---|
| `php` | `^8.2` | Runtime da API backend com tipagem forte, enums e atributos. |
| `laravel/framework` | `^11.31` | Framework backend principal (Eloquent ORM, Routing, Migrations, Middleware, Validation, Throttle). |
| `laravel/sanctum` | `^4.0` | Autenticação via Bearer Tokens (`personal_access_tokens`) com suporte a abilities e personificação ROOT. |
| `dedoc/scramble` | `^0.13.46` | Geração automática de especificação OpenAPI 3.1.0 e documentação interativa em `/docs/api` e `/docs/api.json`. |
| `laravel/tinker` | `^2.9` | REPL interativo para inspeção do domínio e banco de dados. |

### 3.2 Desenvolvimento e Testes (`require-dev`)

| Pacote | Versão Declarada | Finalidade |
|---|---|---|
| `phpunit/phpunit` | `^11.0.1` | Executor da suíte de 82 testes automatizados de integração e unidade (`php artisan test`). |
| `fakerphp/faker` | `^1.23` | Geração de dados sintéticos para factories e testes. |
| `laravel/pint` | `^1.13` | Formatador de código PHP segundo PSR-12 / preset Laravel. |
| `laravel/pail` | `^1.1` | Visualizador de logs em tempo real via CLI. |
| `laravel/sail` | `^1.26` | Ambiente Docker de desenvolvimento para Laravel. |
| `mockery/mockery` | `^1.6` | Biblioteca de dublês de teste e mocks. |
| `nunomaduro/collision` | `^8.1` | Relatórios detalhados de erros no console e em execuções do PHPUnit. |

---

## 4. Scripts de Automação

### 4.1 Scripts Frontend (`package.json`)

| Comando | Script Executado | Descrição |
|---|---|---|
| `npm start` / `npm run dev:all` | `./start.sh` | Inicializa simultaneamente o servidor Laravel (`:8000`) e o Vite (`:3000`). |
| `npm run dev` | `vite --port=3000 --host=0.0.0.0` | Inicia o servidor de desenvolvimento do frontend React + proxy `/api`. |
| `npm run build` | `vite build` | Gera o bundle otimizado de produção e Service Worker PWA em `dist/`. |
| `npm run preview` | `vite preview` | Serve localmente o bundle compilado em `dist/`. |
| `npm run lint` | `tsc --noEmit` | Executa checagem estática de tipos TypeScript em todo o projeto. |

### 4.2 Scripts Backend (`backend/composer.json` & `artisan`)

| Comando | Descrição |
|---|---|
| `php artisan serve` | Inicia o servidor HTTP da API REST na porta `8000`. |
| `php artisan migrate --seed` | Executa as 23 migrações e popula o banco com `DatabaseSeeder` / `PlanosSeeder`. |
| `php artisan test` | Executa a suíte completa do PHPUnit (82 testes / 425 asserções). |
| `php artisan scramble:export` | Exporta a especificação OpenAPI 3.1.0 para `backend/api.json`. |

# ContainerMaster

> **Plataforma multiplataforma para monitoramento, telemetria em tempo real e operação remota de containers Docker.**

![Python](https://img.shields.io/badge/Backend-FastAPI%20%7C%20Python%203.12-blue?logo=python)
![Go](https://img.shields.io/badge/Services-Go%201.23%20%7C%20Cobra-00ADD8?logo=go)
![Frontend](https://img.shields.io/badge/Frontend-Expo%20%7C%20React%20Native%20%7C%20TypeScript-000000?logo=react)
![Docker](https://img.shields.io/badge/Orchestration-Docker%20Compose-2496ED?logo=docker)
![WebSocket](https://img.shields.io/badge/Real--Time-WebSockets%20%7C%20SSE-FF6600)
![License](https://img.shields.io/badge/License-MIT-green)

---

## Visão Geral

O **ContainerMaster** resolve o desafio de monitorar e operar infraestrutura Docker remotamente (via Web, Mobile ou CLI) mantendo **segurança de acesso**, **baixa latência** e **telemetria em tempo real**.

Em vez de ser apenas um CRUD convencional ou expor o perigoso Docker socket diretamente à internet, a solução adota uma **arquitetura poliglota desacoplada**:

- **Backend de Negócio (Python / FastAPI):** Responsável por autenticação JWT, controle de acesso, auditoria de ações, gerenciamento de múltiplos servidores e agregação de estado.
- **Security Socket Proxy (Go):** Um reverse proxy customizado em Go intermediando o `/var/run/docker.sock` com filtragem estrita de rotas e métodos da Docker API, evitando escalada de privilégios.
- **Metrics Agent (Go Daemon):** Coletor de métricas de alta performance operando com concorrência nativa (goroutines e canais) para extração de estatísticas de CPU, memória e I/O de containers em tempo real sem sobrecarregar a API principal.
- **Frontend Multiplataforma (React Native / Expo):** Painel responsivo que roda na Web e em dispositivos móveis (Android e iOS), oferecendo streaming de logs, terminal interativo via WebSocket e chaveamento de túneis seguros (Tailscale).
- **CLI Nativa (`cmctl` em Go):** Utilitário de linha de comando baseado em Cobra para gerenciamento rápido diretamente no terminal.

---

## Arquitetura do Sistema

```mermaid
graph TD
    subgraph Clientes ["Clientes & Interfaces"]
        Web["Frontend Web (Expo / React Native)"]
        Mobile["App Mobile (Android / iOS)"]
        CLI["CLI Nativa cmctl (Go / Cobra)"]
    end

    subgraph Core ["Serviços da Aplicação"]
        Backend["Backend API (FastAPI / Python 3.12)<br/>:3000"]
        Proxy["Go Security Proxy (:2375)<br/>Filtro de Rotas & Métodos"]
        Agent["Go Metrics Agent (:9090)<br/>Telemetria Paralela & SSE"]
    end

    subgraph Infra ["Infraestrutura do Host"]
        DockerSock["/var/run/docker.sock"]
        Containers["Containers Docker & Stacks"]
    end

    Web -->|HTTP / REST| Backend
    Web -->|WebSocket (Logs & Terminal)| Backend
    Mobile -->|HTTP / WebSocket| Backend
    CLI -->|Comandos Diretos| DockerSock
    CLI -.->|Modo API| Backend

    Backend -->|TCP Filtrado (:2375)| Proxy
    Proxy -->|Socket Unix Restrito| DockerSock

    Backend -->|HTTP GET /metrics (:9090)| Agent
    Agent -->|Leitura de Estatísticas (ro)| DockerSock

    DockerSock --> Containers
```

---

## Modelo de Segurança & Docker Socket

Montar `/var/run/docker.sock` diretamente em aplicações com interface web é um risco clássico de segurança: qualquer vulnerabilidade na aplicação permite que um invasor assuma o controle total da máquina hospedeira (*root takeover*).

O ContainerMaster implementa **defesa em profundidade**:

1. **Isolamento de Acesso via Go Proxy:** O backend Python não monta o socket Docker diretamente. Ele se comunica via rede interna Docker com o `docker-proxy` em Go na porta `:2375`.
2. **Filtragem Estrita de Endpoints:** O proxy em Go inspeciona cada requisição e bloqueia endpoints potencialmente destrutivos ou de alto risco (ex: criação arbitrária de builds de imagens ou alterações em nós Swarm).
3. **Execução sem Novos Privilégios:** Todos os serviços de infraestrutura rodam sob diretivas `no-new-privileges:true`.
4. **Isolamento de Rede:** Os serviços comunicam-se através de uma rede bridge Docker dedicada (`containermaster-dev-net` / `containermaster-net`), expondo externamente apenas as portas de serviço necessárias.
5. **Autenticação & Auditoria:** Toda ação de ciclo de vida (iniciar, parar, pausar, reiniciar) requer autenticação JWT e é registrada na trilha de auditoria.

---

## Matriz de Plataformas & Funcionalidades

| Funcionalidade | Web | Mobile (Android / iOS) | CLI Go (`cmctl`) |
| :--- | :---: | :---: | :---: |
| **Dashboard de Métricas (CPU/RAM/Host)** | Sim | Sim | Sim (`status`) |
| **Ciclo de Vida (Start, Stop, Restart, Pause)** | Sim | Sim | Sim (`start`, `stop`, `ps`) |
| **Streaming de Logs ao Vivo (WebSocket)** | Sim | Sim | Sim (`logs -f`) |
| **Terminal Interativo Remoto (PTY/WebSocket)** | Sim | Sim | Direto |
| **Criação de Containers & Validação de Imagem** | Sim | Sim | Em roadmap |
| **Controle de Túnel Remoto (Tailscale)** | Sim | Sim | N/A |
| **Configuração de Múltiplos Servidores** | Sim | Sim | N/A |
| **Operação Offline / Local** | Sim | Sim | Sim |

---

## Estrutura do Repositório

```text
.
├── backend/        # API FastAPI (Python 3.12), autenticação, auditoria e WebSockets
├── proxy/          # Security Socket Proxy em Go (filtragem de chamadas Docker)
├── agent/          # Metrics Agent em Go (coletor paralelo de telemetria)
├── cli/            # CLI nativa cmctl em Go (Cobra framework)
├── frontend/       # Aplicação Expo / React Native (Web, Android, iOS)
├── shared/         # Tipos e esquemas compartilhados
├── scripts/        # Scripts utilitários de orquestração e testes smoke
└── docs/           # Documentação técnica, roadmaps e capturas de tela
```

---

## Demonstração Visual

| Dashboard & Telemetria em Tempo Real | Visão Mobile (App / Expo) |
| :---: | :---: |
| ![Dashboard](./assets/screenshots/02-dashboard.png) | ![Mobile](./assets/screenshots/02-dashboard-mobile.png) |

| Operação & Gestão de Containers | Terminal Interativo (WebSocket PTY) |
| :---: | :---: |
| ![Containers](./assets/screenshots/03-containers-list.png) | ![Terminal](./assets/screenshots/04-terminal.png) |

| Túnel Seguro Remoto (Tailscale) | Trilha de Auditoria & Segurança |
| :---: | :---: |
| ![Tailscale](./assets/screenshots/05-tailscale-tunnel.png) | ![Auditoria](./assets/screenshots/06-audit-logs.png) |

---

## Como Executar

### 1. Stack Completa com Docker (Recomendado)

O método mais simples sobe automaticamente o **Go Security Proxy**, o **Go Metrics Agent**, o **Backend FastAPI** e o **Frontend Web**:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
./scripts/docker-up.sh
```

Serviços expostos:
- **Frontend Web:** `http://localhost:8081`
- **Backend API & Swagger:** `http://localhost:3000` (documentação interativa em `/docs`)

*Se as portas padrão estiverem em uso, o script aloca automaticamente a próxima porta disponível.*

Para executar em background:
```bash
./scripts/docker-up.sh -d
```

### 2. Ambiente de Demonstração Rápida (Containers de Teste)

Para testar o dashboard, telemetria em tempo real e streaming de logs com containers ativos imediatamente sem afetar sua máquina:

```bash
# Sobe containers de demonstração leves (Nginx, Redis e um Worker com streaming contínuo de logs):
./scripts/demo-containers.sh start

# Para verificar o status dos containers de teste:
./scripts/demo-containers.sh status

# Para parar e remover os containers de teste quando concluir:
./scripts/demo-containers.sh stop
```

### 3. Execução do Backend em Modo Desenvolvimento Local

```bash
cd backend
cp .env.example .env
python3 -m venv .venv
source .venv/bin/activate
pip install -e .
uvicorn app.main:app --host 0.0.0.0 --port 3000 --reload
```

### 4. Execução do Frontend Local (Web, Android, iOS)

```bash
cd frontend
cp .env.example .env
npm install

# Versão Web:
npm run web

# Versão Mobile (requer Expo Go ou Emulador configurado):
npm run android
npm run ios
```

### 5. Utilizando a CLI em Go (`cmctl`)

```bash
cd cli
go build -o cmctl .

# Comandos disponíveis:
./cmctl version
./cmctl ps
./cmctl status
./cmctl logs <container_id>
./cmctl start <container_id>
./cmctl stop <container_id>
```

---

## Release & Deploy em Produção

O projeto possui fluxo de release orquestrado com imagens multi-stage e checklist operacional:

```bash
cp .env.release.example .env.release
cp backend/.env.example backend/.env
./scripts/deploy-release.sh
```

- Configuração de deploy: [`docker-compose.release.yml`](./docker-compose.release.yml)
- Checklist operacional de pré e pós-deploy: [`RELEASE_CHECKLIST.md`](./RELEASE_CHECKLIST.md)

---

## Qualidade & Testes Automatizados

O repositório mantém suítes de testes independentes para cada subsistema e um teste de fumaça (smoke test) end-to-end:

### Frontend
```bash
cd frontend
npm run verify       # Linting, typecheck e testes estáticos
```

### Backend (Python)
```bash
cd backend
python -m unittest discover -s tests -v
```

### Serviços em Go (Proxy, Agent e CLI)
```bash
cd proxy && go test -v ./...
cd ../agent && go test -v ./...
cd ../cli && go test -v ./...
```

### Smoke Test End-to-End da Stack
Valida todo o ciclo de vida (subida dos containers, autenticação JWT, chamadas de API e conexões WebSocket):

```bash
cp .env.example .env
cp backend/.env.example backend/.env
BACKEND_HOST_PORT=3300 FRONTEND_WEB_HOST_PORT=8181 docker compose up -d --build
BACKEND_URL=http://127.0.0.1:3300 FRONTEND_URL=http://127.0.0.1:8181 node scripts/smoke-test.mjs
docker compose down -v
```

---

## Variáveis de Ambiente Principais

| Variável | Descrição | Padrão |
| :--- | :--- | :--- |
| `PORT` | Porta de escuta da API backend | `3000` |
| `JWT_SECRET` | Chave simétrica para assinatura dos tokens JWT (mínimo 32 caracteres) | *Requer definição* |
| `DOCKER_HOST` | Endereço do Docker daemon ou do Go Security Proxy | `tcp://docker-proxy:2375` |
| `DOCKER_SOCKET_PATH`| Caminho do socket UNIX local do Docker | `/var/run/docker.sock` |
| `METRICS_AGENT_URL` | URL de comunicação interna com o daemon de métricas em Go | `http://metrics-agent:9090` |
| `API_TOKENS` | Tokens estáticos para autenticação M2M ou automações | *Opcional* |
| `CORS_ORIGIN` | Origens permitidas para requisições cross-origin (em prod não aceita `*`) | `*` (em dev) |
| `TAILSCALE_CLI_PATH`| Caminho do binário CLI do Tailscale para controle do túnel | `tailscale` |

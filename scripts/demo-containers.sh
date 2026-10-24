#!/usr/bin/env bash
# ==============================================================================
# ContainerMaster — Script para Gerenciamento de Containers de Demonstração
# ==============================================================================
# Sobe ou remove containers leves de teste (Nginx, Redis, Worker gerador de logs)
# para demonstração imediata do dashboard, streaming de logs e terminal.
#
# Uso:
#   ./scripts/demo-containers.sh start   # Inicia os containers de teste
#   ./scripts/demo-containers.sh stop    # Para e remove os containers de teste
#   ./scripts/demo-containers.sh status  # Exibe o status dos containers de teste
# ==============================================================================

set -euo pipefail

PREFIX="containermaster-demo"

start_demo() {
  echo "==> Iniciando containers de demonstração..."

  # 1. Nginx web server
  if ! docker ps -a --format '{{.Names}}' | grep -q "^${PREFIX}-nginx$"; then
    echo "  -> Criando container Web (Nginx)..."
    docker run -d \
      --name "${PREFIX}-nginx" \
      --restart unless-stopped \
      nginx:alpine >/dev/null
  else
    echo "  -> Container ${PREFIX}-nginx já existe. Iniciando..."
    docker start "${PREFIX}-nginx" >/dev/null
  fi

  # 2. Redis database
  if ! docker ps -a --format '{{.Names}}' | grep -q "^${PREFIX}-redis$"; then
    echo "  -> Criando container Cache (Redis)..."
    docker run -d \
      --name "${PREFIX}-redis" \
      --restart unless-stopped \
      redis:alpine >/dev/null
  else
    echo "  -> Container ${PREFIX}-redis já existe. Iniciando..."
    docker start "${PREFIX}-redis" >/dev/null
  fi

  # 3. Worker gerador de logs contínuos (ideal para testar streaming via WebSocket)
  if ! docker ps -a --format '{{.Names}}' | grep -q "^${PREFIX}-worker$"; then
    echo "  -> Criando container Worker de telemetria contínua..."
    docker run -d \
      --name "${PREFIX}-worker" \
      --restart unless-stopped \
      alpine:latest \
      sh -c '
        i=1
        while true; do
          echo "[$(date -u +\"%Y-%m-%dT%H:%M:%SZ\")] [WORKER-DEMO] Processando batch #$i | CPU load normal | Health: OK"
          i=$((i + 1))
          sleep 2
        done
      ' >/dev/null
  else
    echo "  -> Container ${PREFIX}-worker já existe. Iniciando..."
    docker start "${PREFIX}-worker" >/dev/null
  fi

  echo ""
  echo "✔ Containers de demonstração ativos:"
  docker ps --filter "name=${PREFIX}" --format "table {{.Names}}\t{{.Status}}\t{{.Image}}"
  echo ""
  echo "Agora você pode abrir o painel em http://localhost:8081 para visualizar telemetria, logs ao vivo e terminal!"
}

stop_demo() {
  echo "==> Parando e removendo containers de demonstração..."
  local containers
  containers=$(docker ps -a --filter "name=${PREFIX}" --format '{{.Names}}')

  if [[ -n "$containers" ]]; then
    # shellcheck disable=SC2086
    docker rm -f $containers >/dev/null
    echo "✔ Containers de demonstração removidos com sucesso."
  else
    echo "Nenhum container de demonstração encontrado."
  fi
}

status_demo() {
  echo "==> Status dos containers de demonstração (${PREFIX}-*):"
  docker ps -a --filter "name=${PREFIX}" --format "table {{.Names}}\t{{.Status}}\t{{.Image}}"
}

case "${1:-}" in
  start)
    start_demo
    ;;
  stop)
    stop_demo
    ;;
  status)
    status_demo
    ;;
  *)
    echo "Uso: $0 {start|stop|status}"
    exit 1
    ;;
esac

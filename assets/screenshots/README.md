# Guia de Screenshots e Demonstração Visual

Para enriquecer a vitrine técnica do **ContainerMaster**, adicione capturas de tela reais ou gravações curtas nesta pasta e vincule-as no [README.md](../../README.md).

---

## Capturas Recomendadas

### 1. `dashboard.png` (ou `.webp`)
- **Tela:** Dashboard principal.
- **Destaque:** Gráficos de telemetria em tempo real (CPU, memória e I/O do host e dos containers alimentados pelo agente em Go).

### 2. `terminal-ws.png` (ou `.gif`)
- **Tela:** Terminal interativo via WebSocket (`/ws/terminal/:containerId`).
- **Destaque:** Execução de comandos interativos (`sh`, `top`, `ls -la`) dentro de um container Docker em execução.

### 3. `streaming-logs.png` (ou `.gif`)
- **Tela:** Visualizador de logs com streaming em tempo real via WebSocket (`/ws/logs/:containerId`).
- **Destaque:** Botões de pausa/play de streaming, busca de logs e auto-scroll.

### 4. `container-lifecycle.png`
- **Tela:** Detalhes de um container específico.
- **Destaque:** Ações de ciclo de vida (Start, Stop, Restart, Pause), portas mapeadas e volumes montados.

### 5. `tailscale-tunnel.png`
- **Tela:** Painel de status e controle do túnel remoto (Tailscale).
- **Destaque:** Estado da conexão, IP de acesso remoto e chaveamento de conexão.

---

## Dica de Gravação de Demonstração (GIF / Vídeo Curto)

Grave um GIF de 15 a 30 segundos (usando ferramentas como **vokoscreenNG**, **Peek** ou **OBS**) demonstrando o fluxo operacional completo:
1. Login na aplicação.
2. Dashboard com telemetria atualizando ao vivo via agente Go.
3. Abertura do terminal interativo em um container via WebSocket.
4. Parada e reinício de um container com feedback visual instantâneo.

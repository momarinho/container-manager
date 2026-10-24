from __future__ import annotations

import os
from dataclasses import dataclass

from dotenv import find_dotenv, load_dotenv

# Carrega .env procurando no diretório do backend ou diretórios pais
_backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_backend_env = os.path.join(_backend_dir, ".env")
if os.path.isfile(_backend_env):
    load_dotenv(_backend_env)
else:
    load_dotenv(find_dotenv(usecwd=True))


def _get_int(name: str, default: int) -> int:
    value = os.getenv(name)
    if value is None or value == "":
        return default
    return int(value)


def _get_bool(name: str, default: bool) -> bool:
    value = os.getenv(name)
    if value is None or value == "":
        return default
    return value.lower() in ("1", "true", "yes", "on")


def _get_csv(name: str) -> tuple[str, ...]:
    return tuple(item.strip() for item in os.getenv(name, "").split(",") if item.strip())


@dataclass(frozen=True)
class AppConfig:
    app_name: str
    app_version: str
    app_commit_sha: str
    host: str
    port: int
    node_env: str
    log_level: str
    log_format: str
    enable_access_logs: bool
    jwt_secret: str
    jwt_expires_in: str
    jwt_refresh_expires_in: str
    api_tokens: tuple[str, ...]
    cors_origin: str
    docker_socket_path: str
    ws_ping_interval: int
    ws_ping_timeout: int
    rate_limit_window_ms: int
    rate_limit_max_requests: int
    stats_update_interval: int
    stats_history_size: int
    log_buffer_size: int
    log_flush_interval: int
    terminal_idle_timeout: int
    terminal_max_sessions: int
    tunnel_provider: str
    tunnel_status_poll_interval: int
    tailscale_cli_path: str
    tailscale_api_base_url: str
    tailscale_api_token: str
    tailscale_tailnet: str
    tailscale_auth_key: str
    tailscale_hostname: str
    tailscale_accept_dns: bool
    tailscale_accept_routes: bool
    tailscale_advertise_tags: tuple[str, ...]
    database_path: str
    initial_admin_username: str
    initial_admin_password: str
    metrics_agent_url: str


def load_config() -> AppConfig:
    jwt_secret = os.getenv("JWT_SECRET", "your_secret_key")
    if len(jwt_secret) < 32:
        raise ValueError("JWT_SECRET must be at least 32 characters")

    api_tokens = tuple(
        token.strip() for token in os.getenv("API_TOKENS", "").split(",") if token.strip()
    )

    node_env = os.getenv("NODE_ENV", "development").lower()
    cors_origin = os.getenv("CORS_ORIGIN", "*")
    if node_env == "production" and (not cors_origin or cors_origin.strip() == "*"):
        raise ValueError(
            "CORS_ORIGIN cannot be '*' in production mode. "
            "Please configure explicit allowed origins (e.g. 'https://app.example.com')."
        )

    docker_socket_path = (
            os.getenv("DOCKER_HOST") or os.getenv("DOCKER_SOCKET_PATH") or "/var/run/docker.sock"
    )

    return AppConfig(
        app_name=os.getenv("APP_NAME", "containermaster-backend"),
        app_version=os.getenv("APP_VERSION", "0.1.0"),
        app_commit_sha=os.getenv("APP_COMMIT_SHA", "local"),
        host=os.getenv("HOST", "0.0.0.0"),
        port=_get_int("PORT", 3000),
        node_env=node_env,
        log_level=os.getenv("LOG_LEVEL", "INFO").upper(),
        log_format=os.getenv("LOG_FORMAT", "text").lower(),
        enable_access_logs=_get_bool("ENABLE_ACCESS_LOGS", True),
        jwt_secret=jwt_secret,
        jwt_expires_in=os.getenv("JWT_EXPIRES_IN", "15m"),
        jwt_refresh_expires_in=os.getenv("JWT_REFRESH_EXPIRES_IN", "7d"),
        api_tokens=api_tokens,
        cors_origin=cors_origin,
        docker_socket_path=docker_socket_path,
        ws_ping_interval=_get_int("WS_PING_INTERVAL", 30000),
        ws_ping_timeout=_get_int("WS_PING_TIMEOUT", 5000),
        rate_limit_window_ms=_get_int("RATE_LIMIT_WINDOW_MS", 60000),
        rate_limit_max_requests=_get_int("RATE_LIMIT_MAX_REQUESTS", 100),
        stats_update_interval=_get_int("STATS_UPDATE_INTERVAL", 5000),
        stats_history_size=_get_int("STATS_HISTORY_SIZE", 100),
        log_buffer_size=_get_int("LOG_BUFFER_SIZE", 100),
        log_flush_interval=_get_int("LOG_FLUSH_INTERVAL", 100),
        terminal_idle_timeout=_get_int("TERMINAL_IDLE_TIMEOUT", 600000),
        terminal_max_sessions=_get_int("TERMINAL_MAX_SESSIONS", 10),
        tunnel_provider=os.getenv("TUNNEL_PROVIDER", "tailscale"),
        tunnel_status_poll_interval=_get_int("TUNNEL_STATUS_POLL_INTERVAL", 5000),
        tailscale_cli_path=os.getenv("TAILSCALE_CLI_PATH", "tailscale"),
        tailscale_api_base_url=os.getenv("TAILSCALE_API_BASE_URL", "https://api.tailscale.com"),
        tailscale_api_token=os.getenv("TAILSCALE_API_TOKEN", ""),
        tailscale_tailnet=os.getenv("TAILSCALE_TAILNET", ""),
        tailscale_auth_key=os.getenv("TAILSCALE_AUTH_KEY", ""),
        tailscale_hostname=os.getenv("TAILSCALE_HOSTNAME", "container-manager"),
        tailscale_accept_dns=_get_bool("TAILSCALE_ACCEPT_DNS", False),
        tailscale_accept_routes=_get_bool("TAILSCALE_ACCEPT_ROUTES", False),
        tailscale_advertise_tags=_get_csv("TAILSCALE_ADVERTISE_TAGS"),
        database_path=os.getenv("DATABASE_PATH", "database.db"),
        initial_admin_username=os.getenv("INITIAL_ADMIN_USERNAME")
        or os.getenv("INITIAL_ADMIN_USER")
        or "alice",
        initial_admin_password=os.getenv("INITIAL_ADMIN_PASSWORD", "password123"),
        metrics_agent_url=os.getenv("METRICS_AGENT_URL", "http://localhost:9090").rstrip("/"),
    )


config = load_config()

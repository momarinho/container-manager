import { Platform } from "react-native";
import { Colors } from "../../../constants/Colors";

export const monoFont = Platform.OS === "ios" ? "Menlo" : "monospace";
export const MAX_LOG_LINES = 400;

export type ContainerAction = "start" | "stop" | "restart" | "pause" | "unpause";
export type ContainerView = "overview" | "logs" | "actions";
export type LogFilter = "all" | "error" | "warn" | "info";
export type LogLevel = Exclude<LogFilter, "all">;
export type ExportFormat = "txt" | "json";

export interface QuickAction {
  action: ContainerAction;
  label: string;
  tone: "primary" | "danger" | "success";
  description: string;
}

export interface LogEntry {
  id: string;
  level: LogLevel;
  message: string;
  receivedAt: string;
}

export const LOG_FILTERS: { value: LogFilter; label: string }[] = [
  { value: "all", label: "ALL" },
  { value: "error", label: "ERROR" },
  { value: "warn", label: "WARN" },
  { value: "info", label: "INFO" },
];

export function formatBytes(value: number): string {
  if (!value) {
    return "0 B";
  }

  const units = ["B", "KB", "MB", "GB", "TB"];
  const exponent = Math.min(
    Math.floor(Math.log(value) / Math.log(1024)),
    units.length - 1,
  );
  const size = value / 1024 ** exponent;

  return `${size.toFixed(size >= 10 || exponent === 0 ? 0 : 1)} ${units[exponent]}`;
}

export function formatAge(createdAt: number): string {
  const seconds = Math.max(0, Math.floor(Date.now() / 1000) - createdAt);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (days > 0) {
    return `${days}d ${hours}h`;
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  return `${minutes}m`;
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function formatUptime(status: string, state: string): string {
  if (state !== "running" && state !== "paused") {
    return "Stopped";
  }

  const cleanedStatus = status.replace(/^Up\s+/i, "");
  return cleanedStatus || "Running";
}

export function getStatusTone(state: string): string {
  if (state === "running") {
    return Colors.success;
  }

  if (state === "paused") {
    return Colors.warning;
  }

  return Colors.error;
}

export function buildQuickActions(state: string): QuickAction[] {
  if (state === "running") {
    return [
      {
        action: "restart",
        label: "Restart",
        tone: "primary",
        description: "Reinicia o processo principal e sincroniza o estado na volta.",
      },
      {
        action: "pause",
        label: "Pause",
        tone: "primary",
        description: "Congela a execução sem parar o container.",
      },
      {
        action: "stop",
        label: "Stop",
        tone: "danger",
        description: "Encerra o container e atualiza o dashboard ao voltar.",
      },
    ];
  }

  if (state === "paused") {
    return [
      {
        action: "unpause",
        label: "Resume",
        tone: "success",
        description: "Retoma a execução do container pausado.",
      },
      {
        action: "stop",
        label: "Stop",
        tone: "danger",
        description: "Encerra o container a partir do estado pausado.",
      },
    ];
  }

  return [
    {
      action: "start",
      label: "Start",
      tone: "success",
      description: "Inicia o container e recarrega as métricas logo em seguida.",
    },
  ];
}

export function detectLogLevel(message: string): LogLevel {
  if (/\b(error|err|fatal|panic|failed|exception|critical)\b/i.test(message)) {
    return "error";
  }

  if (/\b(warn|warning|deprecated|retrying)\b/i.test(message)) {
    return "warn";
  }

  return "info";
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function getHighlightedParts(message: string, query: string) {
  if (!query) {
    return [{ value: message, isMatch: false }];
  }

  const pattern = new RegExp(`(${escapeRegExp(query)})`, "ig");

  return message
    .split(pattern)
    .filter((part) => part.length > 0)
    .map((part) => ({
      value: part,
      isMatch: part.toLowerCase() === query.toLowerCase(),
    }));
}

export function buildPlainLogs(entries: LogEntry[]): string {
  return entries.map((entry) => entry.message).join("\n");
}

export function buildLogExport(
  entries: LogEntry[],
  format: ExportFormat,
  metadata: {
    containerId: string;
    containerName: string;
    searchQuery: string;
    filter: LogFilter;
  },
): string {
  if (format === "json") {
    return JSON.stringify(
      {
        containerId: metadata.containerId,
        containerName: metadata.containerName,
        generatedAt: new Date().toISOString(),
        filter: metadata.filter,
        searchQuery: metadata.searchQuery || null,
        count: entries.length,
        logs: entries.map((entry) => ({
          id: entry.id,
          level: entry.level,
          receivedAt: entry.receivedAt,
          message: entry.message,
        })),
      },
      null,
      2,
    );
  }

  const header = [
    `Container: ${metadata.containerName}`,
    `Container ID: ${metadata.containerId}`,
    `Generated At: ${new Date().toISOString()}`,
    `Filter: ${metadata.filter.toUpperCase()}`,
    `Search: ${metadata.searchQuery || "none"}`,
    `Count: ${entries.length}`,
    "",
  ];

  const lines = entries.map(
    (entry) =>
      `[${entry.receivedAt}] [${entry.level.toUpperCase()}] ${entry.message}`,
  );

  return [...header, ...lines].join("\n");
}

function sanitizeFileSegment(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function buildLogFilename(name: string, format: ExportFormat): string {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const safeName = sanitizeFileSegment(name) || "container";

  return `${safeName}-logs-${timestamp}.${format}`;
}

export function downloadLogsFile(
  content: string,
  filename: string,
  mimeType: string,
): void {
  if (typeof document === "undefined" || typeof URL === "undefined") {
    throw new Error("Exportacao indisponivel neste ambiente.");
  }

  const blob = new Blob([content], { type: mimeType });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
}

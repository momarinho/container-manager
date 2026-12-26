import type {
  CreateContainerPort,
  CreateContainerVolume,
} from "../../types/container.types";

export const SUGGESTED_IMAGES = [
  "nginx:latest",
  "redis:7",
  "postgres:16",
  "node:20-alpine",
  "alpine:latest",
];

export function parseLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export function parseKeyValueLines(value: string): Record<string, string> {
  return parseLines(value).reduce<Record<string, string>>((result, line) => {
    const separatorIndex = line.indexOf("=");
    if (separatorIndex <= 0) {
      return result;
    }

    const key = line.slice(0, separatorIndex).trim();
    const rawValue = line.slice(separatorIndex + 1);
    if (!key) {
      return result;
    }

    result[key] = rawValue;
    return result;
  }, {});
}

export function parsePorts(value: string): CreateContainerPort[] {
  return parseLines(value).flatMap((line) => {
    const [portPart, protocolPart] = line.split("/");
    const protocol = protocolPart === "udp" ? "udp" : "tcp";
    const segments = portPart.split(":").map((segment) => segment.trim());

    if (segments.length === 1) {
      const containerPort = Number(segments[0]);
      if (!Number.isFinite(containerPort) || containerPort <= 0) {
        return [];
      }

      return [{ containerPort, protocol }];
    }

    if (segments.length === 2) {
      const [hostPortRaw, containerPortRaw] = segments;
      const hostPort = Number(hostPortRaw);
      const containerPort = Number(containerPortRaw);
      if (
        !Number.isFinite(hostPort) ||
        !Number.isFinite(containerPort) ||
        hostPort <= 0 ||
        containerPort <= 0
      ) {
        return [];
      }

      return [{ hostPort, containerPort, protocol }];
    }

    if (segments.length === 3) {
      const [hostIp, hostPortRaw, containerPortRaw] = segments;
      const hostPort = Number(hostPortRaw);
      const containerPort = Number(containerPortRaw);
      if (
        !hostIp ||
        !Number.isFinite(hostPort) ||
        !Number.isFinite(containerPort) ||
        hostPort <= 0 ||
        containerPort <= 0
      ) {
        return [];
      }

      return [{ hostIp, hostPort, containerPort, protocol }];
    }

    return [];
  });
}

export function parseVolumes(value: string): CreateContainerVolume[] {
  return parseLines(value).flatMap((line) => {
    const parts = line.split(":");
    if (parts.length < 2) {
      return [];
    }

    const source = parts[0]?.trim();
    const target = parts[1]?.trim();
    const mode = parts[2]?.trim().toLowerCase();

    if (!source || !target) {
      return [];
    }

    return [
      {
        source,
        target,
        readOnly: mode === "ro",
      },
    ];
  });
}


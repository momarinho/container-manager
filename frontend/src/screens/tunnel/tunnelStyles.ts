import { StyleSheet } from "react-native";
import { Colors } from "../../../constants/Colors";
import type { TunnelStatus } from "../../types/tunnel.types";

export function formatUpdatedAt(timestamp: number | null): string {
  if (!timestamp) {
    return "Nunca";
  }

  return new Date(timestamp).toLocaleTimeString();
}

export function getStatusColor(status: TunnelStatus | null): string {
  if (!status) {
    return Colors.outline;
  }

  if (status.connected) {
    return Colors.tertiary;
  }

  if (status.state === "connecting") {
    return Colors.warning;
  }

  if (status.state === "needs_login" || status.state === "error") {
    return Colors.error;
  }

  return Colors.outline;
}

export function getStatusLabel(status: TunnelStatus | null): string {
  if (!status) {
    return "UNKNOWN";
  }

  if (status.connected) {
    return "CONNECTED";
  }

  if (status.state === "connecting") {
    return "CONNECTING";
  }

  if (status.state === "needs_login") {
    return "NEEDS_LOGIN";
  }

  if (status.state === "error") {
    return "ERROR";
  }

  return "DISCONNECTED";
}

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingTop: 48,
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 16,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  loadingText: {
    color: Colors.textMuted,
    fontSize: 15,
  },
  header: {
    gap: 12,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerEyebrow: {
    color: Colors.primary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
  },
  headerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(65, 71, 82, 0.2)",
  },
  heroCard: {
    backgroundColor: Colors.surfaceLow,
    borderWidth: 1,
    borderColor: Colors.outline,
    padding: 18,
    gap: 18,
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  heroCopy: {
    flex: 1,
    gap: 6,
  },
  heroTitle: {
    color: Colors.onSurface,
    fontSize: 28,
    fontWeight: "700",
  },
  heroSubtitle: {
    color: Colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.outline,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  liveBadgeText: {
    color: Colors.onSurface,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.1,
  },
  metricsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  metricCard: {
    minWidth: "47%",
    flex: 1,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.outline,
    padding: 12,
    gap: 6,
  },
  metricLabel: {
    color: Colors.textSubtle,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.1,
  },
  metricValue: {
    color: Colors.onSurface,
    fontSize: 15,
    fontWeight: "700",
  },
  errorCard: {
    backgroundColor: "rgba(255, 180, 171, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(255, 180, 171, 0.2)",
    padding: 14,
    gap: 6,
  },
  errorTitle: {
    color: Colors.error,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
  },
  errorText: {
    color: Colors.onSurface,
    fontSize: 13,
    lineHeight: 18,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    color: Colors.onSurface,
    fontSize: 16,
    fontWeight: "700",
  },
  sectionCard: {
    backgroundColor: Colors.surfaceLow,
    borderWidth: 1,
    borderColor: Colors.outline,
    padding: 16,
    gap: 12,
  },
  keyValueRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
  },
  keyLabel: {
    color: Colors.textSubtle,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
  },
  keyValue: {
    flex: 1,
    color: Colors.onSurface,
    fontSize: 13,
    textAlign: "right",
  },
  fieldBlock: {
    gap: 6,
  },
  fieldLabel: {
    color: Colors.textSubtle,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.1,
  },
  input: {
    minHeight: 48,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.outline,
    color: Colors.onSurface,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.outline,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 16,
  },
  switchLabel: {
    flex: 1,
    color: Colors.onSurface,
    fontSize: 12,
    fontWeight: "600",
  },
  actionsRow: {
    gap: 10,
  },
  primaryButton: {
    minHeight: 48,
    backgroundColor: Colors.primaryContainer,
    justifyContent: "center",
    alignItems: "center",
  },
  primaryButtonText: {
    color: Colors.background,
    fontSize: 14,
    fontWeight: "700",
  },
  secondaryButton: {
    minHeight: 48,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.outline,
    justifyContent: "center",
    alignItems: "center",
  },
  secondaryButtonText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: "700",
  },
  dangerButton: {
    minHeight: 48,
    backgroundColor: "rgba(255, 180, 171, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(255, 180, 171, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  dangerButtonText: {
    color: Colors.error,
    fontSize: 14,
    fontWeight: "700",
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  emptyText: {
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  healthRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  healthDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 5,
    backgroundColor: Colors.warning,
  },
  healthText: {
    flex: 1,
    color: Colors.onSurface,
    fontSize: 13,
    lineHeight: 18,
  },
});

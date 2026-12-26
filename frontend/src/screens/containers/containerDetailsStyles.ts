import { StyleSheet } from "react-native";
import { Colors } from "../../../constants/Colors";
import { monoFont } from "./containerDetailsHelpers";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 28,
    paddingBottom: 32,
    gap: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    color: Colors.onSurface,
    fontSize: 14,
    textAlign: "center",
  },
  backButtonStandalone: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: Colors.surfaceHigh,
    borderRadius: 10,
  },
  backButtonStandaloneText: {
    color: Colors.onSurface,
    fontWeight: "600",
  },
  header: {
    gap: 14,
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  headerBody: {
    flex: 1,
    gap: 6,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  eyebrow: {
    color: Colors.primary,
    fontSize: 11,
    fontFamily: monoFont,
    letterSpacing: 1.5,
  },
  title: {
    color: Colors.onSurface,
    fontSize: 28,
    fontWeight: "700",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  statusText: {
    color: Colors.textMuted,
    fontSize: 13,
    fontWeight: "600",
  },
  statusMeta: {
    color: Colors.textSubtle,
    fontSize: 12,
    fontFamily: monoFont,
  },
  heroCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 16,
    gap: 14,
  },
  metricGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  metricCard: {
    minWidth: "47%",
    flexGrow: 1,
    backgroundColor: Colors.surfaceHigh,
    borderRadius: 14,
    padding: 14,
    gap: 4,
  },
  metricLabel: {
    color: Colors.textSubtle,
    fontSize: 11,
    fontFamily: monoFont,
    letterSpacing: 1.2,
  },
  metricValue: {
    color: Colors.onSurface,
    fontSize: 18,
    fontWeight: "700",
  },
  loadErrorCard: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "rgba(255, 180, 171, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(255, 180, 171, 0.2)",
  },
  loadErrorText: {
    color: Colors.error,
    fontSize: 13,
  },
  tabBar: {
    flexDirection: "row",
    gap: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    paddingVertical: 12,
    backgroundColor: Colors.surface,
  },
  tabButtonActive: {
    backgroundColor: Colors.primaryContainer,
  },
  tabButtonText: {
    color: Colors.textMuted,
    fontWeight: "600",
    fontSize: 13,
  },
  tabButtonTextActive: {
    color: Colors.onSurface,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    color: Colors.textSubtle,
    fontSize: 11,
    fontFamily: monoFont,
    letterSpacing: 1.5,
    paddingHorizontal: 4,
  },
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  infoRow: {
    gap: 4,
  },
  infoLabel: {
    color: Colors.textSubtle,
    fontSize: 11,
    fontFamily: monoFont,
    letterSpacing: 1.1,
  },
  infoValue: {
    color: Colors.onSurface,
    fontSize: 14,
    fontWeight: "500",
  },
  infoValueMultiline: {
    lineHeight: 20,
  },
  emptySectionText: {
    color: Colors.textMuted,
    fontSize: 14,
  },
  stackBlock: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: Colors.surfaceHigh,
    gap: 4,
  },
  stackTitle: {
    color: Colors.onSurface,
    fontSize: 14,
    fontWeight: "700",
  },
  stackValue: {
    color: Colors.textMuted,
    fontSize: 13,
    fontFamily: monoFont,
  },
  stackMeta: {
    color: Colors.textSubtle,
    fontSize: 12,
  },
  codeLine: {
    color: Colors.onSurface,
    fontSize: 13,
    fontFamily: monoFont,
    lineHeight: 20,
    backgroundColor: Colors.surfaceHigh,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  logsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  logsStatusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logsStatusDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  logsStatusText: {
    color: Colors.textMuted,
    fontSize: 12,
    fontFamily: monoFont,
    letterSpacing: 1.1,
  },
  logsClearButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: Colors.surfaceHigh,
  },
  logsClearButtonText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: "600",
  },
  logsErrorText: {
    color: Colors.error,
    fontSize: 12,
  },
  logsToolbar: {
    gap: 12,
  },
  logsSearchInput: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(65, 71, 82, 0.5)",
    backgroundColor: Colors.surfaceHigh,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: Colors.onSurface,
    fontSize: 14,
  },
  logsFilterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  logsFilterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: Colors.surfaceHigh,
    borderWidth: 1,
    borderColor: "transparent",
  },
  logsFilterChipActive: {
    backgroundColor: "rgba(88, 166, 255, 0.16)",
    borderColor: "rgba(88, 166, 255, 0.35)",
  },
  logsFilterChipText: {
    color: Colors.textMuted,
    fontSize: 12,
    fontFamily: monoFont,
    letterSpacing: 0.8,
  },
  logsFilterChipTextActive: {
    color: Colors.onSurface,
  },
  logsFilterChipCount: {
    color: Colors.textSubtle,
    fontSize: 11,
    fontFamily: monoFont,
  },
  logsFilterChipCountActive: {
    color: Colors.primary,
  },
  logsSummaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 10,
  },
  logsSummaryText: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  logsActionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  logsActionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Colors.primaryContainer,
  },
  logsActionButtonDisabled: {
    opacity: 0.45,
  },
  logsActionButtonText: {
    color: Colors.onSurface,
    fontSize: 12,
    fontWeight: "700",
  },
  logsPanel: {
    minHeight: 280,
    maxHeight: 420,
    borderRadius: 14,
    backgroundColor: "#0b0f14",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  logsPanelContent: {
    gap: 10,
  },
  logRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  logLevelBadge: {
    marginTop: 2,
    minWidth: 56,
    alignItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  logLevelBadgeError: {
    backgroundColor: "rgba(255, 180, 171, 0.12)",
    borderColor: "rgba(255, 180, 171, 0.26)",
  },
  logLevelBadgeWarn: {
    backgroundColor: "rgba(245, 158, 11, 0.12)",
    borderColor: "rgba(245, 158, 11, 0.3)",
  },
  logLevelBadgeInfo: {
    backgroundColor: "rgba(16, 185, 129, 0.12)",
    borderColor: "rgba(16, 185, 129, 0.28)",
  },
  logLevelBadgeText: {
    fontSize: 10,
    fontFamily: monoFont,
    letterSpacing: 0.8,
  },
  logLevelBadgeTextError: {
    color: Colors.error,
  },
  logLevelBadgeTextWarn: {
    color: Colors.warning,
  },
  logLevelBadgeTextInfo: {
    color: Colors.success,
  },
  logLine: {
    flex: 1,
    color: "#d8f4e1",
    fontSize: 12,
    fontFamily: monoFont,
    lineHeight: 18,
  },
  logHighlight: {
    backgroundColor: "rgba(245, 158, 11, 0.3)",
    color: "#fff5cf",
  },
  logsEmptyText: {
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  actionCard: {
    gap: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: Colors.surfaceHigh,
  },
  actionCardCopy: {
    gap: 6,
  },
  actionCardTitle: {
    color: Colors.onSurface,
    fontSize: 16,
    fontWeight: "700",
  },
  actionCardDescription: {
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.primaryContainer,
    justifyContent: "center",
  },
  actionButtonDanger: {
    backgroundColor: "#7f1d1d",
  },
  actionButtonSuccess: {
    backgroundColor: "#166534",
  },
  actionButtonText: {
    color: Colors.onSurface,
    fontWeight: "700",
    fontSize: 13,
  },
});

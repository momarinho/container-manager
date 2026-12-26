import { StyleSheet } from "react-native";
import { Colors } from "../../../constants/Colors";

export function formatUptime(hours: number): string {
  if (hours < 24) {
    return `${hours}H`;
  }

  const days = Math.floor(hours / 24);
  const remainder = hours % 24;
  return `${days}D ${remainder}H`;
}

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingBottom: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: 12,
    color: Colors.onSurface,
    fontSize: 14,
  },
  header: {
    backgroundColor: Colors.surface,
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 16,
    gap: 12,
  },
  titleContainer: {
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.onSurface,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 10,
    color: Colors.textSubtle,
    fontFamily: "monospace",
    letterSpacing: 1,
  },
  headerActions: {
    position: "absolute",
    top: 48,
    right: 16,
    flexDirection: "row",
    gap: 8,
  },
  headerButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: Colors.surfaceVariant,
    justifyContent: "center",
    alignItems: "center",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surfaceVariant,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: Colors.onSurface,
    fontSize: 14,
  },
  loadErrorCard: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "rgba(255, 180, 171, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(255, 180, 171, 0.2)",
  },
  loadErrorText: {
    color: Colors.error,
    fontSize: 13,
  },
  autoRefreshContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  autoRefreshLabel: {
    fontSize: 12,
    color: Colors.textMuted,
    flex: 1,
  },
  connectedDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.success,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surfaceVariant,
    borderRadius: 8,
    padding: 12,
  },
  statLabel: {
    fontSize: 9,
    color: Colors.textSubtle,
    fontFamily: "monospace",
    letterSpacing: 1,
    marginBottom: 8,
  },
  statValueContainer: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
    fontFamily: "monospace",
  },
  statUnit: {
    fontSize: 10,
    color: Colors.textMuted,
    marginLeft: 2,
  },
  section: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  sectionTitle: {
    fontSize: 11,
    color: Colors.textSubtle,
    fontFamily: "monospace",
    letterSpacing: 1.5,
  },
  sectionHint: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  emptyText: {
    textAlign: "center",
    color: Colors.textMuted,
    fontSize: 14,
    marginTop: 24,
  },
  card: {
    backgroundColor: Colors.surfaceVariant,
    borderRadius: 14,
    padding: 16,
    borderLeftWidth: 3,
    gap: 14,
  },
  cardRunning: {
    borderLeftColor: Colors.success,
  },
  cardStopped: {
    borderLeftColor: Colors.outline,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  cardHeaderBody: {
    flex: 1,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.onSurface,
    marginBottom: 2,
  },
  cardId: {
    fontSize: 11,
    color: Colors.textSubtle,
    fontFamily: "monospace",
  },
  detailsBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: Colors.surface,
  },
  detailsBadgeText: {
    color: Colors.primary,
    fontSize: 10,
    fontFamily: "monospace",
    letterSpacing: 1.1,
  },
  cardMetrics: {
    gap: 4,
  },
  cardMetric: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  cardActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: Colors.surface,
  },
  actionButtonText: {
    fontSize: 12,
    color: Colors.onSurface,
    fontWeight: "500",
  },
});

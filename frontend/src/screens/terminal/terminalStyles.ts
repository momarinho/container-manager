import { Platform, StyleSheet } from "react-native";
import { Colors } from "../../../constants/Colors";

export const monoFont = Platform.OS === "ios" ? "Menlo" : "monospace";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: 16,
    paddingTop: 48,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: Colors.onSurface,
    marginLeft: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 2,
    color: Colors.secondary,
  },
  selectedContainerName: {
    fontSize: 12,
    color: Colors.outline,
    marginLeft: 8,
  },
  disconnectButton: {
    padding: 8,
  },
  switchContainerButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Colors.surfaceHigh,
  },
  switchContainerButtonText: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  errorBanner: {
    backgroundColor: "rgba(255, 180, 171, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(255, 180, 171, 0.2)",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: Colors.error,
    fontSize: 14,
  },
  sessionActions: {
    marginBottom: 12,
    alignItems: "flex-start",
  },
  reconnectButton: {
    backgroundColor: Colors.surfaceHigh,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  reconnectButtonText: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: "600",
  },
  terminalContainer: {
    flex: 1,
    backgroundColor: "#000",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(65, 71, 82, 0.1)",
    marginBottom: 16,
    overflow: "hidden",
  },
  terminalScroll: {
    flex: 1,
  },
  terminalContent: {
    padding: 16,
  },
  terminalOutput: {
    color: "#c9f1d5",
    fontFamily: monoFont,
    fontSize: 14,
    lineHeight: 20,
  },
  cursor: {
    width: 8,
    height: 20,
    backgroundColor: Colors.primary,
  },
  inputArea: {
    paddingBottom: 24,
    gap: 8,
  },
  controlBar: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  controlBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: Colors.surfaceHigh,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  controlBtnText: {
    color: Colors.primary,
    fontFamily: monoFont,
    fontSize: 12,
    fontWeight: "700",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  commandsBtn: {
    padding: 12,
    backgroundColor: Colors.surfaceHigh,
    borderRadius: 12,
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: "#000",
    borderRadius: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    color: Colors.onSurface,
    fontFamily: monoFont,
    fontSize: 14,
  },
  sendBtn: {
    backgroundColor: Colors.primaryContainer,
    padding: 14,
    borderRadius: 12,
  },
  sendBtnDisabled: {
    opacity: 0.5,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: Colors.onSurface,
  },
  emptyDescription: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: "center",
    paddingHorizontal: 32,
  },
  primaryButton: {
    backgroundColor: Colors.primaryContainer,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  primaryButtonText: {
    color: Colors.background,
    fontSize: 16,
    fontWeight: "bold",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 48,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: Colors.onSurface,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    color: Colors.textMuted,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textMuted,
    textAlign: "center",
  },
  modalContainerItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceHigh,
  },
  modalContainerItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  modalContainerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.tertiary,
  },
  modalContainerInfo: {
    gap: 4,
  },
  modalContainerName: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.onSurface,
  },
  modalContainerImage: {
    fontSize: 14,
    color: Colors.textMuted,
  },
  commandsList: {
    flex: 1,
  },
  commandCategory: {
    marginBottom: 24,
  },
  commandCategoryTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: Colors.textSubtle,
    fontFamily: monoFont,
    letterSpacing: 1.2,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  commandItem: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceHigh,
  },
  commandText: {
    color: Colors.onSurface,
    fontSize: 15,
    fontFamily: monoFont,
  },
});

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as FileSystem from "expo-file-system/legacy";
import {
  Clipboard,
  Platform,
  ScrollView,
  Share,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors } from "../../../constants/Colors";
import ActionFeedbackBanner, {
  type ActionFeedback,
} from "../../components/ActionFeedbackBanner";
import { useWebSocket } from "../../hooks/useWebSocket";
import {
  buildLogExport,
  buildLogFilename,
  buildPlainLogs,
  detectLogLevel,
  downloadLogsFile,
  getHighlightedParts,
  LOG_FILTERS,
  MAX_LOG_LINES,
  type ExportFormat,
  type LogEntry,
  type LogFilter,
} from "./containerDetailsHelpers";
import { styles } from "./containerDetailsStyles";

interface ContainerLogsTabProps {
  containerId: string;
  primaryName: string;
  active: boolean;
}

export default function ContainerLogsTab({
  containerId,
  primaryName,
  active,
}: ContainerLogsTabProps) {
  const [logEntries, setLogEntries] = useState<LogEntry[]>([]);
  const [logFilter, setLogFilter] = useState<LogFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [logsFeedback, setLogsFeedback] = useState<ActionFeedback | null>(null);
  const logSequence = useRef(0);

  useEffect(() => {
    logSequence.current = 0;
    setLogEntries([]);
    setLogFilter("all");
    setSearchQuery("");
    setLogsFeedback(null);
  }, [containerId]);

  useEffect(() => {
    if (!logsFeedback) {
      return;
    }

    const timeout = setTimeout(() => {
      setLogsFeedback(null);
    }, 2500);

    return () => clearTimeout(timeout);
  }, [logsFeedback]);

  const trimmedSearchQuery = searchQuery.trim();
  const logsEnabled = Boolean(containerId) && active;
  const { isConnected: logsConnected, error: logsError } = useWebSocket<string>(
    `/logs/${containerId}`,
    (chunk) => {
      const lines = chunk
        .replace(/\u0000/g, "")
        .split(/\r?\n/)
        .filter((line) => line.length > 0);

      if (lines.length === 0) {
        return;
      }

      const receivedAt = new Date().toISOString();
      const entries = lines.map((message) => ({
        id: `${containerId}-${logSequence.current++}`,
        level: detectLogLevel(message),
        message,
        receivedAt,
      }));

      setLogEntries((current) =>
        [...current, ...entries].slice(-MAX_LOG_LINES),
      );
    },
    logsEnabled,
  );

  const logCounts = useMemo(
    () =>
      logEntries.reduce<Record<LogFilter, number>>(
        (counts, entry) => {
          counts.all += 1;
          counts[entry.level] += 1;
          return counts;
        },
        { all: 0, error: 0, warn: 0, info: 0 },
      ),
    [logEntries],
  );

  const visibleLogEntries = useMemo(() => {
    const normalizedQuery = trimmedSearchQuery.toLowerCase();

    return logEntries.filter((entry) => {
      const matchesFilter = logFilter === "all" || entry.level === logFilter;
      const matchesSearch =
        normalizedQuery.length === 0 ||
        entry.message.toLowerCase().includes(normalizedQuery);

      return matchesFilter && matchesSearch;
    });
  }, [logEntries, logFilter, trimmedSearchQuery]);

  const setLogsBanner = useCallback(
    (tone: ActionFeedback["tone"], message: string) => {
      setLogsFeedback({ tone, message });
    },
    [],
  );

  const handleCopyLogs = useCallback(async () => {
    if (visibleLogEntries.length === 0) {
      setLogsBanner("error", "Nenhuma linha visivel para copiar.");
      return;
    }

    try {
      Clipboard.setString(buildPlainLogs(visibleLogEntries));
      setLogsBanner(
        "success",
        `${visibleLogEntries.length} linhas copiadas para a area de transferencia.`,
      );
    } catch (error) {
      console.error("Error copying logs:", error);
      setLogsBanner("error", "Nao foi possivel copiar os logs.");
    }
  }, [setLogsBanner, visibleLogEntries]);

  const handleExportLogs = useCallback(
    async (format: ExportFormat) => {
      if (visibleLogEntries.length === 0) {
        setLogsBanner("error", "Nenhuma linha visivel para exportar.");
        return;
      }

      try {
        const filename = buildLogFilename(primaryName, format);
        const content = buildLogExport(visibleLogEntries, format, {
          containerId,
          containerName: primaryName,
          searchQuery: trimmedSearchQuery,
          filter: logFilter,
        });

        if (Platform.OS === "web") {
          downloadLogsFile(
            content,
            filename,
            format === "json" ? "application/json" : "text/plain",
          );
          setLogsBanner(
            "success",
            `Exportacao ${format.toUpperCase()} iniciada.`,
          );
          return;
        }

        const baseDirectory =
          FileSystem.cacheDirectory ?? FileSystem.documentDirectory;

        if (!baseDirectory) {
          throw new Error("No writable directory available.");
        }

        const fileUri = `${baseDirectory}${filename}`;
        await FileSystem.writeAsStringAsync(fileUri, content);

        const shareUri =
          Platform.OS === "android"
            ? await FileSystem.getContentUriAsync(fileUri)
            : fileUri;

        await Share.share({
          title: filename,
          url: shareUri,
          message: `Export ${format.toUpperCase()} de logs: ${primaryName}`,
        });

        setLogsBanner(
          "success",
          `Arquivo ${format.toUpperCase()} pronto para compartilhamento.`,
        );
      } catch (error) {
        console.error("Error exporting logs:", error);
        setLogsBanner("error", "Nao foi possivel exportar os logs.");
      }
    },
    [
      containerId,
      logFilter,
      primaryName,
      setLogsBanner,
      trimmedSearchQuery,
      visibleLogEntries,
    ],
  );

  if (!active) {
    return null;
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Live Logs</Text>
      <View style={styles.sectionCard}>
          <View style={styles.logsHeader}>
            <View style={styles.logsStatusBadge}>
              <View
                style={[
                  styles.logsStatusDot,
                  {
                    backgroundColor: logsConnected
                      ? Colors.success
                      : Colors.outline,
                  },
                ]}
              />
              <Text style={styles.logsStatusText}>
                {logsConnected ? "STREAMING" : "WAITING_CONNECTION"}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.logsClearButton}
              onPress={() => {
                setLogEntries([]);
                setLogsFeedback(null);
              }}
            >
              <Text style={styles.logsClearButtonText}>Clear</Text>
            </TouchableOpacity>
          </View>

          {logsError ? (
            <Text style={styles.logsErrorText}>{logsError}</Text>
          ) : null}

          <View style={styles.logsToolbar}>
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Buscar nos logs"
              placeholderTextColor={Colors.textPlaceholder}
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.logsSearchInput}
            />

            <View style={styles.logsFilterRow}>
              {LOG_FILTERS.map((filterOption) => {
                const isActive = logFilter === filterOption.value;

                return (
                  <TouchableOpacity
                    key={filterOption.value}
                    style={[
                      styles.logsFilterChip,
                      isActive && styles.logsFilterChipActive,
                    ]}
                    onPress={() => setLogFilter(filterOption.value)}
                  >
                    <Text
                      style={[
                        styles.logsFilterChipText,
                        isActive && styles.logsFilterChipTextActive,
                      ]}
                    >
                      {filterOption.label}
                    </Text>
                    <Text
                      style={[
                        styles.logsFilterChipCount,
                        isActive && styles.logsFilterChipCountActive,
                      ]}
                    >
                      {String(logCounts[filterOption.value])}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.logsSummaryRow}>
              <Text style={styles.logsSummaryText}>
                {visibleLogEntries.length} de {logEntries.length} linhas visiveis
              </Text>

              <View style={styles.logsActionsRow}>
                <TouchableOpacity
                  style={[
                    styles.logsActionButton,
                    visibleLogEntries.length === 0 && styles.logsActionButtonDisabled,
                  ]}
                  onPress={() => void handleCopyLogs()}
                  disabled={visibleLogEntries.length === 0}
                >
                  <Text style={styles.logsActionButtonText}>Copy</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.logsActionButton,
                    visibleLogEntries.length === 0 && styles.logsActionButtonDisabled,
                  ]}
                  onPress={() => void handleExportLogs("txt")}
                  disabled={visibleLogEntries.length === 0}
                >
                  <Text style={styles.logsActionButtonText}>Export TXT</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.logsActionButton,
                    visibleLogEntries.length === 0 && styles.logsActionButtonDisabled,
                  ]}
                  onPress={() => void handleExportLogs("json")}
                  disabled={visibleLogEntries.length === 0}
                >
                  <Text style={styles.logsActionButtonText}>Export JSON</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <ActionFeedbackBanner feedback={logsFeedback} />

          <ScrollView
            style={styles.logsPanel}
            contentContainerStyle={styles.logsPanelContent}
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
          >
            {logEntries.length === 0 ? (
              <Text style={styles.logsEmptyText}>
                {logsConnected
                  ? "Aguardando novas linhas de log..."
                  : "Abra esta aba para iniciar o stream e aguarde a conexao."}
              </Text>
            ) : visibleLogEntries.length > 0 ? (
              visibleLogEntries.map((entry) => (
                <View key={entry.id} style={styles.logRow}>
                  <View
                    style={[
                      styles.logLevelBadge,
                      entry.level === "error" && styles.logLevelBadgeError,
                      entry.level === "warn" && styles.logLevelBadgeWarn,
                      entry.level === "info" && styles.logLevelBadgeInfo,
                    ]}
                  >
                    <Text
                      style={[
                        styles.logLevelBadgeText,
                        entry.level === "error" && styles.logLevelBadgeTextError,
                        entry.level === "warn" && styles.logLevelBadgeTextWarn,
                        entry.level === "info" && styles.logLevelBadgeTextInfo,
                      ]}
                    >
                      {entry.level.toUpperCase()}
                    </Text>
                  </View>

                  <Text style={styles.logLine}>
                    {getHighlightedParts(entry.message, trimmedSearchQuery).map(
                      (part, index) => (
                        <Text
                          key={`${entry.id}-${index}`}
                          style={part.isMatch ? styles.logHighlight : undefined}
                        >
                          {part.value}
                        </Text>
                      ),
                    )}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.logsEmptyText}>
                Nenhuma linha corresponde aos filtros atuais.
              </Text>
            )}
          </ScrollView>
      </View>
    </View>
  );
}

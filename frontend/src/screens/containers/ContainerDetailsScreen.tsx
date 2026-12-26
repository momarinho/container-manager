import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import {
  Pause,
  Play,
  RotateCw,
  Square,
  X,
} from "lucide-react-native";
import { Colors } from "../../../constants/Colors";
import ActionFeedbackBanner from "../../components/ActionFeedbackBanner";
import { queryClient } from "../../config/queryClient";
import { useContainerDetailsQuery } from "../../hooks/queries";
import { useContainerAction } from "../../hooks/useContainerAction";
import { containersService } from "../../services/containers.service";
import type { ContainerStats } from "../../types/container.types";
import ContainerLogsTab from "./ContainerLogsTab";
import {
  buildQuickActions,
  formatAge,
  formatBytes,
  formatPercent,
  formatUptime,
  getStatusTone,
  type ContainerAction,
  type ContainerView,
} from "./containerDetailsHelpers";
import { styles } from "./containerDetailsStyles";

interface Props {
  containerId: string;
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

function KeyValue({
  label,
  value,
  multiline = false,
}: {
  label: string;
  value: string;
  multiline?: boolean;
}) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, multiline && styles.infoValueMultiline]}>
        {value}
      </Text>
    </View>
  );
}

export default function ContainerDetailsScreen({ containerId }: Props) {
  const router = useRouter();
  const {
    clearFeedback,
    feedback,
    pendingAction,
    runAction,
  } = useContainerAction();

  const {
    data: details = null,
    isLoading: loadingDetails,
    refetch: refetchDetails,
    error: detailsQueryError,
  } = useContainerDetailsQuery(containerId);

  const [stats, setStats] = useState<ContainerStats | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [statsUnavailable, setStatsUnavailable] = useState(false);
  const [activeView, setActiveView] = useState<ContainerView>("overview");

  const loading = loadingDetails && !details;
  const loadError = !containerId
    ? "Container invalido."
    : detailsQueryError
      ? "Nao foi possivel carregar os detalhes do container."
      : null;

  const loadStats = useCallback(async () => {
    if (!containerId) {
      return;
    }
    try {
      const statsResult = await containersService.getStats(containerId);
      setStats(statsResult);
      setStatsUnavailable(false);
    } catch (statsError) {
      console.error("Error loading container stats:", statsError);
      setStatsUnavailable(true);
    }
  }, [containerId]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  const primaryName = details?.names[0]?.replace(/^\//, "") || "Unnamed container";
  const quickActions = useMemo(
    () => buildQuickActions(details?.state ?? "exited"),
    [details?.state],
  );

  const mappedPorts = useMemo(() => {
    if (!details?.hostConfig.portBindings) {
      return [];
    }

    return Object.entries(details.hostConfig.portBindings).flatMap(
      ([containerPort, bindings]) => {
        if (!bindings?.length) {
          return [{ host: "internal", container: containerPort }];
        }

        return bindings.map((binding) => ({
          host: `${binding.HostIp || "0.0.0.0"}:${binding.HostPort}`,
          container: containerPort,
        }));
      },
    );
  }, [details?.hostConfig.portBindings]);

  const handleRefresh = async () => {
    clearFeedback();
    setRefreshing(true);
    await Promise.all([refetchDetails(), loadStats()]);
    setRefreshing(false);
  };

  const performAction = async (action: ContainerAction) => {
    await runAction({
      action,
      containerId,
      onCompleted: () => {
        void queryClient.invalidateQueries({ queryKey: ["container", containerId] });
        void queryClient.invalidateQueries({ queryKey: ["containers"] });
        void loadStats();
      },
    });
  };

  const confirmAction = (action: ContainerAction) => {
    clearFeedback();

    const needsConfirmation = action === "stop" || action === "restart";

    if (!needsConfirmation) {
      void performAction(action);
      return;
    }

    const title = action === "restart" ? "Reiniciar container" : "Parar container";
    const message =
      action === "restart"
        ? `Deseja reiniciar "${primaryName}"?`
        : `Deseja parar "${primaryName}"?`;

    if (Platform.OS === "web" && typeof window !== "undefined") {
      if (window.confirm(message)) {
        void performAction(action);
      }
      return;
    }

    Alert.alert(title, message, [
      { text: "Cancelar", style: "cancel" },
      {
        text: action === "restart" ? "Reiniciar" : "Parar",
        style: "destructive",
        onPress: () => void performAction(action),
      },
    ]);
  };

  if (loading && !details) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Carregando container...</Text>
      </View>
    );
  }

  if (!details) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>
          {loadError || "Container nao encontrado."}
        </Text>
        <TouchableOpacity
          style={styles.backButtonStandalone}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonStandaloneText}>Fechar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <View style={styles.headerBody}>
            <Text style={styles.eyebrow}>CONTAINER_DETAIL</Text>
            <Text style={styles.title}>{primaryName}</Text>
            <View style={styles.statusRow}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: getStatusTone(details.state) },
                ]}
              />
              <Text style={styles.statusText}>{details.status}</Text>
              <Text style={styles.statusMeta}>ID {details.id.slice(0, 12)}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
            <X size={18} color={Colors.onSurface} />
          </TouchableOpacity>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.metricGrid}>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>STATE</Text>
              <Text style={styles.metricValue}>{details.state.toUpperCase()}</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>UPTIME</Text>
              <Text style={styles.metricValue}>
                {formatUptime(details.status, details.state)}
              </Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>PORTS</Text>
              <Text style={styles.metricValue}>{String(mappedPorts.length)}</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>VOLUMES</Text>
              <Text style={styles.metricValue}>{String(details.mounts.length)}</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>CPU</Text>
              <Text style={styles.metricValue}>
                {stats ? formatPercent(stats.cpuPercent) : "--"}
              </Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>MEM</Text>
              <Text style={styles.metricValue}>
                {stats ? formatPercent(stats.memoryPercent) : "--"}
              </Text>
            </View>
          </View>

          <ActionFeedbackBanner feedback={feedback} />

          {loadError ? (
            <View style={styles.loadErrorCard}>
              <Text style={styles.loadErrorText}>{loadError}</Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.tabBar}>
        {(["overview", "logs", "actions"] as ContainerView[]).map((view) => (
          <TouchableOpacity
            key={view}
            style={[styles.tabButton, activeView === view && styles.tabButtonActive]}
            onPress={() => setActiveView(view)}
          >
            <Text
              style={[
                styles.tabButtonText,
                activeView === view && styles.tabButtonTextActive,
              ]}
            >
              {view === "overview"
                ? "Overview"
                : view === "logs"
                  ? "Logs"
                  : "Actions"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeView === "overview" ? (
        <>
          <Section title="Runtime">
            <KeyValue label="Imagem" value={details.image} multiline />
            <KeyValue label="Image ID" value={details.imageId.slice(0, 24)} />
            <KeyValue label="Estado" value={details.status} multiline />
            <KeyValue label="Criado ha" value={formatAge(details.created)} />
            <KeyValue label="Comando" value={details.command || "N/A"} multiline />
            <KeyValue
              label="Working Dir"
              value={details.config.workingDir || "/"}
            />
            <KeyValue label="Usuario" value={details.config.user || "default"} />
            <KeyValue
              label="Restart Policy"
              value={details.hostConfig.restartPolicy?.Name || "no"}
            />
          </Section>

          <Section title="Resource Stats">
            {stats ? (
              <>
                <KeyValue label="CPU" value={formatPercent(stats.cpuPercent)} />
                <KeyValue
                  label="Memoria"
                  value={`${formatBytes(stats.memoryUsage)} / ${formatBytes(
                    stats.memoryLimit,
                  )}`}
                />
                <KeyValue label="Rede RX" value={formatBytes(stats.netRx)} />
                <KeyValue label="Rede TX" value={formatBytes(stats.netTx)} />
                <KeyValue label="Disco Read" value={formatBytes(stats.blockRead)} />
                <KeyValue
                  label="Disco Write"
                  value={formatBytes(stats.blockWrite)}
                />
              </>
            ) : (
              <Text style={styles.emptySectionText}>
                {statsUnavailable
                  ? "Stats indisponiveis para o estado atual do container."
                  : "Sem estatisticas carregadas."}
              </Text>
            )}
          </Section>

          <Section title="Ports">
            {mappedPorts.length > 0 ? (
              mappedPorts.map((port) => (
                <KeyValue
                  key={`${port.host}-${port.container}`}
                  label={port.host}
                  value={port.container}
                />
              ))
            ) : (
              <Text style={styles.emptySectionText}>
                Nenhuma porta publicada.
              </Text>
            )}
          </Section>

          <Section title="Volumes">
            {details.mounts.length > 0 ? (
              details.mounts.map((mount) => (
                <View
                  key={`${mount.destination}-${mount.source || "anonymous"}`}
                  style={styles.stackBlock}
                >
                  <Text style={styles.stackTitle}>{mount.destination}</Text>
                  <Text style={styles.stackValue}>
                    {mount.source || "anonymous volume"}
                  </Text>
                  <Text style={styles.stackMeta}>
                    {mount.type} • {mount.rw ? "rw" : "ro"} •{" "}
                    {mount.mode || "default"}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptySectionText}>Nenhum volume montado.</Text>
            )}
          </Section>

          <Section title="Networks">
            {details.networkSettings.networks &&
            Object.keys(details.networkSettings.networks).length > 0 ? (
              Object.entries(details.networkSettings.networks).map(
                ([name, network]) => (
                  <View key={name} style={styles.stackBlock}>
                    <Text style={styles.stackTitle}>{name}</Text>
                    <Text style={styles.stackValue}>
                      IP {network.ipAddress || "N/A"}
                    </Text>
                    <Text style={styles.stackMeta}>
                      Gateway {network.gateway || "N/A"} • MAC{" "}
                      {network.macAddress || "N/A"}
                    </Text>
                  </View>
                ),
              )
            ) : (
              <Text style={styles.emptySectionText}>
                Nenhuma rede conectada.
              </Text>
            )}
          </Section>

          <Section title="Environment">
            {details.config.env && details.config.env.length > 0 ? (
              details.config.env.map((entry) => (
                <Text key={entry} style={styles.codeLine}>
                  {entry}
                </Text>
              ))
            ) : (
              <Text style={styles.emptySectionText}>
                Sem variaveis expostas.
              </Text>
            )}
          </Section>

          <Section title="Labels">
            {Object.keys(details.labels).length > 0 ? (
              Object.entries(details.labels).map(([key, value]) => (
                <KeyValue key={key} label={key} value={value} multiline />
              ))
            ) : (
              <Text style={styles.emptySectionText}>
                Nenhuma label configurada.
              </Text>
            )}
          </Section>
        </>
      ) : null}

      <ContainerLogsTab
        containerId={containerId}
        primaryName={primaryName}
        active={activeView === "logs"}
      />

      {activeView === "actions" ? (
        <Section title="Container Actions">
          {quickActions.map((item) => (
            <View key={item.action} style={styles.actionCard}>
              <View style={styles.actionCardCopy}>
                <Text style={styles.actionCardTitle}>{item.label}</Text>
                <Text style={styles.actionCardDescription}>
                  {item.description}
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.actionButton,
                  item.tone === "danger" && styles.actionButtonDanger,
                  item.tone === "success" && styles.actionButtonSuccess,
                ]}
                onPress={() => confirmAction(item.action)}
                disabled={pendingAction !== null}
              >
                {pendingAction === item.action ? (
                  <ActivityIndicator size="small" color={Colors.onSurface} />
                ) : (
                  <>
                    {item.action === "start" ? (
                      <Play size={14} color={Colors.onSurface} />
                    ) : null}
                    {item.action === "stop" ? (
                      <Square size={14} color={Colors.onSurface} />
                    ) : null}
                    {item.action === "restart" ? (
                      <RotateCw size={14} color={Colors.onSurface} />
                    ) : null}
                    {item.action === "pause" ? (
                      <Pause size={14} color={Colors.onSurface} />
                    ) : null}
                    {item.action === "unpause" ? (
                      <Play size={14} color={Colors.onSurface} />
                    ) : null}
                    <Text style={styles.actionButtonText}>{item.label}</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          ))}
        </Section>
      ) : null}
    </ScrollView>
  );
}

import { useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Shield, Wifi, WifiOff } from "lucide-react-native";
import { Colors } from "../../../constants/Colors";
import ActionFeedbackBanner, {
  type ActionFeedback,
} from "../../components/ActionFeedbackBanner";
import { useAuth } from "../../contexts/AuthContext";
import { useWebSocket } from "../../hooks/useWebSocket";
import { tunnelService } from "../../services/tunnel.service";
import type { TunnelStatus } from "../../types/tunnel.types";
import {
  formatUpdatedAt,
  getStatusColor,
  getStatusLabel,
  styles,
} from "./tunnelStyles";

function KeyValueRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <View style={styles.keyValueRow}>
      <Text style={styles.keyLabel}>{label}</Text>
      <Text style={styles.keyValue}>{value}</Text>
    </View>
  );
}

export default function TunnelScreen() {
  const { server } = useAuth();
  const [status, setStatus] = useState<TunnelStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [feedback, setFeedback] = useState<ActionFeedback | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [authKey, setAuthKey] = useState("");
  const [hostname, setHostname] = useState("");
  const [acceptStoredHostname, setAcceptStoredHostname] = useState(true);

  const loadStatus = useCallback(async (showSpinner: boolean) => {
    if (!server) {
      setStatus(null);
      setLoadError("Selecione um servidor antes de monitorar o tunnel.");
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      if (showSpinner) {
        setLoading(true);
      }

      setLoadError(null);
      const nextStatus = await tunnelService.getStatus();
      setStatus(nextStatus);
    } catch (error: any) {
      console.error("Error loading tunnel status:", error);
      setLoadError(
        error.response?.data?.error?.message ||
          error.message ||
          "Nao foi possivel carregar o status do tunnel.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [server]);

  useFocusEffect(
    useCallback(() => {
      void loadStatus(true);
    }, [loadStatus]),
  );

  useEffect(() => {
    if (!acceptStoredHostname || hostname.trim().length > 0 || !status?.hostname) {
      return;
    }

    setHostname(status.hostname);
  }, [acceptStoredHostname, hostname, status?.hostname]);

  useEffect(() => {
    if (!feedback) {
      return;
    }

    const timeoutId = setTimeout(() => {
      setFeedback(null);
    }, 2500);

    return () => clearTimeout(timeoutId);
  }, [feedback]);

  const wsEnabled = Boolean(server);
  const { isConnected: wsConnected, error: wsError } = useWebSocket<TunnelStatus>(
    "/tunnel",
    (nextStatus) => {
      setStatus(nextStatus);
      setLoadError(null);
    },
    wsEnabled,
  );

  const liveHealth = useMemo(
    () => (status?.health ?? []).filter((entry) => entry.trim().length > 0),
    [status?.health],
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadStatus(false);
  };

  const handleConnect = async () => {
    try {
      setFeedback({
        tone: "loading",
        message: "Solicitando conexao do tunnel...",
      });

      const nextStatus = await tunnelService.connect({
        provider: "tailscale",
        authKey: authKey.trim() || undefined,
        hostname: hostname.trim() || undefined,
      });

      setStatus(nextStatus);
      setAuthKey("");
      setFeedback({
        tone: "success",
        message: nextStatus.connected
          ? "Tunnel conectado com sucesso."
          : "Comando enviado. Aguardando atualizacao do provider.",
      });
    } catch (error: any) {
      console.error("Error connecting tunnel:", error);
      setFeedback({
        tone: "error",
        message:
          error.response?.data?.error?.message ||
          error.message ||
          "Falha ao conectar o tunnel.",
      });
    }
  };

  const handleDisconnect = async () => {
    try {
      setFeedback({
        tone: "loading",
        message: "Encerrando conexao do tunnel...",
      });

      const nextStatus = await tunnelService.disconnect();
      setStatus(nextStatus);
      setFeedback({
        tone: "success",
        message: "Tunnel desconectado.",
      });
    } catch (error: any) {
      console.error("Error disconnecting tunnel:", error);
      setFeedback({
        tone: "error",
        message:
          error.response?.data?.error?.message ||
          error.message ||
          "Falha ao desconectar o tunnel.",
      });
    }
  };

  if (loading && !status) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Carregando tunnel...</Text>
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
        <View style={styles.headerTitleRow}>
          <Shield size={18} color={Colors.primary} />
          <Text style={styles.headerEyebrow}>REMOTE_TUNNEL</Text>
          <View style={styles.headerLine} />
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.heroCopy}>
              <Text style={styles.heroTitle}>Tunnel</Text>
              <Text style={styles.heroSubtitle}>
                Monitore e controle o provider remoto em tempo real.
              </Text>
            </View>

            <View style={styles.liveBadge}>
              {wsConnected ? (
                <Wifi size={14} color={Colors.tertiary} />
              ) : (
                <WifiOff size={14} color={Colors.outline} />
              )}
              <Text style={styles.liveBadgeText}>
                {wsConnected ? "LIVE_WS" : "REST_ONLY"}
              </Text>
            </View>
          </View>

          <View style={styles.metricsRow}>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>ACTIVE_SERVER</Text>
              <Text style={styles.metricValue}>{server?.name ?? "NONE"}</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>STATE</Text>
              <Text style={[styles.metricValue, { color: getStatusColor(status) }]}>
                {getStatusLabel(status)}
              </Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>PROVIDER</Text>
              <Text style={styles.metricValue}>
                {status?.provider?.toUpperCase() ?? "TAILSCALE"}
              </Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>UPDATED</Text>
              <Text style={styles.metricValue}>
                {formatUpdatedAt(status?.updatedAt ?? null)}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <ActionFeedbackBanner feedback={feedback} />

      {loadError ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorTitle}>Tunnel unavailable</Text>
          <Text style={styles.errorText}>{loadError}</Text>
        </View>
      ) : null}

      {wsError ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorTitle}>WebSocket</Text>
          <Text style={styles.errorText}>{wsError}</Text>
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Status</Text>
        <View style={styles.sectionCard}>
          <KeyValueRow label="BACKEND_STATE" value={status?.backendState ?? "Unknown"} />
          <KeyValueRow label="HOSTNAME" value={status?.hostname ?? "N/A"} />
          <KeyValueRow label="MAGIC_DNS" value={status?.magicDnsName ?? "N/A"} />
          <KeyValueRow label="TAILNET" value={status?.tailnet ?? "N/A"} />
          <KeyValueRow label="IP" value={status?.ip ?? "N/A"} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Control</Text>
        <View style={styles.sectionCard}>
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>HOSTNAME</Text>
            <TextInput
              style={styles.input}
              value={hostname}
              onChangeText={setHostname}
              placeholder="container-manager"
              placeholderTextColor={Colors.textPlaceholder}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>AUTH_KEY</Text>
            <TextInput
              style={styles.input}
              value={authKey}
              onChangeText={setAuthKey}
              placeholder="tskey-auth-..."
              placeholderTextColor={Colors.textPlaceholder}
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry
            />
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>AUTO_FILL_HOSTNAME_FROM_STATUS</Text>
            <Switch
              value={acceptStoredHostname}
              onValueChange={setAcceptStoredHostname}
              trackColor={{ false: Colors.outline, true: Colors.primaryContainer }}
            />
          </View>

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={[styles.primaryButton, !server && styles.buttonDisabled]}
              onPress={() => void handleConnect()}
              disabled={!server}
            >
              <Text style={styles.primaryButtonText}>Connect</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.secondaryButton, !server && styles.buttonDisabled]}
              onPress={() => void loadStatus(true)}
              disabled={!server}
            >
              <Text style={styles.secondaryButtonText}>Refresh</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.dangerButton, !server && styles.buttonDisabled]}
              onPress={() => void handleDisconnect()}
              disabled={!server}
            >
              <Text style={styles.dangerButtonText}>Disconnect</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Health</Text>
        <View style={styles.sectionCard}>
          {liveHealth.length === 0 ? (
            <Text style={styles.emptyText}>
              Nenhum alerta reportado pelo provider no momento.
            </Text>
          ) : (
            liveHealth.map((entry, index) => (
              <View key={`${entry}-${index}`} style={styles.healthRow}>
                <View style={styles.healthDot} />
                <Text style={styles.healthText}>{entry}</Text>
              </View>
            ))
          )}
        </View>
      </View>
    </ScrollView>
  );
}

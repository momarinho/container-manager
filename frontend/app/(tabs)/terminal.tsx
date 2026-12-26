import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Modal,
  FlatList,
  Alert,
  type LayoutChangeEvent,
} from "react-native";
import {
  Command,
  Send,
  Terminal as TerminalIcon,
  X,
  Check,
} from "lucide-react-native";
import { Colors } from "../../constants/Colors";
import { useTerminal } from "../../src/hooks/useTerminal";
import { terminalService } from "../../src/services/terminal.service";
import { styles } from "../../src/screens/terminal/terminalStyles";

type ContainerOption = {
  id: string;
  name: string;
  image: string;
};

type TerminalSize = {
  cols: number;
  rows: number;
};

type CommandCategory = {
  title: string;
  commands: string[];
};

export default function TerminalScreen() {
  const [selectedContainer, setSelectedContainer] =
    useState<ContainerOption | null>(null);
  const [showContainerSelector, setShowContainerSelector] = useState(false);
  const [showCommandsModal, setShowCommandsModal] = useState(false);
  const [containers, setContainers] = useState<ContainerOption[]>([]);
  const [loadingContainers, setLoadingContainers] = useState(false);
  const [output, setOutput] = useState<string>("");
  const [input, setInput] = useState("");
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shouldAutoStart, setShouldAutoStart] = useState(false);
  const [terminalSize, setTerminalSize] = useState<TerminalSize>({
    cols: 80,
    rows: 24,
  });

  const scrollViewRef = useRef<ScrollView>(null);

  // Comandos organizados por categoria
  const commandCategories: CommandCategory[] = [
    {
      title: "Arquivos",
      commands: [
        "ls -la",
        "pwd",
        "cat /etc/os-release",
        "find / -name",
        "grep -r",
        "tail -f",
        "du -sh",
        "df -h",
      ],
    },
    {
      title: "Processos",
      commands: [
        "ps aux",
        "top",
        "htop",
        "kill -9",
        "pkill",
      ],
    },
    {
      title: "Rede",
      commands: [
        "ping -c 4",
        "curl -v",
        "wget",
        "nslookup",
        "netstat -tlnp",
        "ss -tlnp",
      ],
    },
    {
      title: "Sistema",
      commands: [
        "env",
        "uname -a",
        "free -h",
        "uptime",
        "whoami",
        "id",
      ],
    },
    {
      title: "Serviços",
      commands: [
        "systemctl status",
        "service status",
      ],
    },
    {
      title: "Debug",
      commands: [
        "strace -p",
        "lsof -i",
        "netstat -p",
      ],
    },
  ];

  // Hook de terminal
  const {
    isConnected,
    isReady,
    isReconnecting,
    sessionId,
    startSession,
    sendInput,
    resize,
    closeSession,
  } = useTerminal(
    selectedContainer?.id || null,
    (data: string) => {
      setOutput((prev) => prev + data);
    },
    (newSessionId: string) => {
      setIsSessionActive(true);
      setShouldAutoStart(false);
      setError(null);
      console.log("Session started:", newSessionId);
    },
    () => {
      setIsSessionActive(false);
      setShouldAutoStart(false);
    },
    (errorMessage: string) => {
      setError(errorMessage);
      setIsSessionActive(false);
      setShouldAutoStart(
        errorMessage === "Connection lost. Attempting to reconnect...",
      );
    },
  );

  // Carregar containers disponíveis
  const loadContainers = async () => {
    setLoadingContainers(true);
    try {
      const data = await terminalService.getAvailableContainers();
      setContainers(data);
      setShowContainerSelector(true);
    } catch (err) {
      console.error("Error loading containers:", err);
      Alert.alert("Erro", "Não foi possível carregar os containers");
    } finally {
      setLoadingContainers(false);
    }
  };

  // Auto-scroll quando há nova saída
  useEffect(() => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: false });
    }
  }, [output]);

  // Iniciar sessão automaticamente quando o socket estiver pronto
  useEffect(() => {
    if (
      shouldAutoStart &&
      isConnected &&
      isReady &&
      selectedContainer &&
      !sessionId &&
      !isSessionActive
    ) {
      startSession("/bin/sh", terminalSize.cols, terminalSize.rows);
    }
  }, [
    isConnected,
    isReady,
    isSessionActive,
    selectedContainer,
    sessionId,
    shouldAutoStart,
    startSession,
    terminalSize.cols,
    terminalSize.rows,
  ]);

  useEffect(() => {
    if (sessionId && isSessionActive) {
      resize(terminalSize.cols, terminalSize.rows);
    }
  }, [isSessionActive, resize, sessionId, terminalSize.cols, terminalSize.rows]);

  const handleSelectContainer = (container: ContainerOption) => {
    setSelectedContainer(container);
    setShowContainerSelector(false);
    setOutput("");
    setIsSessionActive(false);
    setError(null);
    setShouldAutoStart(true);
  };

  const handleSend = () => {
    if (input.trim() && isSessionActive) {
      sendInput(input + "\r");
      setInput("");
    }
  };

  const handleDisconnect = () => {
    closeSession();
    setSelectedContainer(null);
    setOutput("");
    setIsSessionActive(false);
    setError(null);
    setShouldAutoStart(false);
  };

  const handleReconnectSession = () => {
    setError(null);
    setIsSessionActive(false);
    setShouldAutoStart(true);
  };

  const handleSelectCommand = (command: string) => {
    setInput(command);
    setShowCommandsModal(false);
  };

  const handleTerminalLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    const nextCols = Math.max(24, Math.floor((width - 24) / 8));
    const nextRows = Math.max(8, Math.floor((height - 24) / 18));

    setTerminalSize((current) => {
      if (current.cols === nextCols && current.rows === nextRows) {
        return current;
      }

      return { cols: nextCols, rows: nextRows };
    });
  };

  // Se não selecionou container, mostra seletor
  if (!selectedContainer) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TerminalIcon color={Colors.primary} size={24} />
          <Text style={styles.headerTitle}>Terminal</Text>
        </View>

        <View style={styles.emptyState}>
          <TerminalIcon color={Colors.outline} size={48} />
          <Text style={styles.emptyTitle}>Nenhum container selecionado</Text>
          <Text style={styles.emptyDescription}>
            Selecione um container para abrir o terminal interativo
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => {
              void loadContainers();
            }}
          >
            <Text style={styles.primaryButtonText}>Selecionar Container</Text>
          </TouchableOpacity>
        </View>

        <Modal
          visible={showContainerSelector}
          animationType="slide"
          onRequestClose={() => setShowContainerSelector(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Selecionar Container</Text>
              <TouchableOpacity onPress={() => setShowContainerSelector(false)}>
                <X color={Colors.onSurface} size={24} />
              </TouchableOpacity>
            </View>

            {loadingContainers ? (
              <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Carregando containers...</Text>
              </View>
            ) : containers.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                  Nenhum container em execução
                </Text>
              </View>
            ) : (
              <FlatList
                data={containers}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.modalContainerItem}
                    onPress={() => handleSelectContainer(item)}
                  >
                    <View style={styles.modalContainerItemLeft}>
                      <View style={styles.modalContainerDot} />
                      <View style={styles.modalContainerInfo}>
                        <Text style={styles.modalContainerName}>{item.name}</Text>
                        <Text style={styles.modalContainerImage}>{item.image}</Text>
                      </View>
                    </View>
                    <Check color={Colors.primary} size={20} />
                  </TouchableOpacity>
                )}
              />
            )}
          </View>
        </Modal>
      </View>
    );
  }

  // Terminal conectado
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor: isSessionActive
                  ? Colors.tertiary
                  : Colors.outline,
              },
            ]}
          />
          <Text style={styles.statusText}>
            {isReconnecting
              ? "RECONNECTING..."
              : isSessionActive
                ? "CONNECTED"
                : isConnected
                  ? "READY"
                  : "CONNECTING..."}
          </Text>
          <Text style={styles.selectedContainerName}>{selectedContainer.name}</Text>
        </View>
        <TouchableOpacity
          style={styles.switchContainerButton}
          onPress={() => {
            void loadContainers();
          }}
        >
          <Text style={styles.switchContainerButtonText}>SWITCH</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.disconnectButton}
          onPress={handleDisconnect}
        >
          <X color={Colors.error} size={20} />
        </TouchableOpacity>
      </View>

      {error ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {!isSessionActive ? (
        <View style={styles.sessionActions}>
          <TouchableOpacity
            style={styles.reconnectButton}
            onPress={handleReconnectSession}
          >
            <Text style={styles.reconnectButtonText}>
              {isReconnecting ? "Reconectando..." : "Abrir sessão"}
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.terminalContainer} onLayout={handleTerminalLayout}>
        <ScrollView
          ref={scrollViewRef}
          style={styles.terminalScroll}
          contentContainerStyle={styles.terminalContent}
        >
          <Text style={styles.terminalOutput}>{output}</Text>
          {isSessionActive && <View style={styles.cursor} />}
        </ScrollView>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.inputArea}
      >
        <View style={styles.controlBar}>
          <TouchableOpacity
            style={styles.controlBtn}
            onPress={() => isSessionActive && sendInput("\x03")}
            disabled={!isSessionActive}
          >
            <Text style={styles.controlBtnText}>Ctrl+C</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.controlBtn}
            onPress={() => isSessionActive && sendInput("\x04")}
            disabled={!isSessionActive}
          >
            <Text style={styles.controlBtnText}>Ctrl+D</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.controlBtn}
            onPress={() => isSessionActive && sendInput("\t")}
            disabled={!isSessionActive}
          >
            <Text style={styles.controlBtnText}>Tab</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.controlBtn}
            onPress={() => isSessionActive && sendInput("\x1b")}
            disabled={!isSessionActive}
          >
            <Text style={styles.controlBtnText}>Esc</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.controlBtn}
            onPress={() => setOutput("")}
          >
            <Text style={styles.controlBtnText}>Clear</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.inputRow}>
          <TouchableOpacity
            style={styles.commandsBtn}
            onPress={() => {
              console.log("Opening commands modal");
              setShowCommandsModal(true);
            }}
            activeOpacity={0.7}
          >
            <Command color={Colors.secondary} size={20} />
          </TouchableOpacity>

          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder={
                isSessionActive ? "Digite um comando..." : "Aguardando conexão..."
              }
              placeholderTextColor="rgba(65, 71, 82, 0.4)"
              value={input}
              onChangeText={setInput}
              onSubmitEditing={handleSend}
              autoCapitalize="none"
              autoCorrect={false}
              editable={isSessionActive}
            />
          </View>

          <TouchableOpacity
            style={[styles.sendBtn, !isSessionActive && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!isSessionActive}
          >
            <Send color={Colors.background} size={20} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Modal de Comandos */}
      <Modal
        visible={showCommandsModal}
        animationType="slide"
        onRequestClose={() => setShowCommandsModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Comandos</Text>
            <TouchableOpacity onPress={() => setShowCommandsModal(false)}>
              <X color={Colors.onSurface} size={24} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.commandsList}>
            {commandCategories.map((category) => (
              <View key={category.title} style={styles.commandCategory}>
                <Text style={styles.commandCategoryTitle}>{category.title}</Text>
                {category.commands.map((cmd) => (
                  <TouchableOpacity
                    key={cmd}
                    style={styles.commandItem}
                    onPress={() => handleSelectCommand(cmd)}
                  >
                    <Text style={styles.commandText}>{cmd}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

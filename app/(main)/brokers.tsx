import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import WebView from "react-native-webview";

// Brokers data with their login URLs
const BROKERS = [
  {
    id: "zerodha",
    name: "Zerodha",
    sub: "Kite / OTP",
    icon: "flash",
    logo: "Z",
    color: "#00a8ff",
    loginUrl: "https://kite.zerodha.com/",
    status: "not_connected",
    description: "India's largest stock broker",
  },
  {
    id: "angel",
    name: "Angel One",
    sub: "OAuth / API",
    icon: "triangle",
    logo: "A",
    color: "#ff6b6b",
    loginUrl: "https://trade.angelone.in/",
    status: "not_connected",
    description: "Trusted stock trading platform",
  },
  {
    id: "upstox",
    name: "Upstox",
    sub: "Broker Connect",
    icon: "layers",
    logo: "U",
    color: "#1dd1a1",
    loginUrl: "https://pro.upstox.com/",
    status: "not_connected",
    description: "Fast and reliable trading",
  },
  {
    id: "icici",
    name: "ICICI Direct",
    sub: "Secure Login",
    icon: "shield-checkmark",
    logo: "I",
    color: "#ff9f43",
    loginUrl: "https://secure.icicidirect.com/",
    status: "not_connected",
    description: "Banking integrated trading",
  },
  {
    id: "groww",
    name: "Groww",
    sub: "Modern Trading",
    icon: "trending-up",
    logo: "G",
    color: "#00d2d3",
    loginUrl: "https://groww.in/",
    status: "not_connected",
    description: "Simplified investing platform",
  },
  {
    id: "other",
    name: "Other Broker",
    sub: "Custom Integration",
    icon: "add-circle",
    logo: "+",
    color: "#8395a7",
    loginUrl: null,
    status: "not_connected",
    description: "Connect your broker via API",
  },
];

export default function BrokersPage() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedBroker, setSelectedBroker] = useState(null);
  const [webViewVisible, setWebViewVisible] = useState(false);
  // const [loading, setLoading] = useState(false);
  const [connectedBrokers, setConnectedBrokers] = useState([]);

  const handleBrokerLogin = (broker) => {
    if (!broker.loginUrl) {
      Alert.alert(
        "Custom Integration",
        "Please contact support to set up API integration with your broker."
      );
      return;
    }

    // 🌐 WEB → open in new tab
    if (Platform.OS === "web") {
      window.open(broker.loginUrl, "_blank", "noopener,noreferrer");
      return;
    }

    // 📱 MOBILE → WebView
    setSelectedBroker(broker);
    setWebViewVisible(true);
  };

  const handleWebViewClose = () => {
    setWebViewVisible(false);
    setSelectedBroker(null);
  };

  const handleConnectionSuccess = () => {
    // Simulate successful connection
    if (selectedBroker && !connectedBrokers.includes(selectedBroker.id)) {
      setConnectedBrokers([...connectedBrokers, selectedBroker.id]);
      Alert.alert(
        "Success!",
        `${selectedBroker.name} connected successfully!`,
        [{ text: "OK", onPress: () => setWebViewVisible(false) }]
      );
    }
  };

  const filteredBrokers =
    activeFilter === "connected"
      ? BROKERS.filter((broker) => connectedBrokers.includes(broker.id))
      : activeFilter === "available"
      ? BROKERS.filter((broker) => !connectedBrokers.includes(broker.id))
      : BROKERS;

  const columns = isDesktop ? 3 : 1;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Broker Connections</Text>
          <Text style={styles.subtitle}>
            Connect your trading accounts securely
          </Text>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{connectedBrokers.length}</Text>
            <Text style={styles.statLabel}>Connected</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{BROKERS.length}</Text>
            <Text style={styles.statLabel}>Available</Text>
          </View>
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[
            styles.filterButton,
            activeFilter === "all" && styles.activeFilter,
          ]}
          onPress={() => setActiveFilter("all")}
        >
          <Text
            style={[
              styles.filterText,
              activeFilter === "all" && styles.activeFilterText,
            ]}
          >
            All Brokers
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterButton,
            activeFilter === "connected" && styles.activeFilter,
          ]}
          onPress={() => setActiveFilter("connected")}
        >
          <Text
            style={[
              styles.filterText,
              activeFilter === "connected" && styles.activeFilterText,
            ]}
          >
            Connected
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterButton,
            activeFilter === "available" && styles.activeFilter,
          ]}
          onPress={() => setActiveFilter("available")}
        >
          <Text
            style={[
              styles.filterText,
              activeFilter === "available" && styles.activeFilterText,
            ]}
          >
            Available
          </Text>
        </TouchableOpacity>
      </View>

      {/* Broker Cards Grid */}
      <FlatList
        data={filteredBrokers}
        key={`brokers-${columns}`}
        numColumns={columns}
        columnWrapperStyle={columns > 1 ? styles.row : null}
        contentContainerStyle={styles.gridContainer}
        renderItem={({ item }) => (
          <BrokerCard
            broker={item}
            onLogin={() => handleBrokerLogin(item)}
            isConnected={connectedBrokers.includes(item.id)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialCommunityIcons
              name="bank-outline"
              size={64}
              color="#8b8b9e"
            />
            <Text style={styles.emptyText}>No brokers found</Text>
          </View>
        }
      />

      {/* WebView Modal for Broker Login */}
      <Modal
        visible={webViewVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={handleWebViewClose}
      >
        <View style={styles.modalContainer}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={handleWebViewClose}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.modalTitleContainer}>
              <View
                style={[
                  styles.brokerLogoSmall,
                  { backgroundColor: selectedBroker?.color },
                ]}
              >
                <Text style={styles.brokerLogoText}>
                  {selectedBroker?.logo}
                </Text>
              </View>
              <View>
                <Text style={styles.modalTitle}>
                  Connect to {selectedBroker?.name}
                </Text>
                <Text style={styles.modalSubtitle}>
                  Login to your trading account
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.successButton}
              onPress={handleConnectionSuccess}
            >
              <Text style={styles.successButtonText}>Mark as Connected</Text>
            </TouchableOpacity>
          </View>

          {/* WebView */}
          {selectedBroker?.loginUrl && (
            <WebView
              source={{ uri: selectedBroker.loginUrl }}
              style={styles.webView}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              startInLoadingState={true}
              /* ✅ Let WebView handle loading UI */
              renderLoading={() => (
                <View style={styles.loadingOverlay}>
                  <ActivityIndicator size="large" color="#00ffaa" />
                  <Text style={styles.loadingText}>
                    Loading {selectedBroker?.name} login...
                  </Text>
                </View>
              )}
              /* ✅ Correct success detection per broker */
              onNavigationStateChange={(navState) => {
                const url = navState.url?.toLowerCase() || "";
                console.log("WebView URL:", url);

                // 🔹 Angel One (SPA – no clear redirect)
                if (
                  selectedBroker?.id === "angel" &&
                  url.includes("angelone") &&
                  url.includes("trade")
                ) {
                  handleConnectionSuccess();
                }

                // 🔹 Zerodha
                if (
                  selectedBroker?.id === "zerodha" &&
                  url.includes("kite") &&
                  url.includes("dashboard")
                ) {
                  handleConnectionSuccess();
                }

                // 🔹 Upstox
                if (
                  selectedBroker?.id === "upstox" &&
                  (url.includes("home") || url.includes("dashboard"))
                ) {
                  handleConnectionSuccess();
                }

                // 🔹 Generic fallback (manual brokers)
                if (url.includes("portfolio") || url.includes("holdings")) {
                  handleConnectionSuccess();
                }
              }}
              /* ✅ Error handling */
              onError={(syntheticEvent) => {
                console.warn("WebView error:", syntheticEvent.nativeEvent);
                Alert.alert(
                  "Connection Error",
                  "Unable to load broker login page. Please try again."
                );
              }}
            />
          )}

          {/* Loading Indicator */}
          {/* {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#00ffaa" />
              <Text style={styles.loadingText}>
                Connecting to {selectedBroker?.name}...
              </Text>
            </View>
          )} */}

          {/* Instructions */}
          <View style={styles.instructions}>
            <Ionicons name="information-circle" size={20} color="#8b8b9e" />
            <Text style={styles.instructionsText}>
              Complete login in the browser. Your credentials are never stored
              on our servers.
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function BrokerCard({ broker, onLogin, isConnected }) {
  return (
    <View style={[styles.card, isConnected && styles.connectedCard]}>
      {/* Broker Header */}
      <View style={styles.cardHeader}>
        <LinearGradient
          colors={[broker.color, `${broker.color}80`]}
          style={styles.logoContainer}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.logoText}>{broker.logo}</Text>
        </LinearGradient>

        <View style={styles.brokerInfo}>
          <Text style={styles.brokerName}>{broker.name}</Text>
          <Text style={styles.brokerDescription}>{broker.description}</Text>
        </View>

        <View
          style={[
            styles.statusBadge,
            isConnected ? styles.connectedBadge : styles.disconnectedBadge,
          ]}
        >
          <Ionicons
            name={isConnected ? "checkmark-circle" : "radio-button-off"}
            size={12}
            color={isConnected ? "#FFFFFF" : "#8b8b9e"}
          />
          <Text
            style={[
              styles.statusText,
              isConnected ? styles.connectedText : styles.disconnectedText,
            ]}
          >
            {isConnected ? "Connected" : "Not Connected"}
          </Text>
        </View>
      </View>

      {/* Connection Method */}
      <View style={styles.methodContainer}>
        <Ionicons name={broker.icon} size={16} color="#8b8b9e" />
        <Text style={styles.methodText}>{broker.sub}</Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.button, styles.loginButton]}
          onPress={onLogin}
          disabled={isConnected}
        >
          <Ionicons
            name={isConnected ? "checkmark" : "log-in"}
            size={18}
            color={isConnected ? "#10B981" : "#FFFFFF"}
          />
          <Text
            style={[
              styles.buttonText,
              isConnected ? styles.connectedButtonText : styles.loginButtonText,
            ]}
          >
            {isConnected ? "Connected" : "Connect"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.dashboardButton]}
          disabled={!isConnected}
          onPress={() => router.push("/(tabs)/dashboard")}
        >
          <Text
            style={[
              styles.buttonText,
              styles.dashboardButtonText,
              !isConnected && styles.disabledButtonText,
            ]}
          >
            Dashboard
          </Text>
        </TouchableOpacity>
      </View>

      {/* Additional Info */}
      <View style={styles.cardFooter}>
        {isConnected ? (
          <TouchableOpacity style={styles.disconnectButton}>
            <Ionicons name="power" size={14} color="#EF4444" />
            <Text style={styles.disconnectText}>Disconnect</Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.supportedText}>Supports: Stocks, F&O, MF</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a15",
  },
  header: {
    padding: 24,
    paddingBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  subtitle: {
    color: "#8b8b9e",
    fontSize: 14,
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: "row",
    gap: 16,
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "800",
  },
  statLabel: {
    color: "#8b8b9e",
    fontSize: 12,
    marginTop: 2,
  },
  filterContainer: {
    flexDirection: "row",
    paddingHorizontal: 24,
    marginBottom: 16,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(139, 139, 158, 0.1)",
  },
  activeFilter: {
    backgroundColor: "rgba(0, 255, 170, 0.2)",
  },
  filterText: {
    color: "#8b8b9e",
    fontSize: 14,
    fontWeight: "600",
  },
  activeFilterText: {
    color: "#00ffaa",
  },
  gridContainer: {
    padding: 24,
    paddingTop: 0,
  },
  row: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 16,
  },
  card: {
    flex: 1,
    backgroundColor: "rgba(15, 15, 31, 0.95)",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.05)",
    minWidth: 300,
  },
  connectedCard: {
    borderColor: "rgba(0, 255, 170, 0.3)",
    backgroundColor: "rgba(0, 255, 170, 0.05)",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  logoContainer: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  logoText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
  },
  brokerInfo: {
    flex: 1,
  },
  brokerName: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 2,
  },
  brokerDescription: {
    color: "#8b8b9e",
    fontSize: 12,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  connectedBadge: {
    backgroundColor: "rgba(16, 185, 129, 0.2)",
  },
  disconnectedBadge: {
    backgroundColor: "rgba(139, 139, 158, 0.1)",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  connectedText: {
    color: "#10B981",
  },
  disconnectedText: {
    color: "#8b8b9e",
  },
  methodContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginBottom: 20,
    alignSelf: "flex-start",
  },
  methodText: {
    color: "#8b8b9e",
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 6,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  button: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  loginButton: {
    backgroundColor: "rgba(0, 255, 170, 0.2)",
  },
  dashboardButton: {
    backgroundColor: "rgba(139, 139, 158, 0.1)",
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "700",
  },
  loginButtonText: {
    color: "#00ffaa",
  },
  dashboardButtonText: {
    color: "#FFFFFF",
  },
  connectedButtonText: {
    color: "#10B981",
  },
  disabledButtonText: {
    color: "rgba(255, 255, 255, 0.3)",
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.05)",
    paddingTop: 16,
  },
  disconnectButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
  },
  disconnectText: {
    color: "#EF4444",
    fontSize: 12,
    fontWeight: "600",
  },
  supportedText: {
    color: "#8b8b9e",
    fontSize: 11,
    fontStyle: "italic",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyText: {
    color: "#8b8b9e",
    fontSize: 16,
    marginTop: 12,
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: "#0a0a15",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingTop: 60,
    backgroundColor: "rgba(15, 15, 31, 0.95)",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.05)",
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginLeft: 16,
  },
  brokerLogoSmall: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  brokerLogoText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  modalTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  modalSubtitle: {
    color: "#8b8b9e",
    fontSize: 12,
    marginTop: 2,
  },
  successButton: {
    backgroundColor: "rgba(16, 185, 129, 0.2)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  successButtonText: {
    color: "#10B981",
    fontSize: 12,
    fontWeight: "700",
  },
  webView: {
    flex: 1,
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(10, 10, 21, 0.9)",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(10, 10, 21, 0.8)",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    color: "#FFFFFF",
    marginTop: 12,
    fontSize: 14,
  },
  instructions: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.05)",
    gap: 12,
  },
  instructionsText: {
    color: "#8b8b9e",
    fontSize: 12,
    flex: 1,
    lineHeight: 16,
  },
});

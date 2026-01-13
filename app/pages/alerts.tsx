import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import api from "../../src/services/api";
import notificationService from "../../src/services/notification";
import { formatCurrency, formatDate } from "../../src/utils/formatters";
import { debounce } from "../../src/utils/helpers";

const { width } = Dimensions.get("window");

interface AlertItem {
  id: string | number;
  type: "price" | "volume" | "technical" | "news" | "risk";
  symbol: string;
  name?: string;
  description?: string;
  condition: "above" | "below" | "equals" | "crosses";
  value: number;
  isActive: boolean;
  triggered?: boolean;
  triggerCount?: number;
  lastTriggered?: string;
  createdAt?: string;
}

interface NotificationTypes {
  push: boolean;
  email: boolean;
  sms: boolean;
}

interface NewAlert {
  type: "price" | "volume" | "technical" | "news" | "risk";
  symbol: string;
  condition: "above" | "below" | "equals" | "crosses";
  value: string;
  isActive: boolean;
  notificationTypes: NotificationTypes;
}

interface AlertStats {
  total: number;
  active: number;
  triggered: number;
  today: number;
}

interface ChartDataPoint {
  date: string;
  triggered: number;
  created: number;
}

interface EmptyStateProps {
  title: string;
  subtitle: string;
  showButton: boolean;
  onButtonPress: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  subtitle,
  showButton,
  onButtonPress,
}) => (
  <View style={styles.emptyContainer}>
    <Text style={styles.emptyIcon}>🔔</Text>
    <Text style={styles.emptyText}>{title}</Text>
    <Text style={styles.emptySubtext}>{subtitle}</Text>
    {showButton && (
      <TouchableOpacity style={styles.emptyButton} onPress={onButtonPress}>
        <Text style={styles.emptyButtonText}>Create Alert</Text>
      </TouchableOpacity>
    )}
  </View>
);

type AlertType = "price" | "volume" | "technical" | "news" | "risk";
type ConditionType = "above" | "below" | "equals" | "crosses";
type StatusType = "all" | "active" | "inactive" | "triggered";

const AlertsScreen: React.FC = () => {
  // State with proper typing
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [filteredAlerts, setFilteredAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [selectedType, setSelectedType] = useState<AlertType | "all">("all");
  const [selectedStatus, setSelectedStatus] = useState<StatusType>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [newAlert, setNewAlert] = useState<NewAlert>({
    type: "price",
    symbol: "",
    condition: "above",
    value: "",
    isActive: true,
    notificationTypes: {
      push: true,
      email: false,
      sms: false,
    },
  });
  const [alertStats, setAlertStats] = useState<AlertStats>({
    total: 0,
    active: 0,
    triggered: 0,
    today: 0,
  });
  const [error, setError] = useState<string | null>(null);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);

  // Load alerts function
  const loadAlerts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get<AlertItem[]>("/alerts");
      setAlerts(response.data);

      // Calculate stats
      const stats: AlertStats = {
        total: response.data.length,
        active: response.data.filter((a) => a.isActive).length,
        triggered: response.data.filter((a) => a.triggered).length,
        today: response.data.filter((a) => {
          const today = new Date().toDateString();
          const alertDate = new Date(
            a.lastTriggered || a.createdAt || new Date()
          ).toDateString();
          return alertDate === today;
        }).length,
      };
      setAlertStats(stats);
    } catch (error: any) {
      console.error("Error loading alerts:", error);
      setError("Failed to load alerts. Please try again.");
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to load alerts"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadChartData = async () => {
    try {
      const response = await api.get<ChartDataPoint[]>("/alerts/stats/chart");
      setChartData(response.data);
    } catch (error) {
      console.error("Error loading chart data:", error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAlerts();
    setRefreshing(false);
  };

  // Filter alerts with proper typing
  const filterAlerts = useCallback(() => {
    let filtered = [...alerts];

    // Filter by type
    if (selectedType !== "all") {
      filtered = filtered.filter((alert) => alert.type === selectedType);
    }

    // Filter by status
    if (selectedStatus === "active") {
      filtered = filtered.filter((alert) => alert.isActive);
    } else if (selectedStatus === "inactive") {
      filtered = filtered.filter((alert) => !alert.isActive);
    } else if (selectedStatus === "triggered") {
      filtered = filtered.filter((alert) => alert.triggered);
    }

    // Filter by search query
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (alert) =>
          alert.symbol.toLowerCase().includes(query) ||
          alert.name?.toLowerCase().includes(query) ||
          alert.description?.toLowerCase().includes(query)
      );
    }

    setFilteredAlerts(filtered);
  }, [alerts, selectedType, selectedStatus, searchQuery]);

  // Update effect to use filterAlerts
  useEffect(() => {
    filterAlerts();
  }, [filterAlerts]);

  // Load data on mount
  useEffect(() => {
    loadAlerts();
    loadChartData();
  }, [loadAlerts]);

  const handleCreateAlert = async () => {
    try {
      // Validate symbol
      if (!newAlert.symbol.trim()) {
        Alert.alert("Validation Error", "Please enter a stock symbol");
        return;
      }

      // Validate value
      const numericValue = parseFloat(newAlert.value);
      if (isNaN(numericValue) || numericValue <= 0) {
        Alert.alert("Validation Error", "Please enter a valid price value");
        return;
      }

      // Create payload with numeric value
      const alertPayload = {
        ...newAlert,
        value: numericValue,
      };

      const response = await api.post<AlertItem>("/alerts", alertPayload);

      setAlerts([response.data, ...alerts]);
      setShowCreateModal(false);
      resetNewAlert();

      Alert.alert("Success", "Alert created successfully");
    } catch (error: any) {
      console.error("Error creating alert:", error);
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to create alert"
      );
    }
  };

  const handleToggleAlert = async (
    alertId: string | number,
    isActive: boolean
  ) => {
    try {
      await api.put(`/alerts/${alertId}`, { isActive });

      setAlerts(
        alerts.map((alert) =>
          alert.id === alertId ? { ...alert, isActive } : alert
        )
      );
    } catch (error: any) {
      console.error("Error toggling alert:", error);
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to update alert"
      );
    }
  };

  const handleDeleteAlert = (alertId: string | number) => {
    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to delete this alert?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/alerts/${alertId}`);
              setAlerts(alerts.filter((alert) => alert.id !== alertId));
              Alert.alert("Success", "Alert deleted successfully");
            } catch (error: any) {
              console.error("Error deleting alert:", error);
              Alert.alert(
                "Error",
                error.response?.data?.message || "Failed to delete alert"
              );
            }
          },
        },
      ]
    );
  };

  const handleTestAlert = async (alert: AlertItem) => {
    try {
      // Trigger a test notification
      notificationService.trading.notifyPriceAlert({
        symbol: alert.symbol,
        price: alert.value,
        id: alert.id,
      });

      Alert.alert("Test Alert", "Test notification sent successfully");
    } catch (error: any) {
      console.error("Error testing alert:", error);
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to send test alert"
      );
    }
  };

  const resetNewAlert = () => {
    setNewAlert({
      type: "price",
      symbol: "",
      condition: "above",
      value: "",
      isActive: true,
      notificationTypes: {
        push: true,
        email: false,
        sms: false,
      },
    });
  };

  const getAlertIcon = (type: AlertType): string => {
    switch (type) {
      case "price":
        return "💰";
      case "volume":
        return "📈";
      case "technical":
        return "📊";
      case "news":
        return "📰";
      case "risk":
        return "⚠️";
      default:
        return "🔔";
    }
  };

  const getAlertColor = (type: AlertType): string => {
    switch (type) {
      case "price":
        return "#4CAF50";
      case "volume":
        return "#2196F3";
      case "technical":
        return "#FF9800";
      case "news":
        return "#9C27B0";
      case "risk":
        return "#F44336";
      default:
        return "#808080";
    }
  };

  const renderAlertItem = ({ item }: { item: AlertItem }) => (
    <View style={styles.alertCard}>
      <View style={styles.alertHeader}>
        <View style={styles.alertType}>
          <Text style={styles.alertIcon}>{getAlertIcon(item.type)}</Text>
          <Text
            style={[styles.alertTypeText, { color: getAlertColor(item.type) }]}
          >
            {item.type.toUpperCase()}
          </Text>
        </View>

        <View style={styles.alertActions}>
          <TouchableOpacity
            style={styles.testButton}
            onPress={() => handleTestAlert(item)}
          >
            <Text style={styles.testButtonText}>Test</Text>
          </TouchableOpacity>

          <Switch
            value={item.isActive}
            onValueChange={(value) => handleToggleAlert(item.id, value)}
            trackColor={{ false: "#767577", true: getAlertColor(item.type) }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      <Text style={styles.alertSymbol}>{item.symbol}</Text>

      <Text style={styles.alertCondition}>
        Alert when price is {item.condition} {formatCurrency(item.value)}
      </Text>

      <View style={styles.alertFooter}>
        <View style={styles.alertMeta}>
          <Text style={styles.alertMetaText}>
            {item.triggered
              ? `Triggered ${item.triggerCount || 0} times`
              : "Never triggered"}
          </Text>
          {item.lastTriggered && (
            <Text style={styles.alertMetaText}>
              Last: {formatDate(item.lastTriggered, "DD MMM HH:mm")}
            </Text>
          )}
        </View>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteAlert(item.id)}
        >
          <Text style={styles.deleteButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderStatsCard = (
    label: string,
    value: number | string,
    color: string
  ) => (
    <View style={styles.statsCard}>
      <Text style={[styles.statsValue, { color }]}>{value}</Text>
      <Text style={styles.statsLabel}>{label}</Text>
    </View>
  );

  const handleClearFilters = () => {
    setSelectedType("all");
    setSelectedStatus("all");
    setSearchQuery("");
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Alerts</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Text style={styles.createButtonText}>+ Create Alert</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={["#4CAF50"]}
            tintColor="#4CAF50"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Error Message */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={loadAlerts}>
              <Text style={styles.errorRetry}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Stats Overview */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Alert Overview</Text>
          <View style={styles.statsGrid}>
            {renderStatsCard("Total Alerts", alertStats.total, "#FFFFFF")}
            {renderStatsCard("Active", alertStats.active, "#4CAF50")}
            {renderStatsCard("Triggered", alertStats.triggered, "#2196F3")}
            {renderStatsCard("Today", alertStats.today, "#FF9800")}
          </View>
        </View>

        {/* Search and Filters */}
        <View style={styles.filtersSection}>
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={(text) => {
                // Clear the debounce timeout if any and set new value
                setSearchQuery(text);
              }}
              onChange={debounce((e) => {
                setSearchQuery(e.nativeEvent.text);
              }, 300)}
              placeholder="Search alerts by symbol..."
              placeholderTextColor="#808080"
            />
            <Text style={styles.searchIcon}>🔍</Text>
          </View>

          <View style={styles.filterRow}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <TouchableOpacity
                style={[
                  styles.filterButton,
                  selectedType === "all" && styles.filterButtonActive,
                ]}
                onPress={() => setSelectedType("all")}
              >
                <Text
                  style={[
                    styles.filterButtonText,
                    selectedType === "all" && styles.filterButtonTextActive,
                  ]}
                >
                  All Types
                </Text>
              </TouchableOpacity>

              {(
                ["price", "volume", "technical", "news", "risk"] as AlertType[]
              ).map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.filterButton,
                    selectedType === type && styles.filterButtonActive,
                    {
                      backgroundColor:
                        selectedType === type ? getAlertColor(type) : undefined,
                    },
                  ]}
                  onPress={() => setSelectedType(type)}
                >
                  <Text
                    style={[
                      styles.filterButtonText,
                      selectedType === type && styles.filterButtonTextActive,
                    ]}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.filterRow}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <TouchableOpacity
                style={[
                  styles.filterButton,
                  selectedStatus === "all" && styles.filterButtonActive,
                ]}
                onPress={() => setSelectedStatus("all")}
              >
                <Text
                  style={[
                    styles.filterButtonText,
                    selectedStatus === "all" && styles.filterButtonTextActive,
                  ]}
                >
                  All Status
                </Text>
              </TouchableOpacity>

              {(["active", "inactive", "triggered"] as StatusType[])
                .filter((s) => s !== "all")
                .map((status) => (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.filterButton,
                      selectedStatus === status && styles.filterButtonActive,
                    ]}
                    onPress={() => setSelectedStatus(status)}
                  >
                    <Text
                      style={[
                        styles.filterButtonText,
                        selectedStatus === status &&
                          styles.filterButtonTextActive,
                      ]}
                    >
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
            </ScrollView>
          </View>
        </View>

        {/* Alerts List */}
        <View style={styles.alertsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Your Alerts ({filteredAlerts.length})
            </Text>
            {filteredAlerts.length > 0 && (
              <TouchableOpacity onPress={handleClearFilters}>
                <Text style={styles.clearButton}>Clear Filters</Text>
              </TouchableOpacity>
            )}
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#4CAF50" />
              <Text style={styles.loadingText}>Loading alerts...</Text>
            </View>
          ) : error ? (
            <EmptyState
              title="Failed to load alerts"
              subtitle="Please check your connection and try again"
              showButton={false}
              onButtonPress={() => {}}
            />
          ) : filteredAlerts.length === 0 ? (
            <EmptyState
              title="No alerts found"
              subtitle={
                searchQuery ||
                selectedType !== "all" ||
                selectedStatus !== "all"
                  ? "Try changing your filters"
                  : "Create your first alert to get notified"
              }
              showButton={true}
              onButtonPress={() => setShowCreateModal(true)}
            />
          ) : (
            <FlatList
              data={filteredAlerts}
              renderItem={renderAlertItem}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              contentContainerStyle={styles.alertsList}
            />
          )}
        </View>
      </ScrollView>

      {/* Create Alert Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={showCreateModal}
        onRequestClose={() => setShowCreateModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create New Alert</Text>
              <TouchableOpacity
                onPress={() => setShowCreateModal(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.formContainer}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.formGroup}>
                <Text style={styles.label}>Alert Type</Text>
                <View style={styles.typeSelector}>
                  {(
                    [
                      "price",
                      "volume",
                      "technical",
                      "news",
                      "risk",
                    ] as AlertType[]
                  ).map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.typeOption,
                        newAlert.type === type && styles.typeOptionSelected,
                        { borderColor: getAlertColor(type) },
                      ]}
                      onPress={() => setNewAlert({ ...newAlert, type })}
                    >
                      <Text
                        style={[
                          styles.typeOptionText,
                          newAlert.type === type &&
                            styles.typeOptionTextSelected,
                          { color: getAlertColor(type) },
                        ]}
                      >
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Stock Symbol *</Text>
                <TextInput
                  style={styles.input}
                  value={newAlert.symbol}
                  onChangeText={(text) =>
                    setNewAlert({ ...newAlert, symbol: text.toUpperCase() })
                  }
                  placeholder="e.g., RELIANCE, TCS"
                  autoCapitalize="characters"
                  maxLength={10}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Condition</Text>
                <View style={styles.conditionSelector}>
                  {(
                    ["above", "below", "equals", "crosses"] as ConditionType[]
                  ).map((condition) => (
                    <TouchableOpacity
                      key={condition}
                      style={[
                        styles.conditionOption,
                        newAlert.condition === condition &&
                          styles.conditionOptionSelected,
                      ]}
                      onPress={() => setNewAlert({ ...newAlert, condition })}
                    >
                      <Text
                        style={[
                          styles.conditionOptionText,
                          newAlert.condition === condition &&
                            styles.conditionOptionTextSelected,
                        ]}
                      >
                        {condition.charAt(0).toUpperCase() + condition.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Value *</Text>
                <TextInput
                  style={styles.input}
                  value={newAlert.value}
                  onChangeText={(text) =>
                    setNewAlert({
                      ...newAlert,
                      value: text.replace(/[^0-9.]/g, ""),
                    })
                  }
                  placeholder="e.g., 2500"
                  keyboardType="decimal-pad"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Notification Methods</Text>
                <View style={styles.notificationMethods}>
                  {Object.entries(newAlert.notificationTypes).map(
                    ([key, value]) => (
                      <TouchableOpacity
                        key={key}
                        style={styles.notificationMethod}
                        onPress={() =>
                          setNewAlert({
                            ...newAlert,
                            notificationTypes: {
                              ...newAlert.notificationTypes,
                              [key]: !value,
                            },
                          })
                        }
                      >
                        <View
                          style={[
                            styles.notificationCheckbox,
                            value && styles.notificationCheckboxChecked,
                          ]}
                        >
                          {value && <Text style={styles.checkmark}>✓</Text>}
                        </View>
                        <Text style={styles.notificationLabel}>
                          {key.charAt(0).toUpperCase() + key.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    )
                  )}
                </View>
              </View>

              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleCreateAlert}
              >
                <Text style={styles.submitButtonText}>Create Alert</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A0A0A",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: "#1E1E1E",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  createButton: {
    backgroundColor: "#4CAF50",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  createButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  content: {
    flex: 1,
  },
  errorContainer: {
    backgroundColor: "#F44336",
    margin: 20,
    padding: 15,
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  errorText: {
    color: "#FFFFFF",
    fontSize: 14,
    flex: 1,
  },
  errorRetry: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
    marginLeft: 10,
    textDecorationLine: "underline",
  },
  statsSection: {
    margin: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -8,
  },
  statsCard: {
    width: "50%",
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  statsValue: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 4,
  },
  statsLabel: {
    color: "#B0B0B0",
    fontSize: 12,
  },
  filtersSection: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  searchContainer: {
    position: "relative",
    marginBottom: 16,
  },
  searchInput: {
    backgroundColor: "#1E1E1E",
    borderRadius: 8,
    padding: 12,
    paddingLeft: 40,
    color: "#FFFFFF",
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#333333",
  },
  searchIcon: {
    position: "absolute",
    left: 12,
    top: 12,
    fontSize: 16,
  },
  filterRow: {
    marginBottom: 12,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#1E1E1E",
    borderRadius: 20,
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: "#4CAF50",
  },
  filterButtonText: {
    color: "#B0B0B0",
    fontSize: 14,
  },
  filterButtonTextActive: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  alertsSection: {
    marginHorizontal: 20,
    marginBottom: 40,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  clearButton: {
    color: "#4CAF50",
    fontSize: 14,
    fontWeight: "600",
  },
  loadingContainer: {
    alignItems: "center",
    paddingVertical: 40,
  },
  loadingText: {
    color: "#FFFFFF",
    fontSize: 16,
    marginTop: 10,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 20,
  },
  emptyText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  emptySubtext: {
    color: "#B0B0B0",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20,
  },
  emptyButton: {
    backgroundColor: "#4CAF50",
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  alertsList: {
    paddingBottom: 20,
  },
  alertCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  alertHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  alertType: {
    flexDirection: "row",
    alignItems: "center",
  },
  alertIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  alertTypeText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  alertActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  testButton: {
    backgroundColor: "#2196F3",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 12,
  },
  testButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  alertSymbol: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 8,
  },
  alertCondition: {
    color: "#B0B0B0",
    fontSize: 14,
    marginBottom: 16,
  },
  alertFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  alertMeta: {
    flex: 1,
  },
  alertMetaText: {
    color: "#808080",
    fontSize: 12,
    marginBottom: 2,
  },
  deleteButton: {
    backgroundColor: "#F44336",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 6,
  },
  deleteButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#1E1E1E",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#333333",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  closeButton: {
    fontSize: 24,
    color: "#FFFFFF",
    paddingHorizontal: 10,
  },
  formContainer: {
    padding: 20,
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  typeSelector: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -4,
  },
  typeOption: {
    margin: 4,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 2,
    backgroundColor: "transparent",
  },
  typeOptionSelected: {
    backgroundColor: "rgba(76, 175, 80, 0.1)",
  },
  typeOptionText: {
    fontSize: 14,
    fontWeight: "600",
  },
  typeOptionTextSelected: {
    fontWeight: "bold",
  },
  conditionSelector: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -4,
  },
  conditionOption: {
    flex: 1,
    margin: 4,
    paddingVertical: 12,
    backgroundColor: "#2A2A2A",
    borderRadius: 8,
    alignItems: "center",
  },
  conditionOptionSelected: {
    backgroundColor: "#4CAF50",
  },
  conditionOptionText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  conditionOptionTextSelected: {
    color: "#FFFFFF",
  },
  input: {
    backgroundColor: "#2A2A2A",
    borderRadius: 8,
    padding: 12,
    color: "#FFFFFF",
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#333333",
  },
  notificationMethods: {
    backgroundColor: "#2A2A2A",
    borderRadius: 8,
    padding: 12,
  },
  notificationMethod: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  notificationCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#4CAF50",
    marginRight: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  notificationCheckboxChecked: {
    backgroundColor: "#4CAF50",
  },
  checkmark: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "bold",
  },
  notificationLabel: {
    color: "#FFFFFF",
    fontSize: 14,
  },
  submitButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 40,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default AlertsScreen;

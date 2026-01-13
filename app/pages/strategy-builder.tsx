import React, { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { LineChart } from "react-native-chart-kit";
import api from "../../src/services/api";
import { formatCurrency } from "../../src/utils/formatters";

const { width } = Dimensions.get("window");

const StrategyBuilderScreen = ({ navigation }) => {
  const [strategies, setStrategies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedStrategy, setSelectedStrategy] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [strategyForm, setStrategyForm] = useState({
    name: "",
    description: "",
    symbol: "",
    type: "Swing",
    capital: "100000",
    indicators: [],
    conditions: [],
    actions: [],
    isActive: false,
  });
  const [indicators, setIndicators] = useState([
    { id: "sma", name: "Simple Moving Average", value: 20 },
    { id: "ema", name: "Exponential MA", value: 12 },
    { id: "rsi", name: "RSI", value: 14 },
    { id: "macd", name: "MACD", value: null },
    { id: "bollinger", name: "Bollinger Bands", value: 20 },
  ]);
  const [marketData, setMarketData] = useState([]);
  const [backtestResults, setBacktestResults] = useState(null);
  const [isBacktesting, setIsBacktesting] = useState(false);

  useEffect(() => {
    loadStrategies();
    loadMarketData();
  }, []);

  const loadStrategies = async () => {
    try {
      setLoading(true);
      const response = await api.get("/strategies");
      setStrategies(response.data);
    } catch (error) {
      console.error("Error loading strategies:", error);
      Alert.alert("Error", "Failed to load strategies");
    } finally {
      setLoading(false);
    }
  };

  const loadMarketData = async () => {
    try {
      const response = await api.get("/market/historical", {
        params: { symbol: "NIFTY50", period: "1y" },
      });
      setMarketData(response.data);
    } catch (error) {
      console.error("Error loading market data:", error);
    }
  };

  const handleCreateStrategy = async () => {
    try {
      if (!strategyForm.name || !strategyForm.symbol) {
        Alert.alert("Validation Error", "Please fill in all required fields");
        return;
      }

      const response = await api.post("/strategies", strategyForm);

      setStrategies([...strategies, response.data]);
      setModalVisible(false);
      resetForm();

      Alert.alert("Success", "Strategy created successfully");
    } catch (error) {
      console.error("Error creating strategy:", error);
      Alert.alert("Error", "Failed to create strategy");
    }
  };

  const handleUpdateStrategy = async (id, updates) => {
    try {
      const response = await api.put(`/strategies/${id}`, updates);

      setStrategies(
        strategies.map((strategy) =>
          strategy.id === id ? response.data : strategy
        )
      );

      Alert.alert("Success", "Strategy updated successfully");
    } catch (error) {
      console.error("Error updating strategy:", error);
      Alert.alert("Error", "Failed to update strategy");
    }
  };

  const handleDeleteStrategy = (id) => {
    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to delete this strategy?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/strategies/${id}`);
              setStrategies(strategies.filter((s) => s.id !== id));
              Alert.alert("Success", "Strategy deleted successfully");
            } catch (error) {
              console.error("Error deleting strategy:", error);
              Alert.alert("Error", "Failed to delete strategy");
            }
          },
        },
      ]
    );
  };

  const handleBacktest = async (strategy) => {
    try {
      setIsBacktesting(true);
      const response = await api.post(`/strategies/${strategy.id}/backtest`);
      setBacktestResults(response.data);

      Alert.alert(
        "Backtest Results",
        `Total P&L: ${formatCurrency(response.data.totalPnl)}\n` +
          `Win Rate: ${response.data.winRate.toFixed(2)}%\n` +
          `Total Trades: ${response.data.totalTrades}`,
        [{ text: "OK" }]
      );
    } catch (error) {
      console.error("Error running backtest:", error);
      Alert.alert("Error", "Failed to run backtest");
    } finally {
      setIsBacktesting(false);
    }
  };

  const resetForm = () => {
    setStrategyForm({
      name: "",
      description: "",
      symbol: "",
      type: "Swing",
      capital: "100000",
      indicators: [],
      conditions: [],
      actions: [],
      isActive: false,
    });
  };

  const renderStrategyItem = ({ item }) => (
    <TouchableOpacity
      style={styles.strategyCard}
      onPress={() => setSelectedStrategy(item)}
    >
      <View style={styles.strategyHeader}>
        <Text style={styles.strategyName}>{item.name}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: item.isActive ? "#4CAF50" : "#F44336" },
          ]}
        >
          <Text style={styles.statusText}>
            {item.isActive ? "ACTIVE" : "INACTIVE"}
          </Text>
        </View>
      </View>

      <Text style={styles.strategyDescription}>{item.description}</Text>

      <View style={styles.strategyDetails}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Symbol</Text>
          <Text style={styles.detailValue}>{item.symbol}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Type</Text>
          <Text style={styles.detailValue}>{item.type}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Capital</Text>
          <Text style={styles.detailValue}>{formatCurrency(item.capital)}</Text>
        </View>
      </View>

      <View style={styles.strategyActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.backtestButton]}
          onPress={() => handleBacktest(item)}
          disabled={isBacktesting}
        >
          <Text style={styles.actionButtonText}>
            {isBacktesting ? "Testing..." : "Backtest"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.toggleButton]}
          onPress={() =>
            handleUpdateStrategy(item.id, { isActive: !item.isActive })
          }
        >
          <Text style={styles.actionButtonText}>
            {item.isActive ? "Deactivate" : "Activate"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteStrategy(item.id)}
        >
          <Text style={styles.actionButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderIndicatorItem = ({ item }) => (
    <View style={styles.indicatorItem}>
      <View style={styles.indicatorInfo}>
        <Text style={styles.indicatorName}>{item.name}</Text>
        {item.value && (
          <Text style={styles.indicatorValue}>Period: {item.value}</Text>
        )}
      </View>
      <Switch
        value={strategyForm.indicators.includes(item.id)}
        onValueChange={(value) => {
          const newIndicators = value
            ? [...strategyForm.indicators, item.id]
            : strategyForm.indicators.filter((id) => id !== item.id);
          setStrategyForm({ ...strategyForm, indicators: newIndicators });
        }}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Strategy Builder</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.createButtonText}>+ Create Strategy</Text>
        </TouchableOpacity>
      </View>

      {marketData.length > 0 && (
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>NIFTY 50 (1 Year)</Text>
          <LineChart
            data={{
              labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
              datasets: [
                {
                  data: marketData.map((d) => d.close),
                },
              ],
            }}
            width={width - 40}
            height={220}
            chartConfig={{
              backgroundColor: "#1E1E1E",
              backgroundGradientFrom: "#1E1E1E",
              backgroundGradientTo: "#1E1E1E",
              decimalPlaces: 2,
              color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
              style: { borderRadius: 16 },
              propsForDots: { r: "6", strokeWidth: "2", stroke: "#4CAF50" },
            }}
            bezier
            style={styles.chart}
          />
        </View>
      )}

      <Text style={styles.sectionTitle}>Your Strategies</Text>

      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading strategies...</Text>
        </View>
      ) : strategies.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No strategies found</Text>
          <Text style={styles.emptySubtext}>
            Create your first strategy to start automated trading
          </Text>
        </View>
      ) : (
        <FlatList
          data={strategies}
          renderItem={renderStrategyItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.strategiesList}
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create New Strategy</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.formContainer}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Strategy Name *</Text>
                <TextInput
                  style={styles.input}
                  value={strategyForm.name}
                  onChangeText={(text) =>
                    setStrategyForm({ ...strategyForm, name: text })
                  }
                  placeholder="e.g., Momentum Swing Trading"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={strategyForm.description}
                  onChangeText={(text) =>
                    setStrategyForm({ ...strategyForm, description: text })
                  }
                  placeholder="Describe your strategy..."
                  multiline
                  numberOfLines={3}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Trading Symbol *</Text>
                <TextInput
                  style={styles.input}
                  value={strategyForm.symbol}
                  onChangeText={(text) =>
                    setStrategyForm({
                      ...strategyForm,
                      symbol: text.toUpperCase(),
                    })
                  }
                  placeholder="e.g., RELIANCE, TCS"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Strategy Type</Text>
                <View style={styles.typeSelector}>
                  {["Swing", "Intraday", "Positional", "Scalping"].map(
                    (type) => (
                      <TouchableOpacity
                        key={type}
                        style={[
                          styles.typeOption,
                          strategyForm.type === type &&
                            styles.typeOptionSelected,
                        ]}
                        onPress={() =>
                          setStrategyForm({ ...strategyForm, type })
                        }
                      >
                        <Text
                          style={[
                            styles.typeOptionText,
                            strategyForm.type === type &&
                              styles.typeOptionTextSelected,
                          ]}
                        >
                          {type}
                        </Text>
                      </TouchableOpacity>
                    )
                  )}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Capital Allocation</Text>
                <TextInput
                  style={styles.input}
                  value={strategyForm.capital}
                  onChangeText={(text) =>
                    setStrategyForm({ ...strategyForm, capital: text })
                  }
                  placeholder="Amount in ₹"
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Technical Indicators</Text>
                <FlatList
                  data={indicators}
                  renderItem={renderIndicatorItem}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                />
              </View>

              <View style={styles.formGroup}>
                <View style={styles.switchContainer}>
                  <Text style={styles.label}>Activate Strategy</Text>
                  <Switch
                    value={strategyForm.isActive}
                    onValueChange={(value) =>
                      setStrategyForm({ ...strategyForm, isActive: value })
                    }
                  />
                </View>
              </View>

              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleCreateStrategy}
              >
                <Text style={styles.submitButtonText}>Create Strategy</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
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
  chartContainer: {
    margin: 20,
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    padding: 16,
  },
  chartTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
  },
  chart: {
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 15,
  },
  strategiesList: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  strategyCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  strategyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  strategyName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  strategyDescription: {
    color: "#B0B0B0",
    fontSize: 14,
    marginBottom: 15,
    lineHeight: 20,
  },
  strategyDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  detailItem: {
    alignItems: "center",
  },
  detailLabel: {
    color: "#808080",
    fontSize: 12,
    marginBottom: 4,
  },
  detailValue: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  strategyActions: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 4,
  },
  backtestButton: {
    backgroundColor: "#2196F3",
  },
  toggleButton: {
    backgroundColor: "#FF9800",
  },
  deleteButton: {
    backgroundColor: "#F44336",
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#FFFFFF",
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },
  emptySubtext: {
    color: "#B0B0B0",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  modalContainer: {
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
    marginBottom: 20,
  },
  label: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#2A2A2A",
    borderRadius: 8,
    padding: 12,
    color: "#FFFFFF",
    fontSize: 16,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  typeSelector: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -4,
  },
  typeOption: {
    flex: 1,
    margin: 4,
    paddingVertical: 10,
    backgroundColor: "#2A2A2A",
    borderRadius: 8,
    alignItems: "center",
    minWidth: 80,
  },
  typeOptionSelected: {
    backgroundColor: "#4CAF50",
  },
  typeOptionText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  typeOptionTextSelected: {
    color: "#FFFFFF",
  },
  indicatorItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#2A2A2A",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  indicatorInfo: {
    flex: 1,
  },
  indicatorName: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  indicatorValue: {
    color: "#B0B0B0",
    fontSize: 12,
  },
  switchContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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

export default StrategyBuilderScreen;

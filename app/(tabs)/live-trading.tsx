import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import api from "../../src/services/api";
import notificationService from "../../src/services/notification";
import { isMarketOpen } from "../../src/utils/dateTime";
import {
  formatCurrency,
  formatPercentage,
  formatQuantity,
} from "../../src/utils/formatters";

const { width, height } = Dimensions.get("window");

const LiveTradingScreen = ({ navigation }) => {
  const [marketStatus, setMarketStatus] = useState({
    open: false,
    status: "closed",
  });
  const [positions, setPositions] = useState([]);
  const [orders, setOrders] = useState([]);
  const [portfolio, setPortfolio] = useState({});
  const [marketData, setMarketData] = useState([]);
  const [selectedSymbol, setSelectedSymbol] = useState("NIFTY50");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [orderForm, setOrderForm] = useState({
    symbol: "",
    quantity: "",
    price: "",
    orderType: "MARKET",
    product: "MIS",
    validity: "DAY",
  });
  const [activeStrategies, setActiveStrategies] = useState([]);
  const [streamingData, setStreamingData] = useState({});
  const [showOrderForm, setShowOrderForm] = useState(false);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(height)).current;

  useEffect(() => {
    loadInitialData();
    setupMarketTimer();
    setupWebSocket();

    // Start animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    return () => {
      // Cleanup
    };
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadMarketStatus(),
        loadPositions(),
        loadOrders(),
        loadPortfolio(),
        loadMarketData(),
        loadActiveStrategies(),
      ]);
    } catch (error) {
      console.error("Error loading initial data:", error);
      Alert.alert("Error", "Failed to load trading data");
    } finally {
      setLoading(false);
    }
  };

  const loadMarketStatus = () => {
    const status = isMarketOpen();
    setMarketStatus(status);
    return status;
  };

  const loadPositions = async () => {
    try {
      const response = await api.get("/positions/live");
      setPositions(response.data);
    } catch (error) {
      console.error("Error loading positions:", error);
    }
  };

  const loadOrders = async () => {
    try {
      const response = await api.get("/orders/live");
      setOrders(response.data);
    } catch (error) {
      console.error("Error loading orders:", error);
    }
  };

  const loadPortfolio = async () => {
    try {
      const response = await api.get("/portfolio/live");
      setPortfolio(response.data);
    } catch (error) {
      console.error("Error loading portfolio:", error);
    }
  };

  const loadMarketData = async () => {
    try {
      const response = await api.get("/market/stream", {
        params: { symbols: "NIFTY50,SENSEX,BANKNIFTY" },
      });
      setMarketData(response.data);
    } catch (error) {
      console.error("Error loading market data:", error);
    }
  };

  const loadActiveStrategies = async () => {
    try {
      const response = await api.get("/strategies/active");
      setActiveStrategies(response.data);
    } catch (error) {
      console.error("Error loading strategies:", error);
    }
  };

  const setupMarketTimer = () => {
    // Update market status every minute
    const interval = setInterval(() => {
      setMarketStatus(isMarketOpen());
    }, 60000);

    return () => clearInterval(interval);
  };

  const setupWebSocket = () => {
    // Setup WebSocket connection for real-time data
    // This is a placeholder - implement actual WebSocket connection
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadInitialData();
    setRefreshing(false);
  };

  const handlePlaceOrder = async () => {
    try {
      if (!orderForm.symbol || !orderForm.quantity) {
        Alert.alert("Validation Error", "Please fill in symbol and quantity");
        return;
      }

      const response = await api.post("/orders", orderForm);

      // Update local state
      setOrders([response.data, ...orders]);
      setShowOrderForm(false);
      resetOrderForm();

      // Show success notification
      notificationService.trading.notifyOrderExecution(response.data);

      Alert.alert("Success", "Order placed successfully");
    } catch (error) {
      console.error("Error placing order:", error);
      Alert.alert("Error", error.message || "Failed to place order");
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      await api.delete(`/orders/${orderId}`);
      setOrders(orders.filter((order) => order.id !== orderId));
      Alert.alert("Success", "Order cancelled successfully");
    } catch (error) {
      console.error("Error cancelling order:", error);
      Alert.alert("Error", "Failed to cancel order");
    }
  };

  const handleSquareOff = async (position) => {
    try {
      const response = await api.post("/positions/square-off", {
        symbol: position.symbol,
        quantity: position.quantity,
      });

      // Update positions
      setPositions(positions.filter((p) => p.id !== position.id));

      Alert.alert("Success", "Position squared off successfully");
    } catch (error) {
      console.error("Error squaring off position:", error);
      Alert.alert("Error", "Failed to square off position");
    }
  };

  const resetOrderForm = () => {
    setOrderForm({
      symbol: "",
      quantity: "",
      price: "",
      orderType: "MARKET",
      product: "MIS",
      validity: "DAY",
    });
  };

  const renderPositionItem = ({ item }) => (
    <View style={styles.positionCard}>
      <View style={styles.positionHeader}>
        <View>
          <Text style={styles.positionSymbol}>{item.symbol}</Text>
          <Text style={styles.positionInfo}>
            {formatQuantity(item.quantity)} @ {formatCurrency(item.avgPrice)}
          </Text>
        </View>
        <View style={styles.positionMetrics}>
          <Text
            style={[
              styles.positionPnl,
              { color: item.pnl >= 0 ? "#4CAF50" : "#F44336" },
            ]}
          >
            {formatCurrency(item.pnl)}
          </Text>
          <Text
            style={[
              styles.positionPnlPercent,
              { color: item.pnlPercent >= 0 ? "#4CAF50" : "#F44336" },
            ]}
          >
            {formatPercentage(item.pnlPercent)}
          </Text>
        </View>
      </View>
      <View style={styles.positionFooter}>
        <Text style={styles.positionLtp}>LTP: {formatCurrency(item.ltp)}</Text>
        <TouchableOpacity
          style={styles.squareOffButton}
          onPress={() => handleSquareOff(item)}
        >
          <Text style={styles.squareOffText}>Square Off</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderOrderItem = ({ item }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderSymbol}>{item.symbol}</Text>
          <Text style={styles.orderType}>
            {item.orderType} • {item.product}
          </Text>
        </View>
        <Text
          style={[
            styles.orderStatus,
            {
              color:
                item.status === "completed"
                  ? "#4CAF50"
                  : item.status === "pending"
                  ? "#FF9800"
                  : "#F44336",
            },
          ]}
        >
          {item.status.toUpperCase()}
        </Text>
      </View>
      <View style={styles.orderDetails}>
        <Text style={styles.orderQuantity}>
          {formatQuantity(item.quantity)} @{" "}
          {formatCurrency(item.price || "Market")}
        </Text>
        {item.status === "pending" && (
          <TouchableOpacity
            style={styles.cancelOrderButton}
            onPress={() => handleCancelOrder(item.id)}
          >
            <Text style={styles.cancelOrderText}>Cancel</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderStrategyItem = ({ item }) => (
    <View style={styles.strategyCard}>
      <View style={styles.strategyHeader}>
        <Text style={styles.strategyName}>{item.name}</Text>
        <View
          style={[
            styles.strategyStatus,
            {
              backgroundColor:
                item.status === "running" ? "#4CAF50" : "#FF9800",
            },
          ]}
        >
          <Text style={styles.strategyStatusText}>
            {item.status.toUpperCase()}
          </Text>
        </View>
      </View>
      <Text style={styles.strategySymbol}>{item.symbol}</Text>
      <View style={styles.strategyMetrics}>
        <View style={styles.strategyMetric}>
          <Text style={styles.strategyMetricLabel}>P&L</Text>
          <Text
            style={[
              styles.strategyMetricValue,
              { color: item.totalPnl >= 0 ? "#4CAF50" : "#F44336" },
            ]}
          >
            {formatCurrency(item.totalPnl)}
          </Text>
        </View>
        <View style={styles.strategyMetric}>
          <Text style={styles.strategyMetricLabel}>Trades</Text>
          <Text style={styles.strategyMetricValue}>{item.totalTrades}</Text>
        </View>
        <View style={styles.strategyMetric}>
          <Text style={styles.strategyMetricLabel}>Win Rate</Text>
          <Text style={styles.strategyMetricValue}>
            {formatPercentage(item.winRate)}
          </Text>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Loading trading data...</Text>
      </View>
    );
  }

  return (
    <Animated.View
      style={[
        styles.container,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
      ]}
    >
      {/* Market Status Bar */}
      <View
        style={[
          styles.marketStatusBar,
          { backgroundColor: marketStatus.open ? "#4CAF50" : "#F44336" },
        ]}
      >
        <Text style={styles.marketStatusText}>
          {marketStatus.open ? "🏛️ MARKET OPEN" : "🏛️ MARKET CLOSED"}
        </Text>
        <Text style={styles.marketStatusSubtext}>
          {marketStatus.status === "market_hours"
            ? "NSE | 9:15 AM - 3:30 PM"
            : marketStatus.status === "pre_market"
            ? "Pre-market (9:00 - 9:15 AM)"
            : marketStatus.status === "post_market"
            ? "Post-market (3:30 - 3:45 PM)"
            : "Next market open: Tomorrow 9:15 AM"}
        </Text>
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
        {/* Portfolio Summary */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Portfolio Summary</Text>
            <TouchableOpacity onPress={() => navigation.navigate("Portfolio")}>
              <Text style={styles.viewAllText}>View Details</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.portfolioGrid}>
            <View style={styles.portfolioCard}>
              <Text style={styles.portfolioLabel}>Total Value</Text>
              <Text style={styles.portfolioValue}>
                {formatCurrency(portfolio.totalValue || 0)}
              </Text>
            </View>
            <View style={styles.portfolioCard}>
              <Text style={styles.portfolioLabel}>Day's P&L</Text>
              <Text
                style={[
                  styles.portfolioValue,
                  {
                    color: (portfolio.dayPnl || 0) >= 0 ? "#4CAF50" : "#F44336",
                  },
                ]}
              >
                {formatCurrency(portfolio.dayPnl || 0)}
              </Text>
            </View>
            <View style={styles.portfolioCard}>
              <Text style={styles.portfolioLabel}>Margin Used</Text>
              <Text style={styles.portfolioValue}>
                {formatPercentage(portfolio.marginUsed || 0)}
              </Text>
            </View>
            <View style={styles.portfolioCard}>
              <Text style={styles.portfolioLabel}>Buying Power</Text>
              <Text style={styles.portfolioValue}>
                {formatCurrency(portfolio.buyingPower || 0)}
              </Text>
            </View>
          </View>
        </View>

        {/* Quick Trade Button */}
        <TouchableOpacity
          style={styles.quickTradeButton}
          onPress={() => setShowOrderForm(true)}
        >
          <Text style={styles.quickTradeText}>⚡ Quick Trade</Text>
        </TouchableOpacity>

        {/* Active Positions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Active Positions</Text>
            <Text style={styles.sectionCount}>
              {positions.length} positions
            </Text>
          </View>
          {positions.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No active positions</Text>
              <Text style={styles.emptyStateSubtext}>
                Start trading to see your positions here
              </Text>
            </View>
          ) : (
            <FlatList
              data={positions}
              renderItem={renderPositionItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          )}
        </View>

        {/* Pending Orders */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Pending Orders</Text>
            <Text style={styles.sectionCount}>
              {orders.filter((o) => o.status === "pending").length} pending
            </Text>
          </View>
          {orders.filter((o) => o.status === "pending").length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No pending orders</Text>
            </View>
          ) : (
            <FlatList
              data={orders.filter((o) => o.status === "pending")}
              renderItem={renderOrderItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          )}
        </View>

        {/* Active Strategies */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Active Strategies</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate("StrategyBuilder")}
            >
              <Text style={styles.viewAllText}>Manage</Text>
            </TouchableOpacity>
          </View>
          {activeStrategies.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No active strategies</Text>
              <Text style={styles.emptyStateSubtext}>
                Create strategies in Strategy Builder
              </Text>
            </View>
          ) : (
            <FlatList
              data={activeStrategies}
              renderItem={renderStrategyItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.strategiesList}
            />
          )}
        </View>

        {/* Market Indices */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Market Indices</Text>
          <View style={styles.indicesGrid}>
            {marketData.map((index) => (
              <TouchableOpacity
                key={index.symbol}
                style={styles.indexCard}
                onPress={() => setSelectedSymbol(index.symbol)}
              >
                <View style={styles.indexHeader}>
                  <Text style={styles.indexSymbol}>{index.symbol}</Text>
                  <Text
                    style={[
                      styles.indexChange,
                      { color: index.change >= 0 ? "#4CAF50" : "#F44336" },
                    ]}
                  >
                    {formatPercentage(index.changePercent)}
                  </Text>
                </View>
                <Text style={styles.indexPrice}>
                  {formatCurrency(index.price)}
                </Text>
                <Text
                  style={[
                    styles.indexChangeAbsolute,
                    { color: index.change >= 0 ? "#4CAF50" : "#F44336" },
                  ]}
                >
                  {index.change >= 0 ? "▲" : "▼"}{" "}
                  {formatCurrency(Math.abs(index.change))}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Order Form Modal */}
      {showOrderForm && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Place Order</Text>
              <TouchableOpacity onPress={() => setShowOrderForm(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.formContainer}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Symbol</Text>
                <TextInput
                  style={styles.input}
                  value={orderForm.symbol}
                  onChangeText={(text) =>
                    setOrderForm({ ...orderForm, symbol: text.toUpperCase() })
                  }
                  placeholder="e.g., RELIANCE"
                  autoCapitalize="characters"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Quantity</Text>
                <TextInput
                  style={styles.input}
                  value={orderForm.quantity}
                  onChangeText={(text) =>
                    setOrderForm({ ...orderForm, quantity: text })
                  }
                  placeholder="Number of shares"
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Order Type</Text>
                <View style={styles.typeSelector}>
                  {["MARKET", "LIMIT", "SL", "SL-M"].map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.typeOption,
                        orderForm.orderType === type &&
                          styles.typeOptionSelected,
                      ]}
                      onPress={() =>
                        setOrderForm({ ...orderForm, orderType: type })
                      }
                    >
                      <Text
                        style={[
                          styles.typeOptionText,
                          orderForm.orderType === type &&
                            styles.typeOptionTextSelected,
                        ]}
                      >
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {orderForm.orderType !== "MARKET" && (
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Price (₹)</Text>
                  <TextInput
                    style={styles.input}
                    value={orderForm.price}
                    onChangeText={(text) =>
                      setOrderForm({ ...orderForm, price: text })
                    }
                    placeholder="Enter price"
                    keyboardType="numeric"
                  />
                </View>
              )}

              <View style={styles.formGroup}>
                <Text style={styles.label}>Product</Text>
                <View style={styles.typeSelector}>
                  {["MIS", "CNC", "NRML"].map((product) => (
                    <TouchableOpacity
                      key={product}
                      style={[
                        styles.typeOption,
                        orderForm.product === product &&
                          styles.typeOptionSelected,
                      ]}
                      onPress={() => setOrderForm({ ...orderForm, product })}
                    >
                      <Text
                        style={[
                          styles.typeOptionText,
                          orderForm.product === product &&
                            styles.typeOptionTextSelected,
                        ]}
                      >
                        {product}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <TouchableOpacity
                style={styles.submitButton}
                onPress={handlePlaceOrder}
                disabled={!marketStatus.open}
              >
                <Text style={styles.submitButtonText}>
                  {marketStatus.open ? "Place Order" : "Market Closed"}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A0A0A",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0A0A0A",
  },
  loadingText: {
    color: "#FFFFFF",
    marginTop: 20,
    fontSize: 16,
  },
  marketStatusBar: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    alignItems: "center",
  },
  marketStatusText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  marketStatusSubtext: {
    color: "#FFFFFF",
    fontSize: 12,
    opacity: 0.9,
  },
  content: {
    flex: 1,
  },
  section: {
    margin: 20,
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  sectionCount: {
    color: "#B0B0B0",
    fontSize: 14,
  },
  viewAllText: {
    color: "#4CAF50",
    fontSize: 14,
    fontWeight: "600",
  },
  portfolioGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -8,
  },
  portfolioCard: {
    width: "50%",
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  portfolioLabel: {
    color: "#B0B0B0",
    fontSize: 12,
    marginBottom: 4,
  },
  portfolioValue: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
  },
  quickTradeButton: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: "#4CAF50",
    borderRadius: 12,
    paddingVertical: 18,
    alignItems: "center",
  },
  quickTradeText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  positionCard: {
    backgroundColor: "#2A2A2A",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  positionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  positionSymbol: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  positionInfo: {
    color: "#B0B0B0",
    fontSize: 12,
  },
  positionMetrics: {
    alignItems: "flex-end",
  },
  positionPnl: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 2,
  },
  positionPnlPercent: {
    fontSize: 14,
  },
  positionFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  positionLtp: {
    color: "#FFFFFF",
    fontSize: 14,
  },
  squareOffButton: {
    backgroundColor: "#F44336",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 6,
  },
  squareOffText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  orderCard: {
    backgroundColor: "#2A2A2A",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  orderSymbol: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  orderType: {
    color: "#B0B0B0",
    fontSize: 12,
  },
  orderStatus: {
    fontSize: 12,
    fontWeight: "bold",
  },
  orderDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderQuantity: {
    color: "#FFFFFF",
    fontSize: 14,
  },
  cancelOrderButton: {
    backgroundColor: "#FF9800",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  cancelOrderText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  strategyCard: {
    backgroundColor: "#2A2A2A",
    borderRadius: 8,
    padding: 12,
    marginRight: 12,
    width: 280,
  },
  strategyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  strategyName: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    flex: 1,
  },
  strategyStatus: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  strategyStatusText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "bold",
  },
  strategySymbol: {
    color: "#B0B0B0",
    fontSize: 14,
    marginBottom: 12,
  },
  strategyMetrics: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  strategyMetric: {
    alignItems: "center",
  },
  strategyMetricLabel: {
    color: "#808080",
    fontSize: 10,
    marginBottom: 4,
  },
  strategyMetricValue: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  strategiesList: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  indicesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -8,
  },
  indexCard: {
    width: "50%",
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  indexHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  indexSymbol: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  indexChange: {
    fontSize: 12,
    fontWeight: "bold",
  },
  indexPrice: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 4,
  },
  indexChangeAbsolute: {
    fontSize: 12,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyStateText: {
    color: "#FFFFFF",
    fontSize: 16,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    color: "#B0B0B0",
    fontSize: 14,
    textAlign: "center",
  },
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#1E1E1E",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "80%",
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
  submitButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 40,
  },
  submitButtonDisabled: {
    backgroundColor: "#666666",
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default LiveTradingScreen;

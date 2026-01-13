import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Dimensions,
  Switch,
} from "react-native";
import { MaterialIcons as Icon } from "@expo/vector-icons";
import { LineChart, BarChart } from "react-native-chart-kit";
import { Picker } from "@react-native-picker/picker";
import { useTheme } from "../../src/context/ThemeContext";
import Card from "../../src/components/common/Card";
import Button from "../../src/components/common/Button";
import Loading from "../../src/components/common/Loading";

const { width } = Dimensions.get("window");

export default function BacktestingScreen() {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(true);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [selectedStrategy, setSelectedStrategy] = useState(null);
  const [backtestConfig, setBacktestConfig] = useState({
    strategy: "momentum_scalper",
    symbol: "NIFTY 50",
    timeframe: "5m",
    fromDate: "2024-01-01",
    toDate: "2024-03-01",
    initialCapital: "100000",
    commission: "0.1",
    slippage: "0.1",
    includeSlippage: true,
    includeCommission: true,
  });

  const strategies = [
    { id: "momentum_scalper", name: "Momentum Scalper", type: "Intraday" },
    { id: "mean_reversion", name: "Mean Reversion", type: "Swing" },
    { id: "breakout", name: "Breakout Strategy", type: "Trend" },
    { id: "option_hedge", name: "Option Hedge", type: "Options" },
  ];

  const symbols = [
    "NIFTY 50",
    "BANKNIFTY",
    "RELIANCE",
    "TCS",
    "INFY",
    "HDFCBANK",
  ];
  const timeframes = ["1m", "5m", "15m", "30m", "1h", "4h", "1d"];

  const [backtestResults, setBacktestResults] = useState({
    totalReturn: 24.5,
    winRate: 68.2,
    sharpeRatio: 2.1,
    maxDrawdown: -4.8,
    profitFactor: 1.8,
    totalTrades: 124,
    averageTrade: 0.42,
    expectancy: 0.35,
  });

  const equityData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May"],
    datasets: [
      {
        data: [100000, 105000, 112000, 108000, 124000],
      },
    ],
  };

  const tradeData = {
    labels: ["Win", "Loss"],
    datasets: [
      {
        data: [68, 32],
      },
    ],
  };

  const monthlyData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May"],
    datasets: [
      {
        data: [2.4, 5.2, 3.8, -1.2, 4.1],
      },
    ],
  };

  const runBacktest = () => {
    setLoading(true);
    // Simulate backtest running
    setTimeout(() => {
      setLoading(false);
      setShowResults(true);

      // Update with "new" results
      setBacktestResults({
        totalReturn: 24.5 + (Math.random() * 10 - 5),
        winRate: 68.2 + (Math.random() * 10 - 5),
        sharpeRatio: 2.1 + (Math.random() * 2 - 1),
        maxDrawdown: -4.8 - Math.random() * 3,
        profitFactor: 1.8 + (Math.random() * 0.5 - 0.25),
        totalTrades: 124 + Math.floor(Math.random() * 50 - 25),
        averageTrade: 0.42 + (Math.random() * 0.2 - 0.1),
        expectancy: 0.35 + (Math.random() * 0.15 - 0.075),
      });

      Alert.alert(
        "Backtest Complete",
        "Backtest results are ready for review."
      );
    }, 3000);
  };

  const saveBacktest = () => {
    Alert.alert("Save Backtest", "Backtest configuration has been saved.");
  };

  const compareStrategies = () => {
    navigation.navigate("StrategyBuilder");
  };

  const updateConfig = (key, value) => {
    setBacktestConfig((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const renderMetricCard = (label, value, suffix = "", isPositive = true) => (
    <View style={[styles.metricCard, { backgroundColor: colors.surface }]}>
      <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
        {label}
      </Text>
      <Text
        style={[
          styles.metricValue,
          {
            color:
              value >= 0 || label === "Win Rate" || label === "Profit Factor"
                ? isPositive
                  ? "#10b981"
                  : colors.text
                : "#ef4444",
          },
        ]}
      >
        {value}
        {suffix}
      </Text>
    </View>
  );

  const renderTradeLogRow = (trade, index) => (
    <View
      key={index}
      style={[styles.tradeRow, { borderBottomColor: colors.border }]}
    >
      <Text style={[styles.tradeCell, { color: colors.text, flex: 1.5 }]}>
        {trade.date}
      </Text>
      <Text
        style={[
          styles.tradeCell,
          { color: trade.action === "BUY" ? "#10b981" : "#ef4444", flex: 1 },
        ]}
      >
        {trade.action}
      </Text>
      <Text style={[styles.tradeCell, { color: colors.text, flex: 1 }]}>
        {trade.quantity}
      </Text>
      <Text style={[styles.tradeCell, { color: colors.text, flex: 1.5 }]}>
        ₹{trade.price}
      </Text>
      <Text
        style={[
          styles.tradeCell,
          { color: trade.pnl >= 0 ? "#10b981" : "#ef4444", flex: 1.5 },
        ]}
      >
        {trade.pnl >= 0 ? "+" : ""}₹{trade.pnl}
      </Text>
    </View>
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
    >
      {loading && (
        <View style={styles.loadingOverlay}>
          <Loading type="dots" text="Running backtest..." fullScreen overlay />
        </View>
      )}

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>
            Backtesting
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Test your strategies with historical data
          </Text>
        </View>
        <TouchableOpacity
          style={styles.compareButton}
          onPress={compareStrategies}
        >
          <Icon name="compare" size={20} color="#ffffff" />
          <Text style={styles.compareButtonText}>Compare</Text>
        </TouchableOpacity>
      </View>

      {/* Configuration Card */}
      <Card
        title="Backtest Configuration"
        subtitle="Configure your backtest parameters"
        headerRight={
          <TouchableOpacity onPress={() => setShowConfigModal(true)}>
            <Icon name="tune" size={24} color={colors.primary} />
          </TouchableOpacity>
        }
        style={styles.configCard}
      >
        <View style={styles.configGrid}>
          <View style={styles.configItem}>
            <Text style={[styles.configLabel, { color: colors.textSecondary }]}>
              Strategy
            </Text>
            <View
              style={[styles.pickerContainer, { borderColor: colors.border }]}
            >
              <Picker
                selectedValue={backtestConfig.strategy}
                style={[styles.picker, { color: colors.text }]}
                onValueChange={(value) => updateConfig("strategy", value)}
              >
                {strategies.map((strategy) => (
                  <Picker.Item
                    key={strategy.id}
                    label={strategy.name}
                    value={strategy.id}
                  />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.configItem}>
            <Text style={[styles.configLabel, { color: colors.textSecondary }]}>
              Symbol
            </Text>
            <View
              style={[styles.pickerContainer, { borderColor: colors.border }]}
            >
              <Picker
                selectedValue={backtestConfig.symbol}
                style={[styles.picker, { color: colors.text }]}
                onValueChange={(value) => updateConfig("symbol", value)}
              >
                {symbols.map((symbol) => (
                  <Picker.Item key={symbol} label={symbol} value={symbol} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.configItem}>
            <Text style={[styles.configLabel, { color: colors.textSecondary }]}>
              Timeframe
            </Text>
            <View
              style={[styles.pickerContainer, { borderColor: colors.border }]}
            >
              <Picker
                selectedValue={backtestConfig.timeframe}
                style={[styles.picker, { color: colors.text }]}
                onValueChange={(value) => updateConfig("timeframe", value)}
              >
                {timeframes.map((tf) => (
                  <Picker.Item key={tf} label={tf} value={tf} />
                ))}
              </Picker>
            </View>
          </View>
        </View>

        <View style={styles.capitalRow}>
          <View style={styles.capitalInputContainer}>
            <Text
              style={[styles.capitalLabel, { color: colors.textSecondary }]}
            >
              Initial Capital
            </Text>
            <View style={[styles.capitalInput, { borderColor: colors.border }]}>
              <Text style={{ color: colors.text }}>₹</Text>
              <TextInput
                style={[styles.capitalTextInput, { color: colors.text }]}
                value={backtestConfig.initialCapital}
                onChangeText={(value) => updateConfig("initialCapital", value)}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.dateContainer}>
            <View style={styles.dateInput}>
              <Text style={[styles.dateLabel, { color: colors.textSecondary }]}>
                From
              </Text>
              <TextInput
                style={[
                  styles.dateTextInput,
                  {
                    color: colors.text,
                    borderColor: colors.border,
                  },
                ]}
                value={backtestConfig.fromDate}
                onChangeText={(value) => updateConfig("fromDate", value)}
                placeholder="YYYY-MM-DD"
              />
            </View>

            <View style={styles.dateInput}>
              <Text style={[styles.dateLabel, { color: colors.textSecondary }]}>
                To
              </Text>
              <TextInput
                style={[
                  styles.dateTextInput,
                  {
                    color: colors.text,
                    borderColor: colors.border,
                  },
                ]}
                value={backtestConfig.toDate}
                onChangeText={(value) => updateConfig("toDate", value)}
                placeholder="YYYY-MM-DD"
              />
            </View>
          </View>
        </View>

        <View style={styles.switchesContainer}>
          <View style={styles.switchRow}>
            <Text style={[styles.switchLabel, { color: colors.text }]}>
              Include Slippage
            </Text>
            <Switch
              value={backtestConfig.includeSlippage}
              onValueChange={(value) => updateConfig("includeSlippage", value)}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          </View>
          <View style={styles.switchRow}>
            <Text style={[styles.switchLabel, { color: colors.text }]}>
              Include Commission
            </Text>
            <Switch
              value={backtestConfig.includeCommission}
              onValueChange={(value) =>
                updateConfig("includeCommission", value)
              }
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          </View>
        </View>

        <View style={styles.actionButtons}>
          <Button
            title="Run Backtest"
            onPress={runBacktest}
            variant="primary"
            fullWidth
            icon={<Icon name="play-arrow" size={20} color="#ffffff" />}
            loading={loading}
          />
          <Button
            title="Save Config"
            onPress={saveBacktest}
            variant="secondary"
            fullWidth
            style={styles.saveButton}
            icon={<Icon name="save" size={20} color={colors.text} />}
          />
        </View>
      </Card>

      {showResults && (
        <>
          {/* Performance Metrics */}
          <Card title="Performance Metrics" style={styles.metricsCard}>
            <View style={styles.metricsGrid}>
              {renderMetricCard(
                "Total Return",
                backtestResults.totalReturn,
                "%"
              )}
              {renderMetricCard("Win Rate", backtestResults.winRate, "%")}
              {renderMetricCard(
                "Sharpe Ratio",
                backtestResults.sharpeRatio.toFixed(2)
              )}
              {renderMetricCard(
                "Max Drawdown",
                backtestResults.maxDrawdown,
                "%",
                false
              )}
              {renderMetricCard(
                "Profit Factor",
                backtestResults.profitFactor.toFixed(2)
              )}
              {renderMetricCard("Total Trades", backtestResults.totalTrades)}
              {renderMetricCard("Avg Trade", backtestResults.averageTrade, "%")}
              {renderMetricCard(
                "Expectancy",
                backtestResults.expectancy.toFixed(2),
                "R"
              )}
            </View>
          </Card>

          {/* Charts */}
          <Card title="Equity Curve" style={styles.chartCard}>
            <LineChart
              data={equityData}
              width={width - 64}
              height={200}
              chartConfig={{
                backgroundColor: colors.card,
                backgroundGradientFrom: colors.card,
                backgroundGradientTo: colors.card,
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(0, 212, 170, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
              }}
              bezier
              style={styles.chart}
            />
          </Card>

          <View style={styles.chartsRow}>
            <Card title="Trade Distribution" style={styles.smallChartCard}>
              <BarChart
                data={tradeData}
                width={width / 2 - 48}
                height={150}
                chartConfig={{
                  backgroundColor: colors.card,
                  backgroundGradientFrom: colors.card,
                  backgroundGradientTo: colors.card,
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
                  labelColor: (opacity = 1) =>
                    `rgba(255, 255, 255, ${opacity})`,
                }}
                style={styles.chart}
                showBarTops={false}
                fromZero={true}
              />
              <View style={styles.distributionLegend}>
                <View style={styles.legendItem}>
                  <View
                    style={[styles.legendDot, { backgroundColor: "#10b981" }]}
                  />
                  <Text style={[styles.legendText, { color: colors.text }]}>
                    Wins: {tradeData.datasets[0].data[0]}%
                  </Text>
                </View>
                <View style={styles.legendItem}>
                  <View
                    style={[styles.legendDot, { backgroundColor: "#ef4444" }]}
                  />
                  <Text style={[styles.legendText, { color: colors.text }]}>
                    Losses: {tradeData.datasets[0].data[1]}%
                  </Text>
                </View>
              </View>
            </Card>

            <Card title="Monthly Returns" style={styles.smallChartCard}>
              <BarChart
                data={monthlyData}
                width={width / 2 - 48}
                height={150}
                chartConfig={{
                  backgroundColor: colors.card,
                  backgroundGradientFrom: colors.card,
                  backgroundGradientTo: colors.card,
                  decimalPlaces: 1,
                  color: (opacity = 1) => `rgba(139, 92, 246, ${opacity})`,
                  labelColor: (opacity = 1) =>
                    `rgba(255, 255, 255, ${opacity})`,
                }}
                style={styles.chart}
                showBarTops={false}
              />
            </Card>
          </View>

          {/* Trade Log */}
          <Card
            title="Trade Log"
            headerRight={
              <TouchableOpacity>
                <Text style={[styles.exportButton, { color: colors.primary }]}>
                  Export CSV
                </Text>
              </TouchableOpacity>
            }
            style={styles.tradeLogCard}
          >
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View>
                <View
                  style={[
                    styles.tradeHeader,
                    { backgroundColor: colors.surface },
                  ]}
                >
                  <Text
                    style={[
                      styles.tradeHeaderText,
                      { color: colors.textSecondary, width: 100 },
                    ]}
                  >
                    Date
                  </Text>
                  <Text
                    style={[
                      styles.tradeHeaderText,
                      { color: colors.textSecondary, width: 60 },
                    ]}
                  >
                    Action
                  </Text>
                  <Text
                    style={[
                      styles.tradeHeaderText,
                      { color: colors.textSecondary, width: 60 },
                    ]}
                  >
                    Qty
                  </Text>
                  <Text
                    style={[
                      styles.tradeHeaderText,
                      { color: colors.textSecondary, width: 80 },
                    ]}
                  >
                    Price
                  </Text>
                  <Text
                    style={[
                      styles.tradeHeaderText,
                      { color: colors.textSecondary, width: 80 },
                    ]}
                  >
                    P&L
                  </Text>
                </View>

                {[
                  {
                    date: "2024-01-10",
                    action: "BUY",
                    quantity: 10,
                    price: "2,450",
                    pnl: 240,
                  },
                  {
                    date: "2024-01-12",
                    action: "SELL",
                    quantity: 10,
                    price: "2,485",
                    pnl: 350,
                  },
                  {
                    date: "2024-01-15",
                    action: "BUY",
                    quantity: 15,
                    price: "3,350",
                    pnl: -120,
                  },
                  {
                    date: "2024-01-18",
                    action: "SELL",
                    quantity: 15,
                    price: "3,340",
                    pnl: -150,
                  },
                  {
                    date: "2024-01-20",
                    action: "BUY",
                    quantity: 8,
                    price: "1,650",
                    pnl: 80,
                  },
                ].map(renderTradeLogRow)}
              </View>
            </ScrollView>
          </Card>

          {/* Insights */}
          <Card title="Insights & Recommendations" style={styles.insightsCard}>
            <View style={styles.insightsContainer}>
              <View
                style={[
                  styles.insightItem,
                  { backgroundColor: colors.surface },
                ]}
              >
                <Icon name="trending-up" size={24} color="#10b981" />
                <Text style={[styles.insightTitle, { color: colors.text }]}>
                  Strong Performance
                </Text>
                <Text
                  style={[styles.insightText, { color: colors.textSecondary }]}
                >
                  Strategy shows consistent profitability across different
                  market conditions.
                </Text>
              </View>

              <View
                style={[
                  styles.insightItem,
                  { backgroundColor: colors.surface },
                ]}
              >
                <Icon name="warning" size={24} color="#f59e0b" />
                <Text style={[styles.insightTitle, { color: colors.text }]}>
                  Risk Management
                </Text>
                <Text
                  style={[styles.insightText, { color: colors.textSecondary }]}
                >
                  Consider adding tighter stop-loss to reduce maximum drawdown.
                </Text>
              </View>

              <View
                style={[
                  styles.insightItem,
                  { backgroundColor: colors.surface },
                ]}
              >
                <Icon name="lightbulb" size={24} color="#3b82f6" />
                <Text style={[styles.insightTitle, { color: colors.text }]}>
                  Optimization Tip
                </Text>
                <Text
                  style={[styles.insightText, { color: colors.textSecondary }]}
                >
                  Try adjusting entry conditions to increase win rate by 5-8%.
                </Text>
              </View>
            </View>
          </Card>
        </>
      )}

      {/* Configuration Modal */}
      <Modal
        visible={showConfigModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowConfigModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: colors.background },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Advanced Configuration
              </Text>
              <TouchableOpacity onPress={() => setShowConfigModal(false)}>
                <Icon name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.modalSection}>
                <Text style={[styles.modalLabel, { color: colors.text }]}>
                  Commission (%)
                </Text>
                <TextInput
                  style={[
                    styles.modalInput,
                    {
                      color: colors.text,
                      borderColor: colors.border,
                    },
                  ]}
                  value={backtestConfig.commission}
                  onChangeText={(value) => updateConfig("commission", value)}
                  keyboardType="numeric"
                  placeholder="0.1"
                />
              </View>

              <View style={styles.modalSection}>
                <Text style={[styles.modalLabel, { color: colors.text }]}>
                  Slippage (%)
                </Text>
                <TextInput
                  style={[
                    styles.modalInput,
                    {
                      color: colors.text,
                      borderColor: colors.border,
                    },
                  ]}
                  value={backtestConfig.slippage}
                  onChangeText={(value) => updateConfig("slippage", value)}
                  keyboardType="numeric"
                  placeholder="0.1"
                />
              </View>

              <View style={styles.modalSection}>
                <Text style={[styles.modalLabel, { color: colors.text }]}>
                  Position Sizing
                </Text>
                <View
                  style={[styles.modalPicker, { borderColor: colors.border }]}
                >
                  <Picker
                    selectedValue="fixed"
                    style={[styles.picker, { color: colors.text }]}
                  >
                    <Picker.Item label="Fixed Capital" value="fixed" />
                    <Picker.Item label="Kelly Criterion" value="kelly" />
                    <Picker.Item label="Optimal F" value="optimalf" />
                  </Picker>
                </View>
              </View>

              <View style={styles.modalSection}>
                <Text style={[styles.modalLabel, { color: colors.text }]}>
                  Data Source
                </Text>
                <View
                  style={[styles.modalPicker, { borderColor: colors.border }]}
                >
                  <Picker
                    selectedValue="nse"
                    style={[styles.picker, { color: colors.text }]}
                  >
                    <Picker.Item label="NSE India" value="nse" />
                    <Picker.Item label="Yahoo Finance" value="yahoo" />
                    <Picker.Item label="Alpha Vantage" value="alpha" />
                  </Picker>
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <Button
                title="Cancel"
                onPress={() => setShowConfigModal(false)}
                variant="secondary"
                style={styles.modalButton}
              />
              <Button
                title="Apply"
                onPress={() => {
                  setShowConfigModal(false);
                  Alert.alert("Success", "Configuration applied successfully.");
                }}
                variant="primary"
                style={styles.modalButton}
              />
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  compareButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3b82f6",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  compareButtonText: {
    color: "#ffffff",
    marginLeft: 6,
    fontWeight: "600",
  },
  configCard: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  configGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  configItem: {
    flex: 1,
    marginHorizontal: 4,
  },
  configLabel: {
    fontSize: 12,
    marginBottom: 8,
  },
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: "hidden",
  },
  picker: {
    height: 40,
  },
  capitalRow: {
    marginBottom: 16,
  },
  capitalInputContainer: {
    marginBottom: 12,
  },
  capitalLabel: {
    fontSize: 12,
    marginBottom: 8,
  },
  capitalInput: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 48,
  },
  capitalTextInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  dateContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  dateInput: {
    flex: 1,
    marginHorizontal: 4,
  },
  dateLabel: {
    fontSize: 12,
    marginBottom: 8,
  },
  dateTextInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
  },
  switchesContainer: {
    marginBottom: 20,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  switchLabel: {
    fontSize: 14,
  },
  actionButtons: {
    marginTop: 8,
  },
  saveButton: {
    marginTop: 12,
  },
  metricsCard: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginHorizontal: -4,
  },
  metricCard: {
    width: "48%",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    alignItems: "center",
  },
  metricLabel: {
    fontSize: 11,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: "bold",
  },
  chartCard: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  chart: {
    borderRadius: 8,
    marginVertical: 8,
  },
  chartsRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginBottom: 20,
  },
  smallChartCard: {
    flex: 1,
    marginHorizontal: 4,
  },
  distributionLegend: {
    marginTop: 12,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  legendText: {
    fontSize: 12,
  },
  tradeLogCard: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  exportButton: {
    fontSize: 14,
    fontWeight: "600",
  },
  tradeHeader: {
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  tradeHeaderText: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  tradeRow: {
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
  },
  tradeCell: {
    fontSize: 12,
    textAlign: "center",
  },
  insightsCard: {
    marginHorizontal: 16,
    marginBottom: 40,
  },
  insightsContainer: {
    marginTop: 8,
  },
  insightItem: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginTop: 8,
    marginBottom: 4,
  },
  insightText: {
    fontSize: 12,
    lineHeight: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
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
    borderBottomColor: "#2d3748",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "600",
  },
  modalBody: {
    padding: 20,
  },
  modalSection: {
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  modalPicker: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: "hidden",
  },
  modalFooter: {
    flexDirection: "row",
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#2d3748",
  },
  modalButton: {
    flex: 1,
    marginHorizontal: 6,
  },
});

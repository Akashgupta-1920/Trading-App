import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { BarChart, PieChart } from "react-native-chart-kit";
import api from "../../src/services/api";
import { formatCurrency, formatPercentage } from "../../src/utils/formatters";

const { width } = Dimensions.get("window");

const RiskManagementScreen = () => {
  const [riskSettings, setRiskSettings] = useState({
    maxPortfolioRisk: 2,
    maxPositionRisk: 1,
    maxCapitalPerTrade: 10,
    stopLossPercentage: 2,
    takeProfitPercentage: 4,
    maxOpenPositions: 5,
    enableMarginCallAlert: true,
    enableDrawdownAlert: true,
    maxDrawdownPercentage: 15,
  });
  const [portfolioData, setPortfolioData] = useState({
    totalValue: 1250000,
    cashBalance: 250000,
    investedAmount: 1000000,
    unrealizedPnL: 75000,
    realizedPnL: 150000,
    marginUsed: 300000,
    marginAvailable: 700000,
  });
  const [positions, setPositions] = useState([
    {
      symbol: "RELIANCE",
      quantity: 50,
      avgPrice: 2450,
      ltp: 2520,
      pnl: 35000,
      pnlPercent: 2.86,
    },
    {
      symbol: "TCS",
      quantity: 100,
      avgPrice: 3350,
      ltp: 3280,
      pnl: -7000,
      pnlPercent: -2.09,
    },
    {
      symbol: "INFY",
      quantity: 75,
      avgPrice: 1520,
      ltp: 1580,
      pnl: 4500,
      pnlPercent: 3.95,
    },
    {
      symbol: "HDFCBANK",
      quantity: 30,
      avgPrice: 1650,
      ltp: 1680,
      pnl: 900,
      pnlPercent: 1.82,
    },
    {
      symbol: "ICICIBANK",
      quantity: 80,
      avgPrice: 920,
      ltp: 940,
      pnl: 1600,
      pnlPercent: 2.17,
    },
  ]);
  const [riskMetrics, setRiskMetrics] = useState({
    sharpeRatio: 1.25,
    volatility: 12.5,
    beta: 0.85,
    var95: -45000,
    expectedShortfall: -62000,
    maxDrawdown: -85000,
    winRate: 62.5,
  });
  const [alerts, setAlerts] = useState([
    {
      id: 1,
      type: "margin",
      message: "Margin usage above 70%",
      level: "high",
      timestamp: "2024-01-15T10:30:00Z",
    },
    {
      id: 2,
      type: "concentration",
      message: "Single stock exposure > 20%",
      level: "medium",
      timestamp: "2024-01-15T09:15:00Z",
    },
    {
      id: 3,
      type: "volatility",
      message: "Portfolio volatility increasing",
      level: "low",
      timestamp: "2024-01-14T15:45:00Z",
    },
  ]);

  useEffect(() => {
    loadRiskData();
  }, []);

  const loadRiskData = async () => {
    try {
      const [portfolioRes, positionsRes, metricsRes] = await Promise.all([
        api.get("/portfolio/risk"),
        api.get("/positions/risk"),
        api.get("/risk/metrics"),
      ]);

      setPortfolioData(portfolioRes.data);
      setPositions(positionsRes.data);
      setRiskMetrics(metricsRes.data);

      // Load saved settings
      const savedSettings = await AsyncStorage.getItem("risk_settings");
      if (savedSettings) {
        setRiskSettings(JSON.parse(savedSettings));
      }
    } catch (error) {
      console.error("Error loading risk data:", error);
      // Continue with mock data
    }
  };

  const handleSaveSettings = async () => {
    try {
      await AsyncStorage.setItem("risk_settings", JSON.stringify(riskSettings));

      // Update on server
      await api.put("/risk/settings", riskSettings);

      Alert.alert("Success", "Risk settings saved successfully");
    } catch (error) {
      console.error("Error saving settings:", error);
      Alert.alert("Error", "Failed to save risk settings");
    }
  };

  const handleResetSettings = () => {
    Alert.alert(
      "Reset Settings",
      "Are you sure you want to reset all risk settings to defaults?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => {
            setRiskSettings({
              maxPortfolioRisk: 2,
              maxPositionRisk: 1,
              maxCapitalPerTrade: 10,
              stopLossPercentage: 2,
              takeProfitPercentage: 4,
              maxOpenPositions: 5,
              enableMarginCallAlert: true,
              enableDrawdownAlert: true,
              maxDrawdownPercentage: 15,
            });
          },
        },
      ]
    );
  };

  const calculateRiskMetrics = () => {
    const totalRisk = positions.reduce(
      (sum, pos) => sum + Math.abs(pos.pnl),
      0
    );
    const maxPositionRisk = Math.max(
      ...positions.map((pos) => Math.abs(pos.pnl))
    );
    const concentrationRisk = positions.reduce((max, pos) => {
      const exposure =
        ((pos.quantity * pos.ltp) / portfolioData.totalValue) * 100;
      return Math.max(max, exposure);
    }, 0);

    return {
      totalRisk,
      maxPositionRisk,
      concentrationRisk,
      marginUsage:
        (portfolioData.marginUsed /
          (portfolioData.marginUsed + portfolioData.marginAvailable)) *
        100,
    };
  };

  const renderRiskLevel = (value, threshold) => {
    if (value <= threshold * 0.5) return { color: "#4CAF50", level: "Low" };
    if (value <= threshold * 0.8) return { color: "#FF9800", level: "Medium" };
    return { color: "#F44336", level: "High" };
  };

  const renderAlert = (alert) => {
    const getAlertColor = () => {
      switch (alert.level) {
        case "high":
          return "#F44336";
        case "medium":
          return "#FF9800";
        case "low":
          return "#4CAF50";
        default:
          return "#808080";
      }
    };

    const getAlertIcon = () => {
      switch (alert.type) {
        case "margin":
          return "💰";
        case "concentration":
          return "⚖️";
        case "volatility":
          return "📊";
        default:
          return "⚠️";
      }
    };

    return (
      <View
        key={alert.id}
        style={[styles.alertCard, { borderLeftColor: getAlertColor() }]}
      >
        <View style={styles.alertHeader}>
          <Text style={styles.alertIcon}>{getAlertIcon()}</Text>
          <Text style={[styles.alertLevel, { color: getAlertColor() }]}>
            {alert.level.toUpperCase()}
          </Text>
        </View>
        <Text style={styles.alertMessage}>{alert.message}</Text>
        <Text style={styles.alertTime}>
          {new Date(alert.timestamp).toLocaleTimeString()}
        </Text>
      </View>
    );
  };

  const portfolioChartData = [
    {
      name: "Equity",
      value: portfolioData.investedAmount,
      color: "#4CAF50",
      legendFontColor: "#FFFFFF",
      legendFontSize: 12,
    },
    {
      name: "Cash",
      value: portfolioData.cashBalance,
      color: "#2196F3",
      legendFontColor: "#FFFFFF",
      legendFontSize: 12,
    },
    {
      name: "Margin",
      value: portfolioData.marginUsed,
      color: "#FF9800",
      legendFontColor: "#FFFFFF",
      legendFontSize: 12,
    },
  ];

  const positionRiskData = {
    labels: positions.map((p) => p.symbol),
    datasets: [
      {
        data: positions.map((p) => Math.abs(p.pnl) / 1000), // Convert to thousands
      },
    ],
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Risk Management</Text>
        <Text style={styles.headerSubtitle}>
          Monitor and control your trading risks
        </Text>
      </View>

      {/* Portfolio Overview */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Portfolio Overview</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Total Value</Text>
            <Text style={styles.statValue}>
              {formatCurrency(portfolioData.totalValue)}
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Unrealized P&L</Text>
            <Text
              style={[
                styles.statValue,
                {
                  color:
                    portfolioData.unrealizedPnL >= 0 ? "#4CAF50" : "#F44336",
                },
              ]}
            >
              {formatCurrency(portfolioData.unrealizedPnL)}
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Margin Used</Text>
            <Text style={styles.statValue}>
              {formatPercentage(
                (portfolioData.marginUsed /
                  (portfolioData.marginUsed + portfolioData.marginAvailable)) *
                  100
              )}
            </Text>
          </View>
        </View>

        <View style={styles.chartContainer}>
          <PieChart
            data={portfolioChartData}
            width={width - 40}
            height={200}
            chartConfig={{
              color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
            }}
            accessor="value"
            backgroundColor="transparent"
            paddingLeft="15"
            absolute
          />
        </View>
      </View>

      {/* Risk Metrics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Risk Metrics</Text>
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Sharpe Ratio</Text>
            <Text
              style={[
                styles.metricValue,
                { color: riskMetrics.sharpeRatio > 1 ? "#4CAF50" : "#F44336" },
              ]}
            >
              {riskMetrics.sharpeRatio.toFixed(2)}
            </Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Volatility</Text>
            <Text style={styles.metricValue}>
              {formatPercentage(riskMetrics.volatility)}
            </Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Beta</Text>
            <Text style={styles.metricValue}>
              {riskMetrics.beta.toFixed(2)}
            </Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>VaR (95%)</Text>
            <Text style={[styles.metricValue, { color: "#F44336" }]}>
              {formatCurrency(riskMetrics.var95)}
            </Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Win Rate</Text>
            <Text
              style={[
                styles.metricValue,
                { color: riskMetrics.winRate > 50 ? "#4CAF50" : "#F44336" },
              ]}
            >
              {formatPercentage(riskMetrics.winRate)}
            </Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Max Drawdown</Text>
            <Text style={[styles.metricValue, { color: "#F44336" }]}>
              {formatCurrency(riskMetrics.maxDrawdown)}
            </Text>
          </View>
        </View>
      </View>

      {/* Position Risk Analysis */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Position Risk Analysis</Text>
        <View style={styles.chartContainer}>
          <BarChart
            data={positionRiskData}
            width={width - 40}
            height={220}
            yAxisLabel="₹"
            yAxisSuffix="k"
            chartConfig={{
              backgroundColor: "#1E1E1E",
              backgroundGradientFrom: "#1E1E1E",
              backgroundGradientTo: "#1E1E1E",
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(244, 67, 54, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
              style: { borderRadius: 16 },
              barPercentage: 0.5,
            }}
            style={styles.chart}
            showValuesOnTopOfBars={true}
          />
        </View>
      </View>

      {/* Risk Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Risk Settings</Text>

        {Object.entries({
          "Max Portfolio Risk (%)": "maxPortfolioRisk",
          "Max Position Risk (%)": "maxPositionRisk",
          "Max Capital per Trade (%)": "maxCapitalPerTrade",
          "Stop Loss (%)": "stopLossPercentage",
          "Take Profit (%)": "takeProfitPercentage",
          "Max Open Positions": "maxOpenPositions",
          "Max Drawdown (%)": "maxDrawdownPercentage",
        }).map(([label, key]) => (
          <View key={key} style={styles.settingRow}>
            <Text style={styles.settingLabel}>{label}</Text>
            <TextInput
              style={styles.settingInput}
              value={riskSettings[key].toString()}
              onChangeText={(text) => {
                const num = parseFloat(text);
                if (!isNaN(num)) {
                  setRiskSettings({ ...riskSettings, [key]: num });
                }
              }}
              keyboardType="numeric"
            />
          </View>
        ))}

        {Object.entries({
          "Margin Call Alerts": "enableMarginCallAlert",
          "Drawdown Alerts": "enableDrawdownAlert",
        }).map(([label, key]) => (
          <View key={key} style={styles.settingRow}>
            <Text style={styles.settingLabel}>{label}</Text>
            <Switch
              value={riskSettings[key]}
              onValueChange={(value) =>
                setRiskSettings({ ...riskSettings, [key]: value })
              }
              trackColor={{ false: "#767577", true: "#4CAF50" }}
              thumbColor="#FFFFFF"
            />
          </View>
        ))}

        <View style={styles.settingsButtons}>
          <TouchableOpacity
            style={[styles.settingsButton, styles.saveButton]}
            onPress={handleSaveSettings}
          >
            <Text style={styles.settingsButtonText}>Save Settings</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.settingsButton, styles.resetButton]}
            onPress={handleResetSettings}
          >
            <Text style={styles.settingsButtonText}>Reset</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Risk Alerts */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Risk Alerts</Text>
          <TouchableOpacity>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>

        {alerts.map(renderAlert)}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A0A0A",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: "#1E1E1E",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#B0B0B0",
  },
  section: {
    margin: 20,
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  viewAllText: {
    color: "#4CAF50",
    fontSize: 14,
    fontWeight: "600",
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    marginHorizontal: 5,
  },
  statLabel: {
    color: "#B0B0B0",
    fontSize: 12,
    marginBottom: 5,
  },
  statValue: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -8,
  },
  metricCard: {
    width: "50%",
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  metricLabel: {
    color: "#B0B0B0",
    fontSize: 12,
    marginBottom: 4,
  },
  metricValue: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
  },
  chartContainer: {
    alignItems: "center",
  },
  chart: {
    borderRadius: 12,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  settingLabel: {
    color: "#FFFFFF",
    fontSize: 14,
    flex: 1,
  },
  settingInput: {
    backgroundColor: "#2A2A2A",
    color: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    width: 80,
    textAlign: "center",
  },
  settingsButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  settingsButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 8,
  },
  saveButton: {
    backgroundColor: "#4CAF50",
  },
  resetButton: {
    backgroundColor: "#F44336",
  },
  settingsButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },
  alertCard: {
    backgroundColor: "#2A2A2A",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
  },
  alertHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  alertIcon: {
    fontSize: 20,
  },
  alertLevel: {
    fontSize: 12,
    fontWeight: "bold",
  },
  alertMessage: {
    color: "#FFFFFF",
    fontSize: 14,
    marginBottom: 4,
  },
  alertTime: {
    color: "#808080",
    fontSize: 12,
  },
});

export default RiskManagementScreen;

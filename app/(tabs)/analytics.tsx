import { MaterialIcons as Icon } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  Dimensions,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { BarChart, LineChart, PieChart } from "react-native-chart-kit";
import Button from "../../src/components/common/Button";
import Card from "../../src/components/common/Card";
import StatCard from "../../src/components/common/StatCard";
import { useTheme } from "../../src/context/ThemeContext";
import { useTrading } from "../../src/context/TradingContext";

const { width } = Dimensions.get("window");

export default function AnalyticsScreen() {
  const { colors } = useTheme();
  const { portfolio, positions, orders } = useTrading();

  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState("1M");
  const [selectedMetric, setSelectedMetric] = useState("performance");
  const [analyticsData, setAnalyticsData] = useState({
    totalReturn: 24.5,
    winRate: 68.2,
    sharpeRatio: 2.1,
    maxDrawdown: -4.8,
    profitFactor: 1.8,
    totalTrades: 124,
    averageWin: 0.65,
    averageLoss: -0.42,
    recoveryFactor: 2.5,
  });

  const periods = ["1D", "1W", "1M", "3M", "6M", "1Y", "ALL"];
  const metrics = [
    { id: "performance", label: "Performance", icon: "trending-up" },
    { id: "risk", label: "Risk", icon: "security" },
    { id: "trades", label: "Trades", icon: "swap-horiz" },
    { id: "portfolio", label: "Portfolio", icon: "donut-large" },
  ];

  const performanceData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        data: [100, 120, 130, 115, 140, 150],
        color: () => "#00d4aa",
        strokeWidth: 3,
      },
    ],
  };

  const winLossData = {
    labels: ["Win", "Loss", "Breakeven"],
    datasets: [
      {
        data: [68, 28, 4],
      },
    ],
  };

  const monthlyData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        data: [2.4, 5.2, 3.8, -1.2, 4.1, 3.2],
      },
    ],
  };

  const assetAllocationData = [
    {
      name: "Equity",
      population: 45,
      color: "#00d4aa",
      legendFontColor: "#ffffff",
    },
    {
      name: "F&O",
      population: 35,
      color: "#3b82f6",
      legendFontColor: "#ffffff",
    },
    {
      name: "Commodities",
      population: 15,
      color: "#f59e0b",
      legendFontColor: "#ffffff",
    },
    {
      name: "Forex",
      population: 5,
      color: "#8b5cf6",
      legendFontColor: "#ffffff",
    },
  ];

  const timeOfDayData = {
    labels: ["9-11", "11-1", "1-3", "3-5"],
    datasets: [
      {
        data: [45, 32, 18, 5],
      },
    ],
  };

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setRefreshing(false);
  };

  const generateReport = () => {
    Alert.alert(
      "Report Generated",
      "Analytics report has been generated successfully."
    );
  };

  const exportData = () => {
    Alert.alert("Export Data", "Select export format:", [
      { text: "CSV", onPress: () => console.log("Export as CSV") },
      { text: "PDF", onPress: () => console.log("Export as PDF") },
      { text: "Excel", onPress: () => console.log("Export as Excel") },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const renderMetricCards = () => {
    const cards = [
      {
        label: "Total Return",
        value: `${analyticsData.totalReturn}%`,
        change: "+2.4%",
        isPositive: true,
        icon: "💰",
      },
      {
        label: "Win Rate",
        value: `${analyticsData.winRate}%`,
        change: "+1.2%",
        isPositive: true,
        icon: "🎯",
      },
      {
        label: "Sharpe Ratio",
        value: analyticsData.sharpeRatio.toFixed(2),
        change: "+0.3",
        isPositive: true,
        icon: "⚖️",
      },
      {
        label: "Max Drawdown",
        value: `${analyticsData.maxDrawdown}%`,
        change: "-0.5%",
        isPositive: false,
        icon: "📉",
      },
      {
        label: "Profit Factor",
        value: analyticsData.profitFactor.toFixed(2),
        change: "+0.2",
        isPositive: true,
        icon: "📊",
      },
      {
        label: "Total Trades",
        value: analyticsData.totalTrades,
        change: "+12",
        isPositive: true,
        icon: "🔄",
      },
    ];

    return (
      <View style={styles.metricsGrid}>
        {cards.map((card, index) => (
          <StatCard
            key={index}
            title={card.label}
            value={card.value}
            change={card.change}
            isPositive={card.isPositive}
            icon={card.icon}
          />
        ))}
      </View>
    );
  };

  const renderPerformanceChart = () => (
    <Card title="Performance Trend" style={styles.chartCard}>
      <LineChart
        data={performanceData}
        width={width - 64}
        height={220}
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
        withVerticalLines={false}
        withHorizontalLines={false}
      />
    </Card>
  );

  const renderWinLossChart = () => (
    <Card title="Win/Loss Distribution" style={styles.chartCard}>
      <PieChart
        data={winLossData.datasets[0].data.map((value, index) => ({
          name: winLossData.labels[index],
          population: value,
          color: index === 0 ? "#10b981" : index === 1 ? "#ef4444" : "#f59e0b",
          legendFontColor: "#ffffff",
        }))}
        width={width - 64}
        height={200}
        chartConfig={{
          color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
        }}
        accessor="population"
        backgroundColor="transparent"
        paddingLeft="15"
        absolute
      />
      <View style={styles.distributionStats}>
        <View style={styles.distributionStat}>
          <Text
            style={[styles.distributionLabel, { color: colors.textSecondary }]}
          >
            Avg Win
          </Text>
          <Text style={[styles.distributionValue, { color: "#10b981" }]}>
            {analyticsData.averageWin}%
          </Text>
        </View>
        <View style={styles.distributionStat}>
          <Text
            style={[styles.distributionLabel, { color: colors.textSecondary }]}
          >
            Avg Loss
          </Text>
          <Text style={[styles.distributionValue, { color: "#ef4444" }]}>
            {analyticsData.averageLoss}%
          </Text>
        </View>
        <View style={styles.distributionStat}>
          <Text
            style={[styles.distributionLabel, { color: colors.textSecondary }]}
          >
            Recovery
          </Text>
          <Text style={[styles.distributionValue, { color: "#3b82f6" }]}>
            {analyticsData.recoveryFactor}x
          </Text>
        </View>
      </View>
    </Card>
  );

  const renderMonthlyChart = () => (
    <Card title="Monthly Returns" style={styles.chartCard}>
      <BarChart
        data={monthlyData}
        width={width - 64}
        height={220}
        chartConfig={{
          backgroundColor: colors.card,
          backgroundGradientFrom: colors.card,
          backgroundGradientTo: colors.card,
          decimalPlaces: 1,
          color: (opacity = 1) => `rgba(139, 92, 246, ${opacity})`,
          labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
        }}
        style={styles.chart}
        showBarTops={false}
      />
    </Card>
  );

  const renderAllocationChart = () => (
    <Card title="Asset Allocation" style={styles.chartCard}>
      <PieChart
        data={assetAllocationData}
        width={width - 64}
        height={200}
        chartConfig={{
          color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
        }}
        accessor="population"
        backgroundColor="transparent"
        paddingLeft="15"
        absolute
      />
      <View style={styles.allocationDetails}>
        {assetAllocationData.map((asset, index) => (
          <View key={index} style={styles.allocationItem}>
            <View
              style={[styles.allocationColor, { backgroundColor: asset.color }]}
            />
            <Text style={[styles.allocationName, { color: colors.text }]}>
              {asset.name}
            </Text>
            <Text style={[styles.allocationPercent, { color: colors.text }]}>
              {asset.population}%
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );

  const renderTimeChart = () => (
    <Card title="Best Trading Times" style={styles.chartCard}>
      <BarChart
        data={timeOfDayData}
        width={width - 64}
        height={200}
        chartConfig={{
          backgroundColor: colors.card,
          backgroundGradientFrom: colors.card,
          backgroundGradientTo: colors.card,
          decimalPlaces: 0,
          color: (opacity = 1) => `rgba(245, 158, 11, ${opacity})`,
          labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
        }}
        style={styles.chart}
        showBarTops={false}
      />
      <View style={styles.timeInsights}>
        <Icon name="emoji-objects" size={20} color="#f59e0b" />
        <Text style={[styles.insightText, { color: colors.text }]}>
          Most profitable trades occur between 9-11 AM
        </Text>
      </View>
    </Card>
  );

  const renderTradeStatistics = () => (
    <Card title="Trade Statistics" style={styles.statsCard}>
      <View style={styles.tradeStatsGrid}>
        <View style={[styles.tradeStat, { backgroundColor: colors.surface }]}>
          <Text
            style={[styles.tradeStatLabel, { color: colors.textSecondary }]}
          >
            Longest Winning Streak
          </Text>
          <Text style={[styles.tradeStatValue, { color: "#10b981" }]}>
            8 trades
          </Text>
        </View>
        <View style={[styles.tradeStat, { backgroundColor: colors.surface }]}>
          <Text
            style={[styles.tradeStatLabel, { color: colors.textSecondary }]}
          >
            Longest Losing Streak
          </Text>
          <Text style={[styles.tradeStatValue, { color: "#ef4444" }]}>
            3 trades
          </Text>
        </View>
        <View style={[styles.tradeStat, { backgroundColor: colors.surface }]}>
          <Text
            style={[styles.tradeStatLabel, { color: colors.textSecondary }]}
          >
            Avg Holding Period
          </Text>
          <Text style={[styles.tradeStatValue, { color: colors.text }]}>
            2.4 days
          </Text>
        </View>
        <View style={[styles.tradeStat, { backgroundColor: colors.surface }]}>
          <Text
            style={[styles.tradeStatLabel, { color: colors.textSecondary }]}
          >
            Largest Win
          </Text>
          <Text style={[styles.tradeStatValue, { color: "#10b981" }]}>
            ₹8,450
          </Text>
        </View>
        <View style={[styles.tradeStat, { backgroundColor: colors.surface }]}>
          <Text
            style={[styles.tradeStatLabel, { color: colors.textSecondary }]}
          >
            Largest Loss
          </Text>
          <Text style={[styles.tradeStatValue, { color: "#ef4444" }]}>
            ₹3,210
          </Text>
        </View>
        <View style={[styles.tradeStat, { backgroundColor: colors.surface }]}>
          <Text
            style={[styles.tradeStatLabel, { color: colors.textSecondary }]}
          >
            Profit per Trade
          </Text>
          <Text style={[styles.tradeStatValue, { color: colors.text }]}>
            ₹420
          </Text>
        </View>
      </View>
    </Card>
  );

  const renderRiskMetrics = () => (
    <Card title="Risk Metrics" style={styles.statsCard}>
      <View style={styles.riskMetrics}>
        <View style={styles.riskMetric}>
          <Text style={[styles.riskLabel, { color: colors.textSecondary }]}>
            Value at Risk (95%)
          </Text>
          <Text style={[styles.riskValue, { color: "#ef4444" }]}>₹12,400</Text>
        </View>
        <View style={styles.riskMetric}>
          <Text style={[styles.riskLabel, { color: colors.textSecondary }]}>
            Standard Deviation
          </Text>
          <Text style={[styles.riskValue, { color: colors.text }]}>12.5%</Text>
        </View>
        <View style={styles.riskMetric}>
          <Text style={[styles.riskLabel, { color: colors.textSecondary }]}>
            Beta
          </Text>
          <Text style={[styles.riskValue, { color: colors.text }]}>1.2</Text>
        </View>
        <View style={styles.riskMetric}>
          <Text style={[styles.riskLabel, { color: colors.textSecondary }]}>
            Alpha
          </Text>
          <Text style={[styles.riskValue, { color: "#10b981" }]}>4.2%</Text>
        </View>
        <View style={styles.riskMetric}>
          <Text style={[styles.riskLabel, { color: colors.textSecondary }]}>
            Sortino Ratio
          </Text>
          <Text style={[styles.riskValue, { color: colors.text }]}>2.8</Text>
        </View>
        <View style={styles.riskMetric}>
          <Text style={[styles.riskLabel, { color: colors.textSecondary }]}>
            Calmar Ratio
          </Text>
          <Text style={[styles.riskValue, { color: colors.text }]}>1.5</Text>
        </View>
      </View>
    </Card>
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
        />
      }
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Analytics</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Deep insights into your trading performance
          </Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.card }]}
            onPress={exportData}
          >
            <Icon name="download" size={20} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.card }]}
            onPress={generateReport}
          >
            <Icon name="description" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Period Selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.periodSelector}
      >
        {periods.map((period) => (
          <TouchableOpacity
            key={period}
            style={[
              styles.periodButton,
              {
                backgroundColor:
                  selectedPeriod === period ? colors.primary : colors.card,
              },
            ]}
            onPress={() => setSelectedPeriod(period)}
          >
            <Text
              style={[
                styles.periodText,
                {
                  color: selectedPeriod === period ? "#ffffff" : colors.text,
                },
              ]}
            >
              {period}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Metric Selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.metricSelector}
      >
        {metrics.map((metric) => (
          <TouchableOpacity
            key={metric.id}
            style={[
              styles.metricButton,
              {
                backgroundColor:
                  selectedMetric === metric.id ? colors.primary : colors.card,
              },
            ]}
            onPress={() => setSelectedMetric(metric.id)}
          >
            <Icon
              name={metric.icon}
              size={20}
              color={selectedMetric === metric.id ? "#ffffff" : colors.text}
            />
            <Text
              style={[
                styles.metricText,
                {
                  color: selectedMetric === metric.id ? "#ffffff" : colors.text,
                },
              ]}
            >
              {metric.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Performance Metrics */}
      {selectedMetric === "performance" && (
        <>
          {renderMetricCards()}
          {renderPerformanceChart()}
          {renderWinLossChart()}
          {renderMonthlyChart()}
        </>
      )}

      {/* Risk Metrics */}
      {selectedMetric === "risk" && (
        <>
          {renderRiskMetrics()}
          <Card title="Risk vs Return" style={styles.chartCard}>
            <View style={styles.riskReturnChart}>
              <View style={styles.riskReturnAxis}>
                <Text
                  style={[styles.axisLabel, { color: colors.textSecondary }]}
                >
                  Risk (Volatility)
                </Text>
              </View>
              <View style={styles.riskReturnPlot}>
                {[
                  {
                    risk: 8,
                    return: 12,
                    label: "Your Portfolio",
                    color: "#00d4aa",
                  },
                  {
                    risk: 12,
                    return: 18,
                    label: "Aggressive",
                    color: "#ef4444",
                  },
                  {
                    risk: 5,
                    return: 6,
                    label: "Conservative",
                    color: "#3b82f6",
                  },
                  {
                    risk: 10,
                    return: 15,
                    label: "Benchmark",
                    color: "#f59e0b",
                  },
                ].map((point, index) => (
                  <View
                    key={index}
                    style={[
                      styles.riskPoint,
                      {
                        left: `${point.risk * 5}%`,
                        bottom: `${point.return * 5}%`,
                        backgroundColor: point.color,
                      },
                    ]}
                  >
                    <Text style={styles.riskPointLabel}>{point.label}</Text>
                  </View>
                ))}
              </View>
              <View style={styles.returnAxis}>
                <Text
                  style={[styles.axisLabel, { color: colors.textSecondary }]}
                >
                  Return (%)
                </Text>
              </View>
            </View>
          </Card>
        </>
      )}

      {/* Trade Metrics */}
      {selectedMetric === "trades" && (
        <>
          {renderTradeStatistics()}
          {renderTimeChart()}

          <Card title="Trade Analysis" style={styles.analysisCard}>
            <View style={styles.analysisGrid}>
              <View
                style={[
                  styles.analysisItem,
                  { backgroundColor: colors.surface },
                ]}
              >
                <Icon name="check-circle" size={24} color="#10b981" />
                <Text style={[styles.analysisTitle, { color: colors.text }]}>
                  Strong Points
                </Text>
                <Text
                  style={[styles.analysisText, { color: colors.textSecondary }]}
                >
                  • Consistent winning trades{"\n"}• Good risk management{"\n"}•
                  Strong entry timing
                </Text>
              </View>
              <View
                style={[
                  styles.analysisItem,
                  { backgroundColor: colors.surface },
                ]}
              >
                <Icon name="warning" size={24} color="#f59e0b" />
                <Text style={[styles.analysisTitle, { color: colors.text }]}>
                  Areas to Improve
                </Text>
                <Text
                  style={[styles.analysisText, { color: colors.textSecondary }]}
                >
                  • Reduce overtrading{"\n"}• Improve exit timing{"\n"}•
                  Diversify strategies
                </Text>
              </View>
            </View>
          </Card>
        </>
      )}

      {/* Portfolio Metrics */}
      {selectedMetric === "portfolio" && (
        <>
          {renderAllocationChart()}

          <Card title="Portfolio Composition" style={styles.compositionCard}>
            <View style={styles.compositionList}>
              {[
                {
                  symbol: "RELIANCE",
                  allocation: 25,
                  value: 312500,
                  change: 2.4,
                },
                { symbol: "TCS", allocation: 20, value: 250000, change: 1.8 },
                {
                  symbol: "HDFCBANK",
                  allocation: 15,
                  value: 187500,
                  change: -0.8,
                },
                { symbol: "INFY", allocation: 12, value: 150000, change: 3.2 },
                {
                  symbol: "ICICIBANK",
                  allocation: 10,
                  value: 125000,
                  change: 1.5,
                },
                { symbol: "Cash", allocation: 18, value: 225000, change: 0 },
              ].map((item, index) => (
                <View
                  key={index}
                  style={[
                    styles.compositionItem,
                    { borderBottomColor: colors.border },
                  ]}
                >
                  <View style={styles.compositionInfo}>
                    <Text
                      style={[styles.compositionSymbol, { color: colors.text }]}
                    >
                      {item.symbol}
                    </Text>
                    <View style={styles.allocationBar}>
                      <View
                        style={[
                          styles.allocationFill,
                          {
                            width: `${item.allocation}%`,
                            backgroundColor:
                              item.symbol === "Cash" ? "#64748b" : "#00d4aa",
                          },
                        ]}
                      />
                    </View>
                  </View>
                  <View style={styles.compositionValues}>
                    <Text
                      style={[styles.compositionValue, { color: colors.text }]}
                    >
                      ₹{item.value.toLocaleString("en-IN")}
                    </Text>
                    <Text
                      style={[
                        styles.compositionChange,
                        {
                          color: item.change >= 0 ? "#10b981" : "#ef4444",
                          backgroundColor:
                            item.change >= 0
                              ? "rgba(16, 185, 129, 0.2)"
                              : "rgba(239, 68, 68, 0.2)",
                        },
                      ]}
                    >
                      {item.change >= 0 ? "+" : ""}
                      {item.change}%
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </Card>
        </>
      )}

      {/* Export Actions */}
      <View style={styles.exportActions}>
        <Button
          title="Generate Report"
          onPress={generateReport}
          variant="primary"
          icon={<Icon name="description" size={20} color="#ffffff" />}
          style={styles.exportButton}
        />
        <Button
          title="Export Data"
          onPress={exportData}
          variant="secondary"
          icon={<Icon name="download" size={20} color={colors.text} />}
          style={styles.exportButton}
        />
      </View>

      {/* Insights Footer */}
      <Card title="Key Insights" variant="primary" style={styles.insightsCard}>
        <View style={styles.insightsContent}>
          <Icon name="analytics" size={32} color={colors.text} />
          <Text style={[styles.insightsTitle, { color: colors.text }]}>
            Performance Summary
          </Text>
          <Text style={[styles.insightsText, { color: colors.textSecondary }]}>
            Your portfolio is outperforming the benchmark by 4.2% with moderate
            risk exposure. Consider rebalancing to maintain optimal asset
            allocation.
          </Text>
          <View style={styles.insightsStats}>
            <View style={styles.insightStat}>
              <Text
                style={[
                  styles.insightStatLabel,
                  { color: colors.textSecondary },
                ]}
              >
                Performance Grade
              </Text>
              <Text style={[styles.insightStatValue, { color: "#10b981" }]}>
                A-
              </Text>
            </View>
            <View style={styles.insightStat}>
              <Text
                style={[
                  styles.insightStatLabel,
                  { color: colors.textSecondary },
                ]}
              >
                Risk Rating
              </Text>
              <Text style={[styles.insightStatValue, { color: "#f59e0b" }]}>
                Medium
              </Text>
            </View>
            <View style={styles.insightStat}>
              <Text
                style={[
                  styles.insightStatLabel,
                  { color: colors.textSecondary },
                ]}
              >
                Consistency
              </Text>
              <Text style={[styles.insightStatValue, { color: colors.text }]}>
                ⭐⭐⭐⭐☆
              </Text>
            </View>
          </View>
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  headerActions: {
    flexDirection: "row",
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  periodSelector: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  periodButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
  },
  periodText: {
    fontSize: 14,
    fontWeight: "600",
  },
  metricSelector: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  metricButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    marginRight: 12,
  },
  metricText: {
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 8,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  chartCard: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  chart: {
    borderRadius: 8,
    marginVertical: 8,
  },
  distributionStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },
  distributionStat: {
    alignItems: "center",
    flex: 1,
  },
  distributionLabel: {
    fontSize: 11,
    marginBottom: 4,
  },
  distributionValue: {
    fontSize: 16,
    fontWeight: "bold",
  },
  allocationDetails: {
    marginTop: 16,
  },
  allocationItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  allocationColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  allocationName: {
    flex: 1,
    fontSize: 14,
  },
  allocationPercent: {
    fontSize: 14,
    fontWeight: "600",
  },
  timeInsights: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "rgba(245, 158, 11, 0.1)",
  },
  insightText: {
    flex: 1,
    fontSize: 12,
    marginLeft: 8,
  },
  statsCard: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  tradeStatsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 8,
  },
  tradeStat: {
    width: "48%",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  tradeStatLabel: {
    fontSize: 11,
    marginBottom: 4,
  },
  tradeStatValue: {
    fontSize: 16,
    fontWeight: "bold",
  },
  riskMetrics: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 8,
  },
  riskMetric: {
    width: "48%",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
  },
  riskLabel: {
    fontSize: 11,
    marginBottom: 4,
  },
  riskValue: {
    fontSize: 16,
    fontWeight: "bold",
  },
  riskReturnChart: {
    height: 300,
    flexDirection: "row",
  },
  riskReturnAxis: {
    width: 40,
    justifyContent: "flex-end",
    paddingBottom: 40,
  },
  returnAxis: {
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  axisLabel: {
    fontSize: 10,
    transform: [{ rotate: "-90deg" }],
  },
  riskReturnPlot: {
    flex: 1,
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#475569",
    position: "relative",
  },
  riskPoint: {
    position: "absolute",
    width: 12,
    height: 12,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  riskPointLabel: {
    position: "absolute",
    top: -20,
    fontSize: 10,
    color: "#ffffff",
    whiteSpace: "nowrap",
  },
  analysisCard: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  analysisGrid: {
    marginTop: 8,
  },
  analysisItem: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  analysisTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginTop: 8,
    marginBottom: 8,
  },
  analysisText: {
    fontSize: 12,
    lineHeight: 18,
  },
  compositionCard: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  compositionList: {
    marginTop: 8,
  },
  compositionItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  compositionInfo: {
    flex: 1,
  },
  compositionSymbol: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  allocationBar: {
    height: 4,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 2,
    overflow: "hidden",
  },
  allocationFill: {
    height: "100%",
    borderRadius: 2,
  },
  compositionValues: {
    alignItems: "flex-end",
  },
  compositionValue: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  compositionChange: {
    fontSize: 11,
    fontWeight: "600",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  exportActions: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  exportButton: {
    flex: 1,
    marginHorizontal: 6,
  },
  insightsCard: {
    marginHorizontal: 16,
    marginBottom: 40,
  },
  insightsContent: {
    alignItems: "center",
  },
  insightsTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 16,
    marginBottom: 8,
  },
  insightsText: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 16,
  },
  insightsStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 16,
  },
  insightStat: {
    alignItems: "center",
    flex: 1,
  },
  insightStatLabel: {
    fontSize: 11,
    marginBottom: 4,
  },
  insightStatValue: {
    fontSize: 18,
    fontWeight: "bold",
  },
});

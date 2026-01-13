// app/traders-history/index.tsx
import { FontAwesome5, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Dimensions,
  FlatList,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { LineChart } from "react-native-chart-kit";

const { width } = Dimensions.get("window");

type Trader = {
  id: string;
  name: string;
  rank: number;
  profit: number;
  profitPercentage: number;
  trades: number;
  winRate: number;
  avgTrade: number;
  maxDrawdown: number;
  status: "active" | "inactive";
  performanceData: number[];
};

const tradersData: Trader[] = [
  {
    id: "1",
    name: "John Trader",
    rank: 1,
    profit: 15420,
    profitPercentage: 25.3,
    trades: 142,
    winRate: 72.4,
    avgTrade: 108.5,
    maxDrawdown: 12.3,
    status: "active",
    performanceData: [
      100, 115, 130, 120, 145, 160, 154, 168, 180, 175, 190, 210,
    ],
  },
  {
    id: "2",
    name: "Sarah Investor",
    rank: 2,
    profit: 12850,
    profitPercentage: 21.8,
    trades: 98,
    winRate: 68.7,
    avgTrade: 131.1,
    maxDrawdown: 8.9,
    status: "active",
    performanceData: [
      100, 110, 125, 115, 130, 140, 135, 148, 155, 150, 165, 178,
    ],
  },
  {
    id: "3",
    name: "Mike Strategist",
    rank: 3,
    profit: 10560,
    profitPercentage: 18.5,
    trades: 165,
    winRate: 65.2,
    avgTrade: 64.0,
    maxDrawdown: 15.6,
    status: "active",
    performanceData: [
      100, 105, 115, 108, 122, 130, 125, 138, 145, 140, 155, 165,
    ],
  },
  {
    id: "4",
    name: "Alex Arbitrage",
    rank: 4,
    profit: 8950,
    profitPercentage: 15.7,
    trades: 78,
    winRate: 81.3,
    avgTrade: 114.7,
    maxDrawdown: 6.4,
    status: "active",
    performanceData: [
      100, 102, 108, 105, 112, 118, 115, 125, 132, 128, 140, 147,
    ],
  },
  {
    id: "5",
    name: "Emma Quant",
    rank: 5,
    profit: 7540,
    profitPercentage: 13.2,
    trades: 210,
    winRate: 62.8,
    avgTrade: 35.9,
    maxDrawdown: 18.7,
    status: "inactive",
    performanceData: [
      100, 98, 105, 102, 110, 115, 112, 120, 125, 122, 130, 135,
    ],
  },
  {
    id: "6",
    name: "David Scalper",
    rank: 6,
    profit: 6320,
    profitPercentage: 11.1,
    trades: 345,
    winRate: 58.9,
    avgTrade: 18.3,
    maxDrawdown: 22.4,
    status: "active",
    performanceData: [100, 96, 102, 98, 108, 112, 110, 118, 122, 120, 128, 133],
  },
  {
    id: "7",
    name: "Lisa Trend",
    rank: 7,
    profit: 5210,
    profitPercentage: 9.3,
    trades: 89,
    winRate: 75.6,
    avgTrade: 58.5,
    maxDrawdown: 9.8,
    status: "active",
    performanceData: [
      100, 103, 110, 107, 115, 120, 118, 125, 130, 128, 135, 140,
    ],
  },
  {
    id: "8",
    name: "James Swing",
    rank: 8,
    profit: 4380,
    profitPercentage: 7.9,
    trades: 56,
    winRate: 82.1,
    avgTrade: 78.2,
    maxDrawdown: 5.3,
    status: "inactive",
    performanceData: [
      100, 101, 105, 103, 108, 112, 110, 115, 118, 116, 120, 123,
    ],
  },
];

type SortOption = "rank" | "name" | "profit" | "winRate" | "trades";
type FilterOption = "all" | "active" | "inactive";

export default function TradersHistoryScreen() {
  const [selectedTrader, setSelectedTrader] = useState<Trader | null>(
    tradersData[0]
  );
  const [sortBy, setSortBy] = useState<SortOption>("profit");
  const [filterBy, setFilterBy] = useState<FilterOption>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [timeFrame, setTimeFrame] = useState<"1M" | "3M" | "6M" | "1Y">("1M");

  // Filter and sort traders
  const filteredTraders = tradersData
    .filter((trader) => {
      if (filterBy === "all") return true;
      return trader.status === filterBy;
    })
    .filter((trader) =>
      trader.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case "rank":
          return a.rank - b.rank;
        case "name":
          return a.name.localeCompare(b.name);
        case "profit":
          return b.profit - a.profit;
        case "winRate":
          return b.winRate - a.winRate;
        case "trades":
          return b.trades - a.trades;
        default:
          return 0;
      }
    });

  const chartData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        data: selectedTrader?.performanceData || [100, 115, 130, 120, 145, 160],
        color: (opacity = 1) => `rgba(0, 255, 170, ${opacity})`,
        strokeWidth: 3,
      },
    ],
  };

  const renderTraderCard = (trader: Trader) => (
    <TouchableOpacity
      key={trader.id}
      style={[
        styles.traderCard,
        selectedTrader?.id === trader.id && styles.selectedTraderCard,
      ]}
      onPress={() => setSelectedTrader(trader)}
      activeOpacity={0.7}
    >
      <View style={styles.traderCardHeader}>
        <View style={styles.rankBadge}>
          <LinearGradient
            colors={["#00ffaa", "#00d4ff"]}
            style={styles.rankGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.rankText}>#{trader.rank}</Text>
          </LinearGradient>
        </View>

        <View style={styles.traderInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.traderName}>{trader.name}</Text>
            <View
              style={[
                styles.statusBadge,
                trader.status === "active"
                  ? styles.activeBadge
                  : styles.inactiveBadge,
              ]}
            >
              <Text style={styles.statusText}>
                {trader.status === "active" ? "ACTIVE" : "INACTIVE"}
              </Text>
            </View>
          </View>
          <Text style={styles.traderStats}>
            {trader.trades} trades • {trader.winRate}% WR
          </Text>
        </View>

        <View style={styles.profitContainer}>
          <Text style={styles.profitAmount}>
            ${trader.profit.toLocaleString()}
          </Text>
          <View style={styles.profitPercentage}>
            <Ionicons
              name={
                trader.profitPercentage >= 0 ? "trending-up" : "trending-down"
              }
              size={12}
              color={trader.profitPercentage >= 0 ? "#10B981" : "#EF4444"}
            />
            <Text
              style={[
                styles.percentageText,
                trader.profitPercentage >= 0
                  ? styles.positive
                  : styles.negative,
              ]}
            >
              {trader.profitPercentage >= 0 ? "+" : ""}
              {trader.profitPercentage}%
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.traderCardFooter}>
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>Avg Trade</Text>
          <Text style={styles.metricValue}>${trader.avgTrade}</Text>
        </View>
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>Max DD</Text>
          <Text style={styles.metricValue}>{trader.maxDrawdown}%</Text>
        </View>
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>Trades</Text>
          <Text style={styles.metricValue}>{trader.trades}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderSortButton = (option: SortOption, label: string) => (
    <TouchableOpacity
      style={[styles.sortButton, sortBy === option && styles.sortButtonActive]}
      onPress={() => setSortBy(option)}
    >
      <Text
        style={[
          styles.sortButtonText,
          sortBy === option && styles.sortButtonTextActive,
        ]}
      >
        {label}
      </Text>
      {sortBy === option && (
        <Ionicons
          name={
            option === "profit" || option === "winRate" || option === "trades"
              ? "arrow-down"
              : "arrow-up"
          }
          size={12}
          color="#00ffaa"
        />
      )}
    </TouchableOpacity>
  );

  const renderFilterButton = (option: FilterOption, label: string) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        filterBy === option && styles.filterButtonActive,
      ]}
      onPress={() => setFilterBy(option)}
    >
      <Text
        style={[
          styles.filterButtonText,
          filterBy === option && styles.filterButtonTextActive,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  const renderTimeFrameButton = (option: "1M" | "3M" | "6M" | "1Y") => (
    <TouchableOpacity
      style={[
        styles.timeFrameButton,
        timeFrame === option && styles.timeFrameButtonActive,
      ]}
      onPress={() => setTimeFrame(option)}
    >
      <Text
        style={[
          styles.timeFrameText,
          timeFrame === option && styles.timeFrameTextActive,
        ]}
      >
        {option}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a15" />

      {/* Header */}
      <LinearGradient
        colors={["#0a0a15", "#0f0f1f", "#0a0a15"]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Ionicons name="people" size={24} color="#00ffaa" />
            <Text style={styles.headerTitle}>Traders History</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.headerButton}>
              <Ionicons name="download-outline" size={20} color="#8b8b9e" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerButton}>
              <Ionicons name="filter" size={20} color="#8b8b9e" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color="#8b8b9e" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search traders..."
            placeholderTextColor="#8b8b9e"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={18} color="#8b8b9e" />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Buttons */}
        <View style={styles.filterContainer}>
          {renderFilterButton("all", "All Traders")}
          {renderFilterButton("active", "Active")}
          {renderFilterButton("inactive", "Inactive")}
        </View>

        {/* Sort Options */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.sortContainer}
          contentContainerStyle={styles.sortContent}
        >
          {renderSortButton("profit", "Profit")}
          {renderSortButton("winRate", "Win Rate")}
          {renderSortButton("rank", "Rank")}
          {renderSortButton("name", "Name")}
          {renderSortButton("trades", "Trades")}
        </ScrollView>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Selected Trader Details */}
        {selectedTrader && (
          <View style={styles.detailCard}>
            <LinearGradient
              colors={["rgba(0, 255, 170, 0.1)", "rgba(0, 212, 255, 0.05)"]}
              style={styles.detailCardGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <View style={styles.detailHeader}>
                <View>
                  <Text style={styles.detailName}>{selectedTrader.name}</Text>
                  <View style={styles.detailStats}>
                    <Text style={styles.detailRank}>
                      Rank #{selectedTrader.rank}
                    </Text>
                    <View style={styles.dotSeparator} />
                    <Text style={styles.detailStatus}>
                      {selectedTrader.status === "active"
                        ? "🟢 Active"
                        : "⚪ Inactive"}
                    </Text>
                  </View>
                </View>
                <View style={styles.detailProfit}>
                  <Text style={styles.detailProfitAmount}>
                    ${selectedTrader.profit.toLocaleString()}
                  </Text>
                  <View style={styles.profitChange}>
                    <Ionicons
                      name={
                        selectedTrader.profitPercentage >= 0
                          ? "trending-up"
                          : "trending-down"
                      }
                      size={14}
                      color={
                        selectedTrader.profitPercentage >= 0
                          ? "#10B981"
                          : "#EF4444"
                      }
                    />
                    <Text
                      style={[
                        styles.profitChangeText,
                        selectedTrader.profitPercentage >= 0
                          ? styles.positive
                          : styles.negative,
                      ]}
                    >
                      {selectedTrader.profitPercentage >= 0 ? "+" : ""}
                      {selectedTrader.profitPercentage}%
                    </Text>
                  </View>
                </View>
              </View>

              {/* Performance Chart */}
              <View style={styles.chartContainer}>
                <View style={styles.chartHeader}>
                  <Text style={styles.chartTitle}>Performance Chart</Text>
                  <View style={styles.timeFrameButtons}>
                    {renderTimeFrameButton("1M")}
                    {renderTimeFrameButton("3M")}
                    {renderTimeFrameButton("6M")}
                    {renderTimeFrameButton("1Y")}
                  </View>
                </View>

                <LineChart
                  data={chartData}
                  width={width - 40}
                  height={200}
                  chartConfig={{
                    backgroundColor: "transparent",
                    backgroundGradientFrom: "transparent",
                    backgroundGradientTo: "transparent",
                    decimalPlaces: 0,
                    color: (opacity = 1) => `rgba(0, 255, 170, ${opacity})`,
                    labelColor: (opacity = 1) =>
                      `rgba(139, 139, 158, ${opacity})`,
                    style: {
                      borderRadius: 16,
                    },
                    propsForDots: {
                      r: "4",
                      strokeWidth: "2",
                      stroke: "#00ffaa",
                    },
                    propsForBackgroundLines: {
                      strokeDasharray: "0",
                      stroke: "rgba(139, 139, 158, 0.1)",
                    },
                  }}
                  bezier
                  style={styles.chart}
                  withVerticalLines={false}
                  withHorizontalLines={true}
                  withInnerLines={false}
                />
              </View>

              {/* Stats Grid */}
              <View style={styles.statsGrid}>
                <View style={styles.statCard}>
                  <View style={styles.statIcon}>
                    <Ionicons name="trending-up" size={20} color="#00ffaa" />
                  </View>
                  <View>
                    <Text style={styles.statLabel}>Win Rate</Text>
                    <Text style={styles.statValue}>
                      {selectedTrader.winRate}%
                    </Text>
                  </View>
                </View>

                <View style={styles.statCard}>
                  <View style={styles.statIcon}>
                    <FontAwesome5
                      name="exchange-alt"
                      size={18}
                      color="#00ffaa"
                    />
                  </View>
                  <View>
                    <Text style={styles.statLabel}>Total Trades</Text>
                    <Text style={styles.statValue}>
                      {selectedTrader.trades}
                    </Text>
                  </View>
                </View>

                <View style={styles.statCard}>
                  <View style={styles.statIcon}>
                    <MaterialIcons
                      name="attach-money"
                      size={20}
                      color="#00ffaa"
                    />
                  </View>
                  <View>
                    <Text style={styles.statLabel}>Avg Trade</Text>
                    <Text style={styles.statValue}>
                      ${selectedTrader.avgTrade}
                    </Text>
                  </View>
                </View>

                <View style={styles.statCard}>
                  <View style={styles.statIcon}>
                    <Ionicons name="arrow-down" size={20} color="#EF4444" />
                  </View>
                  <View>
                    <Text style={styles.statLabel}>Max Drawdown</Text>
                    <Text style={styles.statValue}>
                      {selectedTrader.maxDrawdown}%
                    </Text>
                  </View>
                </View>
              </View>

              {/* Action Buttons */}
              <View style={styles.actionButtons}>
                <TouchableOpacity style={styles.followButton}>
                  <LinearGradient
                    colors={["#00ffaa", "#00d4ff"]}
                    style={styles.followButtonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <Ionicons name="copy-outline" size={18} color="#0a0a15" />
                    <Text style={styles.followButtonText}>Copy Trades</Text>
                  </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity style={styles.analyzeButton}>
                  <Ionicons
                    name="analytics-outline"
                    size={18}
                    color="#8b8b9e"
                  />
                  <Text style={styles.analyzeButtonText}>Analyze</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>
        )}

        {/* Traders List */}
        <View style={styles.tradersListContainer}>
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>All Traders</Text>
            <Text style={styles.listCount}>
              {filteredTraders.length} traders
            </Text>
          </View>

          <FlatList
            data={filteredTraders}
            renderItem={({ item }) => renderTraderCard(item)}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.tradersList}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a15",
  },
  header: {
    paddingTop: Platform.OS === "ios" ? 0 : 20,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.05)",
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
    marginLeft: 12,
    letterSpacing: 0.5,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(139, 139, 158, 0.2)",
  },
  searchInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 14,
    marginLeft: 12,
    marginRight: 8,
  },
  filterContainer: {
    flexDirection: "row",
    marginBottom: 12,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: "rgba(0, 255, 170, 0.2)",
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#8b8b9e",
  },
  filterButtonTextActive: {
    color: "#00ffaa",
  },
  sortContainer: {
    marginBottom: 8,
  },
  sortContent: {
    paddingRight: 20,
  },
  sortButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    marginRight: 8,
  },
  sortButtonActive: {
    backgroundColor: "rgba(0, 255, 170, 0.2)",
  },
  sortButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#8b8b9e",
    marginRight: 4,
  },
  sortButtonTextActive: {
    color: "#00ffaa",
  },
  content: {
    flex: 1,
  },
  detailCard: {
    margin: 20,
    marginBottom: 12,
    borderRadius: 16,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  detailCardGradient: {
    padding: 20,
  },
  detailHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  detailName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  detailStats: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailRank: {
    fontSize: 12,
    color: "#8b8b9e",
  },
  dotSeparator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#8b8b9e",
    marginHorizontal: 8,
  },
  detailStatus: {
    fontSize: 12,
    color: "#8b8b9e",
  },
  detailProfit: {
    alignItems: "flex-end",
  },
  detailProfitAmount: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  profitChange: {
    flexDirection: "row",
    alignItems: "center",
  },
  profitChangeText: {
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 4,
  },
  positive: {
    color: "#10B981",
  },
  negative: {
    color: "#EF4444",
  },
  chartContainer: {
    backgroundColor: "rgba(15, 15, 31, 0.5)",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  timeFrameButtons: {
    flexDirection: "row",
  },
  timeFrameButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    marginLeft: 8,
  },
  timeFrameButtonActive: {
    backgroundColor: "rgba(0, 255, 170, 0.2)",
  },
  timeFrameText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#8b8b9e",
  },
  timeFrameTextActive: {
    color: "#00ffaa",
  },
  chart: {
    borderRadius: 12,
    marginVertical: 8,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -6,
    marginBottom: 20,
  },
  statCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(139, 139, 158, 0.05)",
    borderRadius: 12,
    padding: 12,
    margin: 6,
    flex: 1,
    minWidth: "45%",
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0, 255, 170, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  statLabel: {
    fontSize: 12,
    color: "#8b8b9e",
    marginBottom: 2,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  actionButtons: {
    flexDirection: "row",
    marginHorizontal: -6,
  },
  followButton: {
    flex: 1,
    marginHorizontal: 6,
    borderRadius: 12,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#00ffaa",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  followButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
  },
  followButtonText: {
    color: "#0a0a15",
    fontSize: 14,
    fontWeight: "700",
    marginLeft: 8,
  },
  analyzeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    borderRadius: 12,
    paddingVertical: 14,
    marginHorizontal: 6,
    borderWidth: 1,
    borderColor: "rgba(139, 139, 158, 0.2)",
  },
  analyzeButtonText: {
    color: "#8b8b9e",
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 8,
  },
  tradersListContainer: {
    padding: 20,
    paddingTop: 0,
  },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  listCount: {
    fontSize: 12,
    color: "#8b8b9e",
  },
  tradersList: {
    paddingBottom: 20,
  },
  traderCard: {
    backgroundColor: "rgba(15, 15, 31, 0.5)",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "transparent",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  selectedTraderCard: {
    borderColor: "rgba(0, 255, 170, 0.3)",
    backgroundColor: "rgba(0, 255, 170, 0.05)",
  },
  traderCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  rankBadge: {
    marginRight: 12,
    borderRadius: 8,
    overflow: "hidden",
  },
  rankGradient: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  rankText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0a0a15",
  },
  traderInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  traderName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  activeBadge: {
    backgroundColor: "rgba(16, 185, 129, 0.2)",
  },
  inactiveBadge: {
    backgroundColor: "rgba(139, 139, 158, 0.2)",
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#8b8b9e",
  },
  traderStats: {
    fontSize: 12,
    color: "#8b8b9e",
  },
  profitContainer: {
    alignItems: "flex-end",
  },
  profitAmount: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  profitPercentage: {
    flexDirection: "row",
    alignItems: "center",
  },
  percentageText: {
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 4,
  },
  traderCardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(139, 139, 158, 0.1)",
  },
  metricItem: {
    alignItems: "center",
  },
  metricLabel: {
    fontSize: 10,
    color: "#8b8b9e",
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});

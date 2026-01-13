import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// Helper function for stock colors
const getStockColor = (symbol) => {
  const colors = {
    TATASTEEL: "#4F46E5",
    RELIANCE: "#DC2626",
    TCS: "#059669",
    HDFCBANK: "#2563EB",
    INFY: "#7C3AED",
    ITC: "#D97706",
    WIPRO: "#DB2777",
    BHARTIARTL: "#0891B2",
    AXISBANK: "#CA8A04",
    SUNPHARMA: "#7C3AED",
    KOTAKBANK: "#16A34A",
    LT: "#DC2626",
    HCLTECH: "#2563EB",
    SBIN: "#9333EA",
    BAJFINANCE: "#EA580C",
    ASIANPAINT: "#0D9488",
    HINDUNILVR: "#0284C7",
    MARUTI: "#4F46E5",
    TITAN: "#C2410C",
    ULTRACEMCO: "#475569",
  };
  return colors[symbol] || "#6B7280";
};

// Mock API service (replace with actual API calls)
const watchlistAPI = {
  fetchWatchlist: async () => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Return mock data - replace with actual API response
    return [
      {
        symbol: "TATASTEEL",
        name: "Tata Steel",
        lastPrice: 169.12,
        change: -0.93,
        changePercent: -0.5,
        dayHigh: 169.9,
        dayLow: 167.82,
        previousClose: 160.12,
        totalTradedVolume: "1.2M",
        marketCap: "₹2.1L Cr",
        sector: "Steel",
      },
      {
        symbol: "RELIANCE",
        name: "Reliance Industries",
        lastPrice: 2956.45,
        change: 12.25,
        changePercent: 0.42,
        dayHigh: 2970.5,
        dayLow: 2940.2,
        previousClose: 2944.2,
        totalTradedVolume: "3.5M",
        marketCap: "₹19.8L Cr",
        sector: "Oil & Gas",
      },
      {
        symbol: "TCS",
        name: "Tata Consultancy",
        lastPrice: 3821.1,
        change: -15.8,
        changePercent: -0.41,
        dayHigh: 3840.5,
        dayLow: 3810.25,
        previousClose: 3836.9,
        totalTradedVolume: "2.1M",
        marketCap: "₹14.0L Cr",
        sector: "IT",
      },
      {
        symbol: "HDFCBANK",
        name: "HDFC Bank",
        lastPrice: 1690.35,
        change: 8.45,
        changePercent: 0.5,
        dayHigh: 1695.8,
        dayLow: 1680.2,
        previousClose: 1681.9,
        totalTradedVolume: "4.3M",
        marketCap: "₹12.4L Cr",
        sector: "Banking",
      },
      {
        symbol: "INFY",
        name: "Infosys",
        lastPrice: 1542.8,
        change: -6.35,
        changePercent: -0.41,
        dayHigh: 1550.4,
        dayLow: 1538.2,
        previousClose: 1549.15,
        totalTradedVolume: "1.8M",
        marketCap: "₹6.4L Cr",
        sector: "IT",
      },
      {
        symbol: "ITC",
        name: "ITC Limited",
        lastPrice: 458.65,
        change: 2.35,
        changePercent: 0.52,
        dayHigh: 460.2,
        dayLow: 455.8,
        previousClose: 456.3,
        totalTradedVolume: "5.2M",
        marketCap: "₹5.7L Cr",
        sector: "FMCG",
      },
      {
        symbol: "WIPRO",
        name: "Wipro Limited",
        lastPrice: 542.8,
        change: 3.25,
        changePercent: 0.6,
        dayHigh: 545.5,
        dayLow: 540.2,
        previousClose: 539.55,
        totalTradedVolume: "1.5M",
        marketCap: "₹2.8L Cr",
        sector: "IT",
      },
      {
        symbol: "BHARTIARTL",
        name: "Bharti Airtel",
        lastPrice: 1245.6,
        change: 18.45,
        changePercent: 1.5,
        dayHigh: 1250.0,
        dayLow: 1235.5,
        previousClose: 1227.15,
        totalTradedVolume: "2.8M",
        marketCap: "₹7.4L Cr",
        sector: "Telecom",
      },
    ];
  },

  searchStocks: async (query) => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    const allStocks = [
      { symbol: "TATASTEEL", name: "Tata Steel" },
      { symbol: "RELIANCE", name: "Reliance Industries" },
      { symbol: "TCS", name: "Tata Consultancy Services" },
      { symbol: "HDFCBANK", name: "HDFC Bank" },
      { symbol: "INFY", name: "Infosys" },
      { symbol: "ITC", name: "ITC Limited" },
      { symbol: "WIPRO", name: "Wipro Limited" },
      { symbol: "BHARTIARTL", name: "Bharti Airtel" },
      { symbol: "AXISBANK", name: "Axis Bank" },
      { symbol: "SUNPHARMA", name: "Sun Pharmaceutical" },
      { symbol: "KOTAKBANK", name: "Kotak Mahindra Bank" },
      { symbol: "LT", name: "Larsen & Toubro" },
      { symbol: "HCLTECH", name: "HCL Technologies" },
      { symbol: "SBIN", name: "State Bank of India" },
      { symbol: "BAJFINANCE", name: "Bajaj Finance" },
      { symbol: "ASIANPAINT", name: "Asian Paints" },
      { symbol: "HINDUNILVR", name: "Hindustan Unilever" },
      { symbol: "MARUTI", name: "Maruti Suzuki" },
      { symbol: "TITAN", name: "Titan Company" },
      { symbol: "ULTRACEMCO", name: "UltraTech Cement" },
    ];

    return allStocks.filter(
      (stock) =>
        stock.symbol.toLowerCase().includes(query.toLowerCase()) ||
        stock.name.toLowerCase().includes(query.toLowerCase())
    );
  },

  addToWatchlist: async (symbol) => {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500));
    return { success: true, symbol };
  },

  removeFromWatchlist: async (symbol) => {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500));
    return { success: true, symbol };
  },
};

const Watchlist = ({
  selectedStock,
  onSelectStock,
  compact = false,
  apiConfig = null,
}) => {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearch, setShowSearch] = useState(false);

  // Fetch watchlist on component mount
  useEffect(() => {
    fetchWatchlist();
  }, []);

  const fetchWatchlist = async () => {
    try {
      setLoading(true);
      setError(null);

      // If API config is provided, use real API
      if (apiConfig && apiConfig.baseUrl) {
        const response = await fetch(`${apiConfig.baseUrl}/watchlist`, {
          headers: {
            Authorization: `Bearer ${apiConfig.token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch watchlist");
        }

        const data = await response.json();
        setWatchlist(data);
      } else {
        // Use mock API
        const data = await watchlistAPI.fetchWatchlist();
        setWatchlist(data);
      }
    } catch (err) {
      console.error("Error fetching watchlist:", err);
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchWatchlist();
  };

  const handleSearch = async (query) => {
    setSearchQuery(query);

    if (query.length > 1) {
      const results = await watchlistAPI.searchStocks(query);
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  };

  const handleAddToWatchlist = async (stock) => {
    try {
      await watchlistAPI.addToWatchlist(stock.symbol);
      await fetchWatchlist(); // Refresh the list
      setShowSearch(false);
      setSearchQuery("");
    } catch (err) {
      console.error("Error adding to watchlist:", err);
    }
  };

  const handleRemoveFromWatchlist = async (symbol) => {
    try {
      await watchlistAPI.removeFromWatchlist(symbol);
      await fetchWatchlist(); // Refresh the list
    } catch (err) {
      console.error("Error removing from watchlist:", err);
    }
  };

  const formatNumber = (num) => {
    if (num >= 10000000) {
      return `₹${(num / 10000000).toFixed(1)}Cr`;
    } else if (num >= 100000) {
      return `₹${(num / 100000).toFixed(1)}L`;
    } else if (num >= 1000) {
      return `₹${(num / 1000).toFixed(1)}K`;
    }
    return `₹${num}`;
  };

  const formatChange = (change) => {
    const isPositive = change >= 0;
    const arrow = isPositive ? "▲" : "▼";
    const color = isPositive ? "#10B981" : "#EF4444";
    const formattedChange = Math.abs(change).toFixed(2);

    return { arrow, color, formattedChange };
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00ffaa" />
        <Text style={styles.loadingText}>Loading watchlist...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error: {error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchWatchlist}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, compact && styles.containerCompact]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Your Watchlist</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => setShowSearch(!showSearch)}
          >
            <Text style={styles.iconButtonText}>🔍</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton} onPress={fetchWatchlist}>
            <Text style={styles.iconButtonText}>🔄</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.editButton}>
            <Text style={styles.editButtonText}>Edit</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      {showSearch && (
        <View style={styles.searchContainer}>
          <Text style={styles.searchInput}>
            {searchQuery || "Search stocks..."}
          </Text>
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Text style={styles.clearSearch}>✕</Text>
            </TouchableOpacity>
          )}

          {searchResults.length > 0 && (
            <ScrollView style={styles.searchResults}>
              {searchResults.map((stock) => (
                <TouchableOpacity
                  key={stock.symbol}
                  style={styles.searchResultItem}
                  onPress={() => handleAddToWatchlist(stock)}
                >
                  <View style={styles.searchResultLeft}>
                    <View
                      style={[
                        styles.stockIconSmall,
                        { backgroundColor: getStockColor(stock.symbol) },
                      ]}
                    >
                      <Text style={styles.stockIconTextSmall}>
                        {stock.symbol.charAt(0)}
                      </Text>
                    </View>
                    <View>
                      <Text style={styles.searchResultSymbol}>
                        {stock.symbol}
                      </Text>
                      <Text style={styles.searchResultName}>{stock.name}</Text>
                    </View>
                  </View>
                  <Text style={styles.addButton}>+ Add</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>
      )}

      {/* Watchlist Items */}
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={["#00ffaa"]}
            tintColor="#00ffaa"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {watchlist.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No stocks in watchlist</Text>
            <TouchableOpacity
              style={styles.addStockButton}
              onPress={() => setShowSearch(true)}
            >
              <Text style={styles.addStockButtonText}>+ Add Stocks</Text>
            </TouchableOpacity>
          </View>
        ) : (
          watchlist.map((stock) => {
            const changeInfo = formatChange(stock.changePercent);
            const isSelected = selectedStock === stock.symbol;

            return (
              <TouchableOpacity
                key={stock.symbol}
                style={[
                  styles.watchlistItem,
                  compact && styles.watchlistItemCompact,
                  isSelected && styles.selectedItem,
                ]}
                onPress={() => onSelectStock(stock)}
              >
                {/* Stock Info */}
                <View style={styles.stockInfo}>
                  <View
                    style={[
                      styles.stockIcon,
                      { backgroundColor: getStockColor(stock.symbol) },
                    ]}
                  >
                    <Text style={styles.stockIconText}>
                      {stock.symbol.charAt(0)}
                    </Text>
                  </View>
                  <View style={styles.stockDetails}>
                    <View style={styles.stockHeaderRow}>
                      <Text style={styles.stockSymbol}>{stock.symbol}</Text>
                      <Text style={styles.stockPrice}>
                        ₹{stock.lastPrice.toFixed(2)}
                      </Text>
                    </View>
                    <View style={styles.stockSubRow}>
                      <Text style={styles.stockName}>
                        {compact ? stock.name.split(" ")[0] : stock.name}
                      </Text>
                      <View
                        style={[
                          styles.changeBadge,
                          stock.change >= 0
                            ? styles.positiveBadge
                            : styles.negativeBadge,
                        ]}
                      >
                        <Text
                          style={[
                            styles.changeText,
                            stock.change >= 0
                              ? styles.positiveText
                              : styles.negativeText,
                          ]}
                        >
                          {changeInfo.arrow} {changeInfo.formattedChange}%
                        </Text>
                      </View>
                    </View>

                    {!compact && (
                      <View style={styles.stockStats}>
                        <Text style={styles.stockStat}>
                          High: ₹{stock.dayHigh.toFixed(2)}
                        </Text>
                        <Text style={styles.stockStat}>
                          Low: ₹{stock.dayLow.toFixed(2)}
                        </Text>
                        <Text style={styles.stockStat}>
                          {stock.totalTradedVolume}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Action Buttons */}
                {!compact && (
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => onSelectStock(stock)}
                    >
                      <Text style={styles.actionButtonText}>📈 Chart</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.removeButton]}
                      onPress={() => handleRemoveFromWatchlist(stock.symbol)}
                    >
                      <Text style={styles.removeButtonText}>Remove</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* Stats Footer */}
      {!compact && (
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {watchlist.length} stocks • Last updated:{" "}
            {new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#1a1a2e",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#2d2d4d",
    flex: 1,
  },
  containerCompact: {
    padding: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1a1a2e",
    borderRadius: 12,
    padding: 20,
  },
  loadingText: {
    color: "#8b8b9e",
    marginTop: 10,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1a1a2e",
    borderRadius: 12,
    padding: 20,
  },
  errorText: {
    color: "#EF4444",
    marginBottom: 15,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#00ffaa",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#000",
    fontWeight: "bold",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#ffffff",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#2d2d4d",
    justifyContent: "center",
    alignItems: "center",
  },
  iconButtonText: {
    fontSize: 16,
  },
  editButton: {
    backgroundColor: "rgba(0, 255, 170, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  editButtonText: {
    fontSize: 12,
    color: "#00ffaa",
    fontWeight: "600",
  },
  searchContainer: {
    backgroundColor: "#2d2d4d",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  searchInput: {
    color: "#ffffff",
    fontSize: 14,
    paddingVertical: 8,
  },
  clearSearch: {
    position: "absolute",
    right: 12,
    top: 12,
    fontSize: 18,
    color: "#8b8b9e",
  },
  searchResults: {
    maxHeight: 200,
    marginTop: 8,
  },
  searchResultItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#3d3d6d",
  },
  searchResultLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  stockIconSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  stockIconTextSmall: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#ffffff",
  },
  searchResultSymbol: {
    fontSize: 14,
    fontWeight: "600",
    color: "#ffffff",
  },
  searchResultName: {
    fontSize: 12,
    color: "#8b8b9e",
  },
  addButton: {
    color: "#00ffaa",
    fontWeight: "600",
  },
  watchlistItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#2d2d4d",
  },
  watchlistItemCompact: {
    paddingVertical: 10,
  },
  selectedItem: {
    backgroundColor: "rgba(0, 255, 170, 0.1)",
    borderRadius: 8,
    paddingHorizontal: 10,
  },
  stockInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  stockIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  stockIconText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#ffffff",
  },
  stockDetails: {
    flex: 1,
  },
  stockHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  stockSymbol: {
    fontSize: 15,
    fontWeight: "600",
    color: "#ffffff",
  },
  stockPrice: {
    fontSize: 15,
    fontWeight: "600",
    color: "#ffffff",
  },
  stockSubRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  stockName: {
    fontSize: 12,
    color: "#8b8b9e",
  },
  changeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  positiveBadge: {
    backgroundColor: "rgba(16, 185, 129, 0.2)",
  },
  negativeBadge: {
    backgroundColor: "rgba(239, 68, 68, 0.2)",
  },
  changeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  positiveText: {
    color: "#10B981",
  },
  negativeText: {
    color: "#EF4444",
  },
  stockStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  stockStat: {
    fontSize: 10,
    color: "#8b8b9e",
  },
  actionButtons: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    backgroundColor: "rgba(0, 255, 170, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  actionButtonText: {
    fontSize: 11,
    color: "#00ffaa",
    fontWeight: "600",
  },
  removeButton: {
    backgroundColor: "rgba(239, 68, 68, 0.2)",
  },
  removeButtonText: {
    fontSize: 11,
    color: "#EF4444",
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyStateText: {
    color: "#8b8b9e",
    marginBottom: 16,
  },
  addStockButton: {
    backgroundColor: "rgba(0, 255, 170, 0.2)",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addStockButtonText: {
    color: "#00ffaa",
    fontWeight: "600",
  },
  footer: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#2d2d4d",
    marginTop: 8,
  },
  footerText: {
    fontSize: 10,
    color: "#8b8b9e",
    textAlign: "center",
  },
});

export default Watchlist;

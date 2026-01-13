import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { instrumentsAPI } from "../../src/services/api";
import { marketAPI } from "../../src/services/marketAPI";

const { width } = Dimensions.get("window");

const TradesScreen = () => {
  const [activeMainTab, setActiveMainTab] = useState("Market");
  const [activeTradeTab, setActiveTradeTab] = useState("Stocks");
  const [searchText, setSearchText] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);
  const router = useRouter();

  const mainTabs = ["Portfolio", "Market", "Watchlist", "News"];
  const tradeTypes = ["Stocks", "F&O", "Forex", "Crypto"];

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!searchText || searchText.length < 2) {
      setResults([]);
      return;
    }

    debounceRef.current = setTimeout(() => {
      fetchInstruments(searchText.trim());
    }, 500);

    return () => debounceRef.current && clearTimeout(debounceRef.current);
  }, [searchText]);
  const sortInstruments = (list) => {
    return [...list].sort((a, b) => {
      const getPriority = (item) => {
        // 🔝 Equity first
        if (item.exchange === "NSE" && item.instrument_type === "EQ") return 1;
        if (item.exchange === "BSE" && item.instrument_type === "EQ") return 2;

        // Other equities
        if (item.instrument_type === "EQ") return 3;

        // Derivatives
        if (item.instrument_type === "FUT") return 4;
        if (item.instrument_type === "CE") return 5;
        if (item.instrument_type === "PE") return 6;

        return 7;
      };

      return getPriority(a) - getPriority(b);
    });
  };

  const fetchInstruments = async (query) => {
    try {
      setLoading(true);
      const data = await instrumentsAPI.search(query);
      const sortedData = sortInstruments(Array.isArray(data) ? data : []);
      setResults(sortedData);
    } catch (error) {
      console.error("Search failed:", error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const renderInstrumentCard = ({ item }) => {
    const isPositive = parseFloat(item.change || 0) > 0;
    const isOption =
      item.instrument_type === "CE" || item.instrument_type === "PE";

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={async () => {
          try {
            const token = item.instrument_token;

            console.log("📡 Subscribing token:", token);

            const res = await marketAPI.subscribe(token);

            console.log("✅ Subscription response:", res);

            router.push({
              // pathname: "/instrument/StockPortfolio",
              pathname: "/instrument/chart",
              params: {
                token,
                tradingsymbol: item.tradingsymbol,
                name: item.name,
                exchange: item.exchange,
                instrument_type: item.instrument_type,
              },
            });
          } catch (err) {
            console.error("❌ Subscription failed:", err);
          }
        }}
      >
        <View style={styles.cardHeader}>
          <View style={styles.symbolContainer}>
            <View
              style={[
                styles.exchangeBadge,
                {
                  backgroundColor: isOption
                    ? item.instrument_type === "CE"
                      ? "#ff4444"
                      : "#00aaff"
                    : item.exchange === "NSE"
                    ? "#00d4aa"
                    : "#6666ff",
                },
              ]}
            >
              <Text style={styles.exchangeText}>
                {isOption ? item.instrument_type : item.exchange}
              </Text>
            </View>
            <View>
              <Text style={styles.symbol}>{item.tradingsymbol}</Text>
              <Text style={styles.instrumentType}>
                {item.instrument_type || "EQ"}
              </Text>
            </View>
          </View>

          {item.last_price && (
            <View style={styles.priceContainer}>
              <Text style={styles.price}>
                ₹{parseFloat(item.last_price).toFixed(2)}
              </Text>
              {item.change_percent && (
                <Text
                  style={[
                    styles.change,
                    isPositive ? styles.positive : styles.negative,
                  ]}
                >
                  {isPositive ? "+" : ""}
                  {item.change_percent}%
                </Text>
              )}
            </View>
          )}
        </View>

        <View style={styles.details}>
          {item.name && (
            <Text style={styles.companyName} numberOfLines={1}>
              {item.name}
            </Text>
          )}

          <View style={styles.metaRow}>
            {item.volume && (
              <Text style={styles.meta}>
                Vol: {(item.volume / 1000).toFixed(1)}K
              </Text>
            )}
            {item.turnover && (
              <Text style={styles.meta}>Turn: {item.turnover}</Text>
            )}
            {item.oi && (
              <Text style={styles.meta}>
                OI: {(item.oi / 1000).toFixed(1)}K
              </Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Market Search</Text>
        <Text style={styles.subtitle}>Find stocks, options & more</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#8b8b9e" />
        <TextInput
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Search TCS, RELIANCE, NIFTY..."
          placeholderTextColor="#8b8b9e"
          style={styles.searchInput}
          clearButtonMode="while-editing"
        />
        {searchText.length > 0 && (
          <TouchableOpacity onPress={() => setSearchText("")}>
            <Ionicons name="close-circle" size={18} color="#8b8b9e" />
          </TouchableOpacity>
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00d4aa" />
            <Text style={styles.loadingText}>Searching...</Text>
          </View>
        ) : results.length > 0 ? (
          <FlatList
            data={results}
            keyExtractor={(item) => item.instrument_token || item.tradingsymbol}
            renderItem={renderInstrumentCard}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        ) : searchText.length >= 2 ? (
          <View style={styles.emptyState}>
            <MaterialIcons name="search-off" size={50} color="#8b8b9e" />
            <Text style={styles.emptyText}>No instruments found</Text>
            <Text style={styles.emptySubtext}>Try a different search term</Text>
          </View>
        ) : (
          <View style={styles.initialState}>
            <MaterialIcons name="search" size={60} color="#e0e0e0" />
            <Text style={styles.initialText}>
              Search for stocks, futures, options
            </Text>
            <Text style={styles.initialSubtext}>
              Enter at least 2 characters
            </Text>
          </View>
        )}
      </View>

      {/* Info Bar */}
      <View style={styles.infoBar}>
        <Text style={styles.infoText}>
          {results.length} results • {activeTradeTab} • {activeMainTab}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: "#f8f9fa",
    borderBottomWidth: 1,
    borderBottomColor: "#e9ecef",
  },
  title: {
    color: "#212529",
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 4,
  },
  subtitle: {
    color: "#6c757d",
    fontSize: 14,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 15,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#dee2e6",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    color: "#212529",
    fontSize: 16,
  },
  tabsContainer: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#dee2e6",
    backgroundColor: "#ffffff",
  },
  activeTab: {
    backgroundColor: "#00d4aa",
    borderColor: "#00d4aa",
  },
  tabText: {
    color: "#6c757d",
    fontSize: 14,
    fontWeight: "500",
  },
  activeTabText: {
    color: "#ffffff",
    fontWeight: "600",
  },
  mainTabsContainer: {
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  mainTab: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginRight: 12,
    borderRadius: 8,
  },
  activeMainTab: {
    backgroundColor: "#00d4aa",
  },
  mainTabText: {
    color: "#6c757d",
    fontSize: 15,
    fontWeight: "500",
  },
  activeMainTabText: {
    color: "#ffffff",
    fontWeight: "600",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#6c757d",
    marginTop: 10,
    fontSize: 14,
  },
  listContent: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e9ecef",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  symbolContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  exchangeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 10,
  },
  exchangeText: {
    color: "#ffffff",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  symbol: {
    color: "#212529",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 2,
  },
  instrumentType: {
    color: "#6c757d",
    fontSize: 12,
  },
  priceContainer: {
    alignItems: "flex-end",
  },
  price: {
    color: "#212529",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  change: {
    fontSize: 12,
    fontWeight: "600",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  positive: {
    color: "#00d4aa",
    backgroundColor: "#e6faf5",
  },
  negative: {
    color: "#ff4444",
    backgroundColor: "#ffe6e6",
  },
  details: {
    borderTopWidth: 1,
    borderTopColor: "#f1f3f5",
    paddingTop: 12,
  },
  companyName: {
    color: "#495057",
    fontSize: 13,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  meta: {
    color: "#6c757d",
    fontSize: 11,
    marginRight: 12,
    backgroundColor: "#f8f9fa",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 80,
  },
  emptyText: {
    color: "#212529",
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    color: "#6c757d",
    fontSize: 14,
    textAlign: "center",
  },
  initialState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 60,
  },
  initialText: {
    color: "#212529",
    fontSize: 18,
    fontWeight: "600",
    marginTop: 20,
    marginBottom: 8,
  },
  initialSubtext: {
    color: "#6c757d",
    fontSize: 14,
  },
  infoBar: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#e9ecef",
    backgroundColor: "#f8f9fa",
  },
  infoText: {
    color: "#6c757d",
    fontSize: 12,
    textAlign: "center",
  },
});

export default TradesScreen;

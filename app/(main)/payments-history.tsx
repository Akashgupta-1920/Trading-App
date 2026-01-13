import { MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { walletAPI } from "../../src/services/walletApi";

const { width } = Dimensions.get("window");

type Transaction = {
  id: number;
  amount: number;
  status: "success" | "pending" | "failed";
  created_at: string;
  note?: string;
  type?: "deposit" | "withdrawal";
  payment_method?: string;
};

export default function PaymentsHistory() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState<
    "all" | "success" | "pending" | "failed"
  >("all");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const email = await AsyncStorage.getItem("user_email");
        if (!email) {
          setTransactions([]);
          return;
        }

        const data = await walletAPI.getTransactions(email);
        const processedData = (data || []).map(
          (item: Transaction, index: number) => ({
            ...item,
            type: item.amount > 0 ? "deposit" : "withdrawal",
            payment_method: ["UPI", "Net Banking", "Credit Card", "Wallet"][
              index % 4
            ],
          })
        );

        setTransactions(processedData);
      } catch (err) {
        console.error("History fetch failed:", err);
        setTransactions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const getFilteredTransactions = () => {
    if (selectedFilter === "all") return transactions;
    return transactions.filter((t) => t.status === selectedFilter);
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "success":
        return { color: "#00d4aa", bg: "#e6faf5", icon: "check-circle" };
      case "pending":
        return { color: "#ffaa00", bg: "#fff8e6", icon: "schedule" };
      case "failed":
        return { color: "#ff4444", bg: "#ffe6e6", icon: "error" };
      default:
        return { color: "#8b8b9e", bg: "#f5f5f5", icon: "help" };
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "deposit":
        return { icon: "arrow-downward", color: "#00d4aa" };
      case "withdrawal":
        return { icon: "arrow-upward", color: "#ff4444" };
      default:
        return { icon: "swap-horiz", color: "#8b8b9e" };
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderTransactionCard = ({ item }: { item: Transaction }) => {
    const statusConfig = getStatusConfig(item.status);
    const typeConfig = getTypeIcon(item.type || "deposit");
    const isDeposit = item.type === "deposit";

    return (
      <View style={styles.card}>
        <View style={styles.cardContent}>
          <View style={styles.cardLeft}>
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: statusConfig.bg },
              ]}
            >
              <MaterialIcons
                name={typeConfig.icon as any}
                size={20}
                color={typeConfig.color}
              />
            </View>
            <View style={styles.details}>
              <View style={styles.row}>
                <Text style={styles.amount}>
                  {isDeposit ? "+" : "-"}₹
                  {Math.abs(item.amount).toLocaleString("en-IN")}
                </Text>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: statusConfig.bg },
                  ]}
                >
                  <MaterialIcons
                    name={statusConfig.icon as any}
                    size={12}
                    color={statusConfig.color}
                  />
                  <Text
                    style={[styles.statusText, { color: statusConfig.color }]}
                  >
                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                  </Text>
                </View>
              </View>
              <Text style={styles.date}>
                {formatDate(item.created_at)} • {formatTime(item.created_at)}
              </Text>
              <Text style={styles.paymentMethod}>
                {item.payment_method || "Payment"} •{" "}
                {isDeposit ? "Deposit" : "Withdrawal"}
              </Text>
              {item.note && (
                <Text style={styles.note} numberOfLines={1}>
                  {item.note}
                </Text>
              )}
            </View>
          </View>
          <MaterialIcons name="chevron-right" size={20} color="#8b8b9e" />
        </View>
      </View>
    );
  };

  const renderStats = () => {
    const totalAmount = transactions
      .filter((t) => t.status === "success" && t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);

    return (
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{transactions.length}</Text>
          <Text style={styles.statLabel}>Total Transactions</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: "#00d4aa" }]}>
            ₹{totalAmount.toLocaleString("en-IN")}
          </Text>
          <Text style={styles.statLabel}>Total Added</Text>
        </View>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <MaterialIcons name="receipt" size={60} color="#e0e0e0" />
      <Text style={styles.emptyTitle}>No Transactions</Text>
      <Text style={styles.emptyText}>
        Your payment history will appear here
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Payment History</Text>
        <Text style={styles.subtitle}>All your fund transactions</Text>
      </View>

      {/* Stats */}
      {!loading && transactions.length > 0 && renderStats()}

      {/* Filters */}
      {/* {!loading && transactions.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterContainer}
        >
          {["all", "success", "pending", "failed"].map((filter) => {
            const isActive = selectedFilter === filter;
            const config = getStatusConfig(filter);

            return (
              <TouchableOpacity
                key={filter}
                onPress={() => setSelectedFilter(filter as any)}
                style={[
                  styles.filterButton,
                  isActive && {
                    borderColor: config.color,
                    backgroundColor: config.bg,
                  },
                ]}
              >
                <MaterialIcons
                  name={config.icon as any}
                  size={14}
                  color={isActive ? config.color : "#8b8b9e"}
                />
                <Text
                  style={[
                    styles.filterText,
                    isActive && { color: config.color, fontWeight: "600" },
                  ]}
                >
                  {filter === "all"
                    ? "All"
                    : filter.charAt(0).toUpperCase() + filter.slice(1)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )} */}

      {/* Content */}
      <View style={styles.content}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00d4aa" />
            <Text style={styles.loadingText}>Loading transactions...</Text>
          </View>
        ) : getFilteredTransactions().length === 0 ? (
          renderEmptyState()
        ) : (
          <FlatList
            data={getFilteredTransactions()}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderTransactionCard}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  header: {
    paddingTop: Platform.OS === "ios" ? 60 : 40,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: "#f8f9fa",
    borderBottomWidth: 1,
    borderBottomColor: "#e9ecef",
  },
  title: {
    color: "#212529",
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  subtitle: {
    color: "#6c757d",
    fontSize: 14,
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#f8f9fa",
    borderBottomWidth: 1,
    borderBottomColor: "#e9ecef",
  },
  statCard: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    color: "#212529",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 4,
  },
  statLabel: {
    color: "#6c757d",
    fontSize: 12,
  },
  filterContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e9ecef",
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#dee2e6",
    gap: 6,
  },
  filterText: {
    color: "#6c757d",
    fontSize: 13,
    fontWeight: "500",
  },
  content: {
    flex: 1,
  },
  listContent: {
    padding: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e9ecef",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  cardLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  details: {
    flex: 1,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  amount: {
    color: "#212529",
    fontSize: 18,
    fontWeight: "700",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600",
  },
  date: {
    color: "#6c757d",
    fontSize: 12,
    marginBottom: 2,
  },
  paymentMethod: {
    color: "#6c757d",
    fontSize: 12,
    marginBottom: 2,
  },
  note: {
    color: "#6c757d",
    fontSize: 12,
    fontStyle: "italic",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyTitle: {
    color: "#212529",
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    color: "#6c757d",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#6c757d",
    marginTop: 12,
    fontSize: 14,
  },
});

// app/add-funds/index.tsx
import { FontAwesome5, Ionicons, MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
import { walletAPI } from "../../src/services/walletApi";

type PaymentMethod = {
  id: string;
  name: string;
  icon: string;
  iconType: "ionicons" | "material" | "fontawesome";
  color: string;
  description: string;
};

type RecentTransaction = {
  id: string;
  method: string;
  amount: number;
  status: "success" | "pending" | "failed";
  date: string;
  time: string;
};

const paymentMethods: PaymentMethod[] = [
  {
    id: "upi",
    name: "UPI",
    icon: "phone-portrait",
    iconType: "ionicons",
    color: "#6FCF97",
    description: "Instant UPI Payment",
  },
  {
    id: "card",
    name: "Card",
    icon: "credit-card",
    iconType: "fontawesome",
    color: "#2F80ED",
    description: "Credit/Debit Card",
  },
  {
    id: "netbanking",
    name: "Net Banking",
    icon: "bank",
    iconType: "fontawesome",
    color: "#9B51E0",
    description: "All Indian Banks",
  },
  {
    id: "wallet",
    name: "Wallet",
    icon: "wallet",
    iconType: "ionicons",
    color: "#F2994A",
    description: "Paytm, PhonePe, etc.",
  },
  {
    id: "bank_transfer",
    name: "Bank Transfer",
    icon: "swap-horizontal",
    iconType: "ionicons",
    color: "#56CCF2",
    description: "NEFT/RTGS/IMPS",
  },
  {
    id: "crypto",
    name: "Crypto",
    icon: "bitcoin",
    iconType: "fontawesome",
    color: "#F2C94C",
    description: "Bitcoin, Ethereum",
  },
];

const recentTransactions: RecentTransaction[] = [
  {
    id: "1",
    method: "UPI",
    amount: 10000,
    status: "success",
    date: "24 Mar 2024",
    time: "14:30",
  },
  {
    id: "2",
    method: "Card",
    amount: 5000,
    status: "success",
    date: "23 Mar 2024",
    time: "11:15",
  },
  {
    id: "3",
    method: "Net Banking",
    amount: 25000,
    status: "success",
    date: "20 Mar 2024",
    time: "09:45",
  },
  {
    id: "4",
    method: "Wallet",
    amount: 3000,
    status: "pending",
    date: "Today",
    time: "08:20",
  },
  {
    id: "5",
    method: "Bank Transfer",
    amount: 15000,
    status: "failed",
    date: "18 Mar 2024",
    time: "16:50",
  },
];

export default function AddFundsScreen() {
  const [selectedMethod, setSelectedMethod] = useState<string>("upi");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [quickAmount, setQuickAmount] = useState<number>(1000);
  const [balance, setBalance] = useState<number | null>(null);
  const [loadingBalance, setLoadingBalance] = useState(true);

  const quickAmounts = [1000, 2000, 5000, 10000, 25000, 50000];

  useEffect(() => {
    const fetchWalletBalance = async () => {
      try {
        const email = await AsyncStorage.getItem("user_email");
        console.log("📧 Email from storage:", email);

        if (!email) {
          console.warn("No user email found");
          setBalance(0);
          return;
        }

        const data = await walletAPI.getBalance(email);
        console.log("💰 Wallet API response:", data);

        setBalance(data.balance ?? 0);
      } catch (error) {
        console.error("❌ Failed to fetch wallet balance:", error);
        setBalance(0);
      } finally {
        setLoadingBalance(false);
      }
    };

    fetchWalletBalance();
  }, []);

  useEffect(() => {
    // Fetch balance from API here
    // setBalance(fetchedBalance);
  }, []);

  const handlePayment = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid amount.");
      return;
    }

    const paymentAmount = parseFloat(amount) * 100; // Convert to paise

    // For demo purposes, we'll use test credentials
    // In production, use your actual Razorpay credentials from environment variables
    const options = {
      description: "Add funds to TradingDash Pro",
      image: "https://your-logo-url.com/logo.png",
      currency: "INR",
      key: "rzp_test_YOUR_KEY_HERE", // Replace with your Razorpay key
      amount: paymentAmount,
      name: "TradingDash Pro",
      prefill: {
        email: "user@example.com",
        contact: "9999999999",
        name: "Trader Pro",
      },
      theme: { color: "#00ffaa" },
    };

    try {
      setLoading(true);

      setTimeout(() => {
        Alert.alert(
          "Success (Demo)",
          `Payment of ₹${amount} successful! Funds added to your account.`,
          [
            {
              text: "OK",
              onPress: () => {
                setBalance((prev) => prev + parseFloat(amount));
                setAmount("");
                setLoading(false);
              },
            },
          ]
        );
      }, 1500);
    } catch (error: any) {
      setLoading(false);
      if (error.code === 2) {
        // Payment cancelled by user
        Alert.alert("Cancelled", "Payment was cancelled.");
      } else {
        Alert.alert("Error", "Payment failed. Please try again.");
        console.error("Payment error:", error);
      }
    }
  };

  const renderIcon = (
    icon: string,
    type: "ionicons" | "material" | "fontawesome",
    color: string
  ) => {
    const size = 24;

    switch (type) {
      case "ionicons":
        return <Ionicons name={icon as any} size={size} color={color} />;
      case "material":
        return <MaterialIcons name={icon as any} size={size} color={color} />;
      case "fontawesome":
        return <FontAwesome5 name={icon as any} size={size} color={color} />;
      default:
        return <Ionicons name="card" size={size} color={color} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "#10B981";
      case "pending":
        return "#F2994A";
      case "failed":
        return "#EB5757";
      default:
        return "#8b8b9e";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "success":
        return "Completed";
      case "pending":
        return "Processing";
      case "failed":
        return "Failed";
      default:
        return status;
    }
  };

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
            <LinearGradient
              colors={["#00ffaa", "#00d4ff"]}
              style={styles.headerIcon}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="add-circle" size={24} color="#0a0a15" />
            </LinearGradient>
            <View>
              <Text style={styles.headerTitle}>Add Funds</Text>
              <Text style={styles.headerSubtitle}>
                Deposit money to your trading wallet
              </Text>
            </View>
          </View>
          <TouchableOpacity style={styles.historyButton}>
            <Ionicons name="time-outline" size={20} color="#8b8b9e" />
            <Text style={styles.historyButtonText}>History</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <LinearGradient
            colors={["rgba(0, 255, 170, 0.1)", "rgba(0, 212, 255, 0.05)"]}
            style={styles.balanceGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <View style={styles.balanceHeader}>
              <View>
                <Text style={styles.balanceLabel}>Available Balance</Text>
                {loadingBalance ? (
                  <ActivityIndicator color="#00ffaa" />
                ) : (
                  <Text style={styles.balanceAmount}>
                    ₹{balance?.toLocaleString("en-IN")}
                  </Text>
                )}
              </View>
              <View style={styles.balanceTrend}>
                <Ionicons name="trending-up" size={20} color="#10B981" />
                <Text style={styles.trendText}>+12.5% this month</Text>
              </View>
            </View>
            <View style={styles.balanceFooter}>
              <View style={styles.balanceMetric}>
                <Text style={styles.metricLabel}>Today's Profit</Text>
                <Text style={styles.metricValue}>+₹4,250</Text>
              </View>
              <View style={styles.balanceMetric}>
                <Text style={styles.metricLabel}>Total Invested</Text>
                <Text style={styles.metricValue}>₹2,85,000</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Amount Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Amount</Text>
          <Text style={styles.sectionSubtitle}>
            Choose or enter custom amount
          </Text>

          {/* Quick Amounts */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.quickAmountsContainer}
            contentContainerStyle={styles.quickAmountsContent}
          >
            {quickAmounts.map((amt) => (
              <TouchableOpacity
                key={amt}
                style={[
                  styles.quickAmountButton,
                  quickAmount === amt && styles.quickAmountButtonActive,
                ]}
                onPress={() => {
                  setQuickAmount(amt);
                  setAmount(amt.toString());
                }}
              >
                <LinearGradient
                  colors={
                    quickAmount === amt
                      ? ["#00ffaa", "#00d4ff"]
                      : ["transparent", "transparent"]
                  }
                  style={styles.quickAmountGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text
                    style={[
                      styles.quickAmountText,
                      quickAmount === amt && styles.quickAmountTextActive,
                    ]}
                  >
                    ₹{amt.toLocaleString("en-IN")}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Custom Amount Input */}
          <View style={styles.customAmountContainer}>
            <Text style={styles.customAmountLabel}>Custom Amount</Text>
            <View style={styles.amountInputContainer}>
              <Text style={styles.currencySymbol}>₹</Text>
              <TextInput
                style={styles.amountInput}
                placeholder="Enter amount"
                placeholderTextColor="#8b8b9e60"
                keyboardType="numeric"
                value={amount}
                onChangeText={(text) => {
                  // Allow only numbers
                  const numericValue = text.replace(/[^0-9]/g, "");
                  if (
                    numericValue === "" ||
                    parseInt(numericValue) <= 1000000
                  ) {
                    setAmount(numericValue);
                    if (numericValue) {
                      setQuickAmount(parseInt(numericValue));
                    }
                  }
                }}
                maxLength={7}
              />
              <TouchableOpacity
                style={styles.clearButton}
                onPress={() => setAmount("")}
              >
                <Ionicons name="close-circle" size={20} color="#8b8b9e" />
              </TouchableOpacity>
            </View>
            <Text style={styles.amountHint}>
              Minimum: ₹500 • Maximum: ₹1,00,000 per transaction
            </Text>
          </View>
        </View>

        {/* Payment Methods */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          <Text style={styles.sectionSubtitle}>Choose how you want to pay</Text>

          <View style={styles.paymentMethodsGrid}>
            {paymentMethods.map((method) => (
              <TouchableOpacity
                key={method.id}
                style={[
                  styles.paymentMethodButton,
                  selectedMethod === method.id &&
                    styles.paymentMethodButtonActive,
                ]}
                onPress={() => setSelectedMethod(method.id)}
              >
                <View style={styles.paymentMethodIcon}>
                  {renderIcon(method.icon, method.iconType, method.color)}
                </View>
                <Text style={styles.paymentMethodName}>{method.name}</Text>
                <Text style={styles.paymentMethodDescription}>
                  {method.description}
                </Text>

                {selectedMethod === method.id && (
                  <View style={styles.selectedIndicator}>
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color="#00ffaa"
                    />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Payment Info */}
        <View style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <Ionicons name="information-circle" size={20} color="#00ffaa" />
            <Text style={styles.infoTitle}>Important Information</Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="checkmark-circle" size={16} color="#10B981" />
            <Text style={styles.infoText}>
              Instant deposits • No transaction fees
            </Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="checkmark-circle" size={16} color="#10B981" />
            <Text style={styles.infoText}>
              Secure SSL encryption • PCI DSS compliant
            </Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="checkmark-circle" size={16} color="#10B981" />
            <Text style={styles.infoText}>24/7 customer support available</Text>
          </View>
        </View>

        {/* Add Funds Button */}
        <TouchableOpacity
          style={styles.addFundsButton}
          onPress={handlePayment}
          disabled={loading || !amount || parseFloat(amount) < 500}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={["#00ffaa", "#00d4ff"]}
            style={[
              styles.addFundsGradient,
              (!amount || parseFloat(amount) < 500) &&
                styles.addFundsGradientDisabled,
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            {loading ? (
              <ActivityIndicator color="#0a0a15" size="small" />
            ) : (
              <>
                <Ionicons name="add-circle" size={20} color="#0a0a15" />
                <Text style={styles.addFundsText}>
                  Add ₹
                  {amount ? parseFloat(amount).toLocaleString("en-IN") : "0"}
                </Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <View style={styles.transactionsHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.transactionsList}>
            {recentTransactions.map((transaction) => (
              <View key={transaction.id} style={styles.transactionItem}>
                <View style={styles.transactionLeft}>
                  <View
                    style={[
                      styles.transactionIcon,
                      {
                        backgroundColor: `${getStatusColor(
                          transaction.status
                        )}20`,
                      },
                    ]}
                  >
                    <Ionicons
                      name={
                        transaction.status === "success"
                          ? "checkmark-circle"
                          : transaction.status === "pending"
                          ? "time"
                          : "close-circle"
                      }
                      size={20}
                      color={getStatusColor(transaction.status)}
                    />
                  </View>
                  <View>
                    <Text style={styles.transactionMethod}>
                      {transaction.method}
                    </Text>
                    <Text style={styles.transactionTime}>
                      {transaction.date} • {transaction.time}
                    </Text>
                  </View>
                </View>
                <View style={styles.transactionRight}>
                  <Text style={styles.transactionAmount}>
                    ₹{transaction.amount.toLocaleString("en-IN")}
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: `${getStatusColor(
                          transaction.status
                        )}20`,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusColor(transaction.status) },
                      ]}
                    >
                      {getStatusText(transaction.status)}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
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
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.05)",
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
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
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#8b8b9e",
    marginTop: 2,
  },
  historyButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    borderRadius: 20,
  },
  historyButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#8b8b9e",
    marginLeft: 6,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  balanceCard: {
    marginBottom: 24,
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
  balanceGradient: {
    padding: 20,
  },
  balanceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  balanceLabel: {
    fontSize: 12,
    color: "#8b8b9e",
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  balanceTrend: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(16, 185, 129, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  trendText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#10B981",
    marginLeft: 6,
  },
  balanceFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  balanceMetric: {
    alignItems: "center",
  },
  metricLabel: {
    fontSize: 10,
    color: "#8b8b9e",
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: "#8b8b9e",
    marginBottom: 16,
  },
  quickAmountsContainer: {
    marginBottom: 16,
  },
  quickAmountsContent: {
    paddingRight: 20,
  },
  quickAmountButton: {
    marginRight: 12,
    borderRadius: 12,
    overflow: "hidden",
    minWidth: 80,
  },
  quickAmountButtonActive: {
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
  quickAmountGradient: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 12,
  },
  quickAmountText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#8b8b9e",
  },
  quickAmountTextActive: {
    color: "#0a0a15",
  },
  customAmountContainer: {
    marginTop: 8,
  },
  customAmountLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#8b8b9e",
    marginBottom: 8,
  },
  amountInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "rgba(139, 139, 158, 0.2)",
  },
  currencySymbol: {
    fontSize: 20,
    fontWeight: "600",
    color: "#FFFFFF",
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "600",
  },
  clearButton: {
    padding: 4,
  },
  amountHint: {
    fontSize: 10,
    color: "#8b8b9e",
    textAlign: "center",
  },
  paymentMethodsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -6,
  },
  paymentMethodButton: {
    width: "50%",
    padding: 6,
  },
  paymentMethodButtonActive: {
    transform: [{ scale: 0.98 }],
  },
  paymentMethodIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
    borderWidth: 2,
    borderColor: "transparent",
  },
  paymentMethodName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 2,
    textAlign: "center",
  },
  paymentMethodDescription: {
    fontSize: 10,
    color: "#8b8b9e",
    textAlign: "center",
  },
  selectedIndicator: {
    position: "absolute",
    top: 12,
    right: 12,
  },
  infoCard: {
    backgroundColor: "rgba(15, 15, 31, 0.5)",
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "rgba(0, 255, 170, 0.1)",
  },
  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
    marginLeft: 8,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  infoText: {
    fontSize: 12,
    color: "#8b8b9e",
    marginLeft: 8,
    flex: 1,
  },
  addFundsButton: {
    marginBottom: 24,
    borderRadius: 16,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#00ffaa",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  addFundsGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
  },
  addFundsGradientDisabled: {
    opacity: 0.5,
  },
  addFundsText: {
    color: "#0a0a15",
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 12,
  },
  transactionsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  viewAllText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#00ffaa",
  },
  transactionsList: {
    backgroundColor: "rgba(15, 15, 31, 0.5)",
    borderRadius: 12,
    overflow: "hidden",
  },
  transactionItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(139, 139, 158, 0.1)",
  },
  transactionLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  transactionMethod: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 2,
  },
  transactionTime: {
    fontSize: 10,
    color: "#8b8b9e",
  },
  transactionRight: {
    alignItems: "flex-end",
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
  },
});

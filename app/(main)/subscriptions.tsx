import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Animated,
  Dimensions,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

export default function SubscriptionHistory() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [scrollY] = useState(new Animated.Value(0));

  const filters = [
    { id: "all", label: "All" },
    { id: "active", label: "Active" },
    { id: "expired", label: "Expired" },
    { id: "cancelled", label: "Cancelled" },
  ];

  const subscriptions = [
    {
      id: "1",
      plan: "QuantX Pro",
      amount: 2999,
      status: "active",
      period: "monthly",
      startDate: "2024-11-15",
      endDate: "2026-01-15",
      nextBilling: "Jan 15, 2026",
      paymentMethod: "Visa ****4242",
      features: ["Real-time signals", "Advanced analytics", "Mobile access"],
      gradient: ["#00ffaa", "#00d4ff"],
    },
    {
      id: "2",
      plan: "QuantX Basic",
      amount: 999,
      status: "expired",
      period: "monthly",
      startDate: "2024-08-01",
      endDate: "2024-11-15",
      reason: "Upgraded to Pro",
      features: ["Basic signals", "Email support"],
      gradient: ["#3B82F6", "#1D4ED8"],
    },
    {
      id: "3",
      plan: "QuantX Enterprise",
      amount: 8999,
      status: "cancelled",
      period: "yearly",
      startDate: "2024-05-10",
      endDate: "2024-08-01",
      reason: "Business needs changed",
      features: ["Custom AI", "API access", "Dedicated support"],
      gradient: ["#8B5CF6", "#7C3AED"],
    },
    {
      id: "4",
      plan: "QuantX Pro",
      amount: 2999,
      status: "expired",
      period: "monthly",
      startDate: "2024-02-20",
      endDate: "2024-05-10",
      reason: "Payment failed",
      features: ["Advanced analytics", "Mobile access"],
      gradient: ["#00ffaa", "#00d4ff"],
    },
    {
      id: "5",
      plan: "QuantX Basic",
      amount: 999,
      status: "expired",
      period: "monthly",
      startDate: "2023-12-01",
      endDate: "2024-02-20",
      reason: "Trial ended",
      features: ["Basic features"],
      gradient: ["#3B82F6", "#1D4ED8"],
    },
  ];

  const filteredSubscriptions = subscriptions.filter((sub) =>
    activeFilter === "all" ? true : sub.status === activeFilter
  );

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "#10B981";
      case "expired":
        return "#8b8b9e";
      case "cancelled":
        return "#EF4444";
      default:
        return "#8b8b9e";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "active":
        return "checkmark-circle";
      case "expired":
        return "time-outline";
      case "cancelled":
        return "close-circle";
      default:
        return "ellipse-outline";
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const headerHeight = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [180, 120],
    extrapolate: "clamp",
  });

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 80],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a15" />

      <Animated.View style={[styles.header, { height: headerHeight }]}>
        <LinearGradient
          colors={["rgba(0, 255, 170, 0.15)", "rgba(0, 212, 255, 0.05)"]}
          style={styles.headerBackground}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        <Animated.View
          style={[styles.headerContent, { opacity: headerOpacity }]}
        >
          <Text style={styles.title}>Subscription History</Text>
          <Text style={styles.subtitle}>
            Track all your subscription activities
          </Text>
        </Animated.View>
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        <View style={styles.content}>
          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{subscriptions.length}</Text>
              <Text style={styles.statLabel}>Total Subscriptions</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {subscriptions.filter((s) => s.status === "active").length}
              </Text>
              <Text style={styles.statLabel}>Active</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {subscriptions.filter((s) => s.status !== "active").length}
              </Text>
              <Text style={styles.statLabel}>Past</Text>
            </View>
          </View>

          {/* Filter Tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterContainer}
            contentContainerStyle={styles.filterScroll}
          >
            {filters.map((filter) => (
              <TouchableOpacity
                key={filter.id}
                style={[
                  styles.filterTab,
                  activeFilter === filter.id && styles.activeFilterTab,
                ]}
                onPress={() => setActiveFilter(filter.id)}
              >
                <Text
                  style={[
                    styles.filterText,
                    activeFilter === filter.id && styles.activeFilterText,
                  ]}
                >
                  {filter.label}
                </Text>
                {activeFilter === filter.id && (
                  <View style={styles.filterIndicator} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Subscriptions List */}
          <View style={styles.listContainer}>
            {filteredSubscriptions.map((subscription) => (
              <View key={subscription.id} style={styles.subscriptionCard}>
                <LinearGradient
                  colors={subscription.gradient}
                  style={styles.cardGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <View style={styles.cardHeader}>
                    <View style={styles.planInfo}>
                      <Text style={styles.planName}>{subscription.plan}</Text>
                      <View style={styles.statusContainer}>
                        <Ionicons
                          name={getStatusIcon(subscription.status)}
                          size={14}
                          color={getStatusColor(subscription.status)}
                        />
                        <Text
                          style={[
                            styles.statusText,
                            { color: getStatusColor(subscription.status) },
                          ]}
                        >
                          {subscription.status.charAt(0).toUpperCase() +
                            subscription.status.slice(1)}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.amountContainer}>
                      <Text style={styles.amount}>₹{subscription.amount}</Text>
                      <Text style={styles.period}>/{subscription.period}</Text>
                    </View>
                  </View>
                </LinearGradient>

                <View style={styles.cardContent}>
                  <View style={styles.datesRow}>
                    <View style={styles.dateItem}>
                      <Text style={styles.dateLabel}>Started</Text>
                      <Text style={styles.dateValue}>
                        {formatDate(subscription.startDate)}
                      </Text>
                    </View>
                    <View style={styles.dateItem}>
                      <Text style={styles.dateLabel}>
                        {subscription.status === "active" ? "Renews" : "Ended"}
                      </Text>
                      <Text style={styles.dateValue}>
                        {formatDate(subscription.endDate)}
                      </Text>
                    </View>
                  </View>

                  {subscription.nextBilling && (
                    <View style={styles.nextBilling}>
                      <Ionicons
                        name="calendar-outline"
                        size={14}
                        color="#8b8b9e"
                      />
                      <Text style={styles.nextBillingText}>
                        Next billing: {subscription.nextBilling}
                      </Text>
                    </View>
                  )}

                  {subscription.paymentMethod && (
                    <View style={styles.paymentRow}>
                      <Ionicons name="card-outline" size={14} color="#8b8b9e" />
                      <Text style={styles.paymentText}>
                        {subscription.paymentMethod}
                      </Text>
                    </View>
                  )}

                  {subscription.reason && (
                    <View style={styles.reasonRow}>
                      <Ionicons
                        name="information-circle-outline"
                        size={14}
                        color="#8b8b9e"
                      />
                      <Text style={styles.reasonText}>
                        {subscription.reason}
                      </Text>
                    </View>
                  )}

                  <View style={styles.featuresContainer}>
                    <Text style={styles.featuresTitle}>Features:</Text>
                    <View style={styles.featuresList}>
                      {subscription.features.map((feature, index) => (
                        <View key={index} style={styles.featureTag}>
                          <Text style={styles.featureTagText}>{feature}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>

                <View style={styles.cardActions}>
                  <TouchableOpacity style={styles.actionButton}>
                    <Text style={styles.actionButtonText}>View Invoice</Text>
                  </TouchableOpacity>
                  {subscription.status === "active" && (
                    <TouchableOpacity style={styles.manageButton}>
                      <Text style={styles.manageButtonText}>Manage</Text>
                    </TouchableOpacity>
                  )}
                  {subscription.status === "expired" && (
                    <TouchableOpacity style={styles.renewButton}>
                      <Text style={styles.renewButtonText}>Renew</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}

            {filteredSubscriptions.length === 0 && (
              <View style={styles.emptyState}>
                <View style={styles.emptyIcon}>
                  <Ionicons name="receipt-outline" size={48} color="#8b8b9e" />
                </View>
                <Text style={styles.emptyTitle}>No subscriptions found</Text>
                <Text style={styles.emptyText}>
                  No {activeFilter !== "all" ? activeFilter : ""} subscriptions
                  in your history
                </Text>
              </View>
            )}
          </View>

          {/* Summary */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Total Spent</Text>
            <View style={styles.summaryAmount}>
              <Text style={styles.summaryTotal}>
                ₹{subscriptions.reduce((sum, sub) => sum + sub.amount, 0)}
              </Text>
              <Text style={styles.summaryNote}>
                Across {subscriptions.length} subscriptions
              </Text>
            </View>
            <View style={styles.summaryBreakdown}>
              <View style={styles.breakdownItem}>
                <Text style={styles.breakdownLabel}>Active Subscriptions</Text>
                <Text style={styles.breakdownValue}>
                  ₹
                  {subscriptions
                    .filter((s) => s.status === "active")
                    .reduce((sum, sub) => sum + sub.amount, 0)}
                  /month
                </Text>
              </View>
              <View style={styles.breakdownItem}>
                <Text style={styles.breakdownLabel}>Lifetime Value</Text>
                <Text style={styles.breakdownValue}>
                  ₹
                  {subscriptions.reduce((sum, sub) => sum + sub.amount * 12, 0)}
                </Text>
              </View>
            </View>
          </View>

          {/* Export Section */}
          <View style={styles.exportSection}>
            <TouchableOpacity style={styles.exportButton}>
              <Ionicons name="download-outline" size={20} color="#FFFFFF" />
              <Text style={styles.exportButtonText}>Export History (CSV)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.invoiceButton}>
              <Ionicons
                name="document-text-outline"
                size={20}
                color="#00ffaa"
              />
              <Text style={styles.invoiceButtonText}>View All Invoices</Text>
            </TouchableOpacity>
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
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1,
    overflow: "hidden",
  },
  headerBackground: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  headerContent: {
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: "rgba(139, 139, 158, 0.8)",
    marginTop: 4,
  },
  content: {
    paddingTop: 180,
    paddingBottom: 40,
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: "rgba(15, 15, 31, 0.8)",
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 4,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#8b8b9e",
  },
  filterContainer: {
    marginBottom: 24,
  },
  filterScroll: {
    paddingHorizontal: 20,
  },
  filterTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginRight: 12,
    borderRadius: 20,
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    position: "relative",
  },
  activeFilterTab: {
    backgroundColor: "rgba(0, 255, 170, 0.2)",
  },
  filterText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#8b8b9e",
  },
  activeFilterText: {
    color: "#00ffaa",
  },
  filterIndicator: {
    position: "absolute",
    bottom: -4,
    left: "50%",
    marginLeft: -4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#00ffaa",
  },
  listContainer: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  subscriptionCard: {
    backgroundColor: "rgba(15, 15, 31, 0.95)",
    borderRadius: 20,
    marginBottom: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.05)",
  },
  cardGradient: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  planInfo: {
    flex: 1,
  },
  planName: {
    fontSize: 18,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 4,
  },
  amountContainer: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  amount: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  period: {
    fontSize: 12,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.8)",
    marginLeft: 2,
  },
  cardContent: {
    padding: 16,
  },
  datesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  dateItem: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 11,
    color: "#8b8b9e",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  dateValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  nextBilling: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 255, 170, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  nextBillingText: {
    fontSize: 12,
    color: "#00ffaa",
    fontWeight: "600",
    marginLeft: 8,
  },
  paymentRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  paymentText: {
    fontSize: 12,
    color: "#8b8b9e",
    marginLeft: 8,
  },
  reasonRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  reasonText: {
    fontSize: 12,
    color: "#EF4444",
    marginLeft: 8,
    flex: 1,
  },
  featuresContainer: {
    marginTop: 8,
  },
  featuresTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  featuresList: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  featureTag: {
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  featureTagText: {
    fontSize: 11,
    color: "#8b8b9e",
  },
  cardActions: {
    flexDirection: "row",
    padding: 16,
    paddingTop: 0,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.05)",
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    borderRadius: 12,
    marginRight: 8,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#8b8b9e",
  },
  manageButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: "rgba(0, 255, 170, 0.2)",
    borderRadius: 12,
  },
  manageButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#00ffaa",
  },
  renewButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: "rgba(59, 130, 246, 0.2)",
    borderRadius: 12,
  },
  renewButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#3B82F6",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "#8b8b9e",
    textAlign: "center",
  },
  summaryCard: {
    backgroundColor: "rgba(15, 15, 31, 0.95)",
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "rgba(0, 255, 170, 0.1)",
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#8b8b9e",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 12,
  },
  summaryAmount: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 20,
  },
  summaryTotal: {
    fontSize: 40,
    fontWeight: "800",
    color: "#FFFFFF",
    marginRight: 12,
  },
  summaryNote: {
    fontSize: 12,
    color: "#8b8b9e",
  },
  summaryBreakdown: {
    flexDirection: "row",
  },
  breakdownItem: {
    flex: 1,
  },
  breakdownLabel: {
    fontSize: 12,
    color: "#8b8b9e",
    marginBottom: 4,
  },
  breakdownValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  exportSection: {
    paddingHorizontal: 20,
    flexDirection: "row",
  },
  exportButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    paddingVertical: 16,
    borderRadius: 16,
    marginRight: 12,
  },
  exportButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
    marginLeft: 8,
  },
  invoiceButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 255, 170, 0.1)",
    paddingVertical: 16,
    borderRadius: 16,
  },
  invoiceButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#00ffaa",
    marginLeft: 8,
  },
});

import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Dimensions,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

export default function Subscriptions() {
  const [isAutoRenew, setIsAutoRenew] = useState(true);
  const [activePlan, setActivePlan] = useState("pro");
  const [billingCycle, setBillingCycle] = useState("monthly");

  const plans = [
    {
      id: "basic",
      name: "QuantX Basic",
      price: 999,
      period: "month",
      features: [
        "Basic trading signals",
        "3 AI indicators",
        "Email support",
        "24-hour delay on premium signals",
        "Basic portfolio tracking",
      ],
      gradient: ["#3B82F6", "#1D4ED8"],
      icon: "rocket-outline",
    },
    {
      id: "pro",
      name: "QuantX Pro",
      price: 2999,
      period: "month",
      features: [
        "All Basic features",
        "Real-time trading signals",
        "10+ AI indicators",
        "Priority support",
        "Advanced analytics",
        "Risk management tools",
        "Mobile app access",
      ],
      gradient: ["#00ffaa", "#00d4ff"],
      icon: "flash",
      popular: true,
    },
    {
      id: "enterprise",
      name: "QuantX Enterprise",
      price: 8999,
      period: "month",
      features: [
        "All Pro features",
        "Custom AI models",
        "API access",
        "Dedicated account manager",
        "White-label solutions",
        "Team management",
        "24/7 phone support",
      ],
      gradient: ["#8B5CF6", "#7C3AED"],
      icon: "diamond",
    },
  ];

  const currentPlan = plans.find((plan) => plan.id === activePlan);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a15" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Subscriptions</Text>
            <Text style={styles.subtitle}>
              Manage your active plans & billing
            </Text>
          </View>
          <TouchableOpacity style={styles.headerButton}>
            <Ionicons name="help-circle-outline" size={24} color="#8b8b9e" />
          </TouchableOpacity>
        </View>

        {/* Current Plan */}
        <View style={styles.currentPlanSection}>
          <Text style={styles.sectionTitle}>Current Plan</Text>
          {currentPlan && (
            <LinearGradient
              colors={currentPlan.gradient}
              style={styles.currentPlanCard}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <View style={styles.planHeader}>
                <View style={styles.planIcon}>
                  <Ionicons name={currentPlan.icon} size={24} color="#FFFFFF" />
                </View>
                <View style={styles.planInfo}>
                  <Text style={styles.planName}>{currentPlan.name}</Text>
                  <Text style={styles.planStatus}>
                    Active • Renews on Jan 15, 2026
                  </Text>
                </View>
              </View>

              <View style={styles.planPriceRow}>
                <Text style={styles.planPrice}>
                  ₹{currentPlan.price}
                  <Text style={styles.planPeriod}>/{currentPlan.period}</Text>
                </Text>
                {currentPlan.popular && (
                  <View style={styles.popularBadge}>
                    <Text style={styles.popularText}>MOST POPULAR</Text>
                  </View>
                )}
              </View>

              <View style={styles.featuresGrid}>
                {currentPlan.features.slice(0, 3).map((feature, index) => (
                  <View key={index} style={styles.featureItem}>
                    <Ionicons
                      name="checkmark-circle"
                      size={16}
                      color="#00ffaa"
                    />
                    <Text style={styles.featureText}>{feature}</Text>
                  </View>
                ))}
              </View>

              <TouchableOpacity style={styles.manageButton}>
                <Text style={styles.manageButtonText}>Manage Plan</Text>
                <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>
          )}
        </View>

        {/* Billing Cycle */}
        <View style={styles.billingSection}>
          <Text style={styles.sectionTitle}>Billing Cycle</Text>
          <View style={styles.billingToggle}>
            <TouchableOpacity
              style={[
                styles.billingOption,
                billingCycle === "monthly" && styles.billingOptionActive,
              ]}
              onPress={() => setBillingCycle("monthly")}
            >
              <Text
                style={[
                  styles.billingOptionText,
                  billingCycle === "monthly" && styles.billingOptionTextActive,
                ]}
              >
                Monthly
              </Text>
              {billingCycle === "monthly" && <View style={styles.activeDot} />}
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.billingOption,
                billingCycle === "yearly" && styles.billingOptionActive,
              ]}
              onPress={() => setBillingCycle("yearly")}
            >
              <Text
                style={[
                  styles.billingOptionText,
                  billingCycle === "yearly" && styles.billingOptionTextActive,
                ]}
              >
                Yearly
              </Text>
              <View style={styles.saveBadge}>
                <Text style={styles.saveText}>Save 20%</Text>
              </View>
              {billingCycle === "yearly" && <View style={styles.activeDot} />}
            </TouchableOpacity>
          </View>
        </View>

        {/* Auto Renew */}
        <View style={styles.autoRenewSection}>
          <View style={styles.autoRenewHeader}>
            <View>
              <Text style={styles.autoRenewTitle}>Auto Renew</Text>
              <Text style={styles.autoRenewSubtitle}>
                Automatically renew your subscription
              </Text>
            </View>
            <Switch
              value={isAutoRenew}
              onValueChange={setIsAutoRenew}
              trackColor={{ false: "#1f2937", true: "#10B981" }}
              thumbColor="#FFFFFF"
            />
          </View>
          <Text style={styles.autoRenewNote}>
            Turn off auto-renew if you don't want to continue your subscription
            after the current billing period ends.
          </Text>
        </View>

        {/* Available Plans */}
        <View style={styles.plansSection}>
          <Text style={styles.sectionTitle}>Available Plans</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.plansScroll}
          >
            {plans.map((plan) => (
              <TouchableOpacity
                key={plan.id}
                style={[
                  styles.planCard,
                  activePlan === plan.id && styles.activePlanCard,
                ]}
                onPress={() => setActivePlan(plan.id)}
              >
                {plan.popular && (
                  <View style={styles.cardPopularBadge}>
                    <Text style={styles.cardPopularText}>POPULAR</Text>
                  </View>
                )}

                <LinearGradient
                  colors={plan.gradient}
                  style={styles.planCardGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <View style={styles.planCardHeader}>
                    <View style={styles.planCardIcon}>
                      <Ionicons name={plan.icon} size={20} color="#FFFFFF" />
                    </View>
                    <Text style={styles.planCardName}>
                      {plan.name.split(" ")[1]}
                    </Text>
                  </View>

                  <View style={styles.planCardPrice}>
                    <Text style={styles.planCardPriceValue}>₹{plan.price}</Text>
                    <Text style={styles.planCardPeriod}>/{plan.period}</Text>
                  </View>
                </LinearGradient>

                <View style={styles.planFeatures}>
                  {plan.features.slice(0, 3).map((feature, index) => (
                    <View key={index} style={styles.planFeatureItem}>
                      <Ionicons name="checkmark" size={14} color="#10B981" />
                      <Text style={styles.planFeatureText} numberOfLines={1}>
                        {feature}
                      </Text>
                    </View>
                  ))}
                  {plan.features.length > 3 && (
                    <Text style={styles.moreFeatures}>
                      +{plan.features.length - 3} more features
                    </Text>
                  )}
                </View>

                <TouchableOpacity
                  style={[
                    styles.selectButton,
                    activePlan === plan.id && styles.selectedButton,
                  ]}
                  onPress={() => setActivePlan(plan.id)}
                >
                  <Text
                    style={[
                      styles.selectButtonText,
                      activePlan === plan.id && styles.selectedButtonText,
                    ]}
                  >
                    {activePlan === plan.id ? "Current Plan" : "Select Plan"}
                  </Text>
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Payment Methods */}
        <View style={styles.paymentSection}>
          <View style={styles.paymentHeader}>
            <Text style={styles.sectionTitle}>Payment Methods</Text>
            <TouchableOpacity style={styles.addButton}>
              <Ionicons name="add-circle" size={20} color="#00ffaa" />
              <Text style={styles.addButtonText}>Add New</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.paymentMethod}>
            <View style={styles.paymentMethodIcon}>
              <FontAwesome5 name="cc-visa" size={24} color="#1A1F71" />
            </View>
            <View style={styles.paymentMethodInfo}>
              <Text style={styles.paymentMethodName}>Visa ending in 4242</Text>
              <Text style={styles.paymentMethodExpiry}>Expires 12/26</Text>
            </View>
            <Ionicons name="checkmark-circle" size={24} color="#00ffaa" />
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsSection}>
          <TouchableOpacity style={styles.upgradeButton}>
            <LinearGradient
              colors={["#00ffaa", "#00d4ff"]}
              style={styles.upgradeGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Ionicons name="arrow-up" size={20} color="#0a0a15" />
              <Text style={styles.upgradeButtonText}>Upgrade Plan</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelButton}>
            <Text style={styles.cancelButtonText}>Cancel Subscription</Text>
          </TouchableOpacity>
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: "#8b8b9e",
    marginTop: 4,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  currentPlanSection: {
    paddingHorizontal: 20,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 16,
  },
  currentPlanCard: {
    borderRadius: 20,
    padding: 20,
    elevation: 8,
    shadowColor: "#00ffaa",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  planHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  planIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  planInfo: {
    flex: 1,
  },
  planName: {
    fontSize: 20,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 2,
  },
  planStatus: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.8)",
  },
  planPriceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  planPrice: {
    fontSize: 40,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  planPeriod: {
    fontSize: 16,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.8)",
  },
  popularBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  popularText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  featuresGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 24,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    width: "50%",
    marginBottom: 12,
  },
  featureText: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.9)",
    marginLeft: 8,
    flex: 1,
  },
  manageButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingVertical: 14,
    borderRadius: 12,
  },
  manageButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    marginRight: 8,
  },
  billingSection: {
    paddingHorizontal: 20,
    marginTop: 30,
  },
  billingToggle: {
    flexDirection: "row",
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    borderRadius: 12,
    padding: 4,
  },
  billingOption: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 8,
    position: "relative",
  },
  billingOptionActive: {
    backgroundColor: "rgba(0, 255, 170, 0.2)",
  },
  billingOptionText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#8b8b9e",
  },
  billingOptionTextActive: {
    color: "#00ffaa",
  },
  activeDot: {
    position: "absolute",
    bottom: -8,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#00ffaa",
  },
  saveBadge: {
    position: "absolute",
    top: -8,
    backgroundColor: "#EF4444",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  saveText: {
    fontSize: 8,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  autoRenewSection: {
    paddingHorizontal: 20,
    marginTop: 30,
    backgroundColor: "rgba(15, 15, 31, 0.8)",
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 16,
  },
  autoRenewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  autoRenewTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  autoRenewSubtitle: {
    fontSize: 12,
    color: "#8b8b9e",
    marginTop: 2,
  },
  autoRenewNote: {
    fontSize: 12,
    color: "#8b8b9e",
    lineHeight: 18,
  },
  plansSection: {
    marginTop: 30,
    paddingHorizontal: 20,
  },
  plansScroll: {
    paddingRight: 20,
  },
  planCard: {
    width: width * 0.6,
    backgroundColor: "rgba(15, 15, 31, 0.95)",
    borderRadius: 20,
    padding: 16,
    marginRight: 16,
    borderWidth: 2,
    borderColor: "transparent",
  },
  activePlanCard: {
    borderColor: "#00ffaa",
    backgroundColor: "rgba(0, 255, 170, 0.05)",
  },
  cardPopularBadge: {
    position: "absolute",
    top: -8,
    left: 16,
    backgroundColor: "#00ffaa",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 1,
  },
  cardPopularText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#0a0a15",
    letterSpacing: 0.5,
  },
  planCardGradient: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  planCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  planCardIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  planCardName: {
    fontSize: 16,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  planCardPrice: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  planCardPriceValue: {
    fontSize: 32,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  planCardPeriod: {
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.8)",
    marginLeft: 4,
  },
  planFeatures: {
    marginBottom: 16,
  },
  planFeatureItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  planFeatureText: {
    fontSize: 12,
    color: "#8b8b9e",
    marginLeft: 8,
    flex: 1,
  },
  moreFeatures: {
    fontSize: 11,
    color: "rgba(0, 255, 170, 0.8)",
    marginTop: 4,
  },
  selectButton: {
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    alignItems: "center",
  },
  selectedButton: {
    backgroundColor: "rgba(0, 255, 170, 0.2)",
  },
  selectButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#8b8b9e",
  },
  selectedButtonText: {
    color: "#00ffaa",
  },
  paymentSection: {
    paddingHorizontal: 20,
    marginTop: 30,
  },
  paymentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#00ffaa",
    marginLeft: 4,
  },
  paymentMethod: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(15, 15, 31, 0.8)",
    padding: 16,
    borderRadius: 16,
  },
  paymentMethodIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  paymentMethodInfo: {
    flex: 1,
  },
  paymentMethodName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 2,
  },
  paymentMethodExpiry: {
    fontSize: 12,
    color: "#8b8b9e",
  },
  actionsSection: {
    paddingHorizontal: 20,
    marginTop: 30,
    marginBottom: 40,
  },
  upgradeButton: {
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 16,
    elevation: 8,
    shadowColor: "#00ffaa",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  upgradeGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
  },
  upgradeButtonText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0a0a15",
    marginLeft: 8,
  },
  cancelButton: {
    paddingVertical: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.3)",
    borderRadius: 16,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#EF4444",
  },
});

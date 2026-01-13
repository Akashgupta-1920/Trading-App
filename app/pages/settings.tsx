// app/settings/index.tsx
import { FontAwesome5, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type SettingsSection = {
  title: string;
  icon: string;
  iconType: "ionicons" | "material" | "fontawesome";
  items: SettingItem[];
};

type SettingItem = {
  id: string;
  title: string;
  subtitle?: string;
  type: "toggle" | "select" | "input" | "action" | "info" | "link";
  value?: any;
  options?: string[];
};

export default function SettingsScreen() {
  const [settings, setSettings] = useState({
    // Account
    twoFactorAuth: true,
    biometricLogin: true,
    autoLogout: true,
    sessionTimeout: 30,

    // Trading
    defaultOrderSize: 1000,
    maxRiskPerTrade: 2,
    stopLossEnabled: true,
    takeProfitEnabled: true,
    trailingStop: false,

    // Notifications
    priceAlerts: true,
    tradeExecuted: true,
    marginWarning: true,
    newsletter: false,

    // Appearance
    darkMode: true,
    chartStyle: "candlestick",
    fontSize: "medium",

    // Privacy
    dataSharing: false,
    analytics: true,
    saveTradeHistory: true,

    // Developer
    apiAccess: false,
    webhookEnabled: false,
  });

  const [activeSection, setActiveSection] = useState("account");

  const sections: { [key: string]: SettingsSection } = {
    account: {
      title: "Account",
      icon: "person-circle",
      iconType: "ionicons",
      items: [
        {
          id: "profile",
          title: "Profile Information",
          subtitle: "Update your personal details",
          type: "action",
        },
        {
          id: "email",
          title: "Email Address",
          subtitle: "john.trader@example.com",
          type: "info",
        },
        {
          id: "twoFactor",
          title: "Two-Factor Authentication",
          subtitle: "Add an extra layer of security",
          type: "toggle",
          value: settings.twoFactorAuth,
        },
        {
          id: "biometric",
          title: "Biometric Login",
          subtitle: "Use Face ID or Touch ID",
          type: "toggle",
          value: settings.biometricLogin,
        },
        {
          id: "autoLogout",
          title: "Auto Logout",
          subtitle: "Log out after 30 minutes of inactivity",
          type: "toggle",
          value: settings.autoLogout,
        },
        {
          id: "changePassword",
          title: "Change Password",
          subtitle: "Update your account password",
          type: "action",
        },
        {
          id: "deleteAccount",
          title: "Delete Account",
          subtitle: "Permanently delete your account",
          type: "action",
        },
      ],
    },
    trading: {
      title: "Trading",
      icon: "trending-up",
      iconType: "ionicons",
      items: [
        {
          id: "defaultSize",
          title: "Default Order Size",
          subtitle: "Default amount for quick trades",
          type: "input",
          value: settings.defaultOrderSize.toString(),
        },
        {
          id: "maxRisk",
          title: "Max Risk Per Trade",
          subtitle: "Maximum percentage risk per trade",
          type: "input",
          value: settings.maxRiskPerTrade.toString(),
        },
        {
          id: "stopLoss",
          title: "Stop Loss",
          subtitle: "Automatically set stop loss",
          type: "toggle",
          value: settings.stopLossEnabled,
        },
        {
          id: "takeProfit",
          title: "Take Profit",
          subtitle: "Automatically set take profit",
          type: "toggle",
          value: settings.takeProfitEnabled,
        },
        {
          id: "trailingStop",
          title: "Trailing Stop",
          subtitle: "Enable trailing stop loss",
          type: "toggle",
          value: settings.trailingStop,
        },
        {
          id: "orderConfirmation",
          title: "Order Confirmation",
          subtitle: "Require confirmation for trades",
          type: "toggle",
          value: true,
        },
        {
          id: "tradingHours",
          title: "Trading Hours",
          subtitle: "Set preferred trading hours",
          type: "action",
        },
      ],
    },
    notifications: {
      title: "Notifications",
      icon: "notifications",
      iconType: "ionicons",
      items: [
        {
          id: "priceAlerts",
          title: "Price Alerts",
          subtitle: "Get notified when price targets hit",
          type: "toggle",
          value: settings.priceAlerts,
        },
        {
          id: "tradeExecuted",
          title: "Trade Executed",
          subtitle: "Notifications for executed trades",
          type: "toggle",
          value: settings.tradeExecuted,
        },
        {
          id: "marginWarning",
          title: "Margin Warnings",
          subtitle: "Alerts for margin levels",
          type: "toggle",
          value: settings.marginWarning,
        },
        {
          id: "depositWithdraw",
          title: "Deposit & Withdrawal",
          subtitle: "Notifications for account transactions",
          type: "toggle",
          value: true,
        },
        {
          id: "newsletter",
          title: "Newsletter",
          subtitle: "Receive market insights and updates",
          type: "toggle",
          value: settings.newsletter,
        },
        {
          id: "pushNotifications",
          title: "Push Notifications",
          subtitle: "Enable push notifications",
          type: "toggle",
          value: true,
        },
        {
          id: "soundAlerts",
          title: "Sound Alerts",
          subtitle: "Play sounds for important events",
          type: "toggle",
          value: true,
        },
      ],
    },
    appearance: {
      title: "Appearance",
      icon: "color-palette",
      iconType: "ionicons",
      items: [
        {
          id: "theme",
          title: "Theme",
          subtitle: "Dark / Light / Auto",
          type: "select",
          value: "Dark",
          options: ["Dark", "Light", "Auto"],
        },
        {
          id: "chartStyle",
          title: "Chart Style",
          subtitle: "Choose your preferred chart type",
          type: "select",
          value: settings.chartStyle,
          options: ["Candlestick", "Line", "Heikin-Ashi", "Renko"],
        },
        {
          id: "fontSize",
          title: "Font Size",
          subtitle: "Adjust text size",
          type: "select",
          value: settings.fontSize,
          options: ["Small", "Medium", "Large", "Extra Large"],
        },
        {
          id: "language",
          title: "Language",
          subtitle: "English (US)",
          type: "action",
        },
        {
          id: "currency",
          title: "Display Currency",
          subtitle: "USD ($)",
          type: "action",
        },
        {
          id: "timezone",
          title: "Time Zone",
          subtitle: "UTC +05:30",
          type: "action",
        },
      ],
    },
    privacy: {
      title: "Privacy & Security",
      icon: "shield-checkmark",
      iconType: "ionicons",
      items: [
        {
          id: "dataSharing",
          title: "Data Sharing",
          subtitle: "Share anonymous usage data",
          type: "toggle",
          value: settings.dataSharing,
        },
        {
          id: "analytics",
          title: "Analytics",
          subtitle: "Help improve the app",
          type: "toggle",
          value: settings.analytics,
        },
        {
          id: "saveHistory",
          title: "Save Trade History",
          subtitle: "Store your trading history locally",
          type: "toggle",
          value: settings.saveTradeHistory,
        },
        {
          id: "clearHistory",
          title: "Clear History",
          subtitle: "Delete all local trade history",
          type: "action",
        },
        {
          id: "privacyPolicy",
          title: "Privacy Policy",
          subtitle: "View our privacy policy",
          type: "link",
        },
        {
          id: "terms",
          title: "Terms of Service",
          subtitle: "View terms and conditions",
          type: "link",
        },
      ],
    },
    developer: {
      title: "Developer",
      icon: "code",
      iconType: "material",
      items: [
        {
          id: "apiAccess",
          title: "API Access",
          subtitle: "Enable trading API",
          type: "toggle",
          value: settings.apiAccess,
        },
        {
          id: "webhook",
          title: "Webhook Integration",
          subtitle: "Enable webhook support",
          type: "toggle",
          value: settings.webhookEnabled,
        },
        {
          id: "apiKeys",
          title: "API Keys",
          subtitle: "Manage your API keys",
          type: "action",
        },
        {
          id: "logs",
          title: "View Logs",
          subtitle: "Check application logs",
          type: "action",
        },
        {
          id: "debugMode",
          title: "Debug Mode",
          subtitle: "Enable debugging features",
          type: "toggle",
          value: false,
        },
      ],
    },
    about: {
      title: "About",
      icon: "information-circle",
      iconType: "ionicons",
      items: [
        {
          id: "version",
          title: "Version",
          subtitle: "2.1.0",
          type: "info",
        },
        {
          id: "rateApp",
          title: "Rate the App",
          subtitle: "Share your feedback",
          type: "action",
        },
        {
          id: "contact",
          title: "Contact Support",
          subtitle: "Get help from our team",
          type: "action",
        },
        {
          id: "faq",
          title: "FAQ",
          subtitle: "Frequently asked questions",
          type: "link",
        },
        {
          id: "whatsNew",
          title: "What's New",
          subtitle: "Latest updates and features",
          type: "link",
        },
      ],
    },
  };

  const handleToggle = (id: string, value: boolean) => {
    setSettings((prev) => ({
      ...prev,
      [id]: value,
    }));

    // Show feedback for important toggles
    if (id === "twoFactor") {
      Alert.alert(
        value ? "Two-Factor Enabled" : "Two-Factor Disabled",
        value
          ? "Your account is now more secure with two-factor authentication."
          : "Your account security has been reduced. We recommend keeping this enabled."
      );
    }
  };

  const handleAction = (id: string) => {
    switch (id) {
      case "changePassword":
        Alert.alert("Change Password", "Password change feature coming soon!");
        break;
      case "deleteAccount":
        Alert.alert(
          "Delete Account",
          "Are you sure you want to delete your account? This action cannot be undone.",
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Delete",
              style: "destructive",
              onPress: () => console.log("Account deletion requested"),
            },
          ]
        );
        break;
      case "clearHistory":
        Alert.alert(
          "Clear History",
          "This will delete all your local trade history. Continue?",
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Clear",
              style: "destructive",
              onPress: () => console.log("History cleared"),
            },
          ]
        );
        break;
      case "contact":
        Alert.alert("Contact Support", "support@tradingdash.com");
        break;
      default:
        Alert.alert("Coming Soon", "This feature will be available soon!");
    }
  };

  const renderIcon = (
    icon: string,
    type: "ionicons" | "material" | "fontawesome"
  ) => {
    const size = 20;
    const color = "#8b8b9e";

    switch (type) {
      case "ionicons":
        return <Ionicons name={icon as any} size={size} color={color} />;
      case "material":
        return <MaterialIcons name={icon as any} size={size} color={color} />;
      case "fontawesome":
        return <FontAwesome5 name={icon as any} size={size} color={color} />;
      default:
        return <Ionicons name="settings" size={size} color={color} />;
    }
  };

  const renderSettingItem = (item: SettingItem) => {
    switch (item.type) {
      case "toggle":
        return (
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>{item.title}</Text>
              {item.subtitle && (
                <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
              )}
            </View>
            <Switch
              value={item.value}
              onValueChange={(value) => handleToggle(item.id, value)}
              trackColor={{ false: "#8b8b9e40", true: "#00ffaa" }}
              thumbColor="#ffffff"
              ios_backgroundColor="#8b8b9e40"
            />
          </View>
        );

      case "input":
        return (
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>{item.title}</Text>
              {item.subtitle && (
                <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
              )}
            </View>
            <TextInput
              style={styles.input}
              value={item.value}
              keyboardType="numeric"
              placeholder="Enter value"
              placeholderTextColor="#8b8b9e60"
              editable={false}
            />
          </View>
        );

      case "select":
        return (
          <TouchableOpacity
            style={styles.settingItem}
            onPress={() =>
              Alert.alert(item.title, "Selection options coming soon!")
            }
          >
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>{item.title}</Text>
              {item.subtitle && (
                <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
              )}
            </View>
            <View style={styles.selectValue}>
              <Text style={styles.selectText}>{item.value}</Text>
              <Ionicons name="chevron-forward" size={16} color="#8b8b9e" />
            </View>
          </TouchableOpacity>
        );

      case "action":
        return (
          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => handleAction(item.id)}
          >
            <View style={styles.settingInfo}>
              <Text
                style={[
                  styles.settingTitle,
                  (item.id === "deleteAccount" || item.id === "clearHistory") &&
                    styles.destructiveText,
                ]}
              >
                {item.title}
              </Text>
              {item.subtitle && (
                <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
              )}
            </View>
            <Ionicons name="chevron-forward" size={16} color="#8b8b9e" />
          </TouchableOpacity>
        );

      case "info":
        return (
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>{item.title}</Text>
              {item.subtitle && (
                <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
              )}
            </View>
            <Text style={styles.infoText}>{item.subtitle}</Text>
          </View>
        );

      case "link":
        return (
          <TouchableOpacity
            style={styles.settingItem}
            onPress={() =>
              Alert.alert(item.title, "Link opening feature coming soon!")
            }
          >
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>{item.title}</Text>
              {item.subtitle && (
                <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
              )}
            </View>
            <Ionicons name="open-outline" size={16} color="#8b8b9e" />
          </TouchableOpacity>
        );

      default:
        return null;
    }
  };

  const renderSectionButton = (
    sectionKey: string,
    section: SettingsSection
  ) => (
    <TouchableOpacity
      key={sectionKey}
      style={[
        styles.sectionButton,
        activeSection === sectionKey && styles.sectionButtonActive,
      ]}
      onPress={() => setActiveSection(sectionKey)}
    >
      <LinearGradient
        colors={
          activeSection === sectionKey
            ? ["#00ffaa", "#00d4ff"]
            : ["transparent", "transparent"]
        }
        style={styles.sectionIconContainer}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {renderIcon(section.icon, section.iconType)}
      </LinearGradient>
      <Text
        style={[
          styles.sectionButtonText,
          activeSection === sectionKey && styles.sectionButtonTextActive,
        ]}
      >
        {section.title}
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
            <LinearGradient
              colors={["#00ffaa", "#00d4ff"]}
              style={styles.headerIcon}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="settings" size={24} color="#0a0a15" />
            </LinearGradient>
            <View>
              <Text style={styles.headerTitle}>Settings</Text>
              <Text style={styles.headerSubtitle}>
                Customize your trading experience
              </Text>
            </View>
          </View>
          <TouchableOpacity style={styles.helpButton}>
            <Ionicons name="help-circle-outline" size={20} color="#8b8b9e" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        {/* Sidebar Navigation */}
        <ScrollView style={styles.sidebar} showsVerticalScrollIndicator={false}>
          {Object.entries(sections).map(([key, section]) =>
            renderSectionButton(key, section)
          )}
        </ScrollView>

        {/* Main Settings Area */}
        <ScrollView
          style={styles.mainContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {sections[activeSection].title}
            </Text>
            <Text style={styles.sectionSubtitle}>
              {sections[activeSection].items.length} settings
            </Text>
          </View>

          <View style={styles.settingsList}>
            {sections[activeSection].items.map((item) => (
              <View key={item.id}>
                {renderSettingItem(item)}
                <View style={styles.divider} />
              </View>
            ))}
          </View>

          {/* Account Status */}
          {activeSection === "account" && (
            <View style={styles.accountStatus}>
              <LinearGradient
                colors={["rgba(0, 255, 170, 0.1)", "rgba(0, 212, 255, 0.05)"]}
                style={styles.statusCard}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <View style={styles.statusHeader}>
                  <Ionicons name="shield-checkmark" size={24} color="#00ffaa" />
                  <Text style={styles.statusTitle}>Account Security</Text>
                </View>
                <View style={styles.statusScore}>
                  <Text style={styles.scoreLabel}>Security Score</Text>
                  <Text style={styles.scoreValue}>85/100</Text>
                </View>
                <View style={styles.statusProgress}>
                  <View style={styles.progressBar}>
                    <LinearGradient
                      colors={["#00ffaa", "#00d4ff"]}
                      style={[styles.progressFill, { width: "85%" }]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                    />
                  </View>
                </View>
                <Text style={styles.statusText}>
                  Your account security is strong. Keep 2FA enabled for best
                  protection.
                </Text>
              </LinearGradient>
            </View>
          )}

          {/* App Version */}
          <View style={styles.versionContainer}>
            <Text style={styles.versionText}>
              TradingDash Pro v2.1.0 • © 2024
            </Text>
            <Text style={styles.buildText}>
              Build #2104 • Last updated: Today
            </Text>
          </View>
        </ScrollView>
      </View>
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
  helpButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    flexDirection: "row",
  },
  sidebar: {
    width: 80,
    backgroundColor: "rgba(15, 15, 31, 0.8)",
    borderRightWidth: 1,
    borderRightColor: "rgba(255, 255, 255, 0.05)",
    paddingTop: 20,
  },
  sectionButton: {
    alignItems: "center",
    paddingVertical: 16,
    marginBottom: 8,
  },
  sectionButtonActive: {
    backgroundColor: "rgba(0, 255, 170, 0.05)",
  },
  sectionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  sectionButtonText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#8b8b9e",
    textAlign: "center",
    marginTop: 4,
  },
  sectionButtonTextActive: {
    color: "#00ffaa",
  },
  mainContent: {
    flex: 1,
    padding: 20,
  },
  sectionHeader: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: "#8b8b9e",
  },
  settingsList: {
    backgroundColor: "rgba(15, 15, 31, 0.5)",
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 20,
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
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: "rgba(15, 15, 31, 0.5)",
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  settingSubtitle: {
    fontSize: 12,
    color: "#8b8b9e",
  },
  destructiveText: {
    color: "#EF4444",
  },
  input: {
    width: 80,
    height: 36,
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    borderRadius: 8,
    paddingHorizontal: 12,
    color: "#FFFFFF",
    fontSize: 14,
    textAlign: "center",
    borderWidth: 1,
    borderColor: "rgba(139, 139, 158, 0.2)",
  },
  selectValue: {
    flexDirection: "row",
    alignItems: "center",
  },
  selectText: {
    fontSize: 14,
    color: "#8b8b9e",
    marginRight: 8,
  },
  infoText: {
    fontSize: 14,
    color: "#8b8b9e",
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    marginHorizontal: 20,
  },
  accountStatus: {
    marginBottom: 24,
  },
  statusCard: {
    borderRadius: 16,
    padding: 20,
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
  statusHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFFFFF",
    marginLeft: 12,
  },
  statusScore: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  scoreLabel: {
    fontSize: 14,
    color: "#8b8b9e",
  },
  scoreValue: {
    fontSize: 20,
    fontWeight: "700",
    color: "#00ffaa",
  },
  statusProgress: {
    marginBottom: 12,
  },
  progressBar: {
    height: 6,
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  statusText: {
    fontSize: 12,
    color: "#8b8b9e",
    lineHeight: 16,
  },
  versionContainer: {
    alignItems: "center",
    paddingVertical: 24,
  },
  versionText: {
    fontSize: 12,
    color: "#8b8b9e",
    marginBottom: 4,
  },
  buildText: {
    fontSize: 10,
    color: "rgba(139, 139, 158, 0.6)",
  },
});

import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Tabs, router, usePathname } from "expo-router";
import React from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const SIDEBAR_ROUTES = [
  {
    name: "brokers",
    label: "Brokers",
    icon: "business-outline",
  },
  {
    name: "add-funds",
    label: "Add Funds",
    icon: "wallet-outline",
  },
  {
    name: "payments-history",
    label: "Payments History",
    icon: "receipt-outline",
  },
  {
    name: "withdraw",
    label: "Withdraw",
    icon: "arrow-down-circle-outline",
  },
  {
    name: "subscriptions",
    label: "Subscriptions",
    icon: "pricetag-outline",
  },
  {
    name: "subscription-history",
    label: "Subscription History",
    icon: "time-outline",
  },
  {
    name: "support",
    label: "Support",
    icon: "help-circle-outline",
  },
];

function DesktopSidebar() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const scaleValue = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={[styles.sidebarContainer, { paddingTop: insets.top }]}>
      {/* Header with Logo */}
      <View style={styles.headerContainer}>
        <View style={styles.logoContainer}>
          <LinearGradient
            colors={["#00ffaa", "#00d4ff"]}
            style={styles.logoCircle}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name="trending-up" size={28} color="#0a0a15" />
          </LinearGradient>
          <View style={styles.logoTextContainer}>
            <Text style={styles.logoMain}>TradingDash</Text>
            <LinearGradient
              colors={["#00ffaa", "#00d4ff"]}
              style={styles.proBadge}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.logoSub}>PRO</Text>
            </LinearGradient>
          </View>
        </View>
        <View style={styles.divider} />
      </View>

      {/* Navigation Menu */}
      <View style={styles.navMenu}>
        <Text style={styles.menuTitle}>NAVIGATION</Text>

        {SIDEBAR_ROUTES.map((route) => {
          const isFocused = pathname.includes(route.name);

          return (
            <TouchableOpacity
              key={route.name}
              style={[styles.navItem, isFocused && styles.navItemActive]}
              onPress={() => router.push(`/${route.name}`)}
              activeOpacity={0.7}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
            >
              {isFocused && (
                <LinearGradient
                  colors={["#00ffaa", "#00d4ff"]}
                  style={styles.activeIndicator}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                />
              )}

              <View
                style={[
                  styles.navIconWrapper,
                  isFocused && styles.navIconWrapperActive,
                ]}
              >
                <Ionicons
                  name={route.icon as any}
                  size={20}
                  color={isFocused ? "#0a0a15" : "#8b8b9e"}
                />
              </View>

              <Text
                style={[styles.navLabel, isFocused && styles.navLabelActive]}
                numberOfLines={1}
              >
                {route.label}
              </Text>

              {isFocused && (
                <View style={styles.activeArrow}>
                  <Ionicons name="chevron-forward" size={14} color="#00ffaa" />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <Text style={styles.menuTitle}>QUICK ACTIONS</Text>
        <TouchableOpacity
          style={styles.quickActionButton}
          activeOpacity={0.8}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
        >
          <LinearGradient
            colors={["#00ffaa", "#00d4ff"]}
            style={styles.quickActionGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Ionicons name="flash" size={18} color="#0a0a15" />
            <Text style={styles.quickActionText}>Quick Trade</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.marketButton}
          activeOpacity={0.7}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
        >
          <View style={styles.marketIconContainer}>
            <Ionicons name="pulse-outline" size={18} color="#8b8b9e" />
          </View>
          <Text style={styles.marketButtonText}>Market Overview</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom Profile */}
      <View style={styles.profileSection}>
        <LinearGradient
          colors={["#00ffaa20", "#00d4ff20"]}
          style={styles.profileAvatar}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name="person-circle-outline" size={32} color="#00ffaa" />
        </LinearGradient>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>Trader Pro</Text>
          <View style={styles.tierContainer}>
            <Ionicons name="diamond-outline" size={10} color="#00ffaa" />
            <Text style={styles.profileTier}>Premium Account</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.settingsButton}
          activeOpacity={0.7}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
        >
          <Ionicons name="settings-outline" size={20} color="#8b8b9e" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function TabLayout() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const insets = useSafeAreaInsets();

  // 🖥 DESKTOP LAYOUT (Sidebar + Stack)
  if (isDesktop) {
    return (
      <View style={styles.desktopContainer}>
        <DesktopSidebar />
        <View style={styles.contentContainer}>
          <LinearGradient
            colors={["#0a0a15", "#0a0a15", "#0a0a15dd"]}
            style={styles.contentGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
          >
            <Tabs
              screenOptions={{
                headerShown: false,
                tabBarStyle: { display: "none" },
              }}
            >
              <Tabs.Screen name="brokers" />
              <Tabs.Screen name="add-funds" />
              <Tabs.Screen name="payments-history" />
              <Tabs.Screen name="withdraw" />
              <Tabs.Screen name="subscriptions" />
              <Tabs.Screen name="subscription-history" />
              <Tabs.Screen name="support" />
            </Tabs>
          </LinearGradient>
        </View>
      </View>
    );
  }

  // 📱 MOBILE LAYOUT (Bottom Tabs – Native Feel)
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#0f0f1f",
          borderTopWidth: 1,
          borderTopColor: "rgba(255, 255, 255, 0.05)",
          height: 60 + insets.bottom,
          paddingBottom: 8 + insets.bottom,
          paddingTop: 8,
        },
        tabBarActiveTintColor: "#00ffaa",
        tabBarInactiveTintColor: "#8b8b9e",
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "600",
        },
      }}
    >
      <Tabs.Screen
        name="brokers"
        options={{
          title: "Brokers",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "business" : "business-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="backtesting"
        options={{
          title: "Trade",
          tabBarIcon: ({ color, size, focused }) => (
            <MaterialIcons name="analytics" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="add-funds"
        options={{
          title: "Wallet",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "wallet" : "wallet-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="support"
        options={{
          title: "Support",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "help-circle" : "help-circle-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="analytics"
        options={{
          title: "Stats",
          tabBarIcon: ({ color, size, focused }) => (
            <MaterialIcons name="insights" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  desktopContainer: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#0a0a15",
  },
  contentContainer: {
    flex: 1,
    position: "relative",
  },
  contentGradient: {
    flex: 1,
    paddingTop: 20,
  },
  sidebarContainer: {
    width: 280,
    backgroundColor: "#0f0f1f",
    borderRightWidth: 1,
    borderRightColor: "rgba(255, 255, 255, 0.05)",
    justifyContent: "space-between",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 2, height: 0 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  headerContainer: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 20,
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  logoCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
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
  logoTextContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoMain: {
    color: "#ffffff",
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginRight: 8,
  },
  proBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: "#00ffaa",
  },
  logoSub: {
    color: "#0a0a15",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
  },
  navMenu: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  menuTitle: {
    color: "rgba(139, 139, 158, 0.6)",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 16,
    marginLeft: 12,
    textTransform: "uppercase",
  },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
    position: "relative",
    overflow: "hidden",
  },
  navItemActive: {
    backgroundColor: "rgba(0, 255, 170, 0.1)",
  },
  activeIndicator: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
  },
  navIconWrapper: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    borderRadius: 10,
    backgroundColor: "rgba(139, 139, 158, 0.05)",
  },
  navIconWrapperActive: {
    backgroundColor: "rgba(0, 255, 170, 0.15)",
  },
  navLabel: {
    color: "#8b8b9e",
    fontSize: 15,
    fontWeight: "500",
    flex: 1,
    letterSpacing: 0.3,
  },
  navLabelActive: {
    color: "#ffffff",
    fontWeight: "600",
  },
  activeArrow: {
    marginLeft: 8,
    backgroundColor: "rgba(0, 255, 170, 0.1)",
    padding: 4,
    borderRadius: 6,
  },
  quickActions: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  quickActionButton: {
    marginBottom: 12,
    borderRadius: 14,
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
  quickActionGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  quickActionText: {
    color: "#0a0a15",
    fontSize: 15,
    fontWeight: "700",
    marginLeft: 10,
    letterSpacing: 0.5,
  },
  marketButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(139, 139, 158, 0.08)",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: "rgba(139, 139, 158, 0.15)",
  },
  marketIconContainer: {
    marginRight: 10,
  },
  marketButtonText: {
    color: "#8b8b9e",
    fontSize: 15,
    fontWeight: "500",
    letterSpacing: 0.3,
  },
  profileSection: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.05)",
    backgroundColor: "rgba(15, 15, 31, 0.9)",
  },
  profileAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
    borderWidth: 2,
    borderColor: "rgba(0, 255, 170, 0.3)",
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  tierContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  profileTier: {
    color: "#00ffaa",
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 6,
    letterSpacing: 0.5,
  },
  settingsButton: {
    padding: 8,
    borderRadius: 10,
    backgroundColor: "rgba(139, 139, 158, 0.1)",
  },
  mobileIconActive: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: "rgba(0, 255, 170, 0.15)",
    marginTop: -8,
  },
});

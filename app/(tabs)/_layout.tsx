// app/(tabs)/_layout.tsx
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Tabs, router, usePathname } from "expo-router";
import React, { useState } from "react";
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
  { name: "dashboard", label: "Dashboard", icon: "grid-outline" },

  { name: "trades", label: "Trades", icon: "swap-horizontal-outline" },
  {
    name: "backtesting",
    label: "Backtesting",
    icon: "analytics",
    type: "material",
  },
  { name: "live-trading", label: "Live Trading", icon: "play-circle-outline" },
  { name: "analytics", label: "Analytics", icon: "insights", type: "material" },
  { name: "trader-history", label: "Trader History", icon: "time-outline" },
];

function DesktopSidebar() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const [activeScale] = useState(new Animated.Value(1));

  const handlePressIn = (routeName: string) => {
    Animated.spring(activeScale, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(activeScale, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={[styles.sidebarContainer, { paddingTop: insets.top }]}>
      {/* Header with Logo */}
      <LinearGradient
        colors={["rgba(10, 10, 21, 0.95)", "rgba(15, 15, 31, 0.9)"]}
        style={styles.headerContainer}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <View style={styles.logoContainer}>
          <LinearGradient
            colors={["#00ffaa", "#00d4ff"]}
            style={styles.logoCircle}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name="trending-up" size={24} color="#0a0a15" />
          </LinearGradient>
          <View style={styles.logoTextContainer}>
            <Text style={styles.logoMain}>TRADINGDASH</Text>
            <View style={styles.proBadge}>
              <LinearGradient
                colors={["#00ffaa", "#00d4ff"]}
                style={styles.proBadgeGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {/* <Text style={styles.logoSub}>PRO</Text> */}
              </LinearGradient>
            </View>
          </View>
        </View>
        <View style={styles.divider} />
      </LinearGradient>

      {/* Navigation Menu */}
      <View style={styles.navMenu}>
        <Text style={styles.menuTitle}>NAVIGATION</Text>

        {SIDEBAR_ROUTES.map((route) => {
          const isFocused = pathname.includes(route.name);

          return (
            <TouchableOpacity
              key={route.name}
              style={[styles.navItem, isFocused && styles.navItemActive]}
              onPress={() => router.push(`/(tabs)/${route.name}`)}
              activeOpacity={0.7}
              onPressIn={() => handlePressIn(route.name)}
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
                {route.type === "material" ? (
                  <MaterialIcons
                    name={route.icon as any}
                    size={18}
                    color={isFocused ? "#0a0a15" : "#8b8b9e"}
                  />
                ) : (
                  <Ionicons
                    name={route.icon as any}
                    size={18}
                    color={isFocused ? "#0a0a15" : "#8b8b9e"}
                  />
                )}
              </View>

              <Text
                style={[styles.navLabel, isFocused && styles.navLabelActive]}
                numberOfLines={1}
              >
                {route.label}
              </Text>

              {isFocused && (
                <View style={styles.activeArrow}>
                  <Ionicons name="chevron-forward" size={12} color="#00ffaa" />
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
          activeOpacity={0.9}
          onPressIn={() => handlePressIn("quick-trade")}
          onPressOut={handlePressOut}
        >
          <LinearGradient
            colors={["#00ffaa", "#00d4ff"]}
            style={styles.quickActionGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Ionicons name="flash" size={16} color="#0a0a15" />
            <Text style={styles.quickActionText}>Quick Trade</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.marketButton}
          activeOpacity={0.8}
          onPress={() => router.push("/pages/marketplace")}
        >
          <View style={styles.marketIconContainer}>
            <Ionicons name="pulse-outline" size={16} color="#8b8b9e" />
          </View>
          <Text style={styles.marketButtonText}>Market Overview</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom Profile */}
      <BlurView intensity={80} tint="dark" style={styles.profileSection}>
        <LinearGradient
          colors={["#00ffaa20", "#00d4ff20"]}
          style={styles.profileAvatar}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name="person-circle-outline" size={28} color="#00ffaa" />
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
          onPress={() => router.push("/pages/settings")}
        >
          <Ionicons name="settings-outline" size={18} color="#8b8b9e" />
        </TouchableOpacity>
      </BlurView>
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
            colors={["#0a0a15", "#0a0a15", "rgba(10, 10, 21, 0.98)"]}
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
              <Tabs.Screen name="dashboard" />
              <Tabs.Screen name="backtesting" />
              <Tabs.Screen name="trades" />

              <Tabs.Screen name="live-trading" />
              <Tabs.Screen name="analytics" />
              <Tabs.Screen name="trader-history" />
            </Tabs>
          </LinearGradient>
        </View>
      </View>
    );
  }

  // 📱 MOBILE LAYOUT (Bottom Tabs – Native Feel)
  return (
    <View style={styles.mobileContainer}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: "rgba(15, 15, 31, 0.95)",
            borderTopWidth: 1,
            borderTopColor: "rgba(255, 255, 255, 0.05)",
            height: 68 + insets.bottom,
            paddingBottom: 10 + insets.bottom,
            paddingTop: 10,
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            ...Platform.select({
              ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: -4 },
                shadowOpacity: 0.25,
                shadowRadius: 12,
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
                overflow: "hidden",
              },
              android: {
                elevation: 16,
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
                overflow: "hidden",
              },
            }),
          },
          tabBarBackground: () => (
            <BlurView
              intensity={90}
              tint="dark"
              style={StyleSheet.absoluteFill}
            />
          ),
          tabBarActiveTintColor: "#00ffaa",
          tabBarInactiveTintColor: "#8b8b9e",
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: "600",
            letterSpacing: 0.5,
            marginTop: 4,
          },
        }}
      >
        <Tabs.Screen
          name="dashboard"
          options={{
            title: "Dashboard",
            tabBarIcon: ({ color, size, focused }) => (
              <View
                style={
                  focused
                    ? styles.mobileIconContainerActive
                    : styles.mobileIconContainer
                }
              >
                <LinearGradient
                  colors={
                    focused
                      ? ["#00ffaa", "#00d4ff"]
                      : ["transparent", "transparent"]
                  }
                  style={focused ? styles.mobileIconGradient : null}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Ionicons
                    name="grid-outline"
                    size={focused ? 20 : size}
                    color={focused ? "#0a0a15" : color}
                  />
                </LinearGradient>
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="backtesting"
          options={{
            title: "Backtest",
            tabBarIcon: ({ color, size, focused }) => (
              <View
                style={
                  focused
                    ? styles.mobileIconContainerActive
                    : styles.mobileIconContainer
                }
              >
                <LinearGradient
                  colors={
                    focused
                      ? ["#00ffaa", "#00d4ff"]
                      : ["transparent", "transparent"]
                  }
                  style={focused ? styles.mobileIconGradient : null}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <MaterialIcons
                    name="analytics"
                    size={focused ? 20 : size}
                    color={focused ? "#0a0a15" : color}
                  />
                </LinearGradient>
              </View>
            ),
          }}
        />
        // Add mobile tab configuration for trades:
        <Tabs.Screen
          name="trades"
          options={{
            title: "Trades",
            tabBarIcon: ({ color, size, focused }) => (
              <View
                style={
                  focused
                    ? styles.mobileIconContainerActive
                    : styles.mobileIconContainer
                }
              >
                <LinearGradient
                  colors={
                    focused
                      ? ["#00ffaa", "#00d4ff"]
                      : ["transparent", "transparent"]
                  }
                  style={focused ? styles.mobileIconGradient : null}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Ionicons
                    name="swap-horizontal-outline"
                    size={focused ? 20 : size}
                    color={focused ? "#0a0a15" : color}
                  />
                </LinearGradient>
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="live-trading"
          options={{
            title: "Live",
            tabBarIcon: ({ color, size, focused }) => (
              <View
                style={
                  focused
                    ? styles.mobileIconContainerActive
                    : styles.mobileIconContainer
                }
              >
                <LinearGradient
                  colors={
                    focused
                      ? ["#00ffaa", "#00d4ff"]
                      : ["transparent", "transparent"]
                  }
                  style={focused ? styles.mobileIconGradient : null}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Ionicons
                    name="play-circle-outline"
                    size={focused ? 20 : size}
                    color={focused ? "#0a0a15" : color}
                  />
                </LinearGradient>
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="analytics"
          options={{
            title: "Analytics",
            tabBarIcon: ({ color, size, focused }) => (
              <View
                style={
                  focused
                    ? styles.mobileIconContainerActive
                    : styles.mobileIconContainer
                }
              >
                <LinearGradient
                  colors={
                    focused
                      ? ["#00ffaa", "#00d4ff"]
                      : ["transparent", "transparent"]
                  }
                  style={focused ? styles.mobileIconGradient : null}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <MaterialIcons
                    name="insights"
                    size={focused ? 20 : size}
                    color={focused ? "#0a0a15" : color}
                  />
                </LinearGradient>
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="trader-history"
          options={{
            title: "History",
            tabBarIcon: ({ color, size, focused }) => (
              <View
                style={
                  focused
                    ? styles.mobileIconContainerActive
                    : styles.mobileIconContainer
                }
              >
                <LinearGradient
                  colors={
                    focused
                      ? ["#00ffaa", "#00d4ff"]
                      : ["transparent", "transparent"]
                  }
                  style={focused ? styles.mobileIconGradient : null}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Ionicons
                    name="time-outline"
                    size={focused ? 20 : size}
                    color={focused ? "#0a0a15" : color}
                  />
                </LinearGradient>
              </View>
            ),
          }}
        />
      </Tabs>
    </View>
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
    overflow: "hidden",
  },
  contentGradient: {
    flex: 1,
    paddingTop: 24,
  },
  mobileContainer: {
    flex: 1,
    backgroundColor: "#0a0a15",
  },
  sidebarContainer: {
    width: 280,
    backgroundColor: "rgba(15, 15, 31, 0.95)",
    borderRightWidth: 1,
    borderRightColor: "rgba(255, 255, 255, 0.05)",
    justifyContent: "space-between",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 4, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
      },
      android: {
        elevation: 12,
        borderRightWidth: 0,
      },
    }),
  },
  headerContainer: {
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.05)",
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  logoCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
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
  logoTextContainer: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  logoMain: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginRight: 8,
  },
  proBadge: {
    borderRadius: 6,
    overflow: "hidden",
  },
  proBadgeGradient: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  logoSub: {
    color: "#0a0a15",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.2,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    marginTop: 12,
  },
  navMenu: {
    paddingHorizontal: 20,
    marginBottom: 24,
    marginTop: 8,
  },
  menuTitle: {
    color: "rgba(139, 139, 158, 0.5)",
    fontSize: 10,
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
    width: 3,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
  },
  navIconWrapper: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    borderRadius: 10,
    backgroundColor: "rgba(139, 139, 158, 0.08)",
  },
  navIconWrapperActive: {
    backgroundColor: "rgba(0, 255, 170, 0.2)",
  },
  navLabel: {
    color: "#8b8b9e",
    fontSize: 14,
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
    backgroundColor: "rgba(0, 255, 170, 0.15)",
    padding: 4,
    borderRadius: 6,
  },
  quickActions: {
    paddingHorizontal: 20,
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
        shadowOpacity: 0.4,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  quickActionGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  quickActionText: {
    color: "#0a0a15",
    fontSize: 14,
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
    fontSize: 14,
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
    backgroundColor: "rgba(15, 15, 31, 0.8)",
  },
  profileAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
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
    fontSize: 14,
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
    fontSize: 11,
    fontWeight: "600",
    marginLeft: 6,
    letterSpacing: 0.5,
  },
  settingsButton: {
    padding: 8,
    borderRadius: 10,
    backgroundColor: "rgba(139, 139, 158, 0.1)",
  },
  mobileIconContainer: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  mobileIconContainerActive: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    marginTop: -8,
    ...Platform.select({
      ios: {
        shadowColor: "#00ffaa",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  mobileIconGradient: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
});

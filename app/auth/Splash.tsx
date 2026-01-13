import { MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useTheme } from "../../src/context/ThemeContext";

const SplashScreen = () => {
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();

  const isTablet = width > 768;
  const isDesktop = width > 1024;

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const textAnim = useRef(new Animated.Value(0)).current;
  const dotsAnim = useRef(new Animated.Value(0)).current;
  const isMounted = useRef(true);

  useEffect(() => {
    // Start dots animation
    const dotsAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(dotsAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(dotsAnim, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    );

    // Start main animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 10,
        friction: 4,
        useNativeDriver: true,
      }),
      Animated.timing(textAnim, {
        toValue: 1,
        duration: 800,
        delay: 400,
        useNativeDriver: true,
      }),
      dotsAnimation,
    ]).start();

    // Navigate after animation sequence
    const navigateTimer = setTimeout(() => {
      if (isMounted.current) {
        router.replace("/auth/login");
      }
    }, 2500); // Total animation time: 800ms (fade) + 400ms (delay) + 800ms (text) = 2000ms, plus buffer

    return () => {
      isMounted.current = false;
      clearTimeout(navigateTimer);
    };
  }, []);

  const dot1Opacity = dotsAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1],
  });

  const dot2Opacity = dotsAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1],
    extrapolate: "clamp",
  });

  const dot3Opacity = dotsAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1],
    extrapolate: "clamp",
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {isDesktop && (
        <View style={styles.desktopBackground}>
          <Animated.View
            style={[
              styles.backgroundShape,
              styles.shape1,
              {
                opacity: fadeAnim,
                transform: [
                  {
                    translateY: fadeAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-50, 0],
                    }),
                  },
                ],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.backgroundShape,
              styles.shape2,
              {
                opacity: fadeAnim,
                transform: [
                  {
                    translateY: fadeAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [50, 0],
                    }),
                  },
                ],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.backgroundShape,
              styles.shape3,
              {
                opacity: fadeAnim,
                transform: [
                  {
                    rotate: fadeAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ["0deg", "180deg"],
                    }),
                  },
                ],
              },
            ]}
          />
        </View>
      )}

      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <View
          style={[
            styles.logo,
            { backgroundColor: colors.primary },
            isTablet && styles.logoTablet,
            isDesktop && styles.logoDesktop,
          ]}
        >
          <MaterialIcons
            name="trending-up"
            size={isDesktop ? 90 : isTablet ? 70 : 60}
            color="#ffffff"
          />
        </View>
      </Animated.View>

      <Animated.View
        style={{
          opacity: textAnim,
          transform: [
            {
              translateY: textAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [20, 0],
              }),
            },
          ],
        }}
      >
        <Text
          style={[
            styles.appName,
            { color: colors.text },
            isTablet && styles.appNameTablet,
            isDesktop && styles.appNameDesktop,
          ]}
        >
          FinLox
        </Text>
        <Text
          style={[
            styles.tagline,
            { color: colors.textSecondary },
            isTablet && styles.taglineTablet,
            isDesktop && styles.taglineDesktop,
          ]}
        >
          Algorithmic Trading Platform
        </Text>
      </Animated.View>

      <View style={styles.loadingContainer}>
        <Animated.View
          style={[
            styles.loadingDot,
            { backgroundColor: colors.primary, opacity: dot1Opacity },
          ]}
        />
        <Animated.View
          style={[
            styles.loadingDot,
            { backgroundColor: colors.primary, opacity: dot2Opacity },
            styles.loadingDotMiddle,
          ]}
        />
        <Animated.View
          style={[
            styles.loadingDot,
            { backgroundColor: colors.primary, opacity: dot3Opacity },
          ]}
        />
      </View>

      {isDesktop && (
        <Animated.View
          style={[
            styles.desktopFooter,
            {
              opacity: textAnim,
              transform: [
                {
                  translateY: textAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            Loading your trading experience...
          </Text>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  desktopBackground: {
    position: "absolute",
    width: "100%",
    height: "100%",
    overflow: "hidden",
  },
  backgroundShape: {
    position: "absolute",
    backgroundColor: "rgba(0, 212, 170, 0.05)",
    borderRadius: 100,
  },
  shape1: {
    width: 300,
    height: 300,
    top: -150,
    right: -100,
  },
  shape2: {
    width: 200,
    height: 200,
    bottom: -100,
    left: -50,
  },
  shape3: {
    width: 150,
    height: 150,
    top: "50%",
    right: "10%",
  },
  logoContainer: {
    marginBottom: 32,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  },
  logoTablet: {
    width: 160,
    height: 160,
    borderRadius: 80,
  },
  logoDesktop: {
    width: 200,
    height: 200,
    borderRadius: 100,
    elevation: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  appName: {
    fontSize: 36,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  appNameTablet: {
    fontSize: 48,
  },
  appNameDesktop: {
    fontSize: 60,
    marginBottom: 12,
  },
  tagline: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 60,
  },
  taglineTablet: {
    fontSize: 20,
    marginBottom: 80,
  },
  taglineDesktop: {
    fontSize: 24,
    marginBottom: 100,
  },
  loadingContainer: {
    position: "absolute",
    bottom: 60,
    flexDirection: "row",
  },
  loadingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginHorizontal: 4,
  },
  loadingDotMiddle: {
    marginHorizontal: 8,
  },
  desktopFooter: {
    position: "absolute",
    bottom: 40,
    width: "100%",
    alignItems: "center",
  },
  footerText: {
    fontSize: 14,
    letterSpacing: 1,
  },
});

export default SplashScreen;

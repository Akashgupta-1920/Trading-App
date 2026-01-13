import { MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../../src/context/AuthContext";
import { useTheme } from "../../src/context/ThemeContext";

const { width, height } = Dimensions.get("window");
const isTablet = width > 768;
const isDesktop = width > 1024;

const LoginScreen = () => {
  const { colors } = useTheme();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please enter email and password");
      return;
    }

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (!result?.success) {
      Alert.alert("Login Failed", result?.error || "Invalid credentials");
      return;
    }

    // ✅ SAVE EMAIL FIRST
    await AsyncStorage.setItem("user_email", email.trim().toLowerCase());

    const storedEmail = await AsyncStorage.getItem("user_email");
    console.log("✅ Stored user_email:", storedEmail);

    // ✅ NAVIGATE AFTER STORAGE
    router.replace("/(main)/brokers");
  };

  const handleForgotPassword = () => {
    router.push("/auth/ForgotPassword");
  };

  const handleSignUp = () => {
    router.push("/auth/register");
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          isDesktop && styles.scrollContentDesktop,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Desktop Layout */}
        {isDesktop && (
          <View style={styles.desktopSidebar}>
            <View style={styles.desktopLogoContainer}>
              <View
                style={[
                  styles.logoContainer,
                  { backgroundColor: colors.primary },
                ]}
              >
                <MaterialIcons name="trending-up" size={50} color="#ffffff" />
              </View>
              <Text style={[styles.appName, { color: colors.text }]}>
                FinLox
              </Text>
              <Text
                style={[styles.desktopTagline, { color: colors.textSecondary }]}
              >
                Advanced Algorithmic Trading Platform
              </Text>
            </View>
            <View style={styles.desktopFeatures}>
              <Text style={[styles.featuresTitle, { color: colors.text }]}>
                Why Choose FinLox?
              </Text>
              <View style={styles.featureItem}>
                <MaterialIcons
                  name="check-circle"
                  size={20}
                  color="#00d4aa"
                  style={styles.featureIcon}
                />
                <Text style={[styles.featureText, { color: colors.text }]}>
                  Real-time Trading Execution
                </Text>
              </View>
              <View style={styles.featureItem}>
                <MaterialIcons
                  name="check-circle"
                  size={20}
                  color="#00d4aa"
                  style={styles.featureIcon}
                />
                <Text style={[styles.featureText, { color: colors.text }]}>
                  Advanced Analytics Dashboard
                </Text>
              </View>
              <View style={styles.featureItem}>
                <MaterialIcons
                  name="check-circle"
                  size={20}
                  color="#00d4aa"
                  style={styles.featureIcon}
                />
                <Text style={[styles.featureText, { color: colors.text }]}>
                  Bank-level Security
                </Text>
              </View>
              <View style={styles.featureItem}>
                <MaterialIcons
                  name="check-circle"
                  size={20}
                  color="#00d4aa"
                  style={styles.featureIcon}
                />
                <Text style={[styles.featureText, { color: colors.text }]}>
                  Professional Trading Tools
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Main Content */}
        <View
          style={[
            styles.mainContent,
            isDesktop && styles.mainContentDesktop,
            isTablet && styles.mainContentTablet,
          ]}
        >
          {/* Mobile Header */}
          {!isDesktop && (
            <View style={styles.header}>
              <View
                style={[
                  styles.logoContainer,
                  { backgroundColor: colors.primary },
                ]}
              >
                <MaterialIcons
                  name="trending-up"
                  size={isTablet ? 50 : 40}
                  color="#ffffff"
                />
              </View>
              <Text
                style={[
                  styles.appName,
                  { color: colors.text },
                  isTablet && styles.appNameTablet,
                ]}
              >
                FinLox
              </Text>
              <Text
                style={[
                  styles.tagline,
                  { color: colors.textSecondary },
                  isTablet && styles.taglineTablet,
                ]}
              >
                Algorithmic Trading Platform
              </Text>
            </View>
          )}

          {/* Form Container */}
          <View
            style={[styles.formWrapper, isDesktop && styles.formWrapperDesktop]}
          >
            <View
              style={[
                styles.formContainer,
                isDesktop && styles.formContainerDesktop,
                isTablet && styles.formContainerTablet,
              ]}
            >
              <View style={styles.formContent}>
                {isDesktop ? (
                  <View style={styles.desktopFormHeader}>
                    <Text style={[styles.formTitle, { color: colors.text }]}>
                      Welcome Back
                    </Text>
                    <Text
                      style={[
                        styles.formSubtitle,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Sign in to your account
                    </Text>
                  </View>
                ) : (
                  <>
                    <Text style={[styles.formTitle, { color: colors.text }]}>
                      Welcome Back
                    </Text>
                    <Text
                      style={[
                        styles.formSubtitle,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Sign in to continue
                    </Text>
                  </>
                )}

                {/* Email */}
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: colors.text }]}>
                    Email Address
                  </Text>
                  <View
                    style={[
                      styles.inputWrapper,
                      { borderColor: colors.border },
                      isDesktop && styles.inputWrapperDesktop,
                    ]}
                  >
                    <MaterialIcons
                      name="email"
                      size={20}
                      color={colors.textSecondary}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={[styles.input, { color: colors.text }]}
                      placeholder="john@example.com"
                      placeholderTextColor={colors.textSecondary + "80"}
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      editable={!loading}
                    />
                  </View>
                </View>

                {/* Password */}
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: colors.text }]}>
                    Password
                  </Text>
                  <View
                    style={[
                      styles.inputWrapper,
                      { borderColor: colors.border },
                      isDesktop && styles.inputWrapperDesktop,
                    ]}
                  >
                    <MaterialIcons
                      name="lock"
                      size={20}
                      color={colors.textSecondary}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={[styles.input, { color: colors.text }]}
                      placeholder="••••••••"
                      placeholderTextColor={colors.textSecondary + "80"}
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      editable={!loading}
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      style={styles.visibilityToggle}
                    >
                      <MaterialIcons
                        name={showPassword ? "visibility-off" : "visibility"}
                        size={20}
                        color={colors.textSecondary}
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Remember + Forgot */}
                <View style={styles.rememberContainer}>
                  <TouchableOpacity
                    style={styles.rememberCheckbox}
                    onPress={() => setRememberMe(!rememberMe)}
                    activeOpacity={0.7}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        {
                          borderColor: rememberMe
                            ? colors.primary
                            : colors.border,
                          backgroundColor: rememberMe
                            ? colors.primary
                            : "transparent",
                        },
                      ]}
                    >
                      {rememberMe && (
                        <MaterialIcons name="check" size={14} color="#ffffff" />
                      )}
                    </View>
                    <Text style={[styles.rememberText, { color: colors.text }]}>
                      Remember me
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={handleForgotPassword}>
                    <Text
                      style={[styles.forgotText, { color: colors.primary }]}
                    >
                      Forgot Password?
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Login Button */}
                <TouchableOpacity
                  style={[
                    styles.loginButton,
                    loading && styles.loginButtonDisabled,
                    isDesktop && styles.loginButtonDesktop,
                  ]}
                  onPress={handleLogin}
                  disabled={loading}
                  activeOpacity={0.9}
                >
                  <Text style={styles.loginButtonText}>
                    {loading ? "Signing in..." : "Sign In"}
                  </Text>
                </TouchableOpacity>

                {/* Social Login for Desktop */}
                {isDesktop && (
                  <>
                    <View style={styles.dividerContainer}>
                      <View
                        style={[
                          styles.divider,
                          { backgroundColor: colors.border },
                        ]}
                      />
                      <Text
                        style={[
                          styles.dividerText,
                          { color: colors.textSecondary },
                        ]}
                      >
                        Or continue with
                      </Text>
                      <View
                        style={[
                          styles.divider,
                          { backgroundColor: colors.border },
                        ]}
                      />
                    </View>

                    <View style={styles.socialContainer}>
                      <TouchableOpacity
                        style={[
                          styles.socialButton,
                          {
                            borderColor: colors.border,
                            backgroundColor: "#ffffff",
                          },
                        ]}
                      >
                        <MaterialIcons
                          name="google"
                          size={20}
                          color="#DB4437"
                        />
                        <Text
                          style={[styles.socialText, { color: colors.text }]}
                        >
                          Google
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.socialButton,
                          {
                            borderColor: colors.border,
                            backgroundColor: "#000000",
                          },
                        ]}
                      >
                        <MaterialIcons name="apple" size={20} color="#ffffff" />
                        <Text style={[styles.socialText, { color: "#ffffff" }]}>
                          Apple
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}

                {/* Sign up */}
                <View style={styles.signUpContainer}>
                  <Text
                    style={[styles.signUpText, { color: colors.textSecondary }]}
                  >
                    Don't have an account?
                  </Text>
                  <TouchableOpacity onPress={handleSignUp}>
                    <Text
                      style={[styles.signUpLink, { color: colors.primary }]}
                    >
                      Sign Up
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1.5,
    paddingBottom: 40,
  },
  scrollContentDesktop: {
    flexDirection: "row",
    minHeight: "100vh",
  },
  desktopSidebar: {
    flex: 1.8,
    backgroundColor: "#0a1929",
    paddingHorizontal: 40,
    paddingVertical: 60,
    justifyContent: "space-between",
  },
  desktopLogoContainer: {
    alignItems: "center",
  },
  desktopTagline: {
    fontSize: 18,
    textAlign: "center",
    marginTop: 10,
    opacity: 0.8,
  },
  desktopFeatures: {
    marginTop: 40,
  },
  featuresTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  featureIcon: {
    marginRight: 12,
  },
  featureText: {
    fontSize: 16,
  },
  mainContent: {
    flex: 1,
  },
  mainContentDesktop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 0,
  },
  mainContentTablet: {
    paddingHorizontal: 60,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    paddingTop: isTablet ? 80 : 60,
    paddingBottom: isTablet ? 50 : 40,
  },
  logoContainer: {
    width: isTablet ? 100 : 80,
    height: isTablet ? 100 : 80,
    borderRadius: isTablet ? 50 : 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  },
  appName: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 8,
  },
  appNameTablet: {
    fontSize: 42,
  },
  tagline: {
    fontSize: 16,
  },
  taglineTablet: {
    fontSize: 18,
  },

  // Form Wrapper
  formWrapper: {
    flex: 1,
  },
  formWrapperDesktop: {
    width: "100%",
    maxWidth: 500,
    alignSelf: "center",
  },

  // Form Container
  formContainer: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  formContainerDesktop: {
    paddingHorizontal: 40,
    paddingVertical: 32,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  formContainerTablet: {
    paddingHorizontal: 40,
  },

  // Form Content
  formContent: {
    width: "100%",
    maxWidth: 400,
    alignSelf: "center",
  },

  // Form Header
  desktopFormHeader: {
    marginBottom: 30,
  },
  formTitle: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 8,
  },
  formSubtitle: {
    fontSize: 16,
    marginBottom: 32,
    lineHeight: 22,
  },

  // Input Groups
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 8,
    letterSpacing: 0.5,
  },

  // Input Wrapper
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 16,
    height: 52,
    backgroundColor: "rgba(0,0,0,0.02)",
  },
  inputWrapperDesktop: {
    height: 56,
    borderRadius: 12,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
    paddingVertical: 12,
  },
  visibilityToggle: {
    padding: 4,
  },

  // Remember Container
  rememberContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 32,
  },
  rememberCheckbox: {
    flexDirection: "row",
    alignItems: "center",
    padding: 4,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    marginRight: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  rememberText: {
    fontSize: 14,
  },
  forgotText: {
    fontSize: 14,
    fontWeight: "600",
  },

  // Login Button
  loginButton: {
    backgroundColor: "#00d4aa",
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 24,
    elevation: 3,
    shadowColor: "#00d4aa",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  loginButtonDesktop: {
    paddingVertical: 18,
    borderRadius: 12,
    marginBottom: 32,
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0.5,
  },

  // Social Login
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  divider: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    marginHorizontal: 12,
    fontSize: 12,
    fontWeight: "500",
  },
  socialContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 32,
    gap: 12,
  },
  socialButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  socialText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: "500",
  },

  // Sign Up Container
  signUpContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 8,
  },
  signUpText: {
    fontSize: 15,
    marginRight: 4,
  },
  signUpLink: {
    fontSize: 15,
    fontWeight: "600",
  },
});

export default LoginScreen;

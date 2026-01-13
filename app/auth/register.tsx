import { MaterialIcons } from "@expo/vector-icons";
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

const RegisterScreen = () => {
  const { colors } = useTheme();
  const { register } = useAuth();

  type RegisterFormData = {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
    phone: string;
  };

  const [formData, setFormData] = useState<RegisterFormData>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const handleInputChange = (field: keyof RegisterFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleRegister = async () => {
    if (
      !formData.firstName ||
      !formData.lastName ||
      !formData.email ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    if (formData.password.length < 8) {
      Alert.alert("Error", "Password must be at least 8 characters");
      return;
    }

    if (!agreedToTerms) {
      Alert.alert("Error", "Please agree to Terms & Conditions");
      return;
    }

    setLoading(true);
    const result = await register(formData);
    setLoading(false);

    if (result?.success) {
      Alert.alert("Success", "Account created successfully!", [
        {
          text: "OK",
          onPress: () => router.replace("/auth/login"),
        },
      ]);
    } else {
      Alert.alert(
        "Registration Failed",
        result?.error || "Something went wrong"
      );
    }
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
                Start Your Trading Journey
              </Text>
            </View>
            <View style={styles.desktopBenefits}>
              <Text style={[styles.benefitsTitle, { color: colors.text }]}>
                Why Join FinLox?
              </Text>
              <View style={styles.benefitItem}>
                <MaterialIcons
                  name="check-circle"
                  size={20}
                  color="#00d4aa"
                  style={styles.benefitIcon}
                />
                <Text style={[styles.benefitText, { color: colors.text }]}>
                  Advanced Trading Algorithms
                </Text>
              </View>
              <View style={styles.benefitItem}>
                <MaterialIcons
                  name="check-circle"
                  size={20}
                  color="#00d4aa"
                  style={styles.benefitIcon}
                />
                <Text style={[styles.benefitText, { color: colors.text }]}>
                  Real-time Market Data
                </Text>
              </View>
              <View style={styles.benefitItem}>
                <MaterialIcons
                  name="check-circle"
                  size={20}
                  color="#00d4aa"
                  style={styles.benefitIcon}
                />
                <Text style={[styles.benefitText, { color: colors.text }]}>
                  Portfolio Analytics
                </Text>
              </View>
              <View style={styles.benefitItem}>
                <MaterialIcons
                  name="check-circle"
                  size={20}
                  color="#00d4aa"
                  style={styles.benefitIcon}
                />
                <Text style={[styles.benefitText, { color: colors.text }]}>
                  Professional Tools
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
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => router.back()}
              >
                <MaterialIcons
                  name="arrow-back"
                  size={24}
                  color={colors.text}
                />
              </TouchableOpacity>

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
                Create Your Trading Account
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
              {isDesktop && (
                <View style={styles.desktopHeader}>
                  <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                  >
                    <MaterialIcons
                      name="arrow-back"
                      size={24}
                      color={colors.text}
                    />
                  </TouchableOpacity>
                  <View style={styles.desktopFormHeader}>
                    <Text style={[styles.formTitle, { color: colors.text }]}>
                      Create Account
                    </Text>
                    <Text
                      style={[
                        styles.formSubtitle,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Join our algorithmic trading platform
                    </Text>
                  </View>
                </View>
              )}

              <View style={styles.formContent}>
                {!isDesktop && (
                  <>
                    <Text style={[styles.formTitle, { color: colors.text }]}>
                      Join FinLox
                    </Text>
                    <Text
                      style={[
                        styles.formSubtitle,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Start your algorithmic trading journey
                    </Text>
                  </>
                )}

                {/* First / Last Name */}
                <View style={styles.nameRow}>
                  {(
                    ["firstName", "lastName"] as (keyof RegisterFormData)[]
                  ).map((field, idx) => (
                    <View
                      key={field}
                      style={[
                        styles.nameInputGroup,
                        idx === 0 && { marginRight: 8 },
                        idx === 1 && { marginLeft: 8 },
                      ]}
                    >
                      <Text style={[styles.inputLabel, { color: colors.text }]}>
                        {field === "firstName" ? "First Name" : "Last Name"} *
                      </Text>
                      <View
                        style={[
                          styles.inputWrapper,
                          { borderColor: colors.border },
                          isDesktop && styles.inputWrapperDesktop,
                        ]}
                      >
                        <MaterialIcons
                          name="person"
                          size={20}
                          color={colors.textSecondary}
                          style={styles.inputIcon}
                        />
                        <TextInput
                          style={[styles.input, { color: colors.text }]}
                          value={formData[field]}
                          onChangeText={(text) =>
                            handleInputChange(field, text)
                          }
                          editable={!loading}
                          placeholder={field === "firstName" ? "John" : "Doe"}
                          placeholderTextColor={colors.textSecondary + "80"}
                        />
                      </View>
                    </View>
                  ))}
                </View>

                {/* Email */}
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: colors.text }]}>
                    Email Address *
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
                      value={formData.email}
                      onChangeText={(text) => handleInputChange("email", text)}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      editable={!loading}
                      placeholder="john@example.com"
                      placeholderTextColor={colors.textSecondary + "80"}
                    />
                  </View>
                </View>

                {/* Password */}
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: colors.text }]}>
                    Password *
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
                      value={formData.password}
                      onChangeText={(text) =>
                        handleInputChange("password", text)
                      }
                      secureTextEntry={!showPassword}
                      editable={!loading}
                      placeholder="••••••••"
                      placeholderTextColor={colors.textSecondary + "80"}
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
                  <Text
                    style={[
                      styles.passwordHint,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Must be at least 8 characters
                  </Text>
                </View>

                {/* Confirm Password */}
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: colors.text }]}>
                    Confirm Password *
                  </Text>
                  <View
                    style={[
                      styles.inputWrapper,
                      { borderColor: colors.border },
                      isDesktop && styles.inputWrapperDesktop,
                    ]}
                  >
                    <MaterialIcons
                      name="lock-outline"
                      size={20}
                      color={colors.textSecondary}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={[styles.input, { color: colors.text }]}
                      value={formData.confirmPassword}
                      onChangeText={(text) =>
                        handleInputChange("confirmPassword", text)
                      }
                      secureTextEntry={!showConfirmPassword}
                      editable={!loading}
                      placeholder="••••••••"
                      placeholderTextColor={colors.textSecondary + "80"}
                    />
                    <TouchableOpacity
                      onPress={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      style={styles.visibilityToggle}
                    >
                      <MaterialIcons
                        name={
                          showConfirmPassword ? "visibility-off" : "visibility"
                        }
                        size={20}
                        color={colors.textSecondary}
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Phone (Optional) */}
                <View style={styles.inputGroup}>
                  <View style={styles.optionalLabelContainer}>
                    <Text style={[styles.inputLabel, { color: colors.text }]}>
                      Phone Number
                    </Text>
                    <Text
                      style={[
                        styles.optionalText,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Optional
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.inputWrapper,
                      { borderColor: colors.border },
                      isDesktop && styles.inputWrapperDesktop,
                    ]}
                  >
                    <MaterialIcons
                      name="phone"
                      size={20}
                      color={colors.textSecondary}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={[styles.input, { color: colors.text }]}
                      value={formData.phone}
                      onChangeText={(text) => handleInputChange("phone", text)}
                      keyboardType="phone-pad"
                      editable={!loading}
                      placeholder="+1 (555) 000-0000"
                      placeholderTextColor={colors.textSecondary + "80"}
                    />
                  </View>
                </View>

                {/* Terms & Conditions */}
                <View style={styles.termsContainer}>
                  <TouchableOpacity
                    style={styles.termsCheckbox}
                    onPress={() => setAgreedToTerms(!agreedToTerms)}
                    activeOpacity={0.7}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        {
                          borderColor: agreedToTerms
                            ? colors.primary
                            : colors.border,
                          backgroundColor: agreedToTerms
                            ? colors.primary
                            : "transparent",
                        },
                      ]}
                    >
                      {agreedToTerms && (
                        <MaterialIcons name="check" size={14} color="#ffffff" />
                      )}
                    </View>
                    <Text style={[styles.termsText, { color: colors.text }]}>
                      I agree to the{" "}
                      <Text
                        style={[styles.termsLink, { color: colors.primary }]}
                      >
                        Terms of Service
                      </Text>{" "}
                      and{" "}
                      <Text
                        style={[styles.termsLink, { color: colors.primary }]}
                      >
                        Privacy Policy
                      </Text>
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Register Button */}
                <TouchableOpacity
                  style={[
                    styles.registerButton,
                    loading && styles.registerButtonDisabled,
                    isDesktop && styles.registerButtonDesktop,
                  ]}
                  onPress={handleRegister}
                  disabled={loading}
                  activeOpacity={0.9}
                >
                  <Text style={styles.registerButtonText}>
                    {loading ? "Creating Account..." : "Create Account"}
                  </Text>
                </TouchableOpacity>

                {/* Back to login */}
                <View style={styles.loginContainer}>
                  <Text
                    style={[styles.loginText, { color: colors.textSecondary }]}
                  >
                    Already have an account?
                  </Text>
                  <TouchableOpacity
                    onPress={() => router.replace("/auth/login")}
                  >
                    <Text style={[styles.loginLink, { color: colors.primary }]}>
                      Sign In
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
    flexGrow: 1,
    paddingBottom: 40,
  },
  scrollContentDesktop: {
    flexDirection: "row",
    minHeight: "100vh",
    overflow: "hidden",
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
  desktopBenefits: {
    marginTop: 40,
  },
  benefitsTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
  },
  benefitItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  benefitIcon: {
    marginRight: 12,
  },
  benefitText: {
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
    paddingTop: isTablet ? 60 : 50,
    paddingBottom: isTablet ? 40 : 30,
  },
  backButton: {
    position: isDesktop ? "relative" : "absolute",
    left: isDesktop ? 0 : 20,
    top: isDesktop ? 0 : 40,
    padding: 8,
    zIndex: 1,
    marginBottom: isDesktop ? 20 : 0,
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
    textAlign: "center",
    paddingHorizontal: 20,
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
  desktopHeader: {
    width: "100%",
    marginBottom: 30,
  },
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
  nameRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  nameInputGroup: {
    flex: 1,
  },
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

  // Optional Label
  optionalLabelContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  optionalText: {
    fontSize: 12,
    opacity: 0.7,
  },
  passwordHint: {
    fontSize: 12,
    marginTop: 6,
    marginLeft: 4,
    fontStyle: "italic",
  },

  // Terms Container
  termsContainer: {
    marginBottom: 32,
    marginTop: 8,
  },
  termsCheckbox: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 4,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    marginRight: 12,
    marginTop: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  termsText: {
    fontSize: 14,
    flex: 1,
    lineHeight: 22,
  },
  termsLink: {
    fontWeight: "600",
  },

  // Register Button
  registerButton: {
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
  registerButtonDesktop: {
    paddingVertical: 18,
    borderRadius: 12,
    marginBottom: 32,
  },
  registerButtonDisabled: {
    opacity: 0.7,
  },
  registerButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0.5,
  },

  // Login Container
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 8,
  },
  loginText: {
    fontSize: 15,
    marginRight: 4,
  },
  loginLink: {
    fontSize: 15,
    fontWeight: "600",
  },
});

export default RegisterScreen;

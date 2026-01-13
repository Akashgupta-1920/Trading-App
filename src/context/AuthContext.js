import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      const authToken = await AsyncStorage.getItem('token');
      
      if (userData && authToken) {
        setUser(JSON.parse(userData));
        setToken(authToken);
      }
    } catch (error) {
      console.log('Error checking auth status:', error);
    } finally {
      setLoading(false);
    }
  };

const login = async (email, password) => {
  try {
    const response = await fetch(
      "https://backend-api-1-bhvz.onrender.com/api/auth/login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      }
    );

    const data = await response.json();
    console.log("LOGIN API RESPONSE:", data);

    if (!response.ok || !data?.access_token) {
      return {
        success: false,
        error: data?.message || "Login failed",
      };
    }

    // ✅ Store ONLY token
    await AsyncStorage.setItem("token", data.access_token);

    setToken(data.access_token);
    setUser({ email }); // minimal placeholder user

    await AsyncStorage.setItem(
      "user",
      JSON.stringify({ email })
    );

    return { success: true };
  } catch (error) {
    console.log("LOGIN ERROR:", error);
    return {
      success: false,
      error: "Network error. Please try again.",
    };
  }
};


  const register = async (userData) => {
    try {
      // API call for registration
      const response = {
        user: {
          id: 2,
          ...userData,
          avatar: null,
          role: 'user',
        },
        token: 'demo_token_456',
      };

      setUser(response.user);
      setToken(response.token);

      await AsyncStorage.setItem('user', JSON.stringify(response.user));
      await AsyncStorage.setItem('token', response.token);

      return { success: true, data: response };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('user');
      await AsyncStorage.removeItem('token');
      setUser(null);
      setToken(null);
    } catch (error) {
      console.log('Error logging out:', error);
    }
  };

  const updateUser = async (userData) => {
    try {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (error) {
      console.log('Error updating user:', error);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      isAuthenticated: !!user,
      login,
      register,
      logout,
      updateUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
};
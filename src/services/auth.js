import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './api';

export const authService = {
  // Login user
  async login(email, password) {
    try {
      const response = await api.post('/auth/login', {
        email,
        password,
        deviceId: 'mobile-device',
        platform: 'mobile',
      });

      // Store tokens
      await this.storeTokens(response.data);
      
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Login failed',
      };
    }
  },

  // Register user
  async register(userData) {
    try {
      const response = await api.post('/auth/register', {
        ...userData,
        deviceId: 'mobile-device',
        platform: 'mobile',
      });

      // Store tokens
      await this.storeTokens(response.data);
      
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Registration failed',
      };
    }
  },

  // Store tokens
  async storeTokens(data) {
    await AsyncStorage.setItem('access_token', data.access_token);
    await AsyncStorage.setItem('refresh_token', data.refresh_token);
    await AsyncStorage.setItem('user', JSON.stringify(data.user));
    
    // Set default headers
    api.defaults.headers.common['Authorization'] = `Bearer ${data.access_token}`;
  },

  // Logout user
  async logout() {
    try {
      // Call logout API
      await api.post('/auth/logout');
    } catch (error) {
      console.log('Logout API error:', error);
    } finally {
      // Clear local storage
      await this.clearTokens();
    }
  },

  // Clear tokens
  async clearTokens() {
    await AsyncStorage.removeItem('access_token');
    await AsyncStorage.removeItem('refresh_token');
    await AsyncStorage.removeItem('user');
    
    // Remove auth header
    delete api.defaults.headers.common['Authorization'];
  },

  // Check if user is authenticated
  async isAuthenticated() {
    try {
      const token = await AsyncStorage.getItem('access_token');
      const user = await AsyncStorage.getItem('user');
      
      if (token && user) {
        // Verify token is still valid
        const isValid = await this.verifyToken(token);
        return isValid;
      }
      
      return false;
    } catch (error) {
      return false;
    }
  },

  // Verify token
  async verifyToken(token) {
    try {
      await api.get('/auth/verify', {
        headers: { Authorization: `Bearer ${token}` }
      });
      return true;
    } catch (error) {
      return false;
    }
  },

  // Refresh token
  async refreshToken() {
    try {
      const refreshToken = await AsyncStorage.getItem('refresh_token');
      
      if (!refreshToken) {
        throw new Error('No refresh token');
      }

      const response = await api.post('/auth/refresh', {
        refresh_token: refreshToken,
      });

      await this.storeTokens(response.data);
      return response.data.access_token;
    } catch (error) {
      await this.clearTokens();
      throw error;
    }
  },

  // Get current user
  async getCurrentUser() {
    try {
      const user = await AsyncStorage.getItem('user');
      return user ? JSON.parse(user) : null;
    } catch (error) {
      return null;
    }
  },

  // Update user profile
  async updateProfile(userData) {
    try {
      const response = await api.put('/auth/profile', userData);
      
      // Update stored user
      const currentUser = await this.getCurrentUser();
      const updatedUser = { ...currentUser, ...response.data };
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Update failed',
      };
    }
  },

  // Change password
  async changePassword(currentPassword, newPassword) {
    try {
      await api.post('/auth/change-password', {
        current_password: currentPassword,
        new_password: newPassword,
      });
      
      return {
        success: true,
        message: 'Password changed successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Password change failed',
      };
    }
  },

  // Request password reset
  async requestPasswordReset(email) {
    try {
      await api.post('/auth/forgot-password', { email });
      
      return {
        success: true,
        message: 'Password reset email sent',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Request failed',
      };
    }
  },

  // Reset password with token
  async resetPassword(token, newPassword) {
    try {
      await api.post('/auth/reset-password', {
        token,
        new_password: newPassword,
      });
      
      return {
        success: true,
        message: 'Password reset successful',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Reset failed',
      };
    }
  },

  // Verify email
  async verifyEmail(token) {
    try {
      await api.post('/auth/verify-email', { token });
      
      return {
        success: true,
        message: 'Email verified successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Verification failed',
      };
    }
  },

  // Enable 2FA
  async enable2FA() {
    try {
      const response = await api.post('/auth/2fa/enable');
      
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Failed to enable 2FA',
      };
    }
  },

  // Verify 2FA
  async verify2FA(code) {
    try {
      await api.post('/auth/2fa/verify', { code });
      
      return {
        success: true,
        message: '2FA verified successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || '2FA verification failed',
      };
    }
  },

  // Disable 2FA
  async disable2FA(code) {
    try {
      await api.post('/auth/2fa/disable', { code });
      
      return {
        success: true,
        message: '2FA disabled successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Failed to disable 2FA',
      };
    }
  },

  // Get session history
  async getSessions() {
    try {
      const response = await api.get('/auth/sessions');
      return response.data;
    } catch (error) {
      return [];
    }
  },

  // Revoke session
  async revokeSession(sessionId) {
    try {
      await api.delete(`/auth/sessions/${sessionId}`);
      
      return {
        success: true,
        message: 'Session revoked',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Failed to revoke session',
      };
    }
  },

  // Connect broker
  async connectBroker(brokerData) {
    try {
      const response = await api.post('/auth/broker/connect', brokerData);
      
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Broker connection failed',
      };
    }
  },

  // Disconnect broker
  async disconnectBroker(brokerId) {
    try {
      await api.delete(`/auth/broker/${brokerId}`);
      
      return {
        success: true,
        message: 'Broker disconnected',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Failed to disconnect broker',
      };
    }
  },

  // Get connected brokers
  async getBrokers() {
    try {
      const response = await api.get('/auth/brokers');
      return response.data;
    } catch (error) {
      return [];
    }
  },

  // Check broker connection
  async checkBrokerConnection(brokerId) {
    try {
      const response = await api.get(`/auth/broker/${brokerId}/status`);
      return response.data;
    } catch (error) {
      return {
        connected: false,
        message: 'Connection check failed',
      };
    }
  },
};

export default authService;
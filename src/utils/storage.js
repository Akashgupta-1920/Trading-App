/**
 * AsyncStorage utilities for Finlox trading app
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// Keys for AsyncStorage
export const StorageKeys = {
  USER_DATA: 'user_data',
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  NOTIFICATION_SETTINGS: 'notification_settings',
  PUSH_TOKEN: 'push_token',
  DEVICE_ID: 'device_id',
  RECENT_SEARCHES: 'recent_searches',
  WATCHLIST: 'watchlist',
  PORTFOLIO_DATA: 'portfolio_data',
  MARKET_DATA: 'market_data',
  APP_SETTINGS: 'app_settings',
  TRADING_PREFERENCES: 'trading_preferences',
};

// Save data to AsyncStorage
export const saveData = async (key, data) => {
  try {
    const jsonValue = JSON.stringify(data);
    await AsyncStorage.setItem(key, jsonValue);
    return true;
  } catch (error) {
    console.error('Error saving data:', error);
    return false;
  }
};

// Get data from AsyncStorage
export const getData = async (key) => {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (error) {
    console.error('Error getting data:', error);
    return null;
  }
};

// Remove data from AsyncStorage
export const removeData = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error('Error removing data:', error);
    return false;
  }
};

// Clear all AsyncStorage data
export const clearAllData = async () => {
  try {
    await AsyncStorage.clear();
    return true;
  } catch (error) {
    console.error('Error clearing data:', error);
    return false;
  }
};

// Save user data
export const saveUserData = async (userData) => {
  return await saveData(StorageKeys.USER_DATA, userData);
};

// Get user data
export const getUserData = async () => {
  return await getData(StorageKeys.USER_DATA);
};

// Save auth tokens
export const saveAuthTokens = async (authToken, refreshToken) => {
  await AsyncStorage.multiSet([
    [StorageKeys.AUTH_TOKEN, authToken],
    [StorageKeys.REFRESH_TOKEN, refreshToken || ''],
  ]);
};

// Get auth token
export const getAuthToken = async () => {
  return await AsyncStorage.getItem(StorageKeys.AUTH_TOKEN);
};

// Get refresh token
export const getRefreshToken = async () => {
  return await AsyncStorage.getItem(StorageKeys.REFRESH_TOKEN);
};

// Clear auth data (logout)
export const clearAuthData = async () => {
  await AsyncStorage.multiRemove([
    StorageKeys.AUTH_TOKEN,
    StorageKeys.REFRESH_TOKEN,
    StorageKeys.USER_DATA,
  ]);
};

// Add to recent searches
export const addToRecentSearches = async (searchItem) => {
  try {
    const recentSearches = await getData(StorageKeys.RECENT_SEARCHES) || [];
    
    // Remove if already exists
    const filtered = recentSearches.filter(item => item.id !== searchItem.id);
    
    // Add to beginning
    filtered.unshift(searchItem);
    
    // Keep only last 10 items
    const updated = filtered.slice(0, 10);
    
    await saveData(StorageKeys.RECENT_SEARCHES, updated);
    return updated;
  } catch (error) {
    console.error('Error adding to recent searches:', error);
    return [];
  }
};

// Clear recent searches
export const clearRecentSearches = async () => {
  return await removeData(StorageKeys.RECENT_SEARCHES);
};

// Save watchlist
export const saveWatchlist = async (watchlist) => {
  return await saveData(StorageKeys.WATCHLIST, watchlist);
};

// Get watchlist
export const getWatchlist = async () => {
  return await getData(StorageKeys.WATCHLIST) || [];
};

// Add symbol to watchlist
export const addToWatchlist = async (symbol) => {
  const watchlist = await getWatchlist();
  
  // Check if already exists
  if (watchlist.some(item => item.symbol === symbol.symbol)) {
    return watchlist;
  }
  
  const updated = [...watchlist, symbol];
  await saveWatchlist(updated);
  return updated;
};

// Remove symbol from watchlist
export const removeFromWatchlist = async (symbol) => {
  const watchlist = await getWatchlist();
  const updated = watchlist.filter(item => item.symbol !== symbol);
  await saveWatchlist(updated);
  return updated;
};

// Cache market data
export const cacheMarketData = async (key, data, ttl = 300) => { // 5 minutes default
  const cache = {
    data,
    timestamp: Date.now(),
    ttl: ttl * 1000, // Convert to milliseconds
  };
  
  return await saveData(`${StorageKeys.MARKET_DATA}_${key}`, cache);
};

// Get cached market data
export const getCachedMarketData = async (key) => {
  const cache = await getData(`${StorageKeys.MARKET_DATA}_${key}`);
  
  if (!cache || !cache.timestamp) {
    return null;
  }
  
  const now = Date.now();
  if (now - cache.timestamp > cache.ttl) {
    // Cache expired
    await removeData(`${StorageKeys.MARKET_DATA}_${key}`);
    return null;
  }
  
  return cache.data;
};

// Get all storage keys
export const getAllKeys = async () => {
  try {
    return await AsyncStorage.getAllKeys();
  } catch (error) {
    console.error('Error getting keys:', error);
    return [];
  }
};

// Get multiple items
export const getMultiple = async (keys) => {
  try {
    const values = await AsyncStorage.multiGet(keys);
    return values.reduce((acc, [key, value]) => {
      acc[key] = value != null ? JSON.parse(value) : null;
      return acc;
    }, {});
  } catch (error) {
    console.error('Error getting multiple items:', error);
    return {};
  }
};

// Merge data
export const mergeData = async (key, value) => {
  try {
    await AsyncStorage.mergeItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error('Error merging data:', error);
    return false;
  }
};

// Check if key exists
export const keyExists = async (key) => {
  try {
    const value = await AsyncStorage.getItem(key);
    return value !== null;
  } catch (error) {
    console.error('Error checking key:', error);
    return false;
  }
};
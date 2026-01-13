import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from '../../context/ThemeContext';

const MarketWatch = () => {
  const { colors } = useTheme();
  const [watchlist, setWatchlist] = useState([
    { symbol: 'NIFTY 50', price: 21500.50, change: 125.75, changePercent: 0.59 },
    { symbol: 'BANKNIFTY', price: 47250.25, change: 280.50, changePercent: 0.60 },
    { symbol: 'RELIANCE', price: 2485.60, change: 35.75, changePercent: 1.46 },
    { symbol: 'TCS', price: 3400.25, change: -12.50, changePercent: -0.37 },
    { symbol: 'HDFCBANK', price: 1620.80, change: 8.25, changePercent: 0.51 },
    { symbol: 'INFY', price: 1505.40, change: 20.75, changePercent: 1.40 },
  ]);

  const renderItem = (item, index) => {
    const isPositive = item.change >= 0;
    
    return (
      <View 
        key={index} 
        style={[styles.item, { 
          backgroundColor: colors.card,
          borderBottomColor: colors.border 
        }]}
      >
        <View style={styles.symbolContainer}>
          <Text style={[styles.symbol, { color: colors.text }]}>
            {item.symbol}
          </Text>
          <Text style={[styles.price, { color: colors.text }]}>
            ₹{item.price.toLocaleString('en-IN')}
          </Text>
        </View>
        <View style={styles.changeContainer}>
          <Text style={[
            styles.change, 
            { color: isPositive ? colors.success : colors.error }
          ]}>
            {isPositive ? '+' : ''}{item.change.toFixed(2)}
          </Text>
          <Text style={[
            styles.changePercent,
            { color: isPositive ? colors.success : colors.error }
          ]}>
            ({isPositive ? '+' : ''}{item.changePercent}%)
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          Market Watch
        </Text>
        <TouchableOpacity>
          <Icon name="add" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {watchlist.map(renderItem)}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  item: {
    padding: 12,
    marginRight: 12,
    borderRadius: 8,
    minWidth: 140,
    borderBottomWidth: 1,
  },
  symbolContainer: {
    marginBottom: 8,
  },
  symbol: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  change: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
  changePercent: {
    fontSize: 12,
  },
});

export default MarketWatch;
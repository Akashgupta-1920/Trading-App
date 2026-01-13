import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const StatCard = ({ title, value, change, isPositive, icon }) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.textSecondary }]}>
          {title}
        </Text>
        {icon && (
          <Text style={[styles.icon, { color: colors.primary }]}>
            {icon}
          </Text>
        )}
      </View>
      <Text style={[styles.value, { color: colors.text }]}>
        {value}
      </Text>
      {change && (
        <View style={styles.changeContainer}>
          <Text style={[
            styles.changeText,
            { 
              color: isPositive ? colors.success : colors.error,
              backgroundColor: isPositive ? 
                `${colors.success}20` : `${colors.error}20`
            }
          ]}>
            {isPositive ? '↑' : '↓'} {change}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 12,
    fontWeight: '500',
  },
  icon: {
    fontSize: 18,
  },
  value: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  changeContainer: {
    marginTop: 4,
  },
  changeText: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
});

export default StatCard;
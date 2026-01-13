import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { BarChart as RNBarChart } from 'react-native-chart-kit';
import { useTheme } from '../../context/ThemeContext';

const { width } = Dimensions.get('window');

const BarChart = ({ title, data, height = 250, showValues = true, showAxis = true }) => {
  const { colors } = useTheme();
  const [selectedFilter, setSelectedFilter] = useState('weekly');

  const filters = [
    { label: 'Daily', value: 'daily' },
    { label: 'Weekly', value: 'weekly' },
    { label: 'Monthly', value: 'monthly' },
    { label: 'Yearly', value: 'yearly' },
  ];

  const chartData = data || {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        data: [20, 45, 28, 80, 99, 43, 50],
      },
    ],
  };

  const chartConfig = {
    backgroundColor: colors.card,
    backgroundGradientFrom: colors.card,
    backgroundGradientTo: colors.card,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(0, 212, 170, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    barPercentage: 0.7,
    fillShadowGradient: colors.primary,
    fillShadowGradientOpacity: 0.8,
    propsForBackgroundLines: {
      stroke: colors.border,
      strokeOpacity: 0.3,
    },
  };

  const getMaxValue = () => {
    if (!chartData.datasets[0]?.data.length) return 100;
    return Math.max(...chartData.datasets[0].data);
  };

  const renderBarValues = () => {
    if (!showValues) return null;

    return (
      <View style={styles.barValuesContainer}>
        {chartData.datasets[0].data.map((value, index) => (
          <View
            key={index}
            style={[
              styles.barValue,
              {
                left: (index * (width - 120) / chartData.labels.length) + 70,
                bottom: (value / getMaxValue()) * (height - 100) + 20,
              }
            ]}
          >
            <Text style={[styles.barValueText, { color: colors.text }]}>
              {value}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  const renderStats = () => {
    const data = chartData.datasets[0].data;
    const total = data.reduce((sum, val) => sum + val, 0);
    const average = total / data.length;
    const max = Math.max(...data);
    const min = Math.min(...data);

    return (
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Total
          </Text>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {total.toLocaleString('en-IN')}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Average
          </Text>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {average.toFixed(1)}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Peak
          </Text>
          <Text style={[styles.statValue, { color: '#10b981' }]}>
            {max}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Low
          </Text>
          <Text style={[styles.statValue, { color: '#ef4444' }]}>
            {min}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          {title || 'Trade Distribution'}
        </Text>
        <View style={styles.filterContainer}>
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter.value}
              style={[
                styles.filterButton,
                {
                  backgroundColor: selectedFilter === filter.value 
                    ? colors.primary 
                    : colors.surface,
                }
              ]}
              onPress={() => setSelectedFilter(filter.value)}
            >
              <Text style={[
                styles.filterText,
                {
                  color: selectedFilter === filter.value 
                    ? '#ffffff' 
                    : colors.text,
                }
              ]}>
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Stats */}
      {renderStats()}

      {/* Chart Container */}
      <View style={styles.chartWrapper}>
        <RNBarChart
          data={chartData}
          width={width - 64}
          height={height}
          chartConfig={chartConfig}
          style={styles.chart}
          showBarTops={false}
          withCustomBarColorFromData={true}
          flatColor={true}
          fromZero={true}
          yAxisLabel=""
          yAxisSuffix=""
          segments={5}
        />
        {renderBarValues()}
      </View>

      {/* X-axis labels */}
      {showAxis && (
        <View style={styles.xAxisContainer}>
          {chartData.labels.map((label, index) => (
            <View key={index} style={styles.xAxisLabel}>
              <Text style={[styles.xAxisText, { color: colors.textSecondary }]}>
                {label}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: colors.primary }]} />
          <Text style={[styles.legendText, { color: colors.text }]}>
            Trade Count
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: colors.secondary }]} />
          <Text style={[styles.legendText, { color: colors.text }]}>
            Target vs Actual
          </Text>
        </View>
      </View>

      {/* Insights */}
      <View style={styles.insightsContainer}>
        <Text style={[styles.insightsTitle, { color: colors.text }]}>
          Insights
        </Text>
        <View style={styles.insightsGrid}>
          <View style={[styles.insightItem, { backgroundColor: colors.surface }]}>
            <Text style={[styles.insightLabel, { color: colors.textSecondary }]}>
              Best Day
            </Text>
            <Text style={[styles.insightValue, { color: '#10b981' }]}>
              Friday (+99)
            </Text>
          </View>
          <View style={[styles.insightItem, { backgroundColor: colors.surface }]}>
            <Text style={[styles.insightLabel, { color: colors.textSecondary }]}>
              Worst Day
            </Text>
            <Text style={[styles.insightValue, { color: '#ef4444' }]}>
              Monday (+20)
            </Text>
          </View>
          <View style={[styles.insightItem, { backgroundColor: colors.surface }]}>
            <Text style={[styles.insightLabel, { color: colors.textSecondary }]}>
              Trend
            </Text>
            <Text style={[styles.insightValue, { color: '#3b82f6' }]}>
              ↗️ Rising
            </Text>
          </View>
          <View style={[styles.insightItem, { backgroundColor: colors.surface }]}>
            <Text style={[styles.insightLabel, { color: colors.textSecondary }]}>
              Consistency
            </Text>
            <Text style={[styles.insightValue, { color: colors.text }]}>
              ⭐ 78%
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    margin: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  filterContainer: {
    flexDirection: 'row',
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginLeft: 8,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  chartWrapper: {
    position: 'relative',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  barValuesContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  barValue: {
    position: 'absolute',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignItems: 'center',
  },
  barValueText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  xAxisContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingHorizontal: 30,
  },
  xAxisLabel: {
    flex: 1,
    alignItems: 'center',
  },
  xAxisText: {
    fontSize: 10,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
  },
  insightsContainer: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  insightsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  insightsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  insightItem: {
    width: '48%',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  insightLabel: {
    fontSize: 11,
    marginBottom: 4,
  },
  insightValue: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default BarChart;
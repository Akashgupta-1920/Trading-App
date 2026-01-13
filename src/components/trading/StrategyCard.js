import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const StrategyCard = ({
  id,
  name,
  description,
  type,
  status = 'stopped',
  performance = {},
  onStart,
  onStop,
  onEdit,
  onDelete,
  onViewDetails,
  showActions = true,
  compact = false,
}) => {
  const { colors } = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);

  const {
    pnl = 0,
    winRate = 0,
    totalTrades = 0,
    sharpeRatio = 0,
    maxDrawdown = 0,
  } = performance;

  const isRunning = status === 'running';
  const isPaused = status === 'paused';
  const isStopped = status === 'stopped';
  const isProfit = pnl >= 0;

  const getStatusColor = () => {
    switch (status) {
      case 'running':
        return '#10b981';
      case 'paused':
        return '#f59e0b';
      case 'stopped':
        return '#ef4444';
      default:
        return colors.textSecondary;
    }
  };

  const getTypeColor = () => {
    switch (type) {
      case 'momentum':
        return '#3b82f6';
      case 'mean-reversion':
        return '#00d4aa';
      case 'breakout':
        return '#8b5cf6';
      case 'scalping':
        return '#f59e0b';
      case 'options':
        return '#ec4899';
      case 'hedging':
        return '#10b981';
      default:
        return colors.primary;
    }
  };

  const getTypeIcon = () => {
    switch (type) {
      case 'momentum':
        return '⚡';
      case 'mean-reversion':
        return '🔄';
      case 'breakout':
        return '📈';
      case 'scalping':
        return '🎯';
      case 'options':
        return '📊';
      case 'hedging':
        return '🛡️';
      default:
        return '🤖';
    }
  };

  const handleToggle = () => {
    if (isRunning) {
      onStop?.(id);
    } else {
      onStart?.(id);
    }
  };

  if (compact) {
    return (
      <TouchableOpacity 
        style={[styles.compactContainer, { backgroundColor: colors.card }]}
        onPress={() => setIsExpanded(!isExpanded)}
      >
        <View style={styles.compactHeader}>
          <View style={styles.compactSymbol}>
            <View style={[
              styles.compactTypeBadge,
              { backgroundColor: `${getTypeColor()}20` }
            ]}>
              <Text style={[styles.compactTypeIcon, { color: getTypeColor() }]}>
                {getTypeIcon()}
              </Text>
            </View>
            <View>
              <Text style={[styles.compactName, { color: colors.text }]}>
                {name}
              </Text>
              <Text style={[styles.compactType, { color: colors.textSecondary }]}>
                {type}
              </Text>
            </View>
          </View>
          
          <View style={styles.compactStatus}>
            <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
            <Text style={[styles.compactStatusText, { color: getStatusColor() }]}>
              {status}
            </Text>
          </View>
        </View>

        {isExpanded && (
          <View style={styles.compactExpanded}>
            <View style={styles.compactMetrics}>
              <View style={styles.compactMetric}>
                <Text style={[styles.compactMetricLabel, { color: colors.textSecondary }]}>
                  P&L
                </Text>
                <Text style={[
                  styles.compactMetricValue,
                  { color: isProfit ? '#10b981' : '#ef4444' }
                ]}>
                  {isProfit ? '+' : ''}₹{Math.abs(pnl).toLocaleString('en-IN')}
                </Text>
              </View>
              <View style={styles.compactMetric}>
                <Text style={[styles.compactMetricLabel, { color: colors.textSecondary }]}>
                  Win Rate
                </Text>
                <Text style={[styles.compactMetricValue, { color: colors.text }]}>
                  {winRate}%
                </Text>
              </View>
              <View style={styles.compactMetric}>
                <Text style={[styles.compactMetricLabel, { color: colors.textSecondary }]}>
                  Trades
                </Text>
                <Text style={[styles.compactMetricValue, { color: colors.text }]}>
                  {totalTrades}
                </Text>
              </View>
            </View>

            <TouchableOpacity 
              style={[styles.compactAction, { backgroundColor: colors.primary }]}
              onPress={() => onViewDetails?.(id)}
            >
              <Text style={[styles.compactActionText, { color: '#ffffff' }]}>
                View Details
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.strategyInfo}>
          <View style={[styles.typeBadge, { backgroundColor: `${getTypeColor()}20` }]}>
            <Text style={[styles.typeIcon, { color: getTypeColor() }]}>
              {getTypeIcon()}
            </Text>
          </View>
          <View style={styles.nameContainer}>
            <Text style={[styles.name, { color: colors.text }]}>
              {name}
            </Text>
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              {description || 'Algorithmic trading strategy'}
            </Text>
          </View>
        </View>
        
        <View style={styles.statusContainer}>
          <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor()}20` }]}>
            <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
            <Text style={[styles.statusText, { color: getStatusColor() }]}>
              {status.toUpperCase()}
            </Text>
          </View>
          <Switch
            value={isRunning}
            onValueChange={handleToggle}
            trackColor={{ false: colors.border, true: getStatusColor() }}
            thumbColor="#ffffff"
          />
        </View>
      </View>

      {/* Performance Metrics */}
      <View style={styles.metrics}>
        <View style={styles.metricItem}>
          <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
            P&L
          </Text>
          <Text style={[
            styles.metricValue,
            { color: isProfit ? '#10b981' : '#ef4444' }
          ]}>
            {isProfit ? '+' : ''}₹{Math.abs(pnl).toLocaleString('en-IN')}
          </Text>
        </View>
        
        <View style={styles.metricItem}>
          <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
            Win Rate
          </Text>
          <Text style={[styles.metricValue, { color: colors.text }]}>
            {winRate}%
          </Text>
        </View>
        
        <View style={styles.metricItem}>
          <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
            Trades
          </Text>
          <Text style={[styles.metricValue, { color: colors.text }]}>
            {totalTrades}
          </Text>
        </View>
        
        <View style={styles.metricItem}>
          <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
            Sharpe
          </Text>
          <Text style={[styles.metricValue, { color: sharpeRatio >= 1 ? '#10b981' : '#ef4444' }]}>
            {sharpeRatio.toFixed(2)}
          </Text>
        </View>
        
        <View style={styles.metricItem}>
          <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
            Max DD
          </Text>
          <Text style={[styles.metricValue, { color: maxDrawdown <= -5 ? '#ef4444' : '#f59e0b' }]}>
            {maxDrawdown}%
          </Text>
        </View>
      </View>

      {/* Configuration Summary */}
      <View style={styles.configSummary}>
        <View style={styles.configItem}>
          <Text style={[styles.configLabel, { color: colors.textSecondary }]}>
            Instruments
          </Text>
          <Text style={[styles.configValue, { color: colors.text }]}>
            NIFTY 50, BANKNIFTY
          </Text>
        </View>
        <View style={styles.configItem}>
          <Text style={[styles.configLabel, { color: colors.textSecondary }]}>
            Time Frame
          </Text>
          <Text style={[styles.configValue, { color: colors.text }]}>
            5 min
          </Text>
        </View>
        <View style={styles.configItem}>
          <Text style={[styles.configLabel, { color: colors.textSecondary }]}>
            Capital
          </Text>
          <Text style={[styles.configValue, { color: colors.text }]}>
            ₹1,00,000
          </Text>
        </View>
        <View style={styles.configItem}>
          <Text style={[styles.configLabel, { color: colors.textSecondary }]}>
            Risk/Trd
          </Text>
          <Text style={[styles.configValue, { color: colors.text }]}>
            2%
          </Text>
        </View>
      </View>

      {/* Actions */}
      {showActions && (
        <View style={styles.actions}>
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: colors.surface }]}
            onPress={() => onEdit?.(id)}
          >
            <Text style={[styles.actionText, { color: colors.text }]}>
              Edit
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: colors.surface }]}
            onPress={() => onViewDetails?.(id)}
          >
            <Text style={[styles.actionText, { color: colors.text }]}>
              Details
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: colors.surface }]}
            onPress={() => {/* Backtest */}}
          >
            <Text style={[styles.actionText, { color: colors.text }]}>
              Backtest
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: '#ef444420' }]}
            onPress={() => onDelete?.(id)}
          >
            <Text style={[styles.actionText, { color: '#ef4444' }]}>
              Delete
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Recent Activity */}
      <View style={styles.activity}>
        <Text style={[styles.activityTitle, { color: colors.text }]}>
          Recent Activity
        </Text>
        <View style={styles.activityItems}>
          <View style={styles.activityItem}>
            <View style={[styles.activityDot, { backgroundColor: '#10b981' }]} />
            <Text style={[styles.activityText, { color: colors.text }]}>
              BUY executed @ ₹18,200
            </Text>
            <Text style={[styles.activityTime, { color: colors.textSecondary }]}>
              10:30 AM
            </Text>
          </View>
          <View style={styles.activityItem}>
            <View style={[styles.activityDot, { backgroundColor: '#ef4444' }]} />
            <Text style={[styles.activityText, { color: colors.text }]}>
              SELL executed @ ₹18,250
            </Text>
            <Text style={[styles.activityTime, { color: colors.textSecondary }]}>
              11:15 AM
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // Full Card Styles
  container: {
    borderRadius: 16,
    padding: 16,
    margin: 8,
    marginHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  strategyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  typeBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  typeIcon: {
    fontSize: 24,
  },
  nameContainer: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  description: {
    fontSize: 12,
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  metrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  metricItem: {
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 10,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  configSummary: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  configItem: {
    width: '48%',
    marginBottom: 12,
  },
  configLabel: {
    fontSize: 10,
    marginBottom: 2,
    color: '#64748b',
  },
  configValue: {
    fontSize: 12,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  activity: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  activityItems: {
    marginTop: 4,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  activityText: {
    flex: 1,
    fontSize: 12,
  },
  activityTime: {
    fontSize: 10,
    marginLeft: 8,
  },

  // Compact Card Styles
  compactContainer: {
    borderRadius: 12,
    padding: 12,
    margin: 4,
    marginHorizontal: 16,
  },
  compactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  compactSymbol: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  compactTypeBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  compactTypeIcon: {
    fontSize: 18,
  },
  compactName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  compactType: {
    fontSize: 10,
  },
  compactStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  compactStatusText: {
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 4,
  },
  compactExpanded: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  compactMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  compactMetric: {
    alignItems: 'center',
  },
  compactMetricLabel: {
    fontSize: 9,
    marginBottom: 2,
  },
  compactMetricValue: {
    fontSize: 12,
    fontWeight: '600',
  },
  compactAction: {
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  compactActionText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default StrategyCard;
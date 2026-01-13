import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const PositionCard = ({
  symbol,
  quantity,
  avgPrice,
  currentPrice,
  pnl,
  pnlPercentage,
  type = 'equity',
  onClose,
  onEdit,
  showActions = true,
}) => {
  const { colors } = useTheme();
  
  const isProfit = pnl >= 0;
  const positionValue = quantity * currentPrice;
  const investment = quantity * avgPrice;

  const getTypeColor = () => {
    switch (type) {
      case 'equity':
        return '#3b82f6';
      case 'futures':
        return '#00d4aa';
      case 'options':
        return '#8b5cf6';
      case 'commodity':
        return '#f59e0b';
      case 'forex':
        return '#ec4899';
      default:
        return colors.primary;
    }
  };

  const getTypeIcon = () => {
    switch (type) {
      case 'equity':
        return '📈';
      case 'futures':
        return '⏳';
      case 'options':
        return '📊';
      case 'commodity':
        return '⚖️';
      case 'forex':
        return '💱';
      default:
        return '📊';
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.symbolContainer}>
          <View style={[styles.typeBadge, { backgroundColor: `${getTypeColor()}20` }]}>
            <Text style={[styles.typeIcon, { color: getTypeColor() }]}>
              {getTypeIcon()}
            </Text>
          </View>
          <View>
            <Text style={[styles.symbol, { color: colors.text }]}>
              {symbol}
            </Text>
            <Text style={[styles.typeLabel, { color: colors.textSecondary }]}>
              {type.toUpperCase()}
            </Text>
          </View>
        </View>
        
        <View style={styles.pnlContainer}>
          <Text style={[
            styles.pnl,
            { color: isProfit ? '#10b981' : '#ef4444' }
          ]}>
            {isProfit ? '+' : ''}₹{Math.abs(pnl).toLocaleString('en-IN')}
          </Text>
          <Text style={[
            styles.pnlPercentage,
            { color: isProfit ? '#10b981' : '#ef4444' }
          ]}>
            ({isProfit ? '+' : ''}{Number(pnlPercentage || 0).toFixed(2) || ((pnl / investment) * 100).toFixed(2)}%)
          </Text>
        </View>
      </View>

      {/* Details */}
      <View style={styles.details}>
        <View style={styles.detailRow}>
          <View style={styles.detailItem}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
              Quantity
            </Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>
              {quantity.toLocaleString('en-IN')}
            </Text>
          </View>
          
          <View style={styles.detailItem}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
              Avg Price
            </Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>
              ₹{avgPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </Text>
          </View>
          
          <View style={styles.detailItem}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
              Current
            </Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>
              ₹{currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <View style={styles.detailItem}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
              Investment
            </Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>
              ₹{investment.toLocaleString('en-IN', { minimumFractionDigits: 0 })}
            </Text>
          </View>
          
          <View style={styles.detailItem}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
              Current Value
            </Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>
              ₹{positionValue.toLocaleString('en-IN', { minimumFractionDigits: 0 })}
            </Text>
          </View>
          
          <View style={styles.detailItem}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
              Daily Change
            </Text>
            <Text style={[
              styles.detailValue,
              { color: Math.random() > 0.5 ? '#10b981' : '#ef4444' }
            ]}>
              {Math.random() > 0.5 ? '+' : ''}{(positionValue * 0.01).toLocaleString('en-IN', { minimumFractionDigits: 0 })}
            </Text>
          </View>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressLabels}>
          <Text style={[styles.progressLabel, { color: colors.textSecondary }]}>
            Break Even: ₹{(avgPrice * 1.02).toFixed(2)}
          </Text>
          <Text style={[styles.progressLabel, { color: colors.textSecondary }]}>
            Target: ₹{(avgPrice * 1.1).toFixed(2)}
          </Text>
        </View>
        <View style={[styles.progressBar, { backgroundColor: colors.surface }]}>
          <View 
            style={[
              styles.progressFill,
              { 
                width: `${((currentPrice - avgPrice * 0.95) / (avgPrice * 0.15)) * 100}%`,
                backgroundColor: isProfit ? '#10b981' : '#ef4444',
              }
            ]} 
          />
          <View style={[styles.marker, { left: '50%', backgroundColor: colors.textSecondary }]} />
          <View style={[styles.marker, { left: '70%', backgroundColor: '#10b981' }]} />
        </View>
        <View style={styles.progressMarkers}>
          <Text style={[styles.markerLabel, { color: '#ef4444' }]}>SL</Text>
          <Text style={[styles.markerLabel, { color: colors.textSecondary }]}>BE</Text>
          <Text style={[styles.markerLabel, { color: '#10b981' }]}>TG</Text>
        </View>
      </View>

      {/* Actions */}
      {showActions && (
        <View style={styles.actions}>
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: `${colors.primary}20` }]}
            onPress={onEdit}
          >
            <Text style={[styles.actionText, { color: colors.primary }]}>
              Edit SL/TG
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: '#10b98120' }]}
          >
            <Text style={[styles.actionText, { color: '#10b981' }]}>
              Add More
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: '#ef444420' }]}
            onPress={onClose}
          >
            <Text style={[styles.actionText, { color: '#ef4444' }]}>
              Close Position
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Footer */}
      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <Text style={[styles.footerText, { color: colors.textSecondary }]}>
          Opened: {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
        </Text>
        <View style={[
          styles.statusBadge,
          { backgroundColor: isProfit ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)' }
        ]}>
          <Text style={[
            styles.statusText,
            { color: isProfit ? '#10b981' : '#ef4444' }
          ]}>
            {isProfit ? 'PROFIT' : 'LOSS'}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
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
  symbolContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  typeIcon: {
    fontSize: 20,
  },
  symbol: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  typeLabel: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  pnlContainer: {
    alignItems: 'flex-end',
  },
  pnl: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  pnlPercentage: {
    fontSize: 12,
    fontWeight: '600',
  },
  details: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  detailItem: {
    flex: 1,
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 10,
    marginBottom: 4,
    textAlign: 'center',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 10,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    marginBottom: 4,
    position: 'relative',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    position: 'absolute',
    left: 0,
  },
  marker: {
    position: 'absolute',
    top: -3,
    width: 12,
    height: 12,
    borderRadius: 6,
    transform: [{ translateX: -6 }],
  },
  progressMarkers: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  markerLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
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
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
  },
  footerText: {
    fontSize: 11,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
});

export default PositionCard;
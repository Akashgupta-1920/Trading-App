import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, Platform } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { LineChart } from 'react-native-chart-kit';
import Svg, { Path, G, Line, Rect, Text as SvgText } from 'react-native-svg';

const { width } = Dimensions.get('window');

const CandleChart = ({ data, height = 300, showGrid = true, showTooltip = true }) => {
  const { colors } = useTheme();
  const chartRef = useRef(null);

  // Sample candle data
  const candleData = data || [
    { time: '9:15', open: 18000, high: 18100, low: 17950, close: 18050 },
    { time: '10:00', open: 18050, high: 18150, low: 18000, close: 18100 },
    { time: '11:00', open: 18100, high: 18180, low: 18080, close: 18120 },
    { time: '12:00', open: 18120, high: 18150, low: 18070, close: 18100 },
    { time: '13:00', open: 18100, high: 18180, low: 18050, close: 18150 },
    { time: '14:00', open: 18150, high: 18200, low: 18100, close: 18180 },
    { time: '15:00', open: 18180, high: 18250, low: 18150, close: 18200 },
  ];

  const calculateExtremes = () => {
    let max = -Infinity;
    let min = Infinity;
    candleData.forEach(candle => {
      max = Math.max(max, candle.high);
      min = Math.min(min, candle.low);
    });
    return { max, min };
  };

  const { max, min } = calculateExtremes();
  const range = max - min;
  const candleWidth = (width - 80) / candleData.length * 0.7;

  const renderCandles = () => {
    return candleData.map((candle, index) => {
      const x = (index * (width - 80) / candleData.length) + 40;
      const isBullish = candle.close >= candle.open;
      const color = isBullish ? '#10b981' : '#ef4444';
      
      const highY = height - 60 - ((candle.high - min) / range * (height - 80));
      const lowY = height - 60 - ((candle.low - min) / range * (height - 80));
      const openY = height - 60 - ((candle.open - min) / range * (height - 80));
      const closeY = height - 60 - ((candle.close - min) / range * (height - 80));
      
      const top = Math.min(openY, closeY);
      const bodyHeight = Math.abs(closeY - openY) || 1;

      return (
        <G key={index}>
          {/* Wick */}
          <Line
            x1={x + candleWidth/2}
            y1={highY}
            x2={x + candleWidth/2}
            y2={lowY}
            stroke={color}
            strokeWidth="1"
          />
          {/* Body */}
          <Rect
            x={x}
            y={top}
            width={candleWidth}
            height={bodyHeight}
            fill={color}
            stroke={color}
            strokeWidth="1"
          />
          {/* Time label */}
          {index % 2 === 0 && (
            <SvgText
              x={x + candleWidth/2}
              y={height - 20}
              fill={colors.textSecondary}
              fontSize="10"
              textAnchor="middle"
            >
              {candle.time}
            </SvgText>
          )}
        </G>
      );
    });
  };

  const renderGrid = () => {
    const gridLines = 5;
    const lines = [];
    
    for (let i = 0; i <= gridLines; i++) {
      const y = 30 + (i * (height - 80) / gridLines);
      const value = min + (gridLines - i) * (range / gridLines);
      
      lines.push(
        <G key={`grid-${i}`}>
          <Line
            x1={40}
            y1={y}
            x2={width - 40}
            y2={y}
            stroke={colors.border}
            strokeWidth="0.5"
            strokeDasharray="4,4"
          />
          <SvgText
            x={30}
            y={y + 4}
            fill={colors.textSecondary}
            fontSize="10"
            textAnchor="end"
          >
            {value.toFixed(0)}
          </SvgText>
        </G>
      );
    }
    
    return lines;
  };

  const renderPriceIndicator = () => {
    const lastCandle = candleData[candleData.length - 1];
    const change = lastCandle.close - lastCandle.open;
    const changePercent = (change / lastCandle.open * 100).toFixed(2);
    const isPositive = change >= 0;

    return (
      <View style={styles.priceIndicator}>
        <View style={styles.priceRow}>
          <Text style={[styles.symbol, { color: colors.text }]}>NIFTY 50</Text>
          <View style={styles.priceChangeContainer}>
            <Text style={[
              styles.currentPrice,
              { color: isPositive ? '#10b981' : '#ef4444' }
            ]}>
              ₹{lastCandle.close.toLocaleString('en-IN')}
            </Text>
            <View style={[
              styles.changeBadge,
              { backgroundColor: isPositive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)' }
            ]}>
              <Text style={[
                styles.changeText,
                { color: isPositive ? '#10b981' : '#ef4444' }
              ]}>
                {isPositive ? '↑' : '↓'} {Math.abs(change).toFixed(2)} ({Math.abs(changePercent)}%)
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.priceDetails}>
          <View style={styles.priceDetail}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Open</Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>
              ₹{lastCandle.open.toLocaleString('en-IN')}
            </Text>
          </View>
          <View style={styles.priceDetail}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>High</Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>
              ₹{lastCandle.high.toLocaleString('en-IN')}
            </Text>
          </View>
          <View style={styles.priceDetail}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Low</Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>
              ₹{lastCandle.low.toLocaleString('en-IN')}
            </Text>
          </View>
          <View style={styles.priceDetail}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Volume</Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>
              {(Math.random() * 1000000).toFixed(0).toLocaleString('en-IN')}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      {renderPriceIndicator()}
      
      <View style={styles.chartContainer}>
        <Svg width={width} height={height}>
          {showGrid && renderGrid()}
          {renderCandles()}
          
          {/* Y-axis */}
          <Line
            x1={40}
            y1={30}
            x2={40}
            y2={height - 50}
            stroke={colors.textSecondary}
            strokeWidth="1"
          />
          
          {/* X-axis */}
          <Line
            x1={40}
            y1={height - 50}
            x2={width - 40}
            y2={height - 50}
            stroke={colors.textSecondary}
            strokeWidth="1"
          />
        </Svg>
      </View>

      <View style={styles.timeFrames}>
        {['1m', '5m', '15m', '30m', '1h', '4h', '1d', '1w'].map((tf) => (
          <View
            key={tf}
            style={[
              styles.timeFrameButton,
              { backgroundColor: tf === '1h' ? colors.primary : colors.surface }
            ]}
          >
            <Text style={[
              styles.timeFrameText,
              { color: tf === '1h' ? '#ffffff' : colors.text }
            ]}>
              {tf}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.indicators}>
        <Text style={[styles.indicatorsTitle, { color: colors.text }]}>
          Indicators
        </Text>
        <View style={styles.indicatorButtons}>
          {['RSI', 'MACD', 'BB', 'MA', 'Volume'].map((indicator) => (
            <View
              key={indicator}
              style={[
                styles.indicatorButton,
                { backgroundColor: colors.surface }
              ]}
            >
              <Text style={[styles.indicatorText, { color: colors.text }]}>
                {indicator}
              </Text>
            </View>
          ))}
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
  priceIndicator: {
    marginBottom: 20,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  symbol: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  priceChangeContainer: {
    alignItems: 'flex-end',
  },
  currentPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  changeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  changeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  priceDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  priceDetail: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 10,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '600',
  },
  chartContainer: {
    alignItems: 'center',
  },
  timeFrames: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingHorizontal: 10,
  },
  timeFrameButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  timeFrameText: {
    fontSize: 12,
    fontWeight: '600',
  },
  indicators: {
    marginTop: 20,
  },
  indicatorsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  indicatorButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  indicatorButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  indicatorText: {
    fontSize: 12,
    fontWeight: '500',
  },
});

export default CandleChart;
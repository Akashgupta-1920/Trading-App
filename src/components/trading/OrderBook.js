import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const OrderBook = ({ symbol = 'NIFTY 50', depth = 10, showControls = true }) => {
  const { colors } = useTheme();
  const [orders, setOrders] = useState({
    bids: [],
    asks: [],
  });
  const [selectedDepth, setSelectedDepth] = useState(depth);
  const [lastPrice, setLastPrice] = useState(18200);
  const [spread, setSpread] = useState(2.5);

  const depths = [5, 10, 20, 50];

  useEffect(() => {
    generateOrders();
    const interval = setInterval(() => {
      updateOrders();
    }, 1000);

    return () => clearInterval(interval);
  }, [selectedDepth]);

  const generateOrders = () => {
    const basePrice = lastPrice;
    const bidOrders = [];
    const askOrders = [];

    for (let i = 0; i < selectedDepth; i++) {
      const bidPrice = basePrice - (i * 0.5) - Math.random() * 2;
      const askPrice = basePrice + (i * 0.5) + Math.random() * 2;
      
      const bidQuantity = Math.floor(Math.random() * 100) + 20;
      const askQuantity = Math.floor(Math.random() * 100) + 20;
      
      const bidTotal = bidPrice * bidQuantity;
      const askTotal = askPrice * askQuantity;

      bidOrders.push({
        price: bidPrice.toFixed(2),
        quantity: bidQuantity,
        total: bidTotal.toFixed(2),
        depth: ((selectedDepth - i) / selectedDepth) * 100,
      });

      askOrders.push({
        price: askPrice.toFixed(2),
        quantity: askQuantity,
        total: askTotal.toFixed(2),
        depth: (i / selectedDepth) * 100,
      });
    }

    setOrders({
      bids: bidOrders.sort((a, b) => b.price - a.price),
      asks: askOrders.sort((a, b) => a.price - b.price),
    });

    // Calculate spread
    const bestBid = bidOrders[0]?.price || basePrice;
    const bestAsk = askOrders[0]?.price || basePrice;
    const newSpread = ((bestAsk - bestBid) / bestBid * 100).toFixed(2);
    setSpread(parseFloat(newSpread));
  };

  const updateOrders = () => {
    setOrders(prev => {
      const updateOrder = (order) => {
        const change = (Math.random() - 0.5) * 0.5;
        const newPrice = parseFloat(order.price) + change;
        const newQuantity = Math.max(1, order.quantity + Math.floor((Math.random() - 0.5) * 10));
        
        return {
          ...order,
          price: newPrice.toFixed(2),
          quantity: newQuantity,
          total: (newPrice * newQuantity).toFixed(2),
        };
      };

      return {
        bids: prev.bids.map(updateOrder).sort((a, b) => b.price - a.price),
        asks: prev.asks.map(updateOrder).sort((a, b) => a.price - b.price),
      };
    });

    // Update last price with slight random walk
    setLastPrice(prev => {
      const change = (Math.random() - 0.5) * 10;
      return prev + change;
    });
  };

  const renderOrderRow = (order, index, type) => {
    const isBid = type === 'bid';
    const depthColor = isBid 
      ? `rgba(16, 185, 129, ${order.depth / 100})`
      : `rgba(239, 68, 68, ${order.depth / 100})`;

    return (
      <View key={index} style={styles.orderRow}>
        {/* Depth background */}
        <View 
          style={[
            styles.depthBar,
            {
              backgroundColor: depthColor,
              width: `${order.depth}%`,
              right: isBid ? 'auto' : 0,
              left: isBid ? 0 : 'auto',
            }
          ]} 
        />
        
        <Text style={[
          styles.orderCell,
          styles.priceCell,
          { color: isBid ? '#10b981' : '#ef4444', fontWeight: '600' }
        ]}>
          ₹{parseFloat(order.price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </Text>
        
        <Text style={[styles.orderCell, { color: colors.text }]}>
          {order.quantity}
        </Text>
        
        <Text style={[styles.orderCell, { color: colors.text }]}>
          ₹{parseFloat(order.total).toLocaleString('en-IN', { minimumFractionDigits: 0 })}
        </Text>
      </View>
    );
  };

  const renderHeader = () => (
    <View style={[styles.header, { borderBottomColor: colors.border }]}>
      <Text style={[styles.headerCell, { color: colors.textSecondary }]}>
        Price (₹)
      </Text>
      <Text style={[styles.headerCell, { color: colors.textSecondary }]}>
        Quantity
      </Text>
      <Text style={[styles.headerCell, { color: colors.textSecondary }]}>
        Total
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      {/* Header */}
      <View style={styles.symbolHeader}>
        <View style={styles.symbolInfo}>
          <Text style={[styles.symbol, { color: colors.text }]}>
            {symbol}
          </Text>
          <View style={styles.priceInfo}>
            <Text style={[styles.lastPrice, { color: colors.text }]}>
              ₹{lastPrice.toFixed(2)}
            </Text>
            <View style={[
              styles.changeBadge,
              { backgroundColor: spread > 0 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)' }
            ]}>
              <Text style={[
                styles.changeText,
                { color: spread > 0 ? '#10b981' : '#ef4444' }
              ]}>
                {spread > 0 ? '↑' : '↓'} {Math.abs(spread).toFixed(2)}%
              </Text>
            </View>
          </View>
        </View>

        {showControls && (
          <View style={styles.controls}>
            <Text style={[styles.controlLabel, { color: colors.textSecondary }]}>
              Depth:
            </Text>
            <View style={styles.depthButtons}>
              {depths.map((depth) => (
                <TouchableOpacity
                  key={depth}
                  style={[
                    styles.depthButton,
                    {
                      backgroundColor: selectedDepth === depth 
                        ? colors.primary 
                        : colors.surface,
                    }
                  ]}
                  onPress={() => setSelectedDepth(depth)}
                >
                  <Text style={[
                    styles.depthButtonText,
                    {
                      color: selectedDepth === depth 
                        ? '#ffffff' 
                        : colors.text,
                    }
                  ]}>
                    {depth}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </View>

      {/* Order Book */}
      <View style={styles.orderBook}>
        {/* Bids (Buy Orders) */}
        <View style={styles.section}>
          <View style={[styles.sectionHeader, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
            <Text style={[styles.sectionTitle, { color: '#10b981' }]}>
              BUY ORDERS ({orders.bids.length})
            </Text>
            <Text style={[styles.sectionTotal, { color: colors.text }]}>
              Total: ₹{orders.bids.reduce((sum, order) => sum + parseFloat(order.total), 0).toLocaleString('en-IN')}
            </Text>
          </View>
          {renderHeader()}
          <ScrollView style={styles.ordersScroll} showsVerticalScrollIndicator={false}>
            {orders.bids.map((order, index) => renderOrderRow(order, index, 'bid'))}
          </ScrollView>
        </View>

        {/* Spread */}
        <View style={[styles.spreadContainer, { backgroundColor: colors.surface }]}>
          <Text style={[styles.spreadLabel, { color: colors.textSecondary }]}>
            Spread
          </Text>
          <Text style={[styles.spreadValue, { color: colors.text }]}>
            {spread.toFixed(2)}%
          </Text>
          <View style={styles.spreadLine} />
        </View>

        {/* Asks (Sell Orders) */}
        <View style={styles.section}>
          <View style={[styles.sectionHeader, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
            <Text style={[styles.sectionTitle, { color: '#ef4444' }]}>
              SELL ORDERS ({orders.asks.length})
            </Text>
            <Text style={[styles.sectionTotal, { color: colors.text }]}>
              Total: ₹{orders.asks.reduce((sum, order) => sum + parseFloat(order.total), 0).toLocaleString('en-IN')}
            </Text>
          </View>
          {renderHeader()}
          <ScrollView style={styles.ordersScroll} showsVerticalScrollIndicator={false}>
            {orders.asks.map((order, index) => renderOrderRow(order, index, 'ask'))}
          </ScrollView>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity style={[styles.quickAction, { backgroundColor: 'rgba(16, 185, 129, 0.2)' }]}>
          <Text style={[styles.quickActionText, { color: '#10b981' }]}>
            🟢 Market Buy
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.quickAction, { backgroundColor: 'rgba(239, 68, 68, 0.2)' }]}>
          <Text style={[styles.quickActionText, { color: '#ef4444' }]}>
            🔴 Market Sell
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.quickAction, { backgroundColor: colors.surface }]}>
          <Text style={[styles.quickActionText, { color: colors.text }]}>
            📊 Depth Chart
          </Text>
        </TouchableOpacity>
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
  symbolHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  symbolInfo: {
    flex: 1,
  },
  symbol: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  priceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lastPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    marginRight: 12,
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
  controls: {
    alignItems: 'flex-end',
  },
  controlLabel: {
    fontSize: 12,
    marginBottom: 8,
  },
  depthButtons: {
    flexDirection: 'row',
  },
  depthButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginLeft: 4,
  },
  depthButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  orderBook: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  section: {
    flex: 1,
    marginHorizontal: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 8,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  sectionTotal: {
    fontSize: 10,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  headerCell: {
    flex: 1,
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  ordersScroll: {
    maxHeight: 300,
  },
  orderRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    position: 'relative',
  },
  depthBar: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    opacity: 0.3,
  },
  orderCell: {
    flex: 1,
    fontSize: 12,
    textAlign: 'center',
    zIndex: 1,
  },
  priceCell: {
    fontWeight: '600',
  },
  spreadContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginVertical: 8,
    borderRadius: 8,
    position: 'relative',
  },
  spreadLabel: {
    fontSize: 10,
    marginBottom: 4,
  },
  spreadValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  spreadLine: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  quickAction: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default OrderBook;
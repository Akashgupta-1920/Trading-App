// app/pages/ChartScreen.js
import { useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Svg, { G, Line, Rect } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

// Helper function to generate chart data
function generateChartData(count = 100, trend = 'up') {
  const data = [];
  let open = trend === 'up' ? 100 : 200;
  
  for (let i = 0; i < count; i++) {
    const volatility = 0.02;
    const change = (Math.random() - (trend === 'up' ? 0.45 : 0.55)) * volatility * open;
    let close = open + change;
    const high = Math.max(open, close) + Math.random() * volatility * open * 0.5;
    const low = Math.min(open, close) - Math.random() * volatility * open * 0.5;
    
    close = Math.max(low, Math.min(high, close));
    
    data.push({
      time: new Date(Date.now() - (count - i) * 600000),
      open: parseFloat(open.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      volume: Math.floor(Math.random() * 1000000),
      isBullish: close >= open,
    });
    
    open = close;
  }
  
  return data;
}

// Candlestick Chart Component
const CandlestickChart = ({ data = [], width: chartWidth = width - 40, height: chartHeight = 400 }) => {
  if (!data || data.length === 0) {
    return (
      <View style={[styles.chartContainer, { width: chartWidth, height: chartHeight }]}>
        <Text style={styles.loadingText}>Loading chart...</Text>
      </View>
    );
  }

  const padding = { top: 20, right: 20, bottom: 30, left: 60 };
  const candleWidth = 10;
  const visibleCandles = data.slice(-50);

  const allPrices = visibleCandles.flatMap(c => [c.high, c.low]);
  const minPrice = Math.min(...allPrices);
  const maxPrice = Math.max(...allPrices);
  const priceRange = maxPrice - minPrice;

  const scaleX = (index) => {
    return padding.left + (index / (visibleCandles.length - 1)) * (chartWidth - padding.left - padding.right);
  };

  const scaleY = (price) => {
    return padding.top + ((maxPrice - price) / priceRange) * (chartHeight - padding.top - padding.bottom);
  };

  return (
    <View style={styles.chartWrapper}>
      <Svg width={chartWidth} height={chartHeight}>
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
          const y = padding.top + ratio * (chartHeight - padding.top - padding.bottom);
          return (
            <Line
              key={`grid-${i}`}
              x1={padding.left}
              y1={y}
              x2={chartWidth - padding.right}
              y2={y}
              stroke="rgba(255, 255, 255, 0.1)"
              strokeWidth="1"
            />
          );
        })}

        {/* Candlesticks */}
        {visibleCandles.map((candle, index) => {
          const x = scaleX(index);
          const openY = scaleY(candle.open);
          const closeY = scaleY(candle.close);
          const highY = scaleY(candle.high);
          const lowY = scaleY(candle.low);
          const isBullish = candle.close >= candle.open;
          const color = isBullish ? '#10B981' : '#EF4444';
          const candleHeight = Math.max(2, Math.abs(closeY - openY));
          const candleY = Math.min(openY, closeY);

          return (
            <G key={`candle-${index}`}>
              <Line
                x1={x}
                y1={highY}
                x2={x}
                y2={lowY}
                stroke={color}
                strokeWidth="1"
              />
              
              <Rect
                x={x - candleWidth / 2}
                y={candleY}
                width={candleWidth}
                height={candleHeight}
                fill={color}
                stroke={color}
                strokeWidth="1"
              />
            </G>
          );
        })}

        {/* Current price line */}
        {visibleCandles.length > 0 && (
          <Line
            x1={padding.left}
            y1={scaleY(visibleCandles[visibleCandles.length - 1].close)}
            x2={chartWidth - padding.right}
            y2={scaleY(visibleCandles[visibleCandles.length - 1].close)}
            stroke="rgba(255, 255, 255, 0.3)"
            strokeWidth="1"
            strokeDasharray="4, 4"
          />
        )}
      </Svg>
      
      {/* Price labels */}
      <View style={styles.priceLabels}>
        {[maxPrice, (maxPrice + minPrice) / 2, minPrice].map((price, i) => (
          <Text key={`price-${i}`} style={styles.priceLabel}>
            ₹{price.toFixed(2)}
          </Text>
        ))}
      </View>
    </View>
  );
};

// Stock Selector Component
const StockSelector = ({ stocks = [], selectedStock, onSelect }) => {
  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = useState(false);
  
  const filteredStocks = stocks.filter(stock => 
    stock.symbol.toLowerCase().includes(search.toLowerCase()) ||
    stock.name.toLowerCase().includes(search.toLowerCase())
  );
  
  const displayStocks = showAll ? filteredStocks : filteredStocks.slice(0, 6);

  return (
    <View style={styles.stockSelector}>
      <TextInput
        style={styles.searchInput}
        placeholder="Search stocks..."
        placeholderTextColor="#666"
        value={search}
        onChangeText={setSearch}
      />
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.stockScroll}>
        {displayStocks.map(stock => (
          <TouchableOpacity
            key={stock.symbol}
            style={[
              styles.stockItem,
              selectedStock?.symbol === stock.symbol && styles.selectedStockItem,
            ]}
            onPress={() => onSelect(stock)}
          >
            <View style={styles.stockSymbolContainer}>
              <Text style={styles.stockSymbol}>{stock.symbol}</Text>
            </View>
            <Text style={styles.stockName} numberOfLines={1}>{stock.name}</Text>
            <Text style={[
              styles.stockPrice,
              stock.change >= 0 ? styles.positive : styles.negative
            ]}>
              ₹{stock.price.toFixed(2)}
            </Text>
            <Text style={[
              styles.stockChange,
              stock.change >= 0 ? styles.positive : styles.negative
            ]}>
              {stock.change >= 0 ? '▲' : '▼'} {Math.abs(stock.change).toFixed(2)}%
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      
      {filteredStocks.length > 6 && (
        <TouchableOpacity onPress={() => setShowAll(!showAll)} style={styles.showMoreBtn}>
          <Text style={styles.showMoreText}>
            {showAll ? 'Show Less' : `Show All (${filteredStocks.length})`}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

// Main ChartScreen Component
const ChartScreen = ({ navigation, route }) => {
  const [selectedStock, setSelectedStock] = useState(null);
  const [timeframe, setTimeframe] = useState('1D');
  const [chartType, setChartType] = useState('candlestick');
  const [showIndicators, setShowIndicators] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  
  const [stocks, setStocks] = useState([
    {
      symbol: "TATASTEEL",
      name: "Tata Steel",
      price: 169.12,
      change: -0.93,
      changePercent: -0.5,
      high: 169.9,
      low: 167.82,
      close: 160.12,
      volume: "1.2M",
      sector: "Steel",
      chartData: generateChartData(100, 'down'),
    },
    {
      symbol: "RELIANCE",
      name: "Reliance Industries",
      price: 2956.45,
      change: 12.25,
      changePercent: 0.42,
      high: 2970.5,
      low: 2940.2,
      close: 2944.2,
      volume: "3.5M",
      sector: "Oil & Gas",
      chartData: generateChartData(100, 'up'),
    },
    {
      symbol: "TCS",
      name: "Tata Consultancy",
      price: 3821.1,
      change: -15.8,
      changePercent: -0.41,
      high: 3840.5,
      low: 3810.25,
      close: 3836.9,
      volume: "2.1M",
      sector: "IT",
      chartData: generateChartData(100, 'down'),
    },
    {
      symbol: "HDFCBANK",
      name: "HDFC Bank",
      price: 1690.35,
      change: 8.45,
      changePercent: 0.5,
      high: 1695.8,
      low: 1680.2,
      close: 1681.9,
      volume: "4.3M",
      sector: "Banking",
      chartData: generateChartData(100, 'up'),
    },
    {
      symbol: "INFY",
      name: "Infosys",
      price: 1542.8,
      change: -6.35,
      changePercent: -0.41,
      high: 1550.4,
      low: 1538.2,
      close: 1549.15,
      volume: "1.8M",
      sector: "IT",
      chartData: generateChartData(100, 'down'),
    },
    {
      symbol: "ITC",
      name: "ITC Limited",
      price: 458.65,
      change: 2.35,
      changePercent: 0.52,
      high: 460.2,
      low: 455.8,
      close: 456.3,
      volume: "5.2M",
      sector: "FMCG",
      chartData: generateChartData(100, 'up'),
    },
  ]);

  const timeframes = ['1M', '5M', '15M', '30M', '1H', '4H', '1D', '1W', '1M'];
  const chartTypes = [
    { id: 'candlestick', name: 'Candlestick', icon: '📊' },
    { id: 'line', name: 'Line', icon: '📈' },
    { id: 'area', name: 'Area', icon: '📉' },
  ];
  const indicators = [
    { id: 'rsi', name: 'RSI', value: '52.4', color: '#3B82F6' },
    { id: 'macd', name: 'MACD', value: '+2.34', color: '#10B981' },
    { id: 'volume', name: 'Volume', value: '1.2M', color: '#8B5CF6' },
    { id: 'bb', name: 'Bollinger', value: '±2σ', color: '#F59E0B' },
  ];

  useEffect(() => {
    if (route.params?.stock) {
      const stockFromParams = stocks.find(s => s.symbol === route.params.stock.symbol);
      if (stockFromParams) {
        setSelectedStock(stockFromParams);
      }
    } else if (stocks.length > 0) {
      setSelectedStock(stocks[0]);
    }
  }, [route.params, stocks]);

  const handleStockSelect = (stock) => {
    setSelectedStock(stock);
  };

  const handleTimeframeChange = (tf) => {
    setTimeframe(tf);
    Alert.alert('Info', `Timeframe changed to ${tf}`);
  };

  const handleChartTypeChange = (type) => {
    setChartType(type);
  };

  const toggleIndicators = () => {
    setShowIndicators(!showIndicators);
  };

  const toggleFullScreen = () => {
    setIsFullScreen(!isFullScreen);
  };

  const handlePlaceOrder = () => {
    Alert.alert(
      'Place Order',
      `Trade ${selectedStock?.symbol}`,
      [
        { text: 'Buy', onPress: () => Alert.alert('Order Placed', `Buy order for ${selectedStock?.symbol}`) },
        { text: 'Sell', onPress: () => Alert.alert('Order Placed', `Sell order for ${selectedStock?.symbol}`) },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        
        <View style={styles.headerCenter}>
          {selectedStock && (
            <>
              <Text style={styles.stockName}>{selectedStock.name}</Text>
              <Text style={styles.stockSymbol}>{selectedStock.symbol} • NSE</Text>
            </>
          )}
        </View>
        
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={toggleFullScreen} style={styles.headerIcon}>
            <Text style={styles.headerIconText}>{isFullScreen ? '📱' : '⛶'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handlePlaceOrder} style={styles.tradeButton}>
            <Text style={styles.tradeButtonText}>Trade</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {selectedStock && (
          <View style={styles.priceSection}>
            <View style={styles.priceRow}>
              <Text style={styles.currentPrice}>₹{selectedStock.price.toFixed(2)}</Text>
              <View style={[
                styles.changeBadge,
                selectedStock.change >= 0 ? styles.positiveBadge : styles.negativeBadge
              ]}>
                <Text style={[
                  styles.changeText,
                  selectedStock.change >= 0 ? styles.positiveText : styles.negativeText
                ]}>
                  {selectedStock.change >= 0 ? '▲' : '▼'} {Math.abs(selectedStock.change).toFixed(2)} ({Math.abs(selectedStock.changePercent).toFixed(2)}%)
                </Text>
              </View>
            </View>
            
            <View style={styles.priceDetails}>
              <View style={styles.priceDetail}>
                <Text style={styles.priceLabel}>High</Text>
                <Text style={[styles.priceValue, styles.positive]}>₹{selectedStock.high.toFixed(2)}</Text>
              </View>
              <View style={styles.priceDetail}>
                <Text style={styles.priceLabel}>Low</Text>
                <Text style={[styles.priceValue, styles.negative]}>₹{selectedStock.low.toFixed(2)}</Text>
              </View>
              <View style={styles.priceDetail}>
                <Text style={styles.priceLabel}>Prev Close</Text>
                <Text style={styles.priceValue}>₹{selectedStock.close.toFixed(2)}</Text>
              </View>
              <View style={styles.priceDetail}>
                <Text style={styles.priceLabel}>Volume</Text>
                <Text style={styles.priceValue}>{selectedStock.volume}</Text>
              </View>
            </View>
          </View>
        )}

        <StockSelector
          stocks={stocks}
          selectedStock={selectedStock}
          onSelect={handleStockSelect}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.timeframeSelector}>
          {timeframes.map((tf) => (
            <TouchableOpacity
              key={tf}
              style={[
                styles.timeframeButton,
                timeframe === tf && styles.activeTimeframe,
              ]}
              onPress={() => handleTimeframeChange(tf)}
            >
              <Text style={[
                styles.timeframeText,
                timeframe === tf && styles.activeTimeframeText,
              ]}>
                {tf}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.chartTypeSelector}>
          {chartTypes.map((type) => (
            <TouchableOpacity
              key={type.id}
              style={[
                styles.chartTypeButton,
                chartType === type.id && styles.activeChartType,
              ]}
              onPress={() => handleChartTypeChange(type.id)}
            >
              <Text style={styles.chartTypeIcon}>{type.icon}</Text>
              <Text style={[
                styles.chartTypeText,
                chartType === type.id && styles.activeChartTypeText,
              ]}>
                {type.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.chartSection}>
          <CandlestickChart
            data={selectedStock?.chartData || []}
            width={width - 40}
            height={400}
          />
          
          <View style={styles.chartControls}>
            <TouchableOpacity onPress={toggleIndicators} style={styles.controlButton}>
              <Text style={styles.controlButtonText}>📐 {showIndicators ? 'Hide' : 'Show'} Indicators</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => Alert.alert('Drawing Tools', 'Drawing tools panel')} style={styles.controlButton}>
              <Text style={styles.controlButtonText}>✏️ Draw</Text>
            </TouchableOpacity>
          </View>
        </View>

        {showIndicators && (
          <View style={styles.indicatorsSection}>
            <Text style={styles.sectionTitle}>Technical Indicators</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.indicatorsScroll}>
              {indicators.map((indicator) => (
                <View key={indicator.id} style={styles.indicatorItem}>
                  <View style={[styles.indicatorDot, { backgroundColor: indicator.color }]} />
                  <Text style={styles.indicatorName}>{indicator.name}</Text>
                  <Text style={styles.indicatorValue}>{indicator.value}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.quickActions}>
          <TouchableOpacity onPress={handlePlaceOrder} style={[styles.actionButton, styles.buyButton]}>
            <Text style={styles.actionButtonText}>🔼 Buy</Text>
            <Text style={styles.actionButtonSubtext}>Market Order</Text>
          </TouchableOpacity>
          
          <TouchableOpacity onPress={handlePlaceOrder} style={[styles.actionButton, styles.sellButton]}>
            <Text style={styles.actionButtonText}>🔽 Sell</Text>
            <Text style={styles.actionButtonSubtext}>Market Order</Text>
          </TouchableOpacity>
        </View>

        {selectedStock && (
          <View style={styles.stockInfo}>
            <Text style={styles.sectionTitle}>Stock Information</Text>
            <View style={styles.infoGrid}>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Sector</Text>
                <Text style={styles.infoValue}>{selectedStock.sector}</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Market Cap</Text>
                <Text style={styles.infoValue}>₹{(selectedStock.price * 1000000).toLocaleString()}</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>52W High</Text>
                <Text style={[styles.infoValue, styles.positive]}>₹{(selectedStock.high * 1.2).toFixed(2)}</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>52W Low</Text>
                <Text style={[styles.infoValue, styles.negative]}>₹{(selectedStock.low * 0.8).toFixed(2)}</Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1f',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#1a1a2e',
    borderBottomWidth: 1,
    borderBottomColor: '#2d2d4d',
  },
  backButton: {
    padding: 5,
  },
  backButtonText: {
    color: '#00ffaa',
    fontSize: 16,
    fontWeight: '600',
  },
  headerCenter: {
    alignItems: 'center',
  },
  stockName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  stockSymbol: {
    fontSize: 12,
    color: '#8b8b9e',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    padding: 8,
    marginRight: 10,
  },
  headerIconText: {
    fontSize: 20,
    color: '#ffffff',
  },
  tradeButton: {
    backgroundColor: '#10B981',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
  },
  tradeButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  priceSection: {
    padding: 20,
    backgroundColor: '#1a1a2e',
    margin: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2d2d4d',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  currentPrice: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  changeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  positiveBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
  },
  negativeBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
  },
  changeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  positiveText: {
    color: '#10B981',
  },
  negativeText: {
    color: '#EF4444',
  },
  priceDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  priceDetail: {
    width: '48%',
    marginBottom: 10,
  },
  priceLabel: {
    fontSize: 12,
    color: '#8b8b9e',
    marginBottom: 4,
  },
  priceValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
  positive: {
    color: '#10B981',
  },
  negative: {
    color: '#EF4444',
  },
  stockSelector: {
    paddingHorizontal: 15,
    marginBottom: 15,
  },
  searchInput: {
    backgroundColor: '#2d2d4d',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    color: '#ffffff',
    marginBottom: 10,
    fontSize: 14,
  },
  stockScroll: {
    marginBottom: 10,
  },
  stockItem: {
    width: 120,
    backgroundColor: '#2d2d4d',
    borderRadius: 10,
    padding: 12,
    marginRight: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedStockItem: {
    borderColor: '#00ffaa',
    backgroundColor: 'rgba(0, 255, 170, 0.1)',
  },
  stockSymbolContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  stockSymbol: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
  },
  stockName: {
    fontSize: 12,
    color: '#ffffff',
    marginBottom: 6,
  },
  stockPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  stockChange: {
    fontSize: 11,
    fontWeight: '600',
  },
  showMoreBtn: {
    backgroundColor: 'rgba(139, 139, 158, 0.2)',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  showMoreText: {
    color: '#8b8b9e',
    fontSize: 12,
    fontWeight: '600',
  },
  timeframeSelector: {
    paddingHorizontal: 15,
    marginBottom: 15,
  },
  timeframeButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginRight: 10,
    backgroundColor: '#2d2d4d',
    borderRadius: 20,
  },
  activeTimeframe: {
    backgroundColor: '#00ffaa',
  },
  timeframeText: {
    fontSize: 12,
    color: '#8b8b9e',
    fontWeight: '600',
  },
  activeTimeframeText: {
    color: '#000000',
  },
  chartTypeSelector: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    marginBottom: 15,
  },
  chartTypeButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: '#2d2d4d',
    borderRadius: 10,
    marginHorizontal: 5,
  },
  activeChartType: {
    backgroundColor: '#00ffaa',
  },
  chartTypeIcon: {
    fontSize: 24,
    marginBottom: 5,
  },
  chartTypeText: {
    fontSize: 12,
    color: '#8b8b9e',
    fontWeight: '600',
  },
  activeChartTypeText: {
    color: '#000000',
  },
  chartSection: {
    paddingHorizontal: 15,
    marginBottom: 20,
  },
  chartWrapper: {
    position: 'relative',
  },
  chartContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#141429',
    borderRadius: 12,
  },
  loadingText: {
    color: '#8b8b9e',
  },
  priceLabels: {
    position: 'absolute',
    left: 10,
    top: 0,
    bottom: 30,
    justifyContent: 'space-between',
  },
  priceLabel: {
    fontSize: 10,
    color: '#8b8b9e',
  },
  chartControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  controlButton: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#2d2d4d',
    borderRadius: 8,
  },
  controlButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  indicatorsSection: {
    paddingHorizontal: 15,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 15,
  },
  indicatorsScroll: {
    marginBottom: 10,
  },
  indicatorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2d2d4d',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 10,
  },
  indicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  indicatorName: {
    fontSize: 12,
    color: '#ffffff',
    marginRight: 8,
  },
  indicatorValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 15,
    marginBottom: 20,
    justifyContent: 'center',
  },
  actionButton: {
    width: '48%',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderRadius: 10,
    margin: '1%',
    alignItems: 'center',
  },
  buyButton: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderWidth: 1,
    borderColor: '#10B981',
  },
  sellButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 5,
  },
  actionButtonSubtext: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  stockInfo: {
    paddingHorizontal: 15,
    marginBottom: 30,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  infoItem: {
    width: '48%',
    backgroundColor: '#2d2d4d',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    marginRight: '2%',
  },
  infoLabel: {
    fontSize: 12,
    color: '#8b8b9e',
    marginBottom: 5,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
});

export default ChartScreen;
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import Svg, { Circle, G, Line, Rect, Text as SvgText } from "react-native-svg";
import { marketSocket } from "../../src/services/marketSocket";

const formatPrice = (value: any, fallback = "--") => {
  const num = Number(value);
  return Number.isFinite(num) ? num.toFixed(2) : fallback;
};

const toNumber = (value: any, fallback = 0) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
};
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const generateCandleFromTick = (tick) => {
  if (!tick) return null;

  const isBullish = tick.last_price >= (tick.ohlc?.open || tick.last_price);
  return {
    time: new Date(tick.exchange_timestamp || Date.now()),
    open: tick.ohlc?.open || tick.last_price,
    high: tick.ohlc?.high || tick.last_price,
    low: tick.ohlc?.low || tick.last_price,
    close: tick.last_price,
    volume: tick.volume_traded || 0,
    isBullish,
    change: tick.change || 0,
    change_percent: tick.change_percent || 0,
    last_trade_time: tick.last_trade_time,
    average_traded_price: tick.average_traded_price,
    total_buy_quantity: tick.total_buy_quantity,
    total_sell_quantity: tick.total_sell_quantity,
    depth: tick.depth,
    mode: tick.mode,
    tradable: tick.tradable,
  };
};

// Add new candle to existing data
const updateCandleData = (existingData, newTick) => {
  if (!newTick) return existingData;

  const newCandle = generateCandleFromTick(newTick);
  if (!newCandle) return existingData;

  const lastCandle = existingData[existingData.length - 1];
  const currentTime = new Date();
  const lastCandleTime = lastCandle?.time || new Date(0);
  const timeDiff = currentTime - lastCandleTime;

  // Update existing candle if within 1 minute, otherwise add new candle
  if (timeDiff < 60000 && lastCandle) {
    // Update last candle with new high/low/close
    const updatedCandle = {
      ...lastCandle,
      high: Math.max(lastCandle.high, newCandle.high),
      low: Math.min(lastCandle.low, newCandle.low),
      close: newCandle.close,
      volume: lastCandle.volume + newCandle.volume,
      isBullish: newCandle.close >= lastCandle.open,
      time: currentTime,
    };

    return [...existingData.slice(0, -1), updatedCandle];
  } else {
    // Add new candle
    return [...existingData.slice(-99), newCandle];
  }
};

const padding = { top: 20, right: 20, bottom: 30, left: 50 };

// Dynamic Candlestick Chart Component
const CandlestickChart = ({
  data,
  width,
  height: chartHeight = 400,
  onCandlePress,
}) => {
  const [selectedCandle, setSelectedCandle] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [offset, setOffset] = useState(0);
  const chartWidth = width;

  if (!data || data.length === 0) {
    return (
      <View
        style={{
          width: chartWidth,
          height: chartHeight,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#8b8b9e" }}>Loading chart...</Text>
      </View>
    );
  }

  const visibleCandles = Math.min(
    data.length,
    Math.floor((chartWidth - padding.left - padding.right) / (12 * zoomLevel))
  );

  const candleWidth = Math.max(
    6,
    ((chartWidth - padding.left - padding.right) / visibleCandles) * 0.65
  );

  const startIndex = Math.max(0, Math.floor(offset));
  const visibleData = data.slice(startIndex, startIndex + visibleCandles);

  if (visibleData.length === 0) return null;

  const allHighs = visibleData.map((candle) => candle.high);
  const allLows = visibleData.map((candle) => candle.low);
  const paddingPercent = 0.15;
  const minY = Math.min(...allLows);
  const maxY = Math.max(...allHighs);
  const rangeY = maxY - minY;

  const paddedMin = minY - rangeY * paddingPercent;
  const paddedMax = maxY + rangeY * paddingPercent;

  const scaleY = (price) => {
    return (
      ((paddedMax - price) / (paddedMax - paddedMin)) *
        (chartHeight - padding.top - padding.bottom) +
      padding.top
    );
  };

  const scaleX = (index) => {
    const xPos =
      (index / visibleCandles) * (chartWidth - padding.left - padding.right);
    return padding.left + xPos;
  };

  const candlesticks = [];
  const volumeBars = [];
  const maxVolume = Math.max(...visibleData.map((c) => c.volume));

  visibleData.forEach((candle, index) => {
    const x = scaleX(index);
    const openY = scaleY(candle.open);
    const closeY = scaleY(candle.close);
    const highY = scaleY(candle.high);
    const lowY = scaleY(candle.low);

    const isBullish = candle.isBullish;
    const color = isBullish ? "#10B981" : "#EF4444";
    const wickColor = isBullish ? "#059669" : "#DC2626";

    const candleHeight = Math.abs(closeY - openY);
    const minCandleHeight = 1;
    const actualHeight = Math.max(minCandleHeight, candleHeight);
    const candleY = Math.min(openY, closeY);

    candlesticks.push(
      <Line
        key={`wick-${startIndex + index}`}
        x1={x}
        y1={highY}
        x2={x}
        y2={lowY}
        stroke={wickColor}
        strokeWidth={1.5}
        strokeLinecap="round"
        opacity={0.9}
      />
    );

    candlesticks.push(
      <Rect
        key={`candle-${index}`}
        x={x - candleWidth / 2}
        y={candleY}
        width={candleWidth}
        height={actualHeight}
        rx={1.5}
        ry={1.5}
        fill={color}
        opacity={0.95}
        onPress={() => {
          setSelectedCandle(candle);
          if (onCandlePress) onCandlePress(candle);
        }}
      />
    );

    if (chartHeight > 200) {
      const volumeHeight = (candle.volume / maxVolume) * 60;
      const volumeY = chartHeight - padding.bottom - volumeHeight;

      volumeBars.push(
        <Rect
          key={`vol-${startIndex + index}`}
          x={x - candleWidth / 2}
          y={volumeY}
          width={candleWidth}
          height={volumeHeight}
          fill={isBullish ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}
        />
      );
    }
  });

  const gridLines = [];
  const yLabels = [];
  const numGridLines = 5;

  for (let i = 0; i <= numGridLines; i++) {
    const price = minY + (rangeY * i) / numGridLines;
    const y = scaleY(price);

    gridLines.push(
      <Line
        key={`grid-${i}`}
        x1={padding.left}
        y1={y}
        x2={chartWidth - padding.right}
        y2={y}
        stroke="rgba(255, 255, 255, 0.1)"
        strokeWidth={1.5}
        strokeLinecap="round"
        opacity={0.9}
      />
    );

    yLabels.push(
      <SvgText
        key={`y-label-${i}`}
        x={padding.left - 5}
        y={y + 4}
        fontSize="10"
        fill="rgba(255, 255, 255, 0.6)"
        textAnchor="end"
      >
        ₹{formatPrice(price)}
      </SvgText>
    );
  }

  const timeLabels = [];
  const numTimeLabels = 6;

  for (let i = 0; i <= numTimeLabels; i++) {
    const dataIndex = Math.floor(
      (visibleData.length - 1) * (i / numTimeLabels)
    );
    const candle = visibleData[dataIndex];
    const x = scaleX(dataIndex);

    const time = candle.time;
    const timeStr = `${time.getHours().toString().padStart(2, "0")}:${time
      .getMinutes()
      .toString()
      .padStart(2, "0")}`;

    timeLabels.push(
      <SvgText
        key={`time-${i}`}
        x={x}
        y={chartHeight - 10}
        fontSize="10"
        fill="rgba(255, 255, 255, 0.6)"
        textAnchor="middle"
      >
        {timeStr}
      </SvgText>
    );
  }

  let selectedInfo = null;
  if (selectedCandle) {
    const index = visibleData.findIndex((c) => c.time === selectedCandle.time);
    if (index !== -1) {
      const x = scaleX(index);
      const y = scaleY(selectedCandle.close);

      selectedInfo = (
        <G>
          <Line
            x1={x}
            y1={padding.top}
            x2={x}
            y2={chartHeight - padding.bottom}
            stroke="rgba(255, 255, 255, 0.3)"
            strokeWidth={1.5}
            strokeLinecap="round"
            opacity={0.9}
            strokeDasharray="4, 4"
          />

          <Line
            x1={padding.left}
            y1={y}
            x2={chartWidth - padding.right}
            y2={y}
            stroke="rgba(255, 255, 255, 0.3)"
            strokeWidth={1.5}
            strokeLinecap="round"
            opacity={0.9}
            strokeDasharray="4, 4"
          />

          <Rect
            x={x + 10}
            y={y - 80}
            width={120}
            height={70}
            fill="rgba(26, 26, 46, 0.9)"
            stroke="rgba(0, 255, 170, 0.5)"
            strokeWidth={1.5}
            strokeLinecap="round"
            opacity={0.9}
            rx="4"
            ry="4"
          />

          <SvgText
            x={x + 20}
            y={y - 65}
            fontSize="10"
            fill="#FFFFFF"
            fontWeight="bold"
          >
            Time: {selectedCandle.time.getHours().toString().padStart(2, "0")}:
            {selectedCandle.time.getMinutes().toString().padStart(2, "0")}
          </SvgText>
          <SvgText
            x={x + 20}
            y={y - 50}
            fontSize="10"
            fill={selectedCandle.isBullish ? "#10B981" : "#EF4444"}
          >
            O: ₹{formatPrice(selectedCandle.open)} H: ₹
            {selectedCandle.high.toFixed(2)}
          </SvgText>
          <SvgText
            x={x + 20}
            y={y - 35}
            fontSize="10"
            fill={selectedCandle.isBullish ? "#10B981" : "#EF4444"}
          >
            L: ₹{selectedCandle.low.toFixed(2)} C: ₹
            {selectedCandle.close.toFixed(2)}
          </SvgText>
        </G>
      );
    }
  }

  const firstCandle = visibleData[0];
  const lastCandle = visibleData[visibleData.length - 1];
  const priceChange = lastCandle.close - firstCandle.open;
  const percentChange = (priceChange / firstCandle.open) * 100;

  return (
    <View>
      <Svg width={Math.max(1, chartWidth)} height={chartHeight}>
        {gridLines}

        <Line
          x1={padding.left}
          y1={padding.top}
          x2={padding.left}
          y2={chartHeight - padding.bottom}
          stroke="rgba(255, 255, 255, 0.3)"
          strokeWidth={1.5}
          strokeLinecap="round"
          opacity={0.9}
        />
        <Line
          x1={padding.left}
          y1={chartHeight - padding.bottom}
          x2={chartWidth - padding.right}
          y2={chartHeight - padding.bottom}
          stroke="rgba(255, 255, 255, 0.3)"
          strokeWidth={1.5}
          strokeLinecap="round"
          opacity={0.9}
        />

        {yLabels}
        {volumeBars}
        {candlesticks}
        {timeLabels}
        {selectedInfo}

        <Line
          x1={padding.left}
          y1={scaleY(lastCandle.close)}
          x2={chartWidth - padding.right}
          y2={scaleY(lastCandle.close)}
          stroke={
            lastCandle.isBullish
              ? "rgba(16, 185, 129, 0.3)"
              : "rgba(239, 68, 68, 0.3)"
          }
          strokeWidth={1.5}
          strokeLinecap="round"
          opacity={0.9}
          strokeDasharray="4, 4"
        />

        <Circle
          cx={chartWidth - padding.right - 5}
          cy={scaleY(lastCandle.close)}
          r="4"
          fill={lastCandle.isBullish ? "#10B981" : "#EF4444"}
        />

        <SvgText
          x={chartWidth - padding.right + 10}
          y={scaleY(lastCandle.close) - 10}
          fontSize="12"
          fill={lastCandle.isBullish ? "#10B981" : "#EF4444"}
          fontWeight="bold"
          textAnchor="start"
        >
          ₹{lastCandle.close.toFixed(2)}
        </SvgText>

        <SvgText
          x={chartWidth - padding.right + 10}
          y={scaleY(lastCandle.close) + 5}
          fontSize="10"
          fill={priceChange >= 0 ? "#10B981" : "#EF4444"}
          textAnchor="start"
        >
          {priceChange >= 0 ? "+" : ""}
          {priceChange.toFixed(2)} ({percentChange >= 0 ? "+" : ""}
          {percentChange.toFixed(2)}%)
        </SvgText>
      </Svg>

      <View style={styles.zoomControls}>
        <TouchableOpacity
          style={styles.zoomButton}
          onPress={() => setZoomLevel(Math.max(0.5, zoomLevel - 0.2))}
        >
          <Text style={styles.zoomButtonText}>-</Text>
        </TouchableOpacity>
        <Text style={styles.zoomText}>Zoom: {zoomLevel.toFixed(1)}x</Text>
        <TouchableOpacity
          style={styles.zoomButton}
          onPress={() => setZoomLevel(Math.min(3, zoomLevel + 0.2))}
        >
          <Text style={styles.zoomButtonText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const Watchlist = ({
  selectedStock,
  onSelectStock,
  compact,
  watchlistData,
}) => {
  if (compact) {
    return (
      <View style={styles.watchlistCompact}>
        <Text style={styles.sectionTitle}>Watchlist</Text>
        {watchlistData.slice(0, 4).map((stock) => (
          <TouchableOpacity
            key={stock.symbol}
            style={[
              styles.watchlistItemCompact,
              selectedStock === stock.symbol && styles.selectedStockItem,
            ]}
            onPress={() => onSelectStock(stock)}
          >
            <View>
              <Text style={styles.stockSymbolCompact}>{stock.symbol}</Text>
              <Text style={styles.stockNameCompact}>{stock.name}</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.stockPriceCompact}>
                ₹{formatPrice(stock.price)}
              </Text>

              <Text
                style={[
                  styles.stockChangeCompact,
                  stock.change >= 0
                    ? styles.positiveChange
                    : styles.negativeChange,
                ]}
              >
                {stock.change >= 0 ? "▲" : "▼"}{" "}
                {Math.abs(stock.change).toFixed(2)} (
                {Math.abs(stock.changePercent).toFixed(2)}%)
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  return (
    <View style={styles.watchlist}>
      <Text style={styles.sectionTitle}>Watchlist</Text>
      {watchlistData.map((stock) => (
        <TouchableOpacity
          key={stock.symbol}
          style={[
            styles.watchlistItem,
            selectedStock === stock.symbol && styles.selectedStockItem,
          ]}
          onPress={() => onSelectStock(stock)}
        >
          <View style={styles.stockInfo}>
            <Text style={styles.stockSymbol}>{stock.symbol}</Text>
            <Text style={styles.stockName}>{stock.name}</Text>
          </View>
          <View style={styles.stockPrices}>
            <Text style={styles.stockPrice}>₹{formatPrice(stock.price)}</Text>

            <Text
              style={[
                styles.stockChange,
                stock.change >= 0
                  ? styles.positiveChange
                  : styles.negativeChange,
              ]}
            >
              {stock.change >= 0 ? "▲" : "▼"}{" "}
              {Math.abs(stock.change).toFixed(2)} (
              {Math.abs(stock.changePercent).toFixed(2)}%)
            </Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
};

// Main Component
export default function LiveTradingDashboard() {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const isDesktop = windowWidth >= 768;

  const router = useRouter();
  const [selectedStock, setSelectedStock] = useState<any>(null);

  const [orderType, setOrderType] = useState("BUY");
  const [quantity, setQuantity] = useState(10);
  const [chartType, setChartType] = useState("candle");
  const [timeFrame, setTimeFrame] = useState("1D");
  const [balance, setBalance] = useState(100000);
  const [positions, setPositions] = useState([]);
  const [orders, setOrders] = useState([]);
  const [candleData, setCandleData] = useState([]);
  const [isChartUpdating, setIsChartUpdating] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(Date.now());

  // Live data states
  const [liveTick, setLiveTick] = useState(null);
  const [marketIndices, setMarketIndices] = useState([]);
  const [watchlistData, setWatchlistData] = useState([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const blinkAnim = useRef(new Animated.Value(1)).current;

  const timeFrames = [
    "5s",
    "10s",
    "15s",
    "20s",
    "30s",
    "1m",
    "2m",
    "5m",
    "10m",
    "15m",
    "30m",
    "1h",
    "4h",
    "1d",
    "7d",
    "1M",
  ];

  const timeFrameToMs = (tf) => {
    switch (tf) {
      case "5s":
        return 5000;
      case "10s":
        return 10000;
      case "15s":
        return 15000;
      case "20s":
        return 20000;
      case "30s":
        return 30000;
      case "1m":
        return 60000;
      case "2m":
        return 120000;
      case "5m":
        return 300000;
      case "10m":
        return 600000;
      case "15m":
        return 900000;
      case "30m":
        return 1800000;
      case "1h":
        return 3600000;
      case "4h":
        return 14400000;
      case "1d":
        return 86400000;
      case "7d":
        return 604800000;
      case "1M":
        return 2592000000;
      default:
        return 2000;
    }
  };

  // WebSocket connection for live data
  useEffect(() => {
    if (!selectedStock?.token) return;

    console.log("📡 Connecting sockets for", selectedStock.token);

    marketSocket.connectMarket(selectedStock.token, (data) => {
      console.log("📈 LIVE TICK", data);
    });

    return () => {
      marketSocket.disconnectAll();
    };
  }, [selectedStock]); // ✅ SAFE

  useEffect(() => {
    if (watchlistData.length > 0 && !selectedStock) {
      setSelectedStock(watchlistData[0]);
    }
  }, [watchlistData, selectedStock]);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(blinkAnim, {
          toValue: 0.3,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(blinkAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const handleStockSelect = (stock) => {
    setSelectedStock(stock);
    // Reset candle data when switching stocks
    setCandleData([]);
    setLiveTick(null);
  };

  const handlePlaceOrder = () => {
    const currentPrice = Number(liveTick?.last_price);

    if (!currentPrice) {
      Alert.alert("Price unavailable", "Waiting for live price...");
      return;
    }
    const qty = parseInt(quantity, 10) || 0;
    const total = qty * currentPrice;

    if (qty <= 0) {
      Alert.alert("Invalid Quantity", "Please enter a valid quantity.");
      return;
    }

    if (orderType === "BUY" && total > balance) {
      Alert.alert(
        "Insufficient Balance",
        "You don't have enough balance to place this order."
      );
      return;
    }

    if (orderType === "BUY") {
      setBalance((prev) => prev - total);

      setPositions((prev) => {
        const existing = prev.find((p) => p.symbol === selectedStock.symbol);
        if (existing) {
          return prev.map((p) =>
            p.symbol === selectedStock?.symbol
              ? {
                  ...p,
                  quantity: p.quantity + qty,
                  avgPrice:
                    (p.avgPrice * p.quantity + total) / (p.quantity + qty),
                }
              : p
          );
        }
        return [
          ...prev,
          {
            symbol: selectedStock.symbol,
            quantity: qty,
            avgPrice: currentPrice,
          },
        ];
      });
    }

    if (orderType === "SELL") {
      const position = positions.find((p) => p.symbol === selectedStock.symbol);
      if (!position || position.quantity < qty) {
        Alert.alert(
          "Insufficient Shares",
          "You don't have enough shares to sell."
        );
        return;
      }

      setBalance((prev) => prev + total);

      setPositions((prev) =>
        prev
          .map((p) =>
            p.symbol === selectedStock?.symbol
              ? { ...p, quantity: p.quantity - qty }
              : p
          )
          .filter((p) => p.quantity > 0)
      );
    }

    setOrders((prev) => [
      {
        symbol: selectedStock.symbol,
        type: orderType,
        qty,
        price: currentPrice,
        time: new Date(),
      },
      ...prev,
    ]);

    Alert.alert(
      "Order Placed Successfully",
      `${orderType} ${qty} shares of ${
        selectedStock?.symbol
      } at ₹${currentPrice.toFixed(2)} each.`
    );
  };

  const formatTime = (dateString) => {
    if (!dateString) return "--:--";
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return "--";
    const date = new Date(dateString);
    return `${date.toLocaleDateString("en-IN")} • ${date.toLocaleTimeString(
      "en-IN",
      { hour: "2-digit", minute: "2-digit", second: "2-digit" }
    )}`;
  };

  const isNegative = liveTick?.change < 0;
  const currentCandle = candleData[candleData.length - 1];
  const [chartWidth, setChartWidth] = useState(0);

  // Render Desktop Layout
  const renderDesktopLayout = () => (
    <View style={styles.desktopLayout}>
      {/* Left Column - Chart Area */}
      <ScrollView
        style={styles.leftColumn}
        contentContainerStyle={styles.leftColumnContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Market Indices */}
        <View style={styles.marketIndices}>
          {marketIndices.map((index) => (
            <View key={index.name} style={styles.indexCard}>
              <Text style={styles.indexName}>{index.name}</Text>
              <Text style={styles.indexValue}>{index.value.toFixed(2)}</Text>
              <View style={styles.changeContainer}>
                <Text
                  style={[
                    styles.indexChange,
                    index.change < 0 ? styles.negative : styles.positive,
                  ]}
                >
                  {index.change < 0 ? "▼" : "▲"}{" "}
                  {Math.abs(index.change).toFixed(2)}
                </Text>
                <Text
                  style={[
                    styles.indexChangePercent,
                    index.change < 0 ? styles.negative : styles.positive,
                  ]}
                >
                  ({index.changePercent}%)
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Live Status */}
        <View style={styles.liveStatus}>
          <Animated.View style={{ opacity: blinkAnim }}>
            <View style={styles.liveIndicator}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
          </Animated.View>
          <Text style={styles.lastUpdate}>
            Last update: {formatDateTime(lastUpdate)}
          </Text>
          <TouchableOpacity
            style={styles.updateToggle}
            onPress={() => setIsChartUpdating(!isChartUpdating)}
          >
            <Text style={styles.updateToggleText}>
              {isChartUpdating ? "⏸️ Pause" : "▶️ Resume"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Chart Section */}
        <View style={styles.chartSection}>
          <View style={styles.stockHeader}>
            <View>
              <Text style={styles.stockName}>{selectedStock?.name ?? "—"}</Text>

              <Text style={styles.stockSymbol}>
                {selectedStock
                  ? `${selectedStock.symbol} • ${selectedStock?.exchange}`
                  : "—"}
              </Text>
            </View>
            <View style={styles.priceContainer}>
              <Text style={styles.stockPrice}>
                ₹{formatPrice(liveTick?.last_price)}
              </Text>
              <View
                style={[
                  styles.changeBadge,
                  isNegative ? styles.negativeBadge : styles.positiveBadge,
                ]}
              >
                <Text
                  style={[
                    styles.changeText,
                    isNegative ? styles.negativeText : styles.positiveText,
                  ]}
                >
                  {isNegative ? "▼" : "▲"} {formatPrice(liveTick?.change)} (
                  {formatPrice(liveTick?.change_percent)}%)
                </Text>
              </View>
            </View>
          </View>

          {/* Live OHLC Info */}
          {liveTick && (
            <View style={styles.currentCandleInfo}>
              <View style={styles.candleRow}>
                <View style={styles.candleStat}>
                  <Text style={styles.candleLabel}>Open</Text>
                  <Text style={styles.candleValue}>
                    ₹{liveTick.ohlc?.open?.toFixed(2) || "0.00"}
                  </Text>
                </View>
                <View style={styles.candleStat}>
                  <Text style={styles.candleLabel}>High</Text>
                  <Text style={[styles.candleValue, { color: "#10B981" }]}>
                    ₹{liveTick.ohlc?.high?.toFixed(2) || "0.00"}
                  </Text>
                </View>
                <View style={styles.candleStat}>
                  <Text style={styles.candleLabel}>Low</Text>
                  <Text style={[styles.candleValue, { color: "#EF4444" }]}>
                    ₹{liveTick.ohlc?.low?.toFixed(2) || "0.00"}
                  </Text>
                </View>
                <View style={styles.candleStat}>
                  <Text style={styles.candleLabel}>Close</Text>
                  <Text
                    style={[
                      styles.candleValue,
                      {
                        color:
                          (liveTick.last_price || 0) >=
                          (liveTick.ohlc?.open || 0)
                            ? "#10B981"
                            : "#EF4444",
                      },
                    ]}
                  >
                    ₹{formatPrice(liveTick?.last_price)}
                  </Text>
                </View>
              </View>

              {/* Volume and Stats Row */}
              <View style={styles.volumeRow}>
                <View style={styles.volumeItem}>
                  <Text style={styles.volumeLabel}>Volume</Text>
                  <Text style={styles.volumeValue}>
                    {(liveTick.volume_traded || 0).toLocaleString()}
                  </Text>
                </View>
                <View style={styles.volumeItem}>
                  <Text style={styles.volumeLabel}>Avg Price</Text>
                  <Text style={styles.volumeValue}>
                    ₹{(liveTick.average_traded_price || 0).toFixed(2)}
                  </Text>
                </View>
                <View style={styles.volumeItem}>
                  <Text style={styles.volumeLabel}>Last Trade</Text>
                  <Text style={styles.volumeValue}>
                    {formatTime(liveTick.last_trade_time)}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Time Frame Selector */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.timeFrameSelector}
          >
            {timeFrames.map((tf) => (
              <TouchableOpacity
                key={tf}
                style={[
                  styles.timeFrameButton,
                  timeFrame === tf && styles.activeTimeFrame,
                ]}
                onPress={() => setTimeFrame(tf)}
              >
                <Text
                  style={[
                    styles.timeFrameText,
                    timeFrame === tf && styles.activeTimeFrameText,
                  ]}
                >
                  {tf}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Chart Container */}
          <View
            style={styles.chartContainer}
            onLayout={(e) => {
              const { width } = e.nativeEvent.layout;
              setChartWidth(width);
            }}
          >
            {chartWidth > 0 && (
              <CandlestickChart
                data={candleData}
                width={chartWidth}
                height={windowHeight * 0.6}
                onCandlePress={(candle) => {
                  Alert.alert(
                    "Candle Details",
                    `Time: ${candle.time.getHours()}:${candle.time
                      .getMinutes()
                      .toString()
                      .padStart(2, "0")}\n` +
                      `Open: ₹${candle.open.toFixed(2)}\n` +
                      `High: ₹${candle.high.toFixed(2)}\n` +
                      `Low: ₹${candle.low.toFixed(2)}\n` +
                      `Close: ₹${candle.close.toFixed(2)}\n` +
                      `Change: ${candle.close >= candle.open ? "+" : ""}${(
                        candle.close - candle.open
                      ).toFixed(2)}`
                  );
                }}
              />
            )}
          </View>
        </View>

        {/* Market Depth */}
        {liveTick?.depth && (
          <View style={styles.marketDepthSection}>
            <Text style={styles.sectionTitle}>Market Depth</Text>
            <View style={styles.depthContainer}>
              <View style={styles.bidsContainer}>
                <Text style={styles.depthTitle}>Bids (Buy)</Text>
                {liveTick.depth.buy?.slice(0, 5).map((item, i) => (
                  <View key={`bid-${i}`} style={styles.depthRow}>
                    <Text style={styles.depthPrice}>
                      ₹{item.price?.toFixed(2) || "0.00"}
                    </Text>
                    <View style={styles.depthBarContainer}>
                      <View
                        style={[
                          styles.depthBar,
                          styles.bidBar,
                          {
                            width: `${Math.min(
                              (item.quantity / 1000) * 100,
                              100
                            )}%`,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.depthQuantity}>
                      {item.quantity > 0
                        ? item.quantity.toLocaleString()
                        : "--"}
                    </Text>
                  </View>
                ))}
              </View>
              <View style={styles.asksContainer}>
                <Text style={styles.depthTitle}>Asks (Sell)</Text>
                {liveTick.depth.sell?.slice(0, 5).map((item, i) => (
                  <View key={`ask-${i}`} style={styles.depthRow}>
                    <Text style={styles.depthPrice}>
                      ₹{item.price?.toFixed(2) || "0.00"}
                    </Text>
                    <View style={styles.depthBarContainer}>
                      <View
                        style={[
                          styles.depthBar,
                          styles.askBar,
                          {
                            width: `${Math.min(
                              (item.quantity / 1000) * 100,
                              100
                            )}%`,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.depthQuantity}>
                      {item.quantity > 0
                        ? item.quantity.toLocaleString()
                        : "--"}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Trading Statistics */}
        {liveTick && (
          <View style={styles.statsSection}>
            <Text style={styles.sectionTitle}>Trading Statistics</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Last Trade Qty</Text>
                <Text style={styles.statValue}>
                  {liveTick.last_traded_quantity || 0}
                </Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Total Buy Qty</Text>
                <Text style={[styles.statValue, { color: "#10B981" }]}>
                  {(liveTick.total_buy_quantity || 0).toLocaleString()}
                </Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Total Sell Qty</Text>
                <Text style={[styles.statValue, { color: "#EF4444" }]}>
                  {(liveTick.total_sell_quantity || 0).toLocaleString()}
                </Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Mode</Text>
                <View style={styles.modeBadge}>
                  <Text style={styles.modeText}>
                    {liveTick.mode || "Normal"}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Right Column - Trading Panel & Watchlist */}
      <ScrollView
        style={styles.rightColumn}
        contentContainerStyle={styles.rightColumnContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Trading Panel */}
        <View style={styles.tradingPanel}>
          <View style={styles.panelHeader}>
            <Text style={styles.panelTitle}>Instant Orders</Text>
            <TouchableOpacity style={styles.quickSettings}>
              <Text style={styles.quickSettingsText}>⚡ Quick</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.orderTypeSelector}>
            <TouchableOpacity
              style={[
                styles.orderTypePill,
                orderType === "BUY" && styles.activeBuy,
              ]}
              onPress={() => setOrderType("BUY")}
            >
              <Text
                style={[
                  styles.orderTypePillText,
                  orderType === "BUY" && styles.activeBuyText,
                ]}
              >
                BUY
              </Text>
              <Text style={styles.orderTypePriceSmall}>
                ₹{formatPrice(liveTick?.last_price)}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.orderTypePill,
                orderType === "SELL" && styles.activeSell,
              ]}
              onPress={() => setOrderType("SELL")}
            >
              <Text
                style={[
                  styles.orderTypePillText,
                  orderType === "SELL" && styles.activeSellText,
                ]}
              >
                SELL
              </Text>
              <Text style={styles.orderTypePriceSmall}>
                ₹{formatPrice(liveTick?.last_price)}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.quantityInput}>
            <Text style={styles.inputLabel}>Quantity</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={String(quantity)}
                keyboardType="numeric"
                placeholder="Enter quantity"
                placeholderTextColor="#666"
                onChangeText={(text) => {
                  const num = parseInt(text.replace(/[^0-9]/g, ""), 10);
                  if (!isNaN(num)) {
                    setQuantity(num);
                  } else {
                    setQuantity(0);
                  }
                }}
              />

              <View style={styles.quantityQuickAdd}>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => setQuantity((prev) => Math.max(1, prev - 1))}
                >
                  <Text style={styles.quantityButtonText}>−</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => setQuantity((prev) => prev + 1)}
                >
                  <Text style={styles.quantityButtonText}>+</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.quantityButtons}>
                {[10, 25, 50, 100].map((qty) => (
                  <TouchableOpacity
                    key={qty}
                    style={styles.quantityButton}
                    onPress={() => setQuantity((prev) => prev + qty)}
                  >
                    <Text style={styles.quantityButtonText}>+{qty}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <View style={styles.orderSummary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Price per share</Text>
              <Text style={styles.summaryValue}>
                ₹{formatPrice(liveTick?.last_price)}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Quantity</Text>
              <Text style={styles.summaryValue}>{quantity}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Amount</Text>
              <Text style={styles.totalValue}>
                ₹
                {(
                  parseFloat(quantity || 0) * formatPrice(liveTick?.last_price)
                ).toFixed(2)}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.placeOrderButton,
              orderType === "BUY"
                ? styles.buyOrderButton
                : styles.sellOrderButton,
            ]}
            onPress={handlePlaceOrder}
          >
            <Text style={styles.placeOrderText}>
              {orderType === "BUY" ? "🔼" : "🔽"} {orderType}{" "}
              {selectedStock?.symbol ?? ""}
            </Text>

            <Text style={styles.placeOrderSubtext}>
              Market Order • Immediate Execution
            </Text>
          </TouchableOpacity>

          <Text style={styles.orderDisclaimer}>
            Orders are executed at market price. Brokerage: 0.03% or ₹20 per
            order
          </Text>
        </View>

        {/* Watchlist Component */}
        <Watchlist
          selectedStock={selectedStock.symbol}
          onSelectStock={handleStockSelect}
          compact={true}
          watchlistData={watchlistData}
        />

        {/* Positions */}
        {positions.length > 0 && (
          <View style={styles.positionsSection}>
            <Text style={styles.sectionTitle}>Your Positions</Text>
            {positions.map((position, index) => (
              <View key={index} style={styles.positionItem}>
                <View>
                  <Text style={styles.positionSymbol}>{position.symbol}</Text>
                  <Text style={styles.positionQty}>
                    Qty: {position.quantity}
                  </Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={styles.positionAvgPrice}>
                    Avg: ₹{position.avgPrice.toFixed(2)}
                  </Text>
                  <Text style={styles.positionValue}>
                    Value: ₹
                    {(
                      position.quantity *
                      (liveTick?.last_price || position.avgPrice)
                    ).toFixed(2)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );

  // Render Mobile Layout
  const renderMobileLayout = () => (
    <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
      {/* Market Indices */}
      <View style={styles.marketIndices}>
        {marketIndices.map((index) => (
          <View key={index.name} style={styles.indexCard}>
            <Text style={styles.indexName}>{index.name}</Text>
            <Text style={styles.indexValue}>{index.value.toFixed(2)}</Text>
            <View style={styles.changeContainer}>
              <Text
                style={[
                  styles.indexChange,
                  index.change < 0 ? styles.negative : styles.positive,
                ]}
              >
                {index.change < 0 ? "▼" : "▲"}{" "}
                {Math.abs(index.change).toFixed(2)}
              </Text>
              <Text
                style={[
                  styles.indexChangePercent,
                  index.change < 0 ? styles.negative : styles.positive,
                ]}
              >
                ({index.changePercent}%)
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* Live Status */}
      <View style={styles.liveStatus}>
        <Animated.View style={{ opacity: blinkAnim }}>
          <View style={styles.liveIndicator}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </Animated.View>
        <Text style={styles.lastUpdate}>
          Last update: {formatDateTime(lastUpdate)}
        </Text>
        <TouchableOpacity
          style={styles.updateToggle}
          onPress={() => setIsChartUpdating(!isChartUpdating)}
        >
          <Text style={styles.updateToggleText}>
            {isChartUpdating ? "⏸️ Pause" : "▶️ Resume"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Chart Section */}
      <View style={styles.chartSection}>
        <View style={styles.stockHeader}>
          <View>
            <Text style={styles.stockName}>{selectedStock?.name}</Text>
            <Text style={styles.stockSymbol}>
              {selectedStock.symbol} • {selectedStock?.exchange}
            </Text>
          </View>
          <View style={styles.priceContainer}>
            <Text style={styles.stockPrice}>
              ₹{formatPrice(liveTick?.last_price)}
            </Text>
            <View
              style={[
                styles.changeBadge,
                isNegative ? styles.negativeBadge : styles.positiveBadge,
              ]}
            >
              <Text
                style={[
                  styles.changeText,
                  isNegative ? styles.negativeText : styles.positiveText,
                ]}
              >
                {isNegative ? "▼" : "▲"}{" "}
                {formatPrice(Math.abs(liveTick?.change))} (
                {Math.abs(liveTick?.change_percent || 0).toFixed(2)}%)
              </Text>
            </View>
          </View>
        </View>

        {/* Live OHLC Info */}
        {liveTick && (
          <View style={styles.currentCandleInfo}>
            <View style={styles.candleRow}>
              <View style={styles.candleStat}>
                <Text style={styles.candleLabel}>Open</Text>
                <Text style={styles.candleValue}>
                  ₹{liveTick.ohlc?.open?.toFixed(2) || "0.00"}
                </Text>
              </View>
              <View style={styles.candleStat}>
                <Text style={styles.candleLabel}>High</Text>
                <Text style={[styles.candleValue, { color: "#10B981" }]}>
                  ₹{liveTick.ohlc?.high?.toFixed(2) || "0.00"}
                </Text>
              </View>
              <View style={styles.candleStat}>
                <Text style={styles.candleLabel}>Low</Text>
                <Text style={[styles.candleValue, { color: "#EF4444" }]}>
                  ₹{liveTick.ohlc?.low?.toFixed(2) || "0.00"}
                </Text>
              </View>
              <View style={styles.candleStat}>
                <Text style={styles.candleLabel}>Close</Text>
                <Text
                  style={[
                    styles.candleValue,
                    {
                      color:
                        (liveTick.last_price || 0) >= (liveTick.ohlc?.open || 0)
                          ? "#10B981"
                          : "#EF4444",
                    },
                  ]}
                >
                  ₹{liveTick.last_price?.toFixed(2) || "0.00"}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Chart Container */}
        <View style={styles.chartContainer}>
          <CandlestickChart
            data={candleData}
            width={windowWidth - 60}
            height={windowHeight * 0.4}
            onCandlePress={(candle) => {
              Alert.alert(
                "Candle Details",
                `Time: ${candle.time.getHours()}:${candle.time
                  .getMinutes()
                  .toString()
                  .padStart(2, "0")}\n` +
                  `Open: ₹${candle.open.toFixed(2)}\n` +
                  `High: ₹${candle.high.toFixed(2)}\n` +
                  `Low: ₹${candle.low.toFixed(2)}\n` +
                  `Close: ₹${candle.close.toFixed(2)}\n` +
                  `Change: ${candle.close >= candle.open ? "+" : ""}${(
                    candle.close - candle.open
                  ).toFixed(2)}`
              );
            }}
          />
        </View>

        {/* Time Frame Selector */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.timeFrameSelector}
        >
          {timeFrames.map((tf) => (
            <TouchableOpacity
              key={tf}
              style={[
                styles.timeFrameButton,
                timeFrame === tf && styles.activeTimeFrame,
              ]}
              onPress={() => setTimeFrame(tf)}
            >
              <Text
                style={[
                  styles.timeFrameText,
                  timeFrame === tf && styles.activeTimeFrameText,
                ]}
              >
                {tf}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Trading Panel */}
      <View style={styles.tradingPanel}>
        <View style={styles.panelHeader}>
          <Text style={styles.panelTitle}>Instant Orders</Text>
          <TouchableOpacity style={styles.quickSettings}>
            <Text style={styles.quickSettingsText}>⚡ Quick</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.orderTypeSelector}>
          <TouchableOpacity
            style={[
              styles.orderTypePill,
              orderType === "BUY" && styles.activeBuy,
            ]}
            onPress={() => setOrderType("BUY")}
          >
            <Text
              style={[
                styles.orderTypePillText,
                orderType === "BUY" && styles.activeBuyText,
              ]}
            >
              BUY
            </Text>
            <Text style={styles.orderTypePriceSmall}>
              ₹{formatPrice(liveTick?.last_price)}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.orderTypePill,
              orderType === "SELL" && styles.activeSell,
            ]}
            onPress={() => setOrderType("SELL")}
          >
            <Text
              style={[
                styles.orderTypePillText,
                orderType === "SELL" && styles.activeSellText,
              ]}
            >
              SELL
            </Text>
            <Text style={styles.orderTypePriceSmall}>
              ₹{formatPrice(liveTick?.last_price)}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.quantityInput}>
          <Text style={styles.inputLabel}>Quantity</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              value={String(quantity)}
              keyboardType="numeric"
              placeholder="Enter quantity"
              placeholderTextColor="#666"
              onChangeText={(text) => {
                const num = parseInt(text.replace(/[^0-9]/g, ""), 10);
                if (!isNaN(num)) {
                  setQuantity(num);
                } else {
                  setQuantity(0);
                }
              }}
            />

            <View style={styles.quantityQuickAdd}>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => setQuantity((prev) => Math.max(1, prev - 1))}
              >
                <Text style={styles.quantityButtonText}>−</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => setQuantity((prev) => prev + 1)}
              >
                <Text style={styles.quantityButtonText}>+</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.quantityButtons}>
              {[10, 25, 50, 100].map((qty) => (
                <TouchableOpacity
                  key={qty}
                  style={styles.quantityButton}
                  onPress={() => setQuantity((prev) => prev + qty)}
                >
                  <Text style={styles.quantityButtonText}>+{qty}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.orderSummary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Price per share</Text>
            <Text style={styles.summaryValue}>
              ₹{formatPrice(liveTick?.last_price)}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Quantity</Text>
            <Text style={styles.summaryValue}>{quantity}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>
              ₹
              {(toNumber(quantity) * toNumber(liveTick?.last_price)).toFixed(2)}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.placeOrderButton,
            orderType === "BUY"
              ? styles.buyOrderButton
              : styles.sellOrderButton,
          ]}
          onPress={handlePlaceOrder}
        >
          <Text style={styles.placeOrderText}>
            {orderType === "BUY" ? "🔼" : "🔽"} {orderType}{" "}
            {selectedStock.symbol}
          </Text>
          <Text style={styles.placeOrderSubtext}>
            Market Order • Immediate Execution
          </Text>
        </TouchableOpacity>

        <Text style={styles.orderDisclaimer}>
          Orders are executed at market price. Brokerage: 0.03% or ₹20 per order
        </Text>
      </View>

      {/* Watchlist Component for Mobile */}
      <Watchlist
        selectedStock={selectedStock.symbol}
        onSelectStock={handleStockSelect}
        compact={false}
        watchlistData={watchlistData}
      />

      {/* Market Depth */}
      {liveTick?.depth && (
        <View style={styles.marketDepthSection}>
          <Text style={styles.sectionTitle}>Market Depth</Text>
          <View style={styles.depthContainer}>
            <View style={styles.bidsContainer}>
              <Text style={styles.depthTitle}>Bids (Buy)</Text>
              {liveTick.depth.buy?.slice(0, 5).map((item, i) => (
                <View key={`bid-${i}`} style={styles.depthRow}>
                  <Text style={styles.depthPrice}>
                    ₹{item.price?.toFixed(2) || "0.00"}
                  </Text>
                  <View style={styles.depthBarContainer}>
                    <View
                      style={[
                        styles.depthBar,
                        styles.bidBar,
                        {
                          width: `${Math.min(
                            (item.quantity / 1000) * 100,
                            100
                          )}%`,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.depthQuantity}>
                    {item.quantity > 0 ? item.quantity.toLocaleString() : "--"}
                  </Text>
                </View>
              ))}
            </View>
            <View style={styles.asksContainer}>
              <Text style={styles.depthTitle}>Asks (Sell)</Text>
              {liveTick.depth.sell?.slice(0, 5).map((item, i) => (
                <View key={`ask-${i}`} style={styles.depthRow}>
                  <Text style={styles.depthPrice}>
                    ₹{item.price?.toFixed(2) || "0.00"}
                  </Text>
                  <View style={styles.depthBarContainer}>
                    <View
                      style={[
                        styles.depthBar,
                        styles.askBar,
                        {
                          width: `${Math.min(
                            (item.quantity / 1000) * 100,
                            100
                          )}%`,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.depthQuantity}>
                    {item.quantity > 0 ? item.quantity.toLocaleString() : "--"}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      )}

      {/* Trading Statistics */}
      {liveTick && (
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Trading Statistics</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Last Trade Qty</Text>
              <Text style={styles.statValue}>
                {liveTick.last_traded_quantity || 0}
              </Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Total Buy Qty</Text>
              <Text style={[styles.statValue, { color: "#10B981" }]}>
                {(liveTick.total_buy_quantity || 0).toLocaleString()}
              </Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Total Sell Qty</Text>
              <Text style={[styles.statValue, { color: "#EF4444" }]}>
                {(liveTick.total_sell_quantity || 0).toLocaleString()}
              </Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Tradable</Text>
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: liveTick.tradable
                      ? "rgba(16,185,129,0.2)"
                      : "rgba(239,68,68,0.2)",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    { color: liveTick.tradable ? "#10B981" : "#EF4444" },
                  ]}
                >
                  {liveTick.tradable ? "Yes" : "No"}
                </Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );

  // if (!selectedStock) {
  //   return (
  //     <SafeAreaView style={styles.container}>
  //       <StatusBar barStyle="light-content" />
  //       <View
  //         style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
  //       >
  //         <Text style={{ color: "#8b8b9e", fontSize: 16 }}>
  //           Loading stock data...
  //         </Text>
  //       </View>
  //     </SafeAreaView>
  //   );
  // }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <View style={styles.headerLeft}>
          <Text style={styles.appTitle}>TradeLy</Text>
          <Text style={styles.appSubtitle}>Live Trading Dashboard</Text>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerButton}>
            <Text style={styles.headerButtonText}>🔔</Text>
            <View style={styles.notificationDot} />
          </TouchableOpacity>
          <Text style={styles.balanceText}>Balance: ₹{balance.toFixed(2)}</Text>

          <TouchableOpacity style={styles.headerButton}>
            <Text style={styles.headerButtonText}>⚙️</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Conditional Layout */}
      {isDesktop ? renderDesktopLayout() : renderMobileLayout()}

      {/* Bottom Navigation (Mobile only) */}
      {!isDesktop && (
        <View style={styles.bottomNav}>
          {[
            { name: "Home", icon: "🏠" },
            { name: "Charts", icon: "📈" },
            { name: "Trade", icon: "⚡", active: true },
            { name: "Orders", icon: "📋" },
            { name: "Account", icon: "👤" },
          ].map((item) => (
            <TouchableOpacity key={item.name} style={styles.navItem}>
              <Text
                style={[styles.navIcon, item.active && styles.activeNavIcon]}
              >
                {item.icon}
              </Text>
              <Text
                style={[styles.navText, item.active && styles.activeNavText]}
              >
                {item.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f0f1f",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "#1a1a2e",
    borderBottomWidth: 1,
    borderBottomColor: "#2d2d4d",
  },
  headerLeft: {},
  appTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#00ffaa",
  },
  appSubtitle: {
    fontSize: 12,
    color: "#8b8b9e",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#2d2d4d",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  headerButtonText: {
    fontSize: 18,
  },
  notificationDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EF4444",
  },
  balanceText: {
    color: "#00ffaa",
    fontWeight: "bold",
    fontSize: 14,
  },

  // Desktop Layout
  desktopLayout: {
    flex: 1,
    flexDirection: "row",
  },
  leftColumn: {
    flex: 0.78,
    backgroundColor: "#0f0f1f",
  },
  leftColumnContent: {
    paddingBottom: 20,
  },
  rightColumn: {
    flex: 0.22,
    minWidth: 320,
    maxWidth: 360,
    backgroundColor: "#0f0f1f",
    borderLeftWidth: 1,
    borderLeftColor: "#2d2d4d",
    width: "100%",
  },
  rightColumnContent: {
    paddingBottom: 20,
  },

  // Mobile Layout
  scrollView: {
    flex: 1,
  },

  // Common Components
  marketIndices: {
    flexDirection: "row",
    padding: 15,
  },
  indexCard: {
    flex: 1,
    backgroundColor: "#1a1a2e",
    borderRadius: 10,
    padding: 15,
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: "#2d2d4d",
  },
  indexName: {
    fontSize: 14,
    color: "#8b8b9e",
    marginBottom: 5,
  },
  indexValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 5,
  },
  changeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  indexChange: {
    fontSize: 12,
    marginRight: 5,
    fontWeight: "600",
  },
  indexChangePercent: {
    fontSize: 12,
    fontWeight: "600",
  },
  positive: {
    color: "#10B981",
  },
  negative: {
    color: "#EF4444",
  },
  liveStatus: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: "rgba(26, 26, 46, 0.5)",
    marginHorizontal: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  liveIndicator: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(16, 185, 129, 0.2)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#10B981",
    marginRight: 6,
  },
  liveText: {
    fontSize: 10,
    color: "#10B981",
    fontWeight: "600",
  },
  lastUpdate: {
    fontSize: 10,
    color: "#8b8b9e",
  },
  updateToggle: {
    backgroundColor: "rgba(139, 139, 158, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
  },
  updateToggleText: {
    fontSize: 10,
    color: "#8b8b9e",
  },
  chartSection: {
    backgroundColor: "#1a1a2e",
    margin: 15,
    borderRadius: 15,
    marginHorizontal: 10,
    padding: 15,
    borderWidth: 1,
    borderColor: "#2d2d4d",
  },
  stockHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  stockName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#ffffff",
  },
  stockSymbol: {
    fontSize: 12,
    color: "#8b8b9e",
  },
  priceContainer: {
    alignItems: "flex-end",
  },
  stockPrice: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 5,
  },
  changeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  positiveBadge: {
    backgroundColor: "rgba(16, 185, 129, 0.2)",
  },
  negativeBadge: {
    backgroundColor: "rgba(239, 68, 68, 0.2)",
  },
  changeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  positiveText: {
    color: "#10B981",
  },
  negativeText: {
    color: "#EF4444",
  },
  currentCandleInfo: {
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
  },
  candleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  candleStat: {
    alignItems: "center",
  },
  candleLabel: {
    fontSize: 10,
    color: "#8b8b9e",
    marginBottom: 2,
  },
  candleValue: {
    fontSize: 12,
    fontWeight: "600",
    color: "#ffffff",
  },
  volumeRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.1)",
  },
  volumeItem: {
    alignItems: "center",
  },
  volumeLabel: {
    fontSize: 10,
    color: "#8b8b9e",
    marginBottom: 2,
  },
  volumeValue: {
    fontSize: 12,
    fontWeight: "600",
    color: "#ffffff",
  },
  chartContainer: {
    alignItems: "center",
    marginVertical: 10,
    backgroundColor: "#141429",
    borderRadius: 10,
    padding: 6,
    width: "100%",
  },
  zoomControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  zoomButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#2d2d4d",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 10,
  },
  zoomButtonText: {
    fontSize: 18,
    color: "#ffffff",
    fontWeight: "bold",
  },
  zoomText: {
    fontSize: 12,
    color: "#8b8b9e",
  },
  timeFrameSelector: {
    marginVertical: 15,
  },
  timeFrameButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginHorizontal: 5,
    borderRadius: 20,
    backgroundColor: "#2d2d4d",
  },
  activeTimeFrame: {
    backgroundColor: "#00ffaa",
  },
  timeFrameText: {
    fontSize: 12,
    color: "#8b8b9e",
    fontWeight: "600",
  },
  activeTimeFrameText: {
    color: "#000000",
  },

  // Watchlist Styles
  watchlist: {
    backgroundColor: "#1a1a2e",
    borderRadius: 10,
    padding: 15,
    marginHorizontal: 15,
    marginBottom: 15,
  },
  watchlistCompact: {
    backgroundColor: "#1a1a2e",
    borderRadius: 10,
    padding: 15,
    marginHorizontal: 15,
    marginBottom: 15,
  },
  watchlistItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#2d2d4d",
  },
  watchlistItemCompact: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#2d2d4d",
  },
  selectedStockItem: {
    backgroundColor: "rgba(0, 255, 170, 0.1)",
    borderRadius: 6,
    paddingHorizontal: 8,
  },
  stockInfo: {},
  stockSymbol: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  stockSymbolCompact: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  stockName: {
    color: "#8b8b9e",
    fontSize: 12,
  },
  stockNameCompact: {
    color: "#8b8b9e",
    fontSize: 10,
  },
  stockPrices: {
    alignItems: "flex-end",
  },
  stockPrice: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  stockPriceCompact: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  stockChange: {
    fontSize: 12,
  },
  stockChangeCompact: {
    fontSize: 10,
  },
  positiveChange: {
    color: "#10B981",
  },
  negativeChange: {
    color: "#EF4444",
  },
  sectionTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },

  // Trading Panel
  tradingPanel: {
    backgroundColor: "#1a1a2e",
    marginHorizontal: 15,
    marginBottom: 15,
    borderRadius: 15,
    padding: 12,
    borderWidth: 1,
    borderColor: "#2d2d4d",
  },
  panelHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  panelTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#ffffff",
  },
  quickSettings: {
    backgroundColor: "rgba(0, 255, 170, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
  },
  quickSettingsText: {
    fontSize: 12,
    color: "#00ffaa",
    fontWeight: "600",
  },
  orderTypeSelector: {
    flexDirection: "row",
    backgroundColor: "#2d2d4d",
    borderRadius: 12,
    padding: 4,
    marginBottom: 12,
  },
  orderTypePill: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    borderRadius: 10,
  },
  orderTypePillText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#8b8b9e",
  },
  orderTypePriceSmall: {
    fontSize: 11,
    color: "#8b8b9e",
    marginTop: 2,
  },
  activeBuy: {
    backgroundColor: "rgba(16, 185, 129, 0.25)",
  },
  activeBuyText: {
    color: "#10B981",
  },
  activeSell: {
    backgroundColor: "rgba(239, 68, 68, 0.25)",
  },
  activeSellText: {
    color: "#EF4444",
  },
  quantityInput: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 14,
    color: "#8b8b9e",
    marginBottom: 10,
  },
  inputContainer: {
    backgroundColor: "#2d2d4d",
    borderRadius: 10,
    padding: 15,
  },
  textInput: {
    fontSize: 16,
    color: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#3d3d6d",
    paddingBottom: 6,
    marginBottom: 15,
  },
  quantityQuickAdd: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  quantityButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  quantityButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#3d3d6d",
    borderRadius: 8,
    minWidth: 48,
    alignItems: "center",
  },
  quantityButtonText: {
    fontSize: 12,
    color: "#ffffff",
    fontWeight: "600",
  },
  orderSummary: {
    backgroundColor: "#2d2d4d",
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: "#3d3d6d",
    marginVertical: 10,
  },
  summaryLabel: {
    fontSize: 14,
    color: "#8b8b9e",
  },
  summaryValue: {
    fontSize: 14,
    color: "#ffffff",
    fontWeight: "600",
  },
  totalValue: {
    fontSize: 18,
    color: "#ffffff",
    fontWeight: "bold",
  },
  placeOrderButton: {
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
  },
  buyOrderButton: {
    backgroundColor: "#10B981",
  },
  sellOrderButton: {
    backgroundColor: "#EF4444",
  },
  placeOrderText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#ffffff",
  },
  placeOrderSubtext: {
    fontSize: 10,
    color: "rgba(255, 255, 255, 0.7)",
    marginTop: 5,
  },
  orderDisclaimer: {
    fontSize: 10,
    color: "#8b8b9e",
    textAlign: "center",
  },

  // Market Depth
  marketDepthSection: {
    backgroundColor: "#1a1a2e",
    marginHorizontal: 15,
    marginBottom: 15,
    borderRadius: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: "#2d2d4d",
  },
  depthContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  bidsContainer: {
    flex: 1,
    marginRight: 10,
  },
  asksContainer: {
    flex: 1,
    marginLeft: 10,
  },
  depthTitle: {
    fontSize: 12,
    color: "#8b8b9e",
    marginBottom: 10,
    textAlign: "center",
  },
  depthRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  depthPrice: {
    fontSize: 10,
    color: "#ffffff",
    width: 60,
  },
  depthBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: "rgba(139, 139, 158, 0.1)",
    borderRadius: 4,
    marginHorizontal: 5,
    overflow: "hidden",
  },
  depthBar: {
    height: "100%",
    borderRadius: 4,
  },
  bidBar: {
    backgroundColor: "rgba(16, 185, 129, 0.6)",
  },
  askBar: {
    backgroundColor: "rgba(239, 68, 68, 0.6)",
  },
  depthQuantity: {
    fontSize: 10,
    color: "#8b8b9e",
    width: 40,
    textAlign: "right",
  },

  // Stats Section
  statsSection: {
    backgroundColor: "#1a1a2e",
    marginHorizontal: 15,
    marginBottom: 15,
    borderRadius: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: "#2d2d4d",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  statCard: {
    width: "48%",
    backgroundColor: "#2d2d4d",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: "center",
  },
  statLabel: {
    color: "#8b8b9e",
    fontSize: 11,
    marginBottom: 4,
    textAlign: "center",
  },
  statValue: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "600",
  },
  modeBadge: {
    backgroundColor: "rgba(139, 92, 246, 0.2)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  modeText: {
    color: "#8b5cf6",
    fontSize: 10,
    fontWeight: "600",
  },

  // Positions Section
  positionsSection: {
    backgroundColor: "#1a1a2e",
    marginHorizontal: 15,
    marginBottom: 15,
    borderRadius: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: "#2d2d4d",
  },
  positionItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#2d2d4d",
  },
  positionSymbol: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  positionQty: {
    color: "#8b8b9e",
    fontSize: 12,
  },
  positionAvgPrice: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  positionValue: {
    color: "#8b8b9e",
    fontSize: 11,
  },

  // Bottom Navigation (Mobile)
  bottomNav: {
    flexDirection: "row",
    backgroundColor: "#1a1a2e",
    borderTopWidth: 1,
    borderTopColor: "#2d2d4d",
    paddingVertical: 10,
  },
  navItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
  },
  navIcon: {
    fontSize: 20,
    marginBottom: 4,
    color: "#8b8b9e",
  },
  activeNavIcon: {
    color: "#00ffaa",
  },
  navText: {
    fontSize: 10,
    color: "#8b8b9e",
  },
  activeNavText: {
    color: "#00ffaa",
  },
});

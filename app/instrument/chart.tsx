import { useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { WebView } from "react-native-webview";

export default function InstrumentChartScreen() {
  const { tradingsymbol, exchange } = useLocalSearchParams();
  const webViewRef = useRef(null);
  const [chartLoaded, setChartLoaded] = useState(false);
  const isPaidUser = true; // 🔁 later backend se aayega

  const freeStudies = [
    "MAExp@tv-basicstudies", // EMA
    "RSI@tv-basicstudies",
    "MACD@tv-basicstudies",
    "ATR@tv-basicstudies",
    "Volume@tv-basicstudies",
    "VWAP@tv-basicstudies",
  ];

  const paidStudies = [
    ...freeStudies,
    "BB@tv-basicstudies", // Bollinger Bands
    "IchimokuCloud@tv-basicstudies", // Ichimoku
    "ADX@tv-basicstudies", // ADX
    "StochasticRSI@tv-basicstudies", // Stoch RSI
  ];

  const studies = isPaidUser ? paidStudies : freeStudies;

  const symbol =
    exchange === "BSE" ? `BSE:${tradingsymbol}` : `NSE:${tradingsymbol}`;

  const html = `
  <!DOCTYPE html>
  <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <script src="https://s3.tradingview.com/tv.js"></script>
    </head>
    <body style="margin:0;padding:0;">
      <div id="tv_chart_container" style="height:100vh;"></div>

      <script>
        let widget;
        
        function initChart() {
widget = new TradingView.widget({
  container_id: "tv_chart_container",
  symbol: "${symbol}",
  interval: "1",
  timezone: "Asia/Kolkata",
  theme: "light",
  style: "1",
  locale: "en",
  autosize: true,
  allow_symbol_change: false,

  studies: ${JSON.stringify(studies)},

  disabled_features: [
    "header_indicators",
    "left_toolbar",
    "drawing_tools",
    "timeframes_toolbar",
    "control_bar",
    "header_symbol_search",
    "header_compare",
    "header_interval_dialog_button",
  ],

  overrides: {
    "paneProperties.background": "#ffffff",
    "paneProperties.vertGridProperties.color": "#f0f0f0",
    "paneProperties.horzGridProperties.color": "#f0f0f0",
  }
});

          // Notify React Native that chart is loaded
          if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage('CHART_LOADED');
          }
        }
        
        // Scroll chart left/right functions
        function scrollChartLeft() {
          const chart = widget.activeChart();
          if (chart) {
            chart.scrollPosition();
            chart.executeActionById("timeScaleLeft");
          }
        }
        
        function scrollChartRight() {
          const chart = widget.activeChart();
          if (chart) {
            chart.scrollPosition();
            chart.executeActionById("timeScaleRight");
          }
        }
        
        function zoomIn() {
          const chart = widget.activeChart();
          if (chart) {
            chart.executeActionById("timeScaleZoomIn");
          }
        }
        
        function zoomOut() {
          const chart = widget.activeChart();
          if (chart) {
            chart.executeActionById("timeScaleZoomOut");
          }
        }
        
        function fitContent() {
          const chart = widget.activeChart();
          if (chart) {
            chart.executeActionById("timeScaleReset");
          }
        }
        
        // Initialize chart when script loads
        document.addEventListener("DOMContentLoaded", initChart);
        
        // Listen for messages from React Native
        document.addEventListener("message", function(event) {
          const data = JSON.parse(event.data);
          switch(data.action) {
            case 'scrollLeft':
              scrollChartLeft();
              break;
            case 'scrollRight':
              scrollChartRight();
              break;
            case 'zoomIn':
              zoomIn();
              break;
            case 'zoomOut':
              zoomOut();
              break;
            case 'fitContent':
              fitContent();
              break;
          }
        });
        
        window.addEventListener("message", function(event) {
          try {
            const data = JSON.parse(event.data);
            switch(data.action) {
              case 'scrollLeft':
                scrollChartLeft();
                break;
              case 'scrollRight':
                scrollChartRight();
                break;
              case 'zoomIn':
                zoomIn();
                break;
              case 'zoomOut':
                zoomOut();
                break;
              case 'fitContent':
                fitContent();
                break;
            }
          } catch(e) {}
        });
      </script>
    </body>
  </html>
  `;

  const handleMessage = (event) => {
    if (event.nativeEvent.data === "CHART_LOADED") {
      setChartLoaded(true);
    }
  };

  const sendActionToChart = (action) => {
    if (webViewRef.current && chartLoaded) {
      webViewRef.current.injectJavaScript(`
        (function() {
          const data = { action: '${action}' };
          document.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(data) }));
          window.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(data) }));
          true;
        })();
      `);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{tradingsymbol}</Text>
      </View>

      <View style={styles.chartContainer}>
        {Platform.OS === "web" ? (
          <iframe
            src={`https://s.tradingview.com/widgetembed/?symbol=${symbol}&interval=1&theme=light&timezone=Asia/Kolkata`}
            style={{
              width: "100%",
              height: "100%",
              border: "none",
            }}
          />
        ) : (
          <WebView
            key={isPaidUser ? "paid" : "free"}
            ref={webViewRef}
            originWhitelist={["*"]}
            source={{ html }}
            javaScriptEnabled
            domStorageEnabled
            onMessage={handleMessage}
            style={styles.webview}
          />
        )}
      </View>

      {/* Navigation Buttons */}
      {Platform.OS !== "web" && (
        <View style={styles.controlsContainer}>
          <View style={styles.navigationRow}>
            <TouchableOpacity
              style={[styles.navButton, styles.navButtonLeft]}
              onPress={() => sendActionToChart("scrollLeft")}
              disabled={!chartLoaded}
            >
              <Text style={styles.navButtonText}>← Scroll Left</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.navButton, styles.navButtonRight]}
              onPress={() => sendActionToChart("scrollRight")}
              disabled={!chartLoaded}
            >
              <Text style={styles.navButtonText}>Scroll Right →</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.zoomRow}>
            <TouchableOpacity
              style={[styles.controlButton, styles.zoomOutButton]}
              onPress={() => sendActionToChart("zoomOut")}
              disabled={!chartLoaded}
            >
              <Text style={styles.controlButtonText}>Zoom Out</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.controlButton, styles.fitButton]}
              onPress={() => sendActionToChart("fitContent")}
              disabled={!chartLoaded}
            >
              <Text style={styles.controlButtonText}>Fit All</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.controlButton, styles.zoomInButton]}
              onPress={() => sendActionToChart("zoomIn")}
              disabled={!chartLoaded}
            >
              <Text style={styles.controlButtonText}>Zoom In</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
  },
  chartContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  webview: {
    flex: 1,
  },
  controlsContainer: {
    padding: 12,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  navigationRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  zoomRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  navButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  navButtonLeft: {
    marginRight: 6,
    backgroundColor: "#4A90E2",
  },
  navButtonRight: {
    marginLeft: 6,
    backgroundColor: "#4A90E2",
  },
  navButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  controlButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 100,
  },
  zoomInButton: {
    backgroundColor: "#50C878",
  },
  zoomOutButton: {
    backgroundColor: "#FF6B6B",
  },
  fitButton: {
    backgroundColor: "#6C757D",
  },
  controlButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
});

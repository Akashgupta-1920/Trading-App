import api from './api';

export const marketDataService = {
  // Real-time Data
  realtime: {
    // Subscribe to symbols
    async subscribe(symbols) {
      try {
        const response = await api.post('/market/realtime/subscribe', { symbols });
        return {
          success: true,
          data: response.data,
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Subscription failed',
        };
      }
    },

    // Unsubscribe from symbols
    async unsubscribe(symbols) {
      try {
        const response = await api.post('/market/realtime/unsubscribe', { symbols });
        return {
          success: true,
          data: response.data,
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Unsubscription failed',
        };
      }
    },

    // Get current subscriptions
    async getSubscriptions() {
      try {
        const response = await api.get('/market/realtime/subscriptions');
        return response.data;
      } catch (error) {
        return [];
      }
    },

    // Get ticker data
    async getTicker(symbol) {
      try {
        const response = await api.get(`/market/realtime/ticker/${symbol}`);
        return response.data;
      } catch (error) {
        return null;
      }
    },

    // Get multiple tickers
    async getTickers(symbols) {
      try {
        const response = await api.get('/market/realtime/tickers', {
          params: { symbols: symbols.join(',') }
        });
        return response.data;
      } catch (error) {
        return {};
      }
    },
  },

  // Historical Data
  historical: {
    // Get OHLC data
    async getOHLC(symbol, timeframe, from, to, limit = 1000) {
      try {
        const response = await api.get(`/market/historical/ohlc/${symbol}`, {
          params: { timeframe, from, to, limit }
        });
        return response.data;
      } catch (error) {
        return [];
      }
    },

    // Get tick data
    async getTicks(symbol, from, to, limit = 10000) {
      try {
        const response = await api.get(`/market/historical/ticks/${symbol}`, {
          params: { from, to, limit }
        });
        return response.data;
      } catch (error) {
        return [];
      }
    },

    // Get volume data
    async getVolume(symbol, timeframe, from, to) {
      try {
        const response = await api.get(`/market/historical/volume/${symbol}`, {
          params: { timeframe, from, to }
        });
        return response.data;
      } catch (error) {
        return [];
      }
    },

    // Download historical data
    async download(symbol, timeframe, from, to, format = 'csv') {
      try {
        const response = await api.get(`/market/historical/download/${symbol}`, {
          params: { timeframe, from, to, format },
          responseType: 'blob'
        });
        return response.data;
      } catch (error) {
        return null;
      }
    },
  },

  // Market Depth
  depth: {
    // Get order book
    async getOrderBook(symbol, depth = 20) {
      try {
        const response = await api.get(`/market/depth/orderbook/${symbol}`, {
          params: { depth }
        });
        return response.data;
      } catch (error) {
        return { bids: [], asks: [] };
      }
    },

    // Get market depth
    async getDepth(symbol) {
      try {
        const response = await api.get(`/market/depth/${symbol}`);
        return response.data;
      } catch (error) {
        return [];
      }
    },

    // Get depth chart
    async getDepthChart(symbol) {
      try {
        const response = await api.get(`/market/depth/chart/${symbol}`);
        return response.data;
      } catch (error) {
        return null;
      }
    },
  },

  // Market Status
  status: {
    // Get market status
    async getStatus() {
      try {
        const response = await api.get('/market/status');
        return response.data;
      } catch (error) {
        return { marketOpen: false, nextOpen: null };
      }
    },

    // Get exchange schedule
    async getSchedule(exchange = 'NSE') {
      try {
        const response = await api.get(`/market/schedule/${exchange}`);
        return response.data;
      } catch (error) {
        return [];
      }
    },

    // Get holidays
    async getHolidays(exchange = 'NSE', year = new Date().getFullYear()) {
      try {
        const response = await api.get(`/market/holidays/${exchange}`, {
          params: { year }
        });
        return response.data;
      } catch (error) {
        return [];
      }
    },

    // Check if market is open
    async isMarketOpen(exchange = 'NSE') {
      try {
        const response = await api.get(`/market/is-open/${exchange}`);
        return response.data.isOpen;
      } catch (error) {
        return false;
      }
    },
  },

  // Instruments
  instruments: {
    // Search instruments
    async search(query, exchange = 'NSE') {
      try {
        const response = await api.get('/market/instruments/search', {
          params: { q: query, exchange }
        });
        return response.data;
      } catch (error) {
        return [];
      }
    },

    // Get instrument details
    async getDetails(symbol, exchange = 'NSE') {
      try {
        const response = await api.get(`/market/instruments/${exchange}/${symbol}`);
        return response.data;
      } catch (error) {
        return null;
      }
    },

    // Get instrument list
    async getList(exchange = 'NSE', segment = 'EQUITY') {
      try {
        const response = await api.get(`/market/instruments/list/${exchange}`, {
          params: { segment }
        });
        return response.data;
      } catch (error) {
        return [];
      }
    },

    // Get F&O contracts
    async getFOContracts(symbol, expiry = null) {
      try {
        const response = await api.get(`/market/instruments/fo/${symbol}`, {
          params: { expiry }
        });
        return response.data;
      } catch (error) {
        return [];
      }
    },

    // Get option chain
    async getOptionChain(symbol, expiry = null) {
      try {
        const response = await api.get(`/market/instruments/options/${symbol}`, {
          params: { expiry }
        });
        return response.data;
      } catch (error) {
        return { calls: [], puts: [] };
      }
    },
  },

  // Indicators and Calculations
  indicators: {
    // Calculate moving averages
    calculateMA(data, period, field = 'close') {
      if (!data || data.length < period) return [];
      
      const ma = [];
      for (let i = period - 1; i < data.length; i++) {
        const sum = data.slice(i - period + 1, i + 1).reduce((acc, val) => acc + val[field], 0);
        ma.push(sum / period);
      }
      return ma;
    },

    // Calculate RSI
    calculateRSI(data, period = 14, field = 'close') {
      if (!data || data.length < period + 1) return [];
      
      const rsi = [];
      let gains = 0;
      let losses = 0;
      
      // Calculate initial average gain/loss
      for (let i = 1; i <= period; i++) {
        const change = data[i][field] - data[i - 1][field];
        if (change > 0) {
          gains += change;
        } else {
          losses += Math.abs(change);
        }
      }
      
      let avgGain = gains / period;
      let avgLoss = losses / period;
      
      // Calculate RSI for remaining data
      for (let i = period; i < data.length; i++) {
        const change = data[i][field] - data[i - 1][field];
        let gain = change > 0 ? change : 0;
        let loss = change < 0 ? Math.abs(change) : 0;
        
        avgGain = (avgGain * (period - 1) + gain) / period;
        avgLoss = (avgLoss * (period - 1) + loss) / period;
        
        const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
        const rsiValue = 100 - (100 / (1 + rs));
        rsi.push(rsiValue);
      }
      
      return rsi;
    },

    // Calculate Bollinger Bands
    calculateBollingerBands(data, period = 20, field = 'close', stdDev = 2) {
      if (!data || data.length < period) return [];
      
      const bands = [];
      for (let i = period - 1; i < data.length; i++) {
        const slice = data.slice(i - period + 1, i + 1);
        const values = slice.map(item => item[field]);
        
        const mean = values.reduce((a, b) => a + b, 0) / period;
        const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / period;
        const standardDeviation = Math.sqrt(variance);
        
        bands.push({
          middle: mean,
          upper: mean + (standardDeviation * stdDev),
          lower: mean - (standardDeviation * stdDev),
        });
      }
      return bands;
    },

    // Calculate MACD
    calculateMACD(data, fastPeriod = 12, slowPeriod = 26, signalPeriod = 9, field = 'close') {
      if (!data || data.length < slowPeriod) return [];
      
      const emaFast = this.calculateEMA(data, fastPeriod, field);
      const emaSlow = this.calculateEMA(data, slowPeriod, field);
      
      const macdLine = [];
      const minLength = Math.min(emaFast.length, emaSlow.length);
      
      for (let i = 0; i < minLength; i++) {
        const fastIdx = emaFast.length - minLength + i;
        const slowIdx = emaSlow.length - minLength + i;
        macdLine.push(emaFast[fastIdx] - emaSlow[slowIdx]);
      }
      
      const signalLine = this.calculateEMA(macdLine, signalPeriod);
      const histogram = [];
      
      for (let i = 0; i < signalLine.length; i++) {
        const macdIdx = macdLine.length - signalLine.length + i;
        histogram.push(macdLine[macdIdx] - signalLine[i]);
      }
      
      return {
        macd: macdLine,
        signal: signalLine,
        histogram: histogram,
      };
    },

    // Calculate EMA
    calculateEMA(data, period, field = null) {
      if (!data || data.length < period) return [];
      
      const isArray = Array.isArray(data) && typeof data[0] === 'number';
      const values = isArray ? data : data.map(item => item[field]);
      
      const multiplier = 2 / (period + 1);
      const ema = [values[0]];
      
      for (let i = 1; i < values.length; i++) {
        const currentEMA = (values[i] - ema[i - 1]) * multiplier + ema[i - 1];
        ema.push(currentEMA);
      }
      
      return ema;
    },

    // Calculate ATR
    calculateATR(data, period = 14) {
      if (!data || data.length < period) return [];
      
      const atr = [];
      const trueRanges = [];
      
      for (let i = 1; i < data.length; i++) {
        const high = data[i].high;
        const low = data[i].low;
        const prevClose = data[i - 1].close;
        
        const tr1 = high - low;
        const tr2 = Math.abs(high - prevClose);
        const tr3 = Math.abs(low - prevClose);
        
        trueRanges.push(Math.max(tr1, tr2, tr3));
      }
      
      // Initial ATR is average of first 'period' true ranges
      let atrValue = trueRanges.slice(0, period).reduce((a, b) => a + b, 0) / period;
      atr.push(atrValue);
      
      // Calculate subsequent ATR values
      for (let i = period; i < trueRanges.length; i++) {
        atrValue = (atrValue * (period - 1) + trueRanges[i]) / period;
        atr.push(atrValue);
      }
      
      return atr;
    },
  },

  // Market Analysis
  analysis: {
    // Get market sentiment
    async getSentiment(symbol = null) {
      try {
        const url = symbol 
          ? `/market/analysis/sentiment/${symbol}`
          : '/market/analysis/sentiment';
        const response = await api.get(url);
        return response.data;
      } catch (error) {
        return { score: 0, sentiment: 'neutral' };
      }
    },

    // Get support and resistance levels
    async getSupportResistance(symbol, period = '1d') {
      try {
        const response = await api.get(`/market/analysis/support-resistance/${symbol}`, {
          params: { period }
        });
        return response.data;
      } catch (error) {
        return { support: [], resistance: [] };
      }
    },

    // Get pivot points
    async getPivotPoints(symbol) {
      try {
        const response = await api.get(`/market/analysis/pivot-points/${symbol}`);
        return response.data;
      } catch (error) {
        return {
          pivot: 0,
          r1: 0,
          r2: 0,
          r3: 0,
          s1: 0,
          s2: 0,
          s3: 0,
        };
      }
    },

    // Get volatility
    async getVolatility(symbol, period = '1d') {
      try {
        const response = await api.get(`/market/analysis/volatility/${symbol}`, {
          params: { period }
        });
        return response.data;
      } catch (error) {
        return { value: 0, rank: 0 };
      }
    },

    // Get volume analysis
    async getVolumeAnalysis(symbol) {
      try {
        const response = await api.get(`/market/analysis/volume/${symbol}`);
        return response.data;
      } catch (error) {
        return {
          volume: 0,
          avgVolume: 0,
          relativeVolume: 0,
          volumeTrend: 'neutral',
        };
      }
    },
  },

  // Data Export
  export: {
    // Export market data
    async exportData(symbol, timeframe, from, to, format = 'csv') {
      try {
        const response = await api.get(`/market/export/${symbol}`, {
          params: { timeframe, from, to, format },
          responseType: 'blob'
        });
        return response.data;
      } catch (error) {
        return null;
      }
    },

    // Export OHLC data
    async exportOHLC(symbol, timeframe, from, to) {
      try {
        const response = await api.get(`/market/export/ohlc/${symbol}`, {
          params: { timeframe, from, to },
          responseType: 'blob'
        });
        return response.data;
      } catch (error) {
        return null;
      }
    },

    // Export order book
    async exportOrderBook(symbol, depth = 20) {
      try {
        const response = await api.get(`/market/export/orderbook/${symbol}`, {
          params: { depth },
          responseType: 'blob'
        });
        return response.data;
      } catch (error) {
        return null;
      }
    },
  },

  // WebSocket for real-time data
  websocket: {
    initMarketWebSocket(onMessage, onError) {
      const ws = new WebSocket('wss://api.finlox.com/market/ws');
      
      ws.onopen = () => {
        console.log('Market WebSocket connected');
        ws.send(JSON.stringify({ type: 'handshake' }));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          onMessage(data);
        } catch (error) {
          console.error('Market WebSocket message error:', error);
        }
      };

      ws.onerror = (error) => {
        console.error('Market WebSocket error:', error);
        onError(error);
      };

      ws.onclose = () => {
        console.log('Market WebSocket disconnected');
        setTimeout(() => {
          this.initMarketWebSocket(onMessage, onError);
        }, 3000);
      };

      return ws;
    },

    subscribeToSymbols(ws, symbols, dataTypes = ['quote', 'depth']) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'subscribe',
          symbols,
          dataTypes
        }));
      }
    },

    unsubscribeFromSymbols(ws, symbols) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'unsubscribe',
          symbols
        }));
      }
    },
  },
};

export default marketDataService;
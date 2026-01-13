// App constants
export const BROKERS = {
  ZERODHA: 'Zerodha',
  ANGEL_ONE: 'Angel One',
  UPSTOX: 'Upstox',
  FYERS: 'Fyers',
  DHAN: 'Dhan',
  ICICI: 'ICICI Direct',
  HDFC: 'HDFC Securities',
  KOTAK: 'Kotak Securities',
  SHAREKHAN: 'Sharekhan',
};

export const STRATEGY_TYPES = {
  MOMENTUM: 'Momentum',
  MEAN_REVERSION: 'Mean Reversion',
  BREAKOUT: 'Breakout',
  SCALPING: 'Scalping',
  SWING: 'Swing',
  HEDGING: 'Hedging',
  ARBITRAGE: 'Arbitrage',
};

export const INDICATORS = {
  RSI: 'RSI',
  MACD: 'MACD',
  BOLLINGER_BANDS: 'Bollinger Bands',
  SMA: 'SMA',
  EMA: 'EMA',
  ATR: 'ATR',
  STOCHASTIC: 'Stochastic',
  ADX: 'ADX',
  CCI: 'CCI',
  OBV: 'OBV',
};

export const TIME_FRAMES = {
  ONE_MINUTE: '1m',
  FIVE_MINUTES: '5m',
  FIFTEEN_MINUTES: '15m',
  THIRTY_MINUTES: '30m',
  ONE_HOUR: '1h',
  FOUR_HOURS: '4h',
  ONE_DAY: '1d',
  ONE_WEEK: '1w',
};

export const ORDER_TYPES = {
  MARKET: 'MARKET',
  LIMIT: 'LIMIT',
  SL: 'SL',
  SLM: 'SL-M',
  BO: 'Bracket Order',
  CO: 'Cover Order',
};

export const SEGMENTS = {
  EQUITY: 'EQUITY',
  FUTURES: 'FUTURES',
  OPTIONS: 'OPTIONS',
  COMMODITY: 'COMMODITY',
  CURRENCY: 'CURRENCY',
  CRYPTO: 'CRYPTO',
};

export const RISK_LEVELS = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  VERY_HIGH: 'Very High',
};

// API endpoints
export const API_ENDPOINTS = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  STRATEGIES: '/strategies',
  BACKTEST: '/backtest',
  LIVE_TRADING: '/trading',
  ORDERS: '/orders',
  POSITIONS: '/positions',
  MARKET_DATA: '/market',
  ANALYTICS: '/analytics',
  NOTIFICATIONS: '/notifications',
};

// Colors
export const COLORS = {
  PRIMARY: '#00d4aa',
  SECONDARY: '#3b82f6',
  SUCCESS: '#10b981',
  WARNING: '#f59e0b',
  ERROR: '#ef4444',
  INFO: '#8b5cf6',
  
  // Dark theme
  DARK_BACKGROUND: '#0f172a',
  DARK_CARD: '#1e293b',
  DARK_TEXT: '#f8fafc',
  
  // Light theme
  LIGHT_BACKGROUND: '#ffffff',
  LIGHT_CARD: '#f8fafc',
  LIGHT_TEXT: '#0f172a',
};
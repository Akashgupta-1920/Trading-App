/**
 * Financial calculation utilities for Finlox trading app
 */

// Calculate profit/loss
export const calculateProfitLoss = (buyPrice, sellPrice, quantity, charges = 0) => {
  const buyValue = buyPrice * quantity;
  const sellValue = sellPrice * quantity;
  const netProfit = sellValue - buyValue - charges;
  const profitPercentage = (netProfit / buyValue) * 100;
  
  return {
    absolute: netProfit,
    percentage: profitPercentage,
    buyValue,
    sellValue,
    charges,
  };
};

// Calculate brokerage and charges
export const calculateCharges = (turnover, exchange = 'NSE') => {
  const STT = turnover * 0.00025; // 0.025% on sell side
  const transactionCharges = turnover * 0.0000345; // 0.00345%
  const GST = (transactionCharges + 0) * 0.18; // 18% on brokerage + transaction charges
  const SEBI = turnover * 0.000001; // ₹10 per crore
  const stampDuty = turnover * 0.00003; // 0.003% (varies by state)
  
  const totalCharges = STT + transactionCharges + GST + SEBI + stampDuty;
  
  return {
    STT,
    transactionCharges,
    GST,
    SEBI,
    stampDuty,
    total: totalCharges,
  };
};

// Calculate margin required
export const calculateMargin = (price, quantity, product = 'MIS', leverage = 5) => {
  const totalValue = price * quantity;
  
  let margin;
  switch (product.toUpperCase()) {
    case 'MIS':
      margin = totalValue / leverage; // 5x leverage for intraday
      break;
    case 'CNC':
      margin = totalValue; // Full margin for delivery
      break;
    case 'NRML':
      margin = totalValue * 0.2; // 20% margin for normal
      break;
    default:
      margin = totalValue;
  }
  
  return {
    marginRequired: margin,
    totalValue,
    leverage: product === 'MIS' ? leverage : 1,
    exposure: totalValue - margin,
  };
};

// Calculate stop loss price
export const calculateStopLoss = (entryPrice, stopLossPercent = 2, isAbsolute = false) => {
  if (isAbsolute) {
    return entryPrice - stopLossPercent;
  }
  return entryPrice * (1 - stopLossPercent / 100);
};

// Calculate target price
export const calculateTarget = (entryPrice, targetPercent = 5, isAbsolute = false) => {
  if (isAbsolute) {
    return entryPrice + targetPercent;
  }
  return entryPrice * (1 + targetPercent / 100);
};

// Calculate risk-reward ratio
export const calculateRiskReward = (entryPrice, stopLoss, target) => {
  const risk = Math.abs(entryPrice - stopLoss);
  const reward = Math.abs(target - entryPrice);
  
  if (risk === 0) return Infinity;
  
  return {
    ratio: reward / risk,
    risk,
    reward,
  };
};

// Calculate position size based on risk
export const calculatePositionSize = (capital, riskPercent, entryPrice, stopLoss) => {
  const riskAmount = capital * (riskPercent / 100);
  const riskPerShare = Math.abs(entryPrice - stopLoss);
  
  if (riskPerShare === 0) return 0;
  
  const positionSize = Math.floor(riskAmount / riskPerShare);
  return Math.max(1, positionSize); // Minimum 1 share
};

// Calculate CAGR (Compound Annual Growth Rate)
export const calculateCAGR = (beginningValue, endingValue, years) => {
  if (beginningValue <= 0 || years <= 0) return 0;
  
  const cagr = Math.pow(endingValue / beginningValue, 1 / years) - 1;
  return cagr * 100; // Return as percentage
};

// Calculate moving average
export const calculateMovingAverage = (prices, period = 20) => {
  if (prices.length < period) return null;
  
  const sum = prices.slice(-period).reduce((acc, price) => acc + price, 0);
  return sum / period;
};

// Calculate volatility (standard deviation)
export const calculateVolatility = (prices, period = 20) => {
  if (prices.length < period) return null;
  
  const recentPrices = prices.slice(-period);
  const mean = recentPrices.reduce((a, b) => a + b) / period;
  const variance = recentPrices.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / period;
  
  return Math.sqrt(variance);
};

// Calculate RSI (Relative Strength Index)
export const calculateRSI = (prices, period = 14) => {
  if (prices.length < period + 1) return null;
  
  let gains = 0;
  let losses = 0;
  
  for (let i = 1; i <= period; i++) {
    const change = prices[i] - prices[i - 1];
    if (change >= 0) {
      gains += change;
    } else {
      losses += Math.abs(change);
    }
  }
  
  const avgGain = gains / period;
  const avgLoss = losses / period;
  
  if (avgLoss === 0) return 100;
  
  const rs = avgGain / avgLoss;
  const rsi = 100 - (100 / (1 + rs));
  
  return rsi;
};

// Calculate support and resistance levels
export const calculateSupportResistance = (highs, lows, closes, period = 20) => {
  if (highs.length < period || lows.length < period || closes.length < period) {
    return { support: null, resistance: null };
  }
  
  const recentHighs = highs.slice(-period);
  const recentLows = lows.slice(-period);
  const recentCloses = closes.slice(-period);
  
  const pivot = (Math.max(...recentHighs) + Math.min(...recentLows) + recentCloses[recentCloses.length - 1]) / 3;
  
  const resistance1 = (2 * pivot) - Math.min(...recentLows);
  const resistance2 = pivot + (Math.max(...recentHighs) - Math.min(...recentLows));
  const resistance3 = resistance2 + (Math.max(...recentHighs) - Math.min(...recentLows));
  
  const support1 = (2 * pivot) - Math.max(...recentHighs);
  const support2 = pivot - (Math.max(...recentHighs) - Math.min(...recentLows));
  const support3 = support2 - (Math.max(...recentHighs) - Math.min(...recentLows));
  
  return {
    pivot,
    resistance1,
    resistance2,
    resistance3,
    support1,
    support2,
    support3,
  };
};
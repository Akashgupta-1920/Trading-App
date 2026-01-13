import React, { createContext, useState, useContext } from 'react';

const TradingContext = createContext();

export const useTrading = () => useContext(TradingContext);

export const TradingProvider = ({ children }) => {
  const [activeStrategies, setActiveStrategies] = useState([]);
  const [portfolio, setPortfolio] = useState({
    totalValue: 1250000,
    availableCash: 250000,
    investedAmount: 1000000,
    todayPnL: 12450,
    totalPnL: 85620,
  });
  const [positions, setPositions] = useState([
    { id: 1, symbol: 'RELIANCE', quantity: 10, avgPrice: 2450, currentPrice: 2485, pnl: 3500 },
    { id: 2, symbol: 'TCS', quantity: 15, avgPrice: 3350, currentPrice: 3400, pnl: 7500 },
    { id: 3, symbol: 'HDFCBANK', quantity: 8, avgPrice: 1650, currentPrice: 1620, pnl: -2400 },
  ]);
  const [orders, setOrders] = useState([
    { id: 1, symbol: 'INFY', type: 'BUY', quantity: 20, price: 1500, status: 'pending' },
    { id: 2, symbol: 'WIPRO', type: 'SELL', quantity: 15, price: 450, status: 'completed' },
  ]);

  const addStrategy = (strategy) => {
    setActiveStrategies(prev => [...prev, { ...strategy, id: Date.now() }]);
  };

  const updateStrategy = (id, updates) => {
    setActiveStrategies(prev => 
      prev.map(strategy => 
        strategy.id === id ? { ...strategy, ...updates } : strategy
      )
    );
  };

  const removeStrategy = (id) => {
    setActiveStrategies(prev => prev.filter(strategy => strategy.id !== id));
  };

  const placeOrder = (order) => {
    const newOrder = { ...order, id: Date.now(), timestamp: new Date().toISOString() };
    setOrders(prev => [newOrder, ...prev]);
    return newOrder;
  };

  const cancelOrder = (orderId) => {
    setOrders(prev => prev.filter(order => order.id !== orderId));
  };

  const updatePosition = (position) => {
    setPositions(prev => {
      const existingIndex = prev.findIndex(p => p.symbol === position.symbol);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = position;
        return updated;
      }
      return [...prev, position];
    });
  };

  const getStrategyStats = () => {
    return {
      activeCount: activeStrategies.length,
      runningCount: activeStrategies.filter(s => s.status === 'running').length,
      totalTrades: 124,
      winRate: '68.5%',
      sharpeRatio: 2.1,
    };
  };

  return (
    <TradingContext.Provider value={{
      activeStrategies,
      portfolio,
      positions,
      orders,
      addStrategy,
      updateStrategy,
      removeStrategy,
      placeOrder,
      cancelOrder,
      updatePosition,
      getStrategyStats,
    }}>
      {children}
    </TradingContext.Provider>
  );
};
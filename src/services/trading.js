import api from './api';

export const tradingService = {
  // Strategy Management
  strategies: {
    // Get all strategies
    async getAll() {
      try {
        const response = await api.get('/strategies');
        return response.data;
      } catch (error) {
        console.error('Get strategies error:', error);
        return [];
      }
    },

    // Get strategy by ID
    async getById(id) {
      try {
        const response = await api.get(`/strategies/${id}`);
        return response.data;
      } catch (error) {
        console.error('Get strategy error:', error);
        return null;
      }
    },

    // Create new strategy
    async create(strategyData) {
      try {
        const response = await api.post('/strategies', strategyData);
        return {
          success: true,
          data: response.data,
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Strategy creation failed',
        };
      }
    },

    // Update strategy
    async update(id, updates) {
      try {
        const response = await api.put(`/strategies/${id}`, updates);
        return {
          success: true,
          data: response.data,
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Strategy update failed',
        };
      }
    },

    // Delete strategy
    async delete(id) {
      try {
        await api.delete(`/strategies/${id}`);
        return {
          success: true,
          message: 'Strategy deleted successfully',
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Strategy deletion failed',
        };
      }
    },

    // Duplicate strategy
    async duplicate(id) {
      try {
        const response = await api.post(`/strategies/${id}/duplicate`);
        return {
          success: true,
          data: response.data,
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Strategy duplication failed',
        };
      }
    },

    // Export strategy
    async export(id, format = 'json') {
      try {
        const response = await api.get(`/strategies/${id}/export?format=${format}`);
        return response.data;
      } catch (error) {
        return null;
      }
    },

    // Import strategy
    async import(strategyData) {
      try {
        const response = await api.post('/strategies/import', strategyData);
        return {
          success: true,
          data: response.data,
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Strategy import failed',
        };
      }
    },

    // Get strategy templates
    async getTemplates() {
      try {
        const response = await api.get('/strategies/templates');
        return response.data;
      } catch (error) {
        return [];
      }
    },
  },

  // Backtesting
  backtesting: {
    // Run backtest
    async run(config) {
      try {
        const response = await api.post('/backtest', config);
        return {
          success: true,
          data: response.data,
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Backtest failed',
        };
      }
    },

    // Get backtest results
    async getResults(id) {
      try {
        const response = await api.get(`/backtest/${id}`);
        return response.data;
      } catch (error) {
        return null;
      }
    },

    // Get backtest history
    async getHistory(limit = 50) {
      try {
        const response = await api.get(`/backtest/history?limit=${limit}`);
        return response.data;
      } catch (error) {
        return [];
      }
    },

    // Cancel backtest
    async cancel(id) {
      try {
        await api.delete(`/backtest/${id}`);
        return {
          success: true,
          message: 'Backtest cancelled',
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Cancel failed',
        };
      }
    },

    // Compare backtests
    async compare(ids) {
      try {
        const response = await api.post('/backtest/compare', { ids });
        return response.data;
      } catch (error) {
        return null;
      }
    },
  },

  // Live Trading
  live: {
    // Start strategy
    async start(strategyId, config) {
      try {
        const response = await api.post(`/trading/start/${strategyId}`, config);
        return {
          success: true,
          data: response.data,
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Failed to start strategy',
        };
      }
    },

    // Stop strategy
    async stop(strategyId) {
      try {
        await api.post(`/trading/stop/${strategyId}`);
        return {
          success: true,
          message: 'Strategy stopped',
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Failed to stop strategy',
        };
      }
    },

    // Pause strategy
    async pause(strategyId) {
      try {
        await api.post(`/trading/pause/${strategyId}`);
        return {
          success: true,
          message: 'Strategy paused',
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Failed to pause strategy',
        };
      }
    },

    // Resume strategy
    async resume(strategyId) {
      try {
        await api.post(`/trading/resume/${strategyId}`);
        return {
          success: true,
          message: 'Strategy resumed',
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Failed to resume strategy',
        };
      }
    },

    // Get active strategies
    async getActive() {
      try {
        const response = await api.get('/trading/active');
        return response.data;
      } catch (error) {
        return [];
      }
    },

    // Get strategy status
    async getStatus(strategyId) {
      try {
        const response = await api.get(`/trading/status/${strategyId}`);
        return response.data;
      } catch (error) {
        return { status: 'unknown' };
      }
    },

    // Update strategy config
    async updateConfig(strategyId, config) {
      try {
        const response = await api.put(`/trading/config/${strategyId}`, config);
        return {
          success: true,
          data: response.data,
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Config update failed',
        };
      }
    },
  },

  // Orders
  orders: {
    // Place order
    async place(orderData) {
      try {
        const response = await api.post('/orders', orderData);
        return {
          success: true,
          data: response.data,
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Order placement failed',
        };
      }
    },

    // Get all orders
    async getAll(filters = {}) {
      try {
        const response = await api.get('/orders', { params: filters });
        return response.data;
      } catch (error) {
        return [];
      }
    },

    // Get order by ID
    async getById(id) {
      try {
        const response = await api.get(`/orders/${id}`);
        return response.data;
      } catch (error) {
        return null;
      }
    },

    // Cancel order
    async cancel(id) {
      try {
        await api.delete(`/orders/${id}`);
        return {
          success: true,
          message: 'Order cancelled',
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Order cancellation failed',
        };
      }
    },

    // Modify order
    async modify(id, updates) {
      try {
        const response = await api.put(`/orders/${id}`, updates);
        return {
          success: true,
          data: response.data,
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Order modification failed',
        };
      }
    },

    // Get order history
    async getHistory(limit = 100) {
      try {
        const response = await api.get(`/orders/history?limit=${limit}`);
        return response.data;
      } catch (error) {
        return [];
      }
    },
  },

  // Positions
  positions: {
    // Get all positions
    async getAll() {
      try {
        const response = await api.get('/positions');
        return response.data;
      } catch (error) {
        return [];
      }
    },

    // Get position by symbol
    async getBySymbol(symbol) {
      try {
        const response = await api.get(`/positions/${symbol}`);
        return response.data;
      } catch (error) {
        return null;
      }
    },

    // Close position
    async close(symbol, quantity = 'all') {
      try {
        const response = await api.post(`/positions/${symbol}/close`, { quantity });
        return {
          success: true,
          data: response.data,
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Position closure failed',
        };
      }
    },

    // Square off all positions
    async squareOff() {
      try {
        await api.post('/positions/square-off');
        return {
          success: true,
          message: 'All positions squared off',
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Square off failed',
        };
      }
    },

    // Update stop loss
    async updateStopLoss(symbol, stopLoss) {
      try {
        const response = await api.put(`/positions/${symbol}/stop-loss`, { stopLoss });
        return {
          success: true,
          data: response.data,
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Stop loss update failed',
        };
      }
    },

    // Update target
    async updateTarget(symbol, target) {
      try {
        const response = await api.put(`/positions/${symbol}/target`, { target });
        return {
          success: true,
          data: response.data,
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Target update failed',
        };
      }
    },
  },

  // Portfolio
  portfolio: {
    // Get portfolio summary
    async getSummary() {
      try {
        const response = await api.get('/portfolio/summary');
        return response.data;
      } catch (error) {
        return {
          totalValue: 0,
          investedAmount: 0,
          availableCash: 0,
          todayPnL: 0,
          totalPnL: 0,
        };
      }
    },

    // Get portfolio details
    async getDetails() {
      try {
        const response = await api.get('/portfolio/details');
        return response.data;
      } catch (error) {
        return [];
      }
    },

    // Get P&L history
    async getPnLHistory(period = '1M') {
      try {
        const response = await api.get(`/portfolio/pnl/history?period=${period}`);
        return response.data;
      } catch (error) {
        return [];
      }
    },

    // Get holdings
    async getHoldings() {
      try {
        const response = await api.get('/portfolio/holdings');
        return response.data;
      } catch (error) {
        return [];
      }
    },

    // Get margin details
    async getMargin() {
      try {
        const response = await api.get('/portfolio/margin');
        return response.data;
      } catch (error) {
        return {
          used: 0,
          available: 0,
          total: 0,
          utilized: 0,
        };
      }
    },
  },

  // Risk Management
  risk: {
    // Get risk metrics
    async getMetrics() {
      try {
        const response = await api.get('/risk/metrics');
        return response.data;
      } catch (error) {
        return {
          maxDrawdown: 0,
          sharpeRatio: 0,
          var: 0,
          beta: 0,
          alpha: 0,
        };
      }
    },

    // Update risk settings
    async updateSettings(settings) {
      try {
        const response = await api.put('/risk/settings', settings);
        return {
          success: true,
          data: response.data,
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Risk settings update failed',
        };
      }
    },

    // Get risk limits
    async getLimits() {
      try {
        const response = await api.get('/risk/limits');
        return response.data;
      } catch (error) {
        return {
          maxDailyLoss: 5,
          maxDrawdown: 10,
          positionSize: 2,
          maxLeverage: 1,
        };
      }
    },

    // Check risk compliance
    async checkCompliance() {
      try {
        const response = await api.get('/risk/compliance');
        return response.data;
      } catch (error) {
        return { compliant: true, violations: [] };
      }
    },
  },

  // Analytics
  analytics: {
    // Get performance analytics
    async getPerformance(period = '1M') {
      try {
        const response = await api.get(`/analytics/performance?period=${period}`);
        return response.data;
      } catch (error) {
        return {
          totalReturn: 0,
          winRate: 0,
          sharpeRatio: 0,
          maxDrawdown: 0,
          profitFactor: 0,
        };
      }
    },

    // Get trade analytics
    async getTradeAnalytics(filters = {}) {
      try {
        const response = await api.get('/analytics/trades', { params: filters });
        return response.data;
      } catch (error) {
        return {
          totalTrades: 0,
          winningTrades: 0,
          losingTrades: 0,
          averageWin: 0,
          averageLoss: 0,
        };
      }
    },

    // Get reports
    async getReports(type = 'daily') {
      try {
        const response = await api.get(`/analytics/reports/${type}`);
        return response.data;
      } catch (error) {
        return [];
      }
    },

    // Generate custom report
    async generateReport(config) {
      try {
        const response = await api.post('/analytics/reports/generate', config);
        return {
          success: true,
          data: response.data,
        };
      } catch (error) {
        return {
          success: false,
          error: error.message || 'Report generation failed',
        };
      }
    },

    // Export analytics data
    async exportData(format = 'csv', filters = {}) {
      try {
        const response = await api.get(`/analytics/export/${format}`, { params: filters });
        return response.data;
      } catch (error) {
        return null;
      }
    },
  },

  // Market Data
  market: {
    // Get real-time quotes
    async getQuotes(symbols) {
      try {
        const response = await api.get('/market/quotes', {
          params: { symbols: Array.isArray(symbols) ? symbols.join(',') : symbols }
        });
        return response.data;
      } catch (error) {
        return [];
      }
    },

    // Get historical data
    async getHistorical(symbol, timeframe, from, to) {
      try {
        const response = await api.get(`/market/historical/${symbol}`, {
          params: { timeframe, from, to }
        });
        return response.data;
      } catch (error) {
        return [];
      }
    },

    // Get market depth
    async getDepth(symbol) {
      try {
        const response = await api.get(`/market/depth/${symbol}`);
        return response.data;
      } catch (error) {
        return { bids: [], asks: [] };
      }
    },

    // Search instruments
    async search(query) {
      try {
        const response = await api.get('/market/search', { params: { q: query } });
        return response.data;
      } catch (error) {
        return [];
      }
    },
  },

  // WebSocket Connection
  websocket: {
    // Initialize WebSocket connection
    initWebSocket(onMessage, onError) {
      const ws = new WebSocket('wss://api.finlox.com/ws');
      
      ws.onopen = () => {
        console.log('WebSocket connected');
        // Subscribe to default channels
        ws.send(JSON.stringify({
          type: 'subscribe',
          channels: ['orders', 'positions', 'quotes']
        }));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          onMessage(data);
        } catch (error) {
          console.error('WebSocket message error:', error);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        onError(error);
      };

      ws.onclose = () => {
        console.log('WebSocket disconnected');
        // Attempt to reconnect after delay
        setTimeout(() => {
          this.initWebSocket(onMessage, onError);
        }, 5000);
      };

      return ws;
    },

    // Subscribe to channel
    subscribe(ws, channel, symbols = []) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'subscribe',
          channel,
          symbols
        }));
      }
    },

    // Unsubscribe from channel
    unsubscribe(ws, channel) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'unsubscribe',
          channel
        }));
      }
    },

    // Send order via WebSocket
    sendOrder(ws, order) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'order',
          ...order
        }));
      }
    },
  },
};

export default tradingService;
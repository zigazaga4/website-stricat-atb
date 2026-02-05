'use client';

import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Activity, 
  PieChart, 
  BarChart2, 
  RefreshCw 
} from 'lucide-react';
import { motion } from 'framer-motion';

// Mock Data matching StatisticsScreen types
const mockData = {
  totalPortfolioValue: 124532.89,
  totalProfitLoss: 12450.20,
  totalProfitLossPercent: 11.2,
  totalBuyingPower: 45000.00,
  portfolioAllocation: [
    { assetType: 'Crypto', value: 45, color: '#6366f1' },
    { assetType: 'Stocks', value: 30, color: '#8b5cf6' },
    { assetType: 'Forex', value: 15, color: '#ec4899' },
    { assetType: 'Cash', value: 10, color: '#10b981' }
  ],
  topPositions: [
    { symbol: 'BTC', value: 45000, pnl: 1200 },
    { symbol: 'ETH', value: 25000, pnl: 800 },
    { symbol: 'AAPL', value: 15000, pnl: 450 },
    { symbol: 'TSLA', value: 12000, pnl: -200 },
    { symbol: 'NVDA', value: 8000, pnl: 150 }
  ]
};

export default function PortfolioAnim() {
  const [data] = useState(mockData);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(value);
  };

  const formatPercent = (value: number) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
  };

  const styles = `
    .statistics-screen {
      display: flex;
      flex-direction: column;
      height: 100%;
      background-color: #111827;
      color: #f9fafb;
      overflow: hidden;
      font-family: 'Inter', sans-serif;
    }

    .statistics-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px;
      background-color: #1f2937;
      border-bottom: 1px solid #374151;
    }

    .statistics-title {
      font-size: 20px;
      font-weight: 600;
      margin: 0;
      color: #f9fafb;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .refresh-button {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 16px;
      background-color: #374151;
      border: none;
      border-radius: 6px;
      color: #f9fafb;
      font-size: 14px;
      cursor: pointer;
    }

    .statistics-content {
      flex: 1;
      overflow-y: auto;
      padding: 24px;
    }

    /* Summary Cards */
    .summary-cards {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      margin-bottom: 24px;
    }

    .summary-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      background-color: #1f2937;
      border-radius: 12px;
      border: 1px solid #374151;
    }

    .card-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 48px;
      height: 48px;
      border-radius: 12px;
    }

    .card-icon.portfolio { background-color: rgba(99, 102, 241, 0.2); color: #6366f1; }
    .card-icon.profit { background-color: rgba(16, 185, 129, 0.2); color: #10b981; }
    .card-icon.loss { background-color: rgba(239, 68, 68, 0.2); color: #ef4444; }
    .card-icon.buying-power { background-color: rgba(245, 158, 11, 0.2); color: #f59e0b; }

    .card-content {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .card-label {
      font-size: 13px;
      color: #9ca3af;
    }

    .card-value {
      font-size: 20px;
      font-weight: 600;
    }

    .card-value.positive { color: #10b981; }
    .card-value.negative { color: #ef4444; }

    /* Charts */
    .charts-row {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 24px;
      margin-bottom: 24px;
    }

    .chart-container {
      background-color: #1f2937;
      border-radius: 12px;
      border: 1px solid #374151;
      padding: 20px;
      display: flex;
      flex-direction: column;
    }

    .chart-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 16px;
      font-weight: 600;
      margin: 0 0 20px 0;
      color: #f9fafb;
    }

    /* Mock Charts */
    .pie-chart-mock {
      position: relative;
      width: 200px;
      height: 200px;
      border-radius: 50%;
      background: conic-gradient(
        #6366f1 0% 45%,
        #8b5cf6 45% 75%,
        #ec4899 75% 90%,
        #10b981 90% 100%
      );
      margin: 0 auto;
    }

    .pie-legend {
      display: flex;
      justify-content: center;
      gap: 16px;
      margin-top: 20px;
      flex-wrap: wrap;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      color: #9ca3af;
    }

    .legend-color {
      width: 12px;
      height: 12px;
      border-radius: 4px;
    }

    .bar-chart-mock {
      display: flex;
      flex-direction: column;
      gap: 12px;
      width: 100%;
    }

    .bar-row {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .bar-label {
      width: 60px;
      font-size: 13px;
      color: #9ca3af;
    }

    .bar-track {
      flex: 1;
      height: 24px;
      background-color: #374151;
      border-radius: 4px;
      overflow: hidden;
    }

    .bar-fill {
      height: 100%;
      background-color: #6366f1;
      border-radius: 4px;
    }

    .bar-value {
      width: 80px;
      text-align: right;
      font-size: 13px;
      color: #f9fafb;
    }
  `;

  return (
    <div className="statistics-screen">
      <style>{styles}</style>
      
      {/* Header */}
      <div className="statistics-header">
        <h2 className="statistics-title">Portfolio Overview</h2>
        <div className="header-actions">
          <button className="refresh-button">
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </div>

      <div className="statistics-content">
        {/* Summary Cards */}
        <div className="summary-cards">
          <motion.div 
            className="summary-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="card-icon portfolio">
              <DollarSign size={24} />
            </div>
            <div className="card-content">
              <span className="card-label">Total Portfolio Value</span>
              <span className="card-value">{formatCurrency(data.totalPortfolioValue)}</span>
            </div>
          </motion.div>

          <motion.div 
            className="summary-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className={`card-icon ${data.totalProfitLoss >= 0 ? 'profit' : 'loss'}`}>
              {data.totalProfitLoss >= 0 ? <TrendingUp size={24} /> : <TrendingDown size={24} />}
            </div>
            <div className="card-content">
              <span className="card-label">Total P/L</span>
              <span className={`card-value ${data.totalProfitLoss >= 0 ? 'positive' : 'negative'}`}>
                {formatCurrency(data.totalProfitLoss)} ({formatPercent(data.totalProfitLossPercent)})
              </span>
            </div>
          </motion.div>

          <motion.div 
            className="summary-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="card-icon buying-power">
              <Activity size={24} />
            </div>
            <div className="card-content">
              <span className="card-label">Buying Power</span>
              <span className="card-value">{formatCurrency(data.totalBuyingPower)}</span>
            </div>
          </motion.div>
        </div>

        {/* Charts Row */}
        <div className="charts-row">
          {/* Allocation Chart */}
          <motion.div 
            className="chart-container"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
          >
            <h3 className="chart-title">
              <PieChart size={18} />
              Portfolio Allocation
            </h3>
            <div className="pie-chart-mock" />
            <div className="pie-legend">
              {data.portfolioAllocation.map((item, index) => (
                <div key={index} className="legend-item">
                  <div className="legend-color" style={{ backgroundColor: item.color }} />
                  {item.assetType}: {item.value}%
                </div>
              ))}
            </div>
          </motion.div>

          {/* Top Positions Chart */}
          <motion.div 
            className="chart-container"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
          >
            <h3 className="chart-title">
              <BarChart2 size={18} />
              Top Holdings
            </h3>
            <div className="bar-chart-mock">
              {data.topPositions.map((item, index) => (
                <div key={index} className="bar-row">
                  <span className="bar-label">{item.symbol}</span>
                  <div className="bar-track">
                    <motion.div 
                      className="bar-fill" 
                      style={{ width: `${(item.value / 50000) * 100}%` }}
                      initial={{ width: 0 }}
                      animate={{ width: `${(item.value / 50000) * 100}%` }}
                      transition={{ delay: 0.6 + index * 0.1, duration: 0.5 }}
                    />
                  </div>
                  <span className="bar-value">{formatCurrency(item.value)}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

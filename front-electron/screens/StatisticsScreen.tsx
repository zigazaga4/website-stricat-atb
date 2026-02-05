/**
 * Statistics Screen - Electron
 * Comprehensive portfolio statistics with charts and analytics
 */

import React, { useEffect, useState, useCallback } from 'react';
import { X, RefreshCw, TrendingUp, TrendingDown, DollarSign, PieChart, Activity, BarChart2, Globe, Users, Award, Target, Clock, List } from 'react-feather';
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import {
  statisticsDataService,
  StatisticsData,
  PortfolioAllocation,
  PositionSummary,
  AccountBalance,
  ActivitySummary,
  SectorStatistics,
  PlatformSectorData,
  SymbolPerformance,
  RecentTrade,
  MonthlyPerformance,
} from '../services/statisticsDataService';
import './StatisticsScreen.css';

// Tab type for navigation
type StatisticsTab = 'my-stats' | 'platform-stats';

interface StatisticsScreenProps {
  onClose: () => void;
}

// Format currency values
const formatCurrency = (value: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

// Format percentage values
const formatPercent = (value: number): string => {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
};

// Format date for display
const formatDate = (dateStr: string): string => {
  if (!dateStr) return 'N/A';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const StatisticsScreen: React.FC<StatisticsScreenProps> = ({ onClose }) => {
  const [data, setData] = useState<StatisticsData>(statisticsDataService.getData());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<StatisticsTab>('my-stats');

  // Subscribe to data updates
  useEffect(() => {
    const unsubscribe = statisticsDataService.subscribe(setData);

    // Start loading if not already loaded
    if (!statisticsDataService.isDataReady()) {
      statisticsDataService.startBackgroundLoading();
    }

    return unsubscribe;
  }, []);

  // Handle refresh
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await statisticsDataService.refresh();
    setIsRefreshing(false);
  }, []);

  // Render loading skeleton
  const renderSkeleton = () => (
    <div className="statistics-skeleton">
      <div className="skeleton-row">
        <div className="skeleton-card large" />
        <div className="skeleton-card large" />
        <div className="skeleton-card large" />
        <div className="skeleton-card large" />
      </div>
      <div className="skeleton-row">
        <div className="skeleton-chart" />
        <div className="skeleton-chart" />
      </div>
      <div className="skeleton-row">
        <div className="skeleton-table" />
      </div>
    </div>
  );

  // Render summary cards
  const renderSummaryCards = () => (
    <div className="summary-cards">
      <div className="summary-card">
        <div className="card-icon portfolio">
          <DollarSign size={24} />
        </div>
        <div className="card-content">
          <span className="card-label">Total Portfolio Value</span>
          <span className="card-value">{formatCurrency(data.totalPortfolioValue)}</span>
        </div>
      </div>

      <div className="summary-card">
        <div className={`card-icon ${data.totalProfitLoss >= 0 ? 'profit' : 'loss'}`}>
          {data.totalProfitLoss >= 0 ? <TrendingUp size={24} /> : <TrendingDown size={24} />}
        </div>
        <div className="card-content">
          <span className="card-label">Total P/L</span>
          <span className={`card-value ${data.totalProfitLoss >= 0 ? 'positive' : 'negative'}`}>
            {formatCurrency(data.totalProfitLoss)} ({formatPercent(data.totalProfitLossPercent)})
          </span>
        </div>
      </div>

      <div className="summary-card">
        <div className="card-icon buying-power">
          <Activity size={24} />
        </div>
        <div className="card-content">
          <span className="card-label">Buying Power</span>
          <span className="card-value">{formatCurrency(data.totalBuyingPower)}</span>
        </div>
      </div>
    </div>
  );

  // Render allocation pie chart
  const renderAllocationChart = () => (
    <div className="chart-container">
      <h3 className="chart-title">
        <PieChart size={18} />
        Portfolio Allocation
      </h3>
      {data.portfolioAllocation.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <RechartsPieChart>
            <Pie
              data={data.portfolioAllocation as unknown as Array<{ [key: string]: unknown }>}
              dataKey="value"
              nameKey="assetType"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={(props: { payload?: { assetType?: string; percentage?: number } }) => {
                const assetType = props.payload?.assetType ?? 'Unknown';
                const percentage = props.payload?.percentage ?? 0;
                return `${assetType}: ${percentage.toFixed(1)}%`;
              }}
            >
              {data.portfolioAllocation.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => formatCurrency(value)}
              labelFormatter={(label) => `Asset Type: ${label}`}
            />
            <Legend />
          </RechartsPieChart>
        </ResponsiveContainer>
      ) : (
        <div className="no-data">No allocation data available</div>
      )}
    </div>
  );

  // Render top positions bar chart
  const renderTopPositionsChart = () => (
    <div className="chart-container">
      <h3 className="chart-title">
        <BarChart2 size={18} />
        Top Holdings
      </h3>
      {data.topPositions.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data.topPositions.slice(0, 5)} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis type="number" tickFormatter={(v) => formatCurrency(v)} stroke="#9ca3af" />
            <YAxis type="category" dataKey="symbol" width={80} stroke="#9ca3af" />
            <Tooltip
              formatter={(value: number) => formatCurrency(value)}
              contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
            />
            <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="no-data">No positions data available</div>
      )}
    </div>
  );

  // Render sector breakdown pie chart (user's trading activity by sector)
  const renderSectorBreakdownChart = () => (
    <div className="chart-container">
      <h3 className="chart-title">
        <PieChart size={18} />
        Your Sector Trading Activity
      </h3>
      {data.sectorStatistics.length > 0 ? (
        <>
          <ResponsiveContainer width="100%" height={300}>
            <RechartsPieChart>
              <Pie
                data={data.sectorStatistics as unknown as Array<{ [key: string]: unknown }>}
                dataKey="tradeCount"
                nameKey="sector"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={(props: { payload?: { sector?: string; percentage?: number } }) => {
                  const sector = props.payload?.sector ?? 'Unknown';
                  const percentage = props.payload?.percentage ?? 0;
                  return `${sector}: ${percentage.toFixed(1)}%`;
                }}
              >
                {data.sectorStatistics.map((entry, index) => (
                  <Cell key={`sector-cell-${index}`} fill={entry.color || '#9CA3AF'} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number, name: string, props: { payload?: SectorStatistics }) => {
                  const sector = props.payload;
                  if (sector) {
                    return [
                      `${value} trades (${sector.percentage.toFixed(1)}%)`,
                      sector.sector
                    ];
                  }
                  return [value, name];
                }}
              />
              <Legend />
            </RechartsPieChart>
          </ResponsiveContainer>
          <div className="sector-summary">
            <span className="summary-text">Total Trades: {data.totalSectorTrades}</span>
          </div>
        </>
      ) : (
        <div className="no-data">No sector trading data available yet</div>
      )}
    </div>
  );

  // Render platform-wide statistics (anonymized global data)
  const renderPlatformStatistics = () => {
    if (!data.platformStats) {
      return (
        <div className="platform-stats-container">
          <h3 className="section-title">
            <Globe size={18} />
            Platform Statistics
          </h3>
          <div className="no-data">Platform statistics not available</div>
        </div>
      );
    }

    const { platformMetrics, topSectors, topSectorsByWinRate, topTradedSymbols } = data.platformStats;

    return (
      <div className="platform-stats-container">
        <h3 className="section-title">
          <Globe size={18} />
          Platform Statistics
        </h3>
        <p className="section-subtitle">Aggregated, anonymized data from all platform users</p>

        {/* Primary Platform Metrics - Hero Cards */}
        <div className="platform-hero-metrics">
          <div className="hero-metric-card hero-win-rate">
            <Award size={28} />
            <div className="hero-metric-content">
              <span className="hero-metric-value">{platformMetrics.platformWinRate.toFixed(1)}%</span>
              <span className="hero-metric-label">Platform Win Rate</span>
              <span className="hero-metric-sublabel">Average across all traders</span>
            </div>
          </div>
          <div className="hero-metric-card hero-profit">
            <TrendingUp size={28} />
            <div className="hero-metric-content">
              <span className="hero-metric-value">{formatCurrency(platformMetrics.totalPlatformProfit)}</span>
              <span className="hero-metric-label">Total Platform Profit</span>
              <span className="hero-metric-sublabel">Combined realized gains</span>
            </div>
          </div>
          <div className="hero-metric-card hero-avg-profit">
            <DollarSign size={28} />
            <div className="hero-metric-content">
              <span className="hero-metric-value">{formatCurrency(platformMetrics.avgProfitPerTrade)}</span>
              <span className="hero-metric-label">Avg Profit/Trade</span>
              <span className="hero-metric-sublabel">Mean return per trade</span>
            </div>
          </div>
          <div className="hero-metric-card hero-holding">
            <Clock size={28} />
            <div className="hero-metric-content">
              <span className="hero-metric-value">{platformMetrics.avgHoldingDays.toFixed(1)} days</span>
              <span className="hero-metric-label">Avg Holding Period</span>
              <span className="hero-metric-sublabel">Average trade duration</span>
            </div>
          </div>
        </div>

        {/* Secondary Platform Metrics */}
        <div className="platform-metrics">
          <div className="metric-card">
            <Users size={20} />
            <div className="metric-content">
              <span className="metric-value">{platformMetrics.totalUsersInvesting.toLocaleString()}</span>
              <span className="metric-label">Active Investors</span>
            </div>
          </div>
          <div className="metric-card">
            <Activity size={20} />
            <div className="metric-content">
              <span className="metric-value">{platformMetrics.totalTradesExecuted.toLocaleString()}</span>
              <span className="metric-label">Total Trades</span>
            </div>
          </div>
          <div className="metric-card">
            <DollarSign size={20} />
            <div className="metric-content">
              <span className="metric-value">{formatCurrency(platformMetrics.totalVolumeTraded)}</span>
              <span className="metric-label">Total Volume</span>
            </div>
          </div>
          <div className="metric-card">
            <BarChart2 size={20} />
            <div className="metric-content">
              <span className="metric-value">{platformMetrics.activeOCOTrades.toLocaleString()}</span>
              <span className="metric-label">Active OCO Trades</span>
            </div>
          </div>
        </div>

        {/* Top Traded Symbols Section */}
        {topTradedSymbols && topTradedSymbols.length > 0 && (
          <div className="platform-section top-symbols-section">
            <h4 className="section-subtitle-icon">
              <Target size={16} />
              Most Actively Traded Symbols
            </h4>
            <div className="top-symbols-grid">
              {topTradedSymbols.slice(0, 8).map((symbol, index) => (
                <div key={symbol.symbol} className="top-symbol-card">
                  <div className="symbol-rank">#{index + 1}</div>
                  <div className="symbol-info">
                    <span className="symbol-ticker">{symbol.symbol}</span>
                    <span className="symbol-name">{symbol.name}</span>
                  </div>
                  <div className="symbol-stats">
                    <span className="symbol-trades">{symbol.tradeCount} trades</span>
                    <span className={`symbol-win-rate ${symbol.winRate >= 50 ? 'positive' : 'negative'}`}>
                      {symbol.winRate.toFixed(0)}% win
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top Sectors by Win Rate */}
        {topSectorsByWinRate && topSectorsByWinRate.length > 0 && (
          <div className="platform-section sectors-win-rate-section">
            <h4 className="section-subtitle-icon">
              <Award size={16} />
              Highest Win Rate Sectors
            </h4>
            <div className="sectors-win-rate-list">
              {topSectorsByWinRate.map((sector, index) => (
                <div key={sector.sector} className="sector-win-rate-row">
                  <div className="sector-rank-medal" data-rank={index + 1}>
                    {index === 0 ? '1st' : index === 1 ? '2nd' : index === 2 ? '3rd' : `${index + 1}th`}
                  </div>
                  <div className="sector-name">{sector.sector}</div>
                  <div className="sector-trades">{sector.tradeCount} trades</div>
                  <div className="sector-win-rate-bar">
                    <div
                      className="sector-win-rate-fill"
                      style={{ width: `${Math.min(sector.winRate, 100)}%` }}
                    />
                    <span className="sector-win-rate-value">{sector.winRate.toFixed(1)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top sectors bar chart */}
        <div className="chart-container platform-sectors-chart">
          <h4 className="chart-subtitle">
            <List size={16} />
            Trading Activity by Sector
          </h4>
          {topSectors.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topSectors.slice(0, 8)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis type="number" tickFormatter={(v) => `${v}%`} stroke="#9ca3af" />
                <YAxis type="category" dataKey="sector" width={140} stroke="#9ca3af" fontSize={12} />
                <Tooltip
                  formatter={(value: number, name: string, props: { payload?: PlatformSectorData }) => {
                    const sector = props.payload;
                    if (sector) {
                      return [`${sector.tradeCount.toLocaleString()} trades (${value.toFixed(1)}%)`, 'Activity'];
                    }
                    return [value, name];
                  }}
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                />
                <Bar dataKey="percentage" radius={[0, 4, 4, 0]}>
                  {topSectors.slice(0, 8).map((entry, index) => (
                    <Cell key={`platform-sector-${index}`} fill={entry.color || '#6366f1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data">No platform sector data available</div>
          )}
        </div>
      </div>
    );
  };

  // Render account balances table
  const renderAccountBalances = () => (
    <div className="table-container">
      <h3 className="table-title">Account Balances</h3>
      {data.accountBalances.length > 0 ? (
        <table className="data-table">
          <thead>
            <tr>
              <th>Account</th>
              <th>Institution</th>
              <th>Total Value</th>
              <th>Buying Power</th>
            </tr>
          </thead>
          <tbody>
            {data.accountBalances.map((account) => (
              <tr key={account.accountId}>
                <td>{account.accountName}</td>
                <td>
                  <div className="institution-cell">
                    {account.logoUrl && (
                      <img src={account.logoUrl} alt="" className="institution-logo" />
                    )}
                    {account.institution}
                  </div>
                </td>
                <td>{formatCurrency(account.totalValue, account.currency)}</td>
                <td>{formatCurrency(account.buyingPower, account.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="no-data">No account data available</div>
      )}
    </div>
  );

  // Render top positions table
  const renderTopPositionsTable = () => (
    <div className="table-container">
      <h3 className="table-title">Top Positions</h3>
      {data.topPositions.length > 0 ? (
        <table className="data-table">
          <thead>
            <tr>
              <th>Symbol</th>
              <th>Name</th>
              <th>Type</th>
              <th>Value</th>
              <th>% of Portfolio</th>
              <th>P/L</th>
            </tr>
          </thead>
          <tbody>
            {data.topPositions.map((pos, idx) => (
              <tr key={`${pos.symbol}-${idx}`}>
                <td className="symbol-cell">{pos.symbol}</td>
                <td className="name-cell">{pos.name}</td>
                <td>
                  <span className={`asset-badge ${pos.assetType.toLowerCase()}`}>
                    {pos.assetType}
                  </span>
                </td>
                <td>{formatCurrency(pos.value)}</td>
                <td>{pos.percentage.toFixed(2)}%</td>
                <td className={pos.profitLoss >= 0 ? 'positive' : 'negative'}>
                  {formatCurrency(pos.profitLoss)} ({formatPercent(pos.profitLossPercent)})
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="no-data">No positions data available</div>
      )}
    </div>
  );

  // Render recent activities
  const renderRecentActivities = () => (
    <div className="table-container">
      <h3 className="table-title">Recent Activity</h3>
      {data.recentActivities.length > 0 ? (
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Symbol</th>
              <th>Units</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {data.recentActivities.slice(0, 10).map((act, idx) => (
              <tr key={`${act.date}-${act.symbol}-${idx}`}>
                <td>{formatDate(act.date)}</td>
                <td>
                  <span className={`activity-badge ${act.type.toLowerCase()}`}>
                    {act.type}
                  </span>
                </td>
                <td className="symbol-cell">{act.symbol || 'N/A'}</td>
                <td>{act.units > 0 ? act.units.toFixed(4) : '-'}</td>
                <td>{formatCurrency(act.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="no-data">No recent activity</div>
      )}
    </div>
  );

  // Render OCO stats
  const renderOCOStats = () => (
    <div className="oco-stats">
      <h3 className="section-title">OCO Trade Statistics</h3>
      <div className="oco-cards">
        <div className="oco-card active">
          <span className="oco-label">Active OCO Trades</span>
          <span className="oco-value">{data.activeOCOCount}</span>
        </div>
        <div className="oco-card completed">
          <span className="oco-label">Completed OCO Trades</span>
          <span className="oco-value">{data.completedOCOCount}</span>
        </div>
      </div>
    </div>
  );

  // Render user trade performance summary
  const renderTradePerformanceSummary = () => {
    const stats = data.userTradeStatistics;
    if (!stats) return null;

    const { summary, extremes } = stats;

    return (
      <div className="trade-performance-section">
        <h3 className="section-title">
          <TrendingUp size={18} />
          Trade Performance Summary
        </h3>
        <div className="trade-summary-cards">
          <div className="trade-summary-card">
            <span className="trade-summary-label">Total Trades</span>
            <span className="trade-summary-value">{summary.totalTrades}</span>
          </div>
          <div className="trade-summary-card winning">
            <span className="trade-summary-label">Winning Trades</span>
            <span className="trade-summary-value">{summary.winningTrades}</span>
          </div>
          <div className="trade-summary-card losing">
            <span className="trade-summary-label">Losing Trades</span>
            <span className="trade-summary-value">{summary.losingTrades}</span>
          </div>
          <div className="trade-summary-card">
            <span className="trade-summary-label">Win Rate</span>
            <span className="trade-summary-value">{summary.winRate.toFixed(1)}%</span>
          </div>
          <div className={`trade-summary-card ${summary.totalProfitLoss >= 0 ? 'profit' : 'loss'}`}>
            <span className="trade-summary-label">Total P/L</span>
            <span className="trade-summary-value">{formatCurrency(summary.totalProfitLoss)}</span>
          </div>
          <div className="trade-summary-card">
            <span className="trade-summary-label">Total Volume</span>
            <span className="trade-summary-value">{formatCurrency(summary.totalVolume)}</span>
          </div>
          <div className="trade-summary-card profit">
            <span className="trade-summary-label">Avg Profit/Win</span>
            <span className="trade-summary-value">{formatCurrency(summary.avgProfitPerWinningTrade)}</span>
          </div>
          <div className="trade-summary-card loss">
            <span className="trade-summary-label">Avg Loss/Loss</span>
            <span className="trade-summary-value">{formatCurrency(summary.avgLossPerLosingTrade)}</span>
          </div>
        </div>

        {/* Best and Worst Trades */}
        <div className="trade-extremes">
          {extremes.bestTrade && (
            <div className="trade-extreme best">
              <span className="extreme-label">Best Trade</span>
              <span className="extreme-symbol">{extremes.bestTrade.symbol}</span>
              <span className="extreme-value positive">+{formatCurrency(extremes.bestTrade.profit || 0)}</span>
              <span className="extreme-date">{formatDate(extremes.bestTrade.date)}</span>
            </div>
          )}
          {extremes.worstTrade && (
            <div className="trade-extreme worst">
              <span className="extreme-label">Worst Trade</span>
              <span className="extreme-symbol">{extremes.worstTrade.symbol}</span>
              <span className="extreme-value negative">{formatCurrency(extremes.worstTrade.loss || 0)}</span>
              <span className="extreme-date">{formatDate(extremes.worstTrade.date)}</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Render top performing symbols table
  const renderTopPerformingSymbols = () => {
    const stats = data.userTradeStatistics;
    if (!stats || stats.topPerformingSymbols.length === 0) return null;

    return (
      <div className="top-symbols-section">
        <h3 className="section-title">
          <Award size={18} />
          Top Performing Symbols
        </h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Symbol</th>
              <th>Company</th>
              <th>Sector</th>
              <th>Trades</th>
              <th>Win Rate</th>
              <th>Total P/L</th>
              <th>Avg P/L</th>
            </tr>
          </thead>
          <tbody>
            {stats.topPerformingSymbols.map((symbol: SymbolPerformance, index: number) => (
              <tr key={index}>
                <td className="symbol-cell">{symbol.symbol}</td>
                <td>{symbol.companyName || 'N/A'}</td>
                <td>{symbol.sector || 'N/A'}</td>
                <td>{symbol.tradeCount}</td>
                <td>{symbol.winRate.toFixed(1)}%</td>
                <td className={symbol.totalProfitLoss >= 0 ? 'positive' : 'negative'}>
                  {formatCurrency(symbol.totalProfitLoss)}
                </td>
                <td className={symbol.avgProfitPerTrade >= 0 ? 'positive' : 'negative'}>
                  {formatCurrency(symbol.avgProfitPerTrade)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // Render recent trades table
  const renderRecentTrades = () => {
    const stats = data.userTradeStatistics;
    if (!stats || stats.recentTrades.length === 0) return null;

    return (
      <div className="recent-trades-section">
        <h3 className="section-title">
          <Clock size={18} />
          Recent Trades
        </h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Symbol</th>
              <th>Sector</th>
              <th>Qty</th>
              <th>Buy Price</th>
              <th>Sell Price</th>
              <th>P/L</th>
              <th>P/L %</th>
              <th>Days Held</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {stats.recentTrades.map((trade: RecentTrade) => (
              <tr key={trade.id}>
                <td className="symbol-cell">{trade.symbol}</td>
                <td>{trade.sector || 'N/A'}</td>
                <td>{trade.quantity.toFixed(2)}</td>
                <td>{formatCurrency(trade.buyPrice)}</td>
                <td>{formatCurrency(trade.sellPrice)}</td>
                <td className={trade.profitLoss >= 0 ? 'positive' : 'negative'}>
                  {formatCurrency(trade.profitLoss)}
                </td>
                <td className={trade.profitLossPercent >= 0 ? 'positive' : 'negative'}>
                  {formatPercent(trade.profitLossPercent)}
                </td>
                <td>{trade.holdingDays || 'N/A'}</td>
                <td>{formatDate(trade.sellDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // Render monthly performance chart
  const renderMonthlyPerformanceChart = () => {
    const stats = data.userTradeStatistics;
    if (!stats || stats.monthlyPerformance.length === 0) return null;

    // Format month labels
    const chartData = stats.monthlyPerformance.map((m: MonthlyPerformance) => ({
      ...m,
      monthLabel: new Date(m.month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
    }));

    return (
      <div className="chart-container monthly-performance">
        <h3 className="chart-title">
          <BarChart2 size={18} />
          Monthly Performance (Last 6 Months)
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData as unknown as Array<{ [key: string]: unknown }>}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="monthLabel" stroke="#9CA3AF" />
            <YAxis stroke="#9CA3AF" tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }}
              formatter={(value: number) => [formatCurrency(value), 'P/L']}
            />
            <Bar
              dataKey="profitLoss"
              fill="#10B981"
              name="Profit/Loss"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  };

  // Render tab navigation
  const renderTabNavigation = () => (
    <div className="tab-navigation">
      <button
        className={`tab-button ${activeTab === 'my-stats' ? 'active' : ''}`}
        onClick={() => setActiveTab('my-stats')}
      >
        <TrendingUp size={16} />
        My Statistics
      </button>
      <button
        className={`tab-button ${activeTab === 'platform-stats' ? 'active' : ''}`}
        onClick={() => setActiveTab('platform-stats')}
      >
        <Globe size={16} />
        Platform Statistics
      </button>
    </div>
  );

  // Render My Statistics tab content
  const renderMyStatisticsTab = () => (
    <>
      {renderSummaryCards()}

      <div className="charts-row">
        {renderAllocationChart()}
        {renderTopPositionsChart()}
      </div>

      {/* User Trade Performance */}
      {renderTradePerformanceSummary()}

      {/* Sector Trading Activity Section */}
      <div className="charts-row">
        {renderSectorBreakdownChart()}
        {renderMonthlyPerformanceChart()}
      </div>

      {/* Top Performing Symbols */}
      {renderTopPerformingSymbols()}

      {/* Recent Trades */}
      {renderRecentTrades()}

      {renderAccountBalances()}
      {renderTopPositionsTable()}
      {renderRecentActivities()}
      {renderOCOStats()}
    </>
  );

  // Render Platform Statistics tab content
  const renderPlatformStatisticsTab = () => (
    <>
      {renderPlatformStatistics()}
    </>
  );

  return (
    <div className="statistics-screen">
      <div className="statistics-header">
        <h2 className="statistics-title">Portfolio Statistics</h2>
        <div className="header-actions">
          {data.lastUpdated && (
            <span className="last-updated">
              Updated: {data.lastUpdated.toLocaleTimeString()}
            </span>
          )}
          <button
            className="refresh-button"
            onClick={handleRefresh}
            disabled={isRefreshing || data.isLoading}
          >
            <RefreshCw size={18} className={isRefreshing ? 'spinning' : ''} />
            Refresh
          </button>
          <button className="close-button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      {renderTabNavigation()}

      <div className="statistics-content">
        {data.isLoading && !data.lastUpdated ? (
          renderSkeleton()
        ) : data.error ? (
          <div className="error-message">
            <p>{data.error}</p>
            <button onClick={handleRefresh}>Try Again</button>
          </div>
        ) : (
          <>
            {activeTab === 'my-stats' && renderMyStatisticsTab()}
            {activeTab === 'platform-stats' && renderPlatformStatisticsTab()}
          </>
        )}
      </div>
    </div>
  );
};

export default StatisticsScreen;


/**
 * Statistics Data Service - Electron
 * Singleton service for loading and caching portfolio statistics data
 * Uses trades cache (Plaid data) for portfolio statistics
 */

import { tradesDataService, Position, TradesData } from './tradesDataService';
import { supabase } from './authService';
import { buildUrl, API_ENDPOINTS } from '../config/api';

// Types for statistics data
export interface AccountBalance {
  accountId: string;
  accountName: string;
  institution: string;
  logoUrl?: string;
  totalValue: number;
  cashBalance: number;
  buyingPower: number;
  currency: string;
}

export interface PortfolioAllocation {
  assetType: string;
  value: number;
  percentage: number;
  color: string;
}

export interface PositionSummary {
  symbol: string;
  name: string;
  value: number;
  percentage: number;
  profitLoss: number;
  profitLossPercent: number;
  assetType: string;
}

export interface ActivitySummary {
  date: string;
  type: string;
  symbol: string;
  amount: number;
  units: number;
  description: string;
}

export interface PerformanceData {
  accountId: string;
  accountName: string;
  returnRate1M?: number;
  returnRate3M?: number;
  returnRate6M?: number;
  returnRate1Y?: number;
  returnRateAll?: number;
}

// Industry breakdown within a sector
export interface IndustryBreakdown {
  name: string;
  count: number;
}

// User's sector trading statistics
export interface SectorStatistics {
  sector: string;
  tradeCount: number;
  totalVolume: number;
  totalProfitLoss: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  percentage: number;
  industries: IndustryBreakdown[];
  color?: string;
}

// Platform-wide sector data (anonymized)
export interface PlatformSectorData {
  sector: string;
  tradeCount: number;
  totalVolume: number;
  winRate?: number;
  percentage: number;
  volumePercentage: number;
  color?: string;
}

// Sector win rate data (for top performing sectors)
export interface SectorWinRateData {
  sector: string;
  tradeCount: number;
  winRate: number;
}

// Most traded symbol data (anonymized)
export interface TopTradedSymbol {
  symbol: string;
  name: string;
  tradeCount: number;
  winRate: number;
  popularity: number; // Percentage of total trades
}

// Global platform metrics (anonymized)
export interface PlatformMetrics {
  totalUsersInvesting: number;
  totalTradesExecuted: number;
  totalVolumeTraded: number;
  totalOCOTrades: number;
  activeOCOTrades: number;
  // New engaging metrics
  platformWinRate: number;
  avgProfitPerTrade: number;
  totalPlatformProfit: number;
  avgHoldingDays: number;
}

// Global platform statistics response
export interface GlobalPlatformStats {
  topSectors: PlatformSectorData[];
  topSectorsByWinRate: SectorWinRateData[];
  topTradedSymbols: TopTradedSymbol[];
  platformMetrics: PlatformMetrics;
  lastUpdated: string;
}

// User trade statistics - detailed trading performance
export interface UserTradeSummary {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  pendingTrades: number;
  winRate: number;
  totalProfitLoss: number;
  totalVolume: number;
  avgProfitPerWinningTrade: number;
  avgLossPerLosingTrade: number;
}

export interface TradeExtreme {
  symbol: string;
  profit?: number;
  loss?: number;
  date: string;
}

export interface UserTradeExtremes {
  bestTrade: TradeExtreme | null;
  worstTrade: TradeExtreme | null;
}

export interface SymbolPerformance {
  symbol: string;
  companyName: string;
  sector: string;
  tradeCount: number;
  winningTrades: number;
  totalProfitLoss: number;
  totalVolume: number;
  winRate: number;
  avgProfitPerTrade: number;
}

export interface RecentTrade {
  id: string;
  symbol: string;
  companyName: string;
  sector: string;
  quantity: number;
  buyPrice: number;
  sellPrice: number;
  profitLoss: number;
  profitLossPercent: number;
  isWinner: boolean | null;
  buyDate: string;
  sellDate: string;
  holdingDays: number;
}

export interface MonthlyPerformance {
  month: string;
  trades: number;
  profitLoss: number;
  volume: number;
}

export interface UserTradeStatistics {
  summary: UserTradeSummary;
  extremes: UserTradeExtremes;
  topPerformingSymbols: SymbolPerformance[];
  worstPerformingSymbols: SymbolPerformance[];
  recentTrades: RecentTrade[];
  monthlyPerformance: MonthlyPerformance[];
  lastUpdated: string;
}

export interface ConnectedAccount {
  id: string;
  name: string;
  number?: string;
  institution: string;
  logoUrl?: string;
}

export interface StatisticsData {
  // Account-level data
  accounts: ConnectedAccount[];
  accountBalances: AccountBalance[];
  totalPortfolioValue: number;
  totalCashBalance: number;
  totalBuyingPower: number;

  // Portfolio allocation
  portfolioAllocation: PortfolioAllocation[];
  topPositions: PositionSummary[];

  // Performance
  performanceData: PerformanceData[];
  totalProfitLoss: number;
  totalProfitLossPercent: number;

  // Activity
  recentActivities: ActivitySummary[];

  // OCO Stats
  activeOCOCount: number;
  completedOCOCount: number;

  // Sector Statistics (user's trading breakdown by sector)
  sectorStatistics: SectorStatistics[];
  totalSectorTrades: number;

  // User Trade Statistics (detailed trading performance)
  userTradeStatistics: UserTradeStatistics | null;

  // Global Platform Statistics (anonymized, non-identifying)
  platformStats: GlobalPlatformStats | null;

  // Metadata
  lastUpdated: Date | null;
  isLoading: boolean;
  error: string | null;
}

// Color palette for asset type charts
const CHART_COLORS: Record<string, string> = {
  Stocks: '#6366f1',    // Indigo
  Crypto: '#f59e0b',    // Amber
  ETFs: '#10b981',      // Emerald
  Options: '#ef4444',   // Red
  Bonds: '#8b5cf6',     // Purple
  Cash: '#64748b',      // Slate
  'Mutual Funds': '#ec4899', // Pink
  Other: '#06b6d4',     // Cyan
};

// Color palette for sector charts (matching investment_sectors table)
const SECTOR_COLORS: Record<string, string> = {
  'Technology': '#3B82F6',           // Blue
  'Healthcare': '#10B981',           // Emerald
  'Financials': '#F59E0B',           // Amber
  'Consumer Discretionary': '#EC4899', // Pink
  'Consumer Staples': '#8B5CF6',     // Purple
  'Energy': '#EF4444',               // Red
  'Industrials': '#6B7280',          // Gray
  'Materials': '#F97316',            // Orange
  'Real Estate': '#14B8A6',          // Teal
  'Utilities': '#84CC16',            // Lime
  'Communication Services': '#06B6D4', // Cyan
  'Cryptocurrency': '#FBBF24',       // Yellow
  'Foreign Exchange': '#A855F7',     // Violet
  'Commodities': '#78716C',          // Stone
  'Unknown': '#9CA3AF',              // Neutral gray
};

type SubscriberCallback = (data: StatisticsData) => void;

class StatisticsDataService {
  private data: StatisticsData;
  private subscribers: Set<SubscriberCallback> = new Set();
  private loadPromise: Promise<void> | null = null;
  private tradesDataUnsubscribe: (() => void) | null = null;

  constructor() {
    this.data = this.getEmptyData();
  }

  // Get empty/initial data structure
  private getEmptyData(): StatisticsData {
    return {
      accounts: [],
      accountBalances: [],
      totalPortfolioValue: 0,
      totalCashBalance: 0,
      totalBuyingPower: 0,
      portfolioAllocation: [],
      topPositions: [],
      performanceData: [],
      totalProfitLoss: 0,
      totalProfitLossPercent: 0,
      recentActivities: [],
      activeOCOCount: 0,
      completedOCOCount: 0,
      sectorStatistics: [],
      totalSectorTrades: 0,
      userTradeStatistics: null,
      platformStats: null,
      lastUpdated: null,
      isLoading: false,
      error: null,
    };
  }

  // Subscribe to data updates
  subscribe(callback: SubscriberCallback): () => void {
    this.subscribers.add(callback);
    // Immediately call with current data
    callback(this.data);
    // Return unsubscribe function
    return () => {
      this.subscribers.delete(callback);
    };
  }

  // Notify all subscribers of data changes
  private notifySubscribers(): void {
    this.subscribers.forEach(callback => callback(this.data));
  }

  // Get current data snapshot
  getData(): StatisticsData {
    return this.data;
  }

  // Check if data is ready
  isDataReady(): boolean {
    return this.data.lastUpdated !== null && !this.data.isLoading;
  }

  // Start background loading
  async startBackgroundLoading(): Promise<void> {
    if (this.loadPromise) {
      return this.loadPromise;
    }

    this.loadPromise = this.loadAllData();
    return this.loadPromise;
  }

  // Force refresh all data
  async refresh(): Promise<void> {
    console.log('[StatisticsDataService] Refreshing data...');
    this.loadPromise = null;
    await this.startBackgroundLoading();
  }

  // Main data loading function - loads all statistics
  private async loadAllData(): Promise<void> {
    console.log('[StatisticsDataService] Starting background data load...');

    this.data.isLoading = true;
    this.data.error = null;
    this.notifySubscribers();

    try {
      // Ensure trades data service has data loaded
      if (!tradesDataService.isDataReady()) {
        await tradesDataService.startBackgroundLoading();
      }

      // Get positions from trades cache (which supports Plaid)
      const tradesData = tradesDataService.getData();

      if (!tradesData.positions || tradesData.positions.length === 0) {
        // Check if there's an error or just no positions
        if (tradesData.error) {
          this.data.isLoading = false;
          this.data.error = tradesData.error;
          this.data.lastUpdated = new Date();
          this.notifySubscribers();
          return;
        }

        // No positions but no error - user might have no holdings
        this.data.isLoading = false;
        this.data.error = null;
        this.data.lastUpdated = new Date();
        this.notifySubscribers();
        console.log('[StatisticsDataService] No positions found');
        return;
      }

      // Calculate statistics from positions
      this.calculateStatisticsFromPositions(tradesData.positions);

      // Load sector statistics, user trade stats, and platform stats in parallel
      await Promise.all([
        this.loadSectorStatistics(),
        this.loadUserTradeStatistics(),
        this.loadPlatformStatistics(),
      ]);

      this.data.isLoading = false;
      this.data.lastUpdated = new Date();
      this.notifySubscribers();

      console.log('[StatisticsDataService] Data load complete:', {
        totalValue: this.data.totalPortfolioValue,
        positions: this.data.topPositions.length,
        allocation: this.data.portfolioAllocation.length,
        sectorStats: this.data.sectorStatistics.length,
        userTradeStats: this.data.userTradeStatistics ? 'loaded' : 'not loaded',
        platformStats: this.data.platformStats ? 'loaded' : 'not loaded',
      });
    } catch (error: any) {
      console.error('[StatisticsDataService] Error loading data:', error);
      this.data.isLoading = false;
      this.data.error = error.message || 'Failed to load statistics';
      this.data.lastUpdated = new Date();
      this.notifySubscribers();
    }
  }

  // Calculate all statistics from position data
  private calculateStatisticsFromPositions(positions: Position[]): void {
    // Reset aggregated values
    let totalValue = 0;
    let totalCashBalance = 0;
    let totalProfitLoss = 0;
    let totalCostBasis = 0;

    const allocationMap: Record<string, number> = {};
    const accountMap: Map<string, AccountBalance> = new Map();
    const positionSummaries: PositionSummary[] = [];

    for (const pos of positions) {
      const value = pos.totalValue || 0;
      const costBasis = pos.averagePurchasePrice * pos.quantity;
      const pnl = pos.profitLoss || 0;

      totalValue += value;
      totalProfitLoss += pnl;
      totalCostBasis += costBasis;

      // Track cash separately
      if (pos.assetType === 'Cash') {
        totalCashBalance += value;
      }

      // Build allocation by asset type (excluding Cash from pie chart)
      if (pos.assetType !== 'Cash') {
        allocationMap[pos.assetType] = (allocationMap[pos.assetType] || 0) + value;
      }

      // Build account balances
      const accountKey = pos.accountId;
      if (!accountMap.has(accountKey)) {
        accountMap.set(accountKey, {
          accountId: pos.accountId,
          accountName: pos.accountName,
          institution: pos.institution || 'Unknown',
          logoUrl: pos.logoUrl,
          totalValue: 0,
          cashBalance: 0,
          buyingPower: 0,
          currency: 'USD',
        });
      }
      const accountBalance = accountMap.get(accountKey)!;
      accountBalance.totalValue += value;
      if (pos.assetType === 'Cash') {
        accountBalance.cashBalance += value;
        accountBalance.buyingPower += value;
      }

      // Build position summaries (excluding Cash)
      if (pos.assetType !== 'Cash') {
        positionSummaries.push({
          symbol: pos.symbol,
          name: pos.description || pos.symbol,
          value,
          percentage: 0, // Will calculate after total is known
          profitLoss: pnl,
          profitLossPercent: pos.profitLossPercent || 0,
          assetType: pos.assetType,
        });
      }
    }

    // Calculate percentages for positions
    const nonCashTotal = totalValue - totalCashBalance;
    for (const pos of positionSummaries) {
      pos.percentage = nonCashTotal > 0 ? (pos.value / nonCashTotal) * 100 : 0;
    }

    // Sort positions by value (top positions)
    positionSummaries.sort((a, b) => b.value - a.value);

    // Build portfolio allocation (excluding Cash)
    const portfolioAllocation: PortfolioAllocation[] = Object.entries(allocationMap)
      .map(([assetType, value]) => ({
        assetType,
        value,
        percentage: nonCashTotal > 0 ? (value / nonCashTotal) * 100 : 0,
        color: CHART_COLORS[assetType] || CHART_COLORS.Other,
      }))
      .sort((a, b) => b.value - a.value);

    // Build connected accounts from positions
    const uniqueAccounts: ConnectedAccount[] = [];
    const seenAccountIds = new Set<string>();
    for (const pos of positions) {
      if (!seenAccountIds.has(pos.accountId)) {
        seenAccountIds.add(pos.accountId);
        uniqueAccounts.push({
          id: pos.accountId,
          name: pos.accountName,
          institution: pos.institution || 'Unknown',
          logoUrl: pos.logoUrl,
        });
      }
    }

    // Update data
    this.data.accounts = uniqueAccounts;
    this.data.accountBalances = Array.from(accountMap.values());
    this.data.totalPortfolioValue = totalValue;
    this.data.totalCashBalance = totalCashBalance;
    this.data.totalBuyingPower = totalCashBalance; // Cash = buying power
    this.data.portfolioAllocation = portfolioAllocation;
    this.data.topPositions = positionSummaries.slice(0, 10);
    this.data.totalProfitLoss = totalProfitLoss;
    this.data.totalProfitLossPercent = totalCostBasis > 0 ? (totalProfitLoss / totalCostBasis) * 100 : 0;
  }

  // Load user's sector trading statistics from backend API
  private async loadSectorStatistics(): Promise<void> {
    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session?.session?.access_token) {
        console.warn('[StatisticsDataService] No session for sector statistics');
        return;
      }

      const url = buildUrl(API_ENDPOINTS.STATISTICS_USER_SECTORS);
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.session.access_token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch sector statistics: ${response.status}`);
      }

      const result = await response.json();
      if (result.success && result.data) {
        // Add colors to sectors
        const sectorsWithColors: SectorStatistics[] = result.data.sectors.map((s: SectorStatistics) => ({
          ...s,
          color: SECTOR_COLORS[s.sector] || SECTOR_COLORS['Unknown'],
        }));

        this.data.sectorStatistics = sectorsWithColors;
        this.data.totalSectorTrades = result.data.totalTrades;
        console.log('[StatisticsDataService] Sector statistics loaded:', sectorsWithColors.length);
      }
    } catch (error: any) {
      console.error('[StatisticsDataService] Error loading sector statistics:', error);
      // Non-critical error - don't fail the whole load
    }
  }

  // Load user's detailed trade statistics from backend API
  private async loadUserTradeStatistics(): Promise<void> {
    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session?.session?.access_token) {
        console.warn('[StatisticsDataService] No session for user trade statistics');
        return;
      }

      const url = buildUrl(API_ENDPOINTS.STATISTICS_USER_TRADES);
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.session.access_token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch user trade statistics: ${response.status}`);
      }

      const result = await response.json();
      if (result.success && result.data) {
        this.data.userTradeStatistics = {
          summary: result.data.summary,
          extremes: result.data.extremes,
          topPerformingSymbols: result.data.topPerformingSymbols,
          worstPerformingSymbols: result.data.worstPerformingSymbols,
          recentTrades: result.data.recentTrades,
          monthlyPerformance: result.data.monthlyPerformance,
          lastUpdated: result.data.lastUpdated,
        };
        console.log('[StatisticsDataService] User trade statistics loaded');
      }
    } catch (error: any) {
      console.error('[StatisticsDataService] Error loading user trade statistics:', error);
      // Non-critical error - don't fail the whole load
    }
  }

  // Load global platform statistics (anonymized) from backend API
  private async loadPlatformStatistics(): Promise<void> {
    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session?.session?.access_token) {
        console.warn('[StatisticsDataService] No session for platform statistics');
        return;
      }

      const url = buildUrl(API_ENDPOINTS.STATISTICS_PLATFORM);
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.session.access_token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch platform statistics: ${response.status}`);
      }

      const result = await response.json();
      if (result.success && result.data) {
        // Add colors to platform sectors
        const topSectorsWithColors: PlatformSectorData[] = result.data.topSectors.map((s: PlatformSectorData) => ({
          ...s,
          color: SECTOR_COLORS[s.sector] || SECTOR_COLORS['Unknown'],
        }));

        this.data.platformStats = {
          topSectors: topSectorsWithColors,
          topSectorsByWinRate: result.data.topSectorsByWinRate || [],
          topTradedSymbols: result.data.topTradedSymbols || [],
          platformMetrics: result.data.platformMetrics,
          lastUpdated: result.data.lastUpdated,
        };
        console.log('[StatisticsDataService] Platform statistics loaded:', {
          sectors: topSectorsWithColors.length,
          topSymbols: (result.data.topTradedSymbols || []).length,
          winRate: result.data.platformMetrics?.platformWinRate,
        });
      }
    } catch (error: any) {
      console.error('[StatisticsDataService] Error loading platform statistics:', error);
      // Non-critical error - don't fail the whole load
    }
  }
}

// Export singleton instance
export const statisticsDataService = new StatisticsDataService();

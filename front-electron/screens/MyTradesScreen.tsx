import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { RefreshCw, ChevronDown, TrendingUp, TrendingDown, Clock, XCircle, ArrowUp, ArrowDown, DollarSign, Activity, BarChart2, X, ChevronRight, ArrowLeft, AlertTriangle, Zap } from 'react-feather';
import './MyTradesScreen.css';
import { ConnectedAccount } from '../services/snaptradeConnectionService';
import { tradesDataService, Position, PendingOrder, TradesData } from '../services/tradesDataService';
import { supabase } from '../services/authService';
import { API_ENDPOINTS, buildUrl } from '../config/api';
import { TradingViewWidget } from '../components/TradingViewWidget';
import { BrokerageLogo } from '../components/BrokerageLogo';
import { getRiskSummariesForSymbols, SymbolRiskSummary, buildRiskTooltipText } from '../services/riskAlertService';
import { RiskSentinelFilterConfig } from './RiskSentinelScreen';
import { MetamorphosisPanel } from '../components/MetamorphosisPanel';
import { GuestTutorialOverlay } from '../components/GuestTutorialOverlay';
import { guestTutorialService } from '../services/guestTutorialService';

// Asset type filter options
type AssetTypeFilter = 'All' | 'Crypto' | 'Stocks' | 'Options' | 'ETFs' | 'Cash';

interface MyTradesScreenProps {
  onClose: () => void;
  isDarkMode?: boolean;
  isGuestMode?: boolean;
  onNavigateToRiskSentinel?: (filters: RiskSentinelFilterConfig) => void;
}

// Position and PendingOrder types are imported from tradesDataService

// Live price refresh interval in milliseconds (7 seconds - matches server cache update interval)
const PRICE_REFRESH_INTERVAL = 7000;

export const MyTradesScreen: React.FC<MyTradesScreenProps> = ({ onClose, isDarkMode = false, isGuestMode = false, onNavigateToRiskSentinel }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [positions, setPositions] = useState<Position[]>([]);
  const [pendingOrders, setPendingOrders] = useState<PendingOrder[]>([]);
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedTrade, setSelectedTrade] = useState<Position | PendingOrder | null>(null);
  const [selectedTradeType, setSelectedTradeType] = useState<'position' | 'order'>('position');
  const [lastPriceUpdate, setLastPriceUpdate] = useState<Date>(new Date());
  // Track last full refresh time to detect server full refresh cycles (persists across re-renders)
  const lastFullRefreshTimeRef = useRef<Date | null>(null);
  // Track last price update time for comparison in interval (avoids stale closure)
  const lastPriceUpdateRef = useRef<Date>(new Date());
  // Track positions for use in interval callback (avoids stale closure)
  const positionsRef = useRef<Position[]>([]);
  // Track selected trade for use in interval callback (avoids stale closure)
  const selectedTradeRef = useRef<Position | PendingOrder | null>(null);
  const selectedTradeTypeRef = useRef<'position' | 'order'>('position');
  // Asset type filter state
  const [assetTypeFilter, setAssetTypeFilter] = useState<AssetTypeFilter>('All');
  // Risk alert summaries for each symbol
  const [riskSummaries, setRiskSummaries] = useState<Map<string, SymbolRiskSummary>>(new Map());
  // Tooltip state for risk indicators - includes position for fixed tooltip
  const [hoveredRiskSymbol, setHoveredRiskSymbol] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  // Metamorphosis panel visibility state
  const [showMetamorphosis, setShowMetamorphosis] = useState(false);

  // Start My Trades tutorial when in guest mode
  useEffect(() => {
    if (isGuestMode) {
      // Start the My Trades tutorial after a short delay to allow UI to render
      const timer = setTimeout(() => {
        guestTutorialService.start('myTrades');
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isGuestMode]);

  // Combine all trades (positions + pending orders) for the picker
  // IMPORTANT: Memoize to prevent unnecessary re-renders and maintain stable references
  const allTradesUnfiltered = useMemo(() => [
    ...positions.map(p => ({ ...p, type: 'position' as const })),
    ...pendingOrders.map(o => ({ ...o, type: 'order' as const }))
  ], [positions, pendingOrders]);

  // Filter trades by asset type
  const allTrades = useMemo(() => {
    if (assetTypeFilter === 'All') {
      return allTradesUnfiltered;
    }
    return allTradesUnfiltered.filter(trade => trade.assetType === assetTypeFilter);
  }, [allTradesUnfiltered, assetTypeFilter]);

  // Create a stable unique ID for each trade to use as key and for selection comparison
  // This prevents issues when list re-renders cause object reference changes
  const getTradeId = useCallback((trade: Position | PendingOrder | (Position & { type: 'position' }) | (PendingOrder & { type: 'order' })) => {
    // Use a combination of accountId, symbol to create unique ID
    // For orders, include orderId if available for extra uniqueness
    // Determine type based on whether orderId exists (orders have orderId, positions don't)
    const isOrder = 'orderId' in trade && trade.orderId;
    const orderId = isOrder ? trade.orderId : '';
    const tradeType = isOrder ? 'order' : 'position';
    // Ensure symbol is a string (SnapTrade may return symbol as object)
    const symbolStr = typeof trade.symbol === 'object' && trade.symbol !== null
      ? ((trade.symbol as any).symbol || (trade.symbol as any).raw_symbol || 'unknown')
      : String(trade.symbol || 'unknown');
    return `${trade.accountId}-${symbolStr}-${tradeType}-${orderId}`;
  }, []);

  // Get selected trade ID for stable comparison (not object reference)
  const selectedTradeId = useMemo(() => {
    return selectedTrade ? getTradeId(selectedTrade) : null;
  }, [selectedTrade, getTradeId]);

  // Count trades per asset type for filter buttons
  const assetTypeCounts = useMemo(() => {
    const counts: Record<AssetTypeFilter, number> = { All: allTradesUnfiltered.length, Crypto: 0, Stocks: 0, Options: 0, ETFs: 0, Cash: 0 };
    allTradesUnfiltered.forEach(trade => {
      const type = trade.assetType as AssetTypeFilter;
      if (type in counts) {
        counts[type]++;
      }
    });
    return counts;
  }, [allTradesUnfiltered]);

  // Get the chart symbol for the selected trade
  // For options, show the underlying stock chart
  const getChartSymbol = useCallback((trade: Position | PendingOrder | null): string => {
    if (!trade) return '';
    if (trade.assetType === 'Options' && 'underlyingSymbol' in trade && trade.underlyingSymbol) {
      return trade.underlyingSymbol;
    }
    return typeof trade.symbol === 'string' ? trade.symbol : String(trade.symbol || '');
  }, []);

  /**
   * Subscribe to TradesDataService for cached data and updates
   * Uses background-loaded data for instant screen display
   */
  useEffect(() => {
    // Initialize Supabase Realtime subscription for instant updates
    const initRealtime = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user?.id) {
        tradesDataService.initRealtimeSubscription(session.user.id);
      }
    };
    initRealtime();

    // Get initial data immediately if available
    const initialData = tradesDataService.getData();
    if (initialData.lastUpdated) {
      // Data already loaded - use it immediately, don't show loading
      // This works even if user has no positions (empty state)
      setIsLoading(false);
      setError(initialData.error);
      setPositions(initialData.positions);
      setPendingOrders(initialData.pendingOrders);
      setAccounts(initialData.accounts);
      setLastPriceUpdate(initialData.lastUpdated);

      // Sync with server to check if client data is current
      // This ensures we have the latest data after trade executions
      tradesDataService.syncWithServer()
        .then((syncResult) => {
          if (!syncResult.synced && syncResult.syncType !== 'NONE') {
            console.log('[MyTradesScreen] Synced with server:', syncResult.syncType);
          }
        })
        .catch((syncError) => {
          console.warn('[MyTradesScreen] Sync failed, using cached data:', syncError);
        });
    }

    // Subscribe to data updates from the cached service
    const unsubscribe = tradesDataService.subscribe((data: TradesData) => {
      // Update all state from service
      setPositions(data.positions);
      setPendingOrders(data.pendingOrders);
      setAccounts(data.accounts);
      setError(data.error);

      if (data.lastUpdated) {
        setLastPriceUpdate(data.lastUpdated);
      }

      // Update selectedTrade if it's a position with updated price (for live crypto prices)
      const currentSelectedTrade = selectedTradeRef.current;
      const currentSelectedType = selectedTradeTypeRef.current;
      if (currentSelectedTrade && currentSelectedType === 'position') {
        const updatedSelected = data.positions.find(
          (p: Position) => p.symbol === currentSelectedTrade.symbol && p.accountId === currentSelectedTrade.accountId
        );
        if (updatedSelected) {
          const currentPos = currentSelectedTrade as Position;
          if (updatedSelected.currentPrice !== currentPos.currentPrice) {
            setSelectedTrade(updatedSelected);
          }
        }
      }

      // Loading state logic:
      // - If data is still loading, show skeleton
      // - If data finished loading (lastUpdated exists or isLoading is false), hide skeleton
      // This handles both cases: user has trades AND user has no trades
      if (data.lastUpdated || !data.isLoading) {
        setIsLoading(false);
      } else if (data.isLoading) {
        setIsLoading(true);
      }
    });

    // Only trigger background loading if data is truly not ready
    const currentData = tradesDataService.getData();
    if (!currentData.lastUpdated) {
      // No cached data - start background loading then sync
      tradesDataService.startBackgroundLoading()
        .then(() => {
          // After initial load, sync with server
          return tradesDataService.syncWithServer();
        })
        .then((syncResult) => {
          if (syncResult && !syncResult.synced && syncResult.syncType !== 'NONE') {
            console.log('[MyTradesScreen] Initial sync with server:', syncResult.syncType);
          }
        })
        .catch((err) => {
          console.warn('[MyTradesScreen] Initial load/sync failed:', err);
        });
    }

    return () => {
      unsubscribe();
    };
  }, []);

  // Keep refs in sync with state for use in interval callback (avoids stale closures)
  useEffect(() => {
    positionsRef.current = positions;
  }, [positions]);

  useEffect(() => {
    selectedTradeRef.current = selectedTrade;
    selectedTradeTypeRef.current = selectedTradeType;
  }, [selectedTrade, selectedTradeType]);

  useEffect(() => {
    lastPriceUpdateRef.current = lastPriceUpdate;
  }, [lastPriceUpdate]);

  /**
   * Live price refresh effect
   * Polls server cache every PRICE_REFRESH_INTERVAL for updated prices
   * Server updates prices every 7 seconds via trades-cache-worker
   * Uses refs to avoid stale closures and prevent unnecessary effect re-runs
   */
  useEffect(() => {
    const refreshFromCache = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.access_token) {
          return;
        }

        // Poll server cache for updated data
        const response = await fetch(buildUrl(API_ENDPOINTS.TRADES_CACHE), {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          return;
        }

        const result = await response.json();
        if (!result.success || !result.data) {
          return;
        }

        const serverData = result.data;
        const serverLastUpdated = new Date(serverData.lastUpdatedAt);

        // Check if this is a full refresh (new positions/orders) or just price update
        // Full refresh happens every 60 seconds, price refresh every 7 seconds
        // Detect full refresh by checking if position/order counts changed or new full refresh timestamp
        const serverFullRefreshTime = serverData.lastFullRefreshAt ? new Date(serverData.lastFullRefreshAt) : null;
        const isFullRefresh = serverFullRefreshTime &&
          (!lastFullRefreshTimeRef.current || serverFullRefreshTime > lastFullRefreshTimeRef.current);

        if (isFullRefresh) {
          // Full refresh detected - reload all data (accounts, positions, orders, OCO)
          console.log('[MyTradesScreen] Full cache refresh detected at', serverFullRefreshTime?.toLocaleTimeString());
          lastFullRefreshTimeRef.current = serverFullRefreshTime;

          // Update all state with fresh data from server
          setAccounts(serverData.accounts || []);
          setPositions(serverData.positions || []);
          setPendingOrders(serverData.pendingOrders || []);
          setLastPriceUpdate(serverLastUpdated);

          // Update tradesDataService cache as well
          tradesDataService.updatePositionPrices(serverData.positions || []);

          // Update selectedTrade only if the same position exists in new data
          // Use refs to get current values (avoid stale closure)
          const currentSelectedTrade = selectedTradeRef.current;
          const currentSelectedType = selectedTradeTypeRef.current;
          if (currentSelectedTrade && currentSelectedType === 'position') {
            const updatedSelected = (serverData.positions || []).find(
              (p: Position) => p.symbol === currentSelectedTrade.symbol && p.accountId === currentSelectedTrade.accountId
            );
            if (updatedSelected) {
              // Only update if price actually changed to avoid unnecessary re-renders
              const currentPos = currentSelectedTrade as Position;
              if (updatedSelected.currentPrice !== currentPos.currentPrice) {
                setSelectedTrade(updatedSelected);
              }
            }
          }
          return;
        }

        // Price-only update - only update if we have newer data
        // Use ref to get current lastPriceUpdate (avoid stale closure)
        const currentLastPriceUpdate = lastPriceUpdateRef.current;
        if (currentLastPriceUpdate && serverLastUpdated <= currentLastPriceUpdate) {
          return; // No new data from server
        }

        // Only update positions if we have them
        // Use ref to get current positions (avoid stale closure)
        const currentPositions = positionsRef.current;
        if (!serverData.positions || currentPositions.length === 0) {
          return;
        }

        // Update positions with server-cached prices
        const serverPositions = serverData.positions;
        let hasUpdates = false;
        const updatedPositions = currentPositions.map(pos => {
          const serverPos = serverPositions.find(
            (sp: Position) => sp.symbol === pos.symbol && sp.accountId === pos.accountId
          );
          if (serverPos && serverPos.currentPrice !== pos.currentPrice) {
            hasUpdates = true;
            return {
              ...pos,
              currentPrice: serverPos.currentPrice,
              totalValue: serverPos.totalValue,
              profitLoss: serverPos.profitLoss,
              profitLossPercent: serverPos.profitLossPercent,
            };
          }
          return pos;
        });

        if (hasUpdates) {
          setPositions(updatedPositions);
          setLastPriceUpdate(serverLastUpdated);

          // Also update selectedTrade if it's a position and price changed
          const currentSelectedTrade = selectedTradeRef.current;
          const currentSelectedType = selectedTradeTypeRef.current;
          if (currentSelectedTrade && currentSelectedType === 'position') {
            const updatedSelected = updatedPositions.find(
              p => p.symbol === currentSelectedTrade.symbol && p.accountId === currentSelectedTrade.accountId
            );
            if (updatedSelected) {
              // Only update if price actually changed
              const currentPos = currentSelectedTrade as Position;
              if (updatedSelected.currentPrice !== currentPos.currentPrice) {
                setSelectedTrade(updatedSelected);
              }
            }
          }

          console.log('[MyTradesScreen] Live prices updated from server cache at', serverLastUpdated.toLocaleTimeString());
        }
      } catch (error) {
        console.error('[MyTradesScreen] Error refreshing from cache:', error);
      }
    };

    // Set up interval for live updates (poll server cache every 7 seconds)
    // This handles both price updates and full refresh detection
    const intervalId = setInterval(refreshFromCache, PRICE_REFRESH_INTERVAL);

    // Cleanup interval on unmount
    return () => {
      clearInterval(intervalId);
    };
  // Empty dependency array - interval runs once on mount, uses refs for current values
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-select first trade when trades are loaded
  // Only run when we have no selection AND trades exist
  // Use allTrades.length as dependency to avoid running on every positions/pendingOrders change
  useEffect(() => {
    if (allTrades.length > 0 && !selectedTrade) {
      const firstTrade = allTrades[0];
      setSelectedTrade(firstTrade);
      setSelectedTradeType(firstTrade.type);
    }
  }, [allTrades.length, selectedTrade]);

  // Fetch risk summaries for all position symbols
  useEffect(() => {
    if (positions.length === 0) {
      setRiskSummaries(new Map());
      return;
    }

    // Get unique symbols from all positions
    const symbols = [...new Set(positions.map(p => p.symbol))];

    // Fetch risk summaries
    getRiskSummariesForSymbols(symbols)
      .then(summaries => {
        setRiskSummaries(summaries);
      })
      .catch(err => {
        console.error('[MyTradesScreen] Failed to fetch risk summaries:', err);
      });
  }, [positions]);

  // OCO trades are now loaded by TradesDataService in parallel with positions

  /**
   * Handle manual refresh - triggers a full data reload
   */
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await tradesDataService.refresh();
    setIsRefreshing(false);
  };

  // Asset type determination is now handled by TradesDataService

  /**
   * Format currency with dynamic decimal places for micro prices (crypto, penny stocks, etc.)
   * For values >= 1: show 2 decimals (e.g., $1.23)
   * For values < 1: show enough decimals to display significant digits
   * For micro values (< 0.0001): show up to 8 decimals
   */
  const formatCurrency = (value: number): string => {
    const absValue = Math.abs(value);

    // Calculate the number of decimal places needed to show significant digits
    let decimals = 2;
    if (absValue > 0 && absValue < 1) {
      // Find how many leading zeros after decimal point
      // e.g., 0.00000372 -> log10(0.00000372) = -5.43 -> floor = -6 -> need 8 decimals
      const leadingZeros = Math.floor(Math.log10(absValue));
      // Show 2 significant digits after the leading zeros, max 8 decimals
      decimals = Math.min(8, Math.max(2, Math.abs(leadingZeros) + 2));
    }

    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value);
  };

  const formatNumber = (value: number): string => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    }).format(value);
  };

  /**
   * Format percentage with dynamic decimals for very small percentages
   * For percentages >= 0.01: show 2 decimals (e.g., 1.23%)
   * For very small percentages: show more decimals to display significant digits
   */
  const formatPercent = (value: number): string => {
    const absValue = Math.abs(value);
    let decimals = 2;

    // For very small percentages, show more decimals
    if (absValue > 0 && absValue < 0.01) {
      const leadingZeros = Math.floor(Math.log10(absValue));
      decimals = Math.min(6, Math.max(2, Math.abs(leadingZeros) + 1));
    }

    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(decimals)}%`;
  };

  // Asset type filter options with icons
  const ASSET_FILTERS: { type: AssetTypeFilter; label: string; icon: string }[] = [
    { type: 'All', label: 'All', icon: 'grid' },
    { type: 'Crypto', label: 'Crypto', icon: 'bitcoin' },
    { type: 'Stocks', label: 'Stocks', icon: 'trending-up' },
    { type: 'Options', label: 'Options', icon: 'layers' },
    { type: 'ETFs', label: 'ETFs', icon: 'pie-chart' },
    { type: 'Cash', label: 'Cash', icon: 'dollar-sign' },
  ];

  return (
    <div className={`my-trades-container ${isDarkMode ? "dark" : ""}`}>
      {/* Guest Tutorial Overlay - Shows tutorial steps for guest mode */}
      {isGuestMode && <GuestTutorialOverlay isDarkMode={isDarkMode} />}

      {/* Header */}
      <div className={`my-trades-header ${isDarkMode ? "dark" : ""}`}>
        <button className={`my-trades-back-button ${isDarkMode ? "dark" : ""}`} onClick={onClose}>
          <ArrowLeft size={24} color={isDarkMode ? '#e8e8e8' : '#333333'} />
        </button>
        <span className={`my-trades-header-title ${isDarkMode ? "dark" : ""}`}>My Trades</span>
        <button className={`my-trades-refresh-button ${isDarkMode ? "dark" : ""}`} onClick={handleRefresh} disabled={isRefreshing}>
          {isRefreshing ? (
            <div className={`my-trades-spinner small ${isDarkMode ? "dark" : ""}`} />
          ) : (
            <RefreshCw size={20} color={isDarkMode ? '#e8e8e8' : '#333333'} />
          )}
        </button>
      </div>

      {/* Content */}
      <div className="my-trades-content">
        {isLoading ? (
          /* Skeleton Loading Screen - Matches the actual layout structure */
          <div className={`my-trades-skeleton-container ${isDarkMode ? 'dark' : ''}`}>
            {/* Skeleton Filter Bar */}
            <div className={`my-trades-skeleton-filter-bar ${isDarkMode ? 'dark' : ''}`}>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className={`my-trades-skeleton my-trades-skeleton-filter-btn ${isDarkMode ? 'dark' : ''}`} />
              ))}
            </div>

            {/* Skeleton Trade Picker */}
            <div className={`my-trades-skeleton-picker ${isDarkMode ? 'dark' : ''}`}>
              <div className={`my-trades-skeleton my-trades-skeleton-picker-title ${isDarkMode ? 'dark' : ''}`} />
              <div className="my-trades-skeleton-picker-list">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className={`my-trades-skeleton-picker-item ${isDarkMode ? 'dark' : ''}`}>
                    <div className={`my-trades-skeleton my-trades-skeleton-picker-icon ${isDarkMode ? 'dark' : ''}`} />
                    <div className={`my-trades-skeleton my-trades-skeleton-picker-symbol ${isDarkMode ? 'dark' : ''}`} />
                    <div className={`my-trades-skeleton my-trades-skeleton-picker-value ${isDarkMode ? 'dark' : ''}`} />
                  </div>
                ))}
              </div>
            </div>

            {/* Skeleton Chart/Details Area */}
            <div className="my-trades-skeleton-chart-wrapper">
              <div className={`my-trades-skeleton-chart-container ${isDarkMode ? 'dark' : ''}`}>
                {/* Skeleton Position Header */}
                <div className="my-trades-skeleton-header">
                  <div className="my-trades-skeleton-header-left">
                    <div className={`my-trades-skeleton my-trades-skeleton-logo ${isDarkMode ? 'dark' : ''}`} />
                    <div className="my-trades-skeleton-info">
                      <div className={`my-trades-skeleton my-trades-skeleton-symbol-text ${isDarkMode ? 'dark' : ''}`} />
                      <div className={`my-trades-skeleton my-trades-skeleton-description-text ${isDarkMode ? 'dark' : ''}`} />
                      <div className={`my-trades-skeleton my-trades-skeleton-account-text ${isDarkMode ? 'dark' : ''}`} />
                    </div>
                  </div>
                  <div className="my-trades-skeleton-header-right">
                    <div className={`my-trades-skeleton my-trades-skeleton-price ${isDarkMode ? 'dark' : ''}`} />
                    <div className={`my-trades-skeleton my-trades-skeleton-profit ${isDarkMode ? 'dark' : ''}`} />
                  </div>
                </div>

                {/* Skeleton Stats Row */}
                <div className={`my-trades-skeleton-stats ${isDarkMode ? 'dark' : ''}`}>
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="my-trades-skeleton-stat">
                      <div className={`my-trades-skeleton my-trades-skeleton-stat-label ${isDarkMode ? 'dark' : ''}`} />
                      <div className={`my-trades-skeleton my-trades-skeleton-stat-value ${isDarkMode ? 'dark' : ''}`} />
                    </div>
                  ))}
                </div>

                {/* Skeleton Chart */}
                <div className={`my-trades-skeleton my-trades-skeleton-chart ${isDarkMode ? 'dark' : ''}`} />

                {/* Skeleton Action Button */}
                <div className={`my-trades-skeleton my-trades-skeleton-button ${isDarkMode ? 'dark' : ''}`} />
              </div>
            </div>
          </div>
        ) : error ? (
          <div className="my-trades-error-container">
            <XCircle size={48} color="#ef4444" />
            <span className="my-trades-error-text">{error}</span>
            <button className="my-trades-retry-button" onClick={() => tradesDataService.refresh()}>
              Retry
            </button>
          </div>
        ) : allTradesUnfiltered.length === 0 ? (
          <div className="my-trades-empty-container">
            <TrendingUp size={64} color={isDarkMode ? '#555555' : '#cccccc'} />
            <span className={`my-trades-empty-title ${isDarkMode ? "dark" : ""}`}>
              No Positions Yet
            </span>
            <span className={`my-trades-empty-text ${isDarkMode ? "dark" : ""}`}>
              Start trading to see your positions here
            </span>
          </div>
        ) : (
          <div className="my-trades-trades-container">
            {/* Asset Type Filter Bar */}
            <div className={`my-trades-filter-bar ${isDarkMode ? 'dark' : ''}`}>
              {ASSET_FILTERS.map((filter) => {
                const count = assetTypeCounts[filter.type];
                const isActive = assetTypeFilter === filter.type;
                // Only show filters that have trades (except 'All')
                if (count === 0 && filter.type !== 'All') return null;
                return (
                  <button
                    key={filter.type}
                    className={`my-trades-filter-btn ${isDarkMode ? 'dark' : ''} ${isActive ? 'active' : ''}`}
                    onClick={() => setAssetTypeFilter(filter.type)}
                  >
                    <span className="my-trades-filter-label">{filter.label}</span>
                    <span className={`my-trades-filter-count ${isDarkMode ? 'dark' : ''}`}>{count}</span>
                  </button>
                );
              })}
              {/* Metamorphosis Button */}
              <button
                className={`my-trades-filter-btn metamorphosis-btn ${isDarkMode ? 'dark' : ''} ${showMetamorphosis ? 'active' : ''}`}
                onClick={() => setShowMetamorphosis(!showMetamorphosis)}
                style={{ marginLeft: 'auto' }}
              >
                <Zap size={14} color={showMetamorphosis ? '#ffffff' : '#667eea'} />
                <span className="my-trades-filter-label">Metamorphosis</span>
              </button>
            </div>

            {/* Trade Picker - Horizontal Scrollable List */}
            <div className={`my-trades-picker-container ${isDarkMode ? 'dark' : ''}`}>
              <span className={`my-trades-picker-title ${isDarkMode ? 'dark' : ''}`}>
                Select Trade ({allTrades.length})
              </span>
              <div className={`my-trades-picker ${isDarkMode ? 'dark' : ''}`}>
                {allTrades.map((trade) => {
                  // Use stable ID comparison instead of object reference
                  const tradeId = getTradeId(trade);
                  const isSelected = selectedTradeId === tradeId;
                  const isPending = trade.type === 'order';
                  // Defensive: ensure symbol is a string before calling toUpperCase
                  const tradeSymbol = typeof trade.symbol === 'string' ? trade.symbol : String(trade.symbol || 'N/A');
                  const riskSummary = riskSummaries.get(tradeSymbol.toUpperCase());
                  const hasRiskAlert = riskSummary && riskSummary.alertCount > 0;

                  // Check if this is a short position (negative quantity)
                  const isShort = trade.type === 'position' && (trade as Position).quantity < 0;
                  // Check if this is a long position (positive quantity)
                  const isLong = trade.type === 'position' && (trade as Position).quantity > 0;

                  return (
                    <button
                      key={tradeId}
                      className={`my-trades-picker-item ${isDarkMode ? 'dark' : ''} ${isSelected ? 'selected' : ''} ${isPending ? 'pending' : ''} ${isShort ? 'short' : ''} ${isLong ? 'long' : ''}`}
                      onClick={() => {
                        setSelectedTrade(trade);
                        setSelectedTradeType(trade.type);
                      }}
                    >
                      <div className="my-trades-picker-item-header">
                        <BrokerageLogo
                          institution={trade.institution}
                          accountName={trade.accountName}
                          logoUrl={trade.logoUrl}
                          size={32}
                          isDarkMode={isDarkMode}
                        />
                        {isPending && (
                          <div className="my-trades-pending-badge">
                            <Clock size={10} color="#ffffff" />
                          </div>
                        )}
                        {/* Short Position Badge - indicates negative quantity (short selling) */}
                        {isShort && (
                          <div className="my-trades-short-badge">
                            <TrendingDown size={10} color="#ffffff" />
                          </div>
                        )}
                        {/* Long Position Badge - indicates positive quantity (long position) */}
                        {isLong && (
                          <div className="my-trades-long-badge">
                            <TrendingUp size={10} color="#ffffff" />
                          </div>
                        )}
                        {/* Risk Alert Indicator */}
                        {hasRiskAlert && (
                          <div
                            className={`my-trades-risk-indicator ${riskSummary.hasHighRisk ? 'high' : 'low'}`}
                            onMouseEnter={(e) => {
                              setHoveredRiskSymbol(trade.symbol);
                              setTooltipPosition({ x: e.clientX + 15, y: e.clientY + 15 });
                            }}
                            onMouseMove={(e) => {
                              setTooltipPosition({ x: e.clientX + 15, y: e.clientY + 15 });
                            }}
                            onMouseLeave={() => setHoveredRiskSymbol(null)}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (onNavigateToRiskSentinel) {
                                onNavigateToRiskSentinel({ symbol: trade.symbol, hoursBack: 48 });
                              }
                            }}
                          >
                            <AlertTriangle size={14} color="#ffffff" />
                          </div>
                        )}
                        {/* Risk Tooltip - rendered with fixed position */}
                        {hasRiskAlert && hoveredRiskSymbol === trade.symbol && (
                          <div
                            className={`my-trades-risk-tooltip ${isDarkMode ? 'dark' : ''}`}
                            style={{ left: tooltipPosition.x, top: tooltipPosition.y }}
                          >
                            <div className="risk-tooltip-header">
                              <AlertTriangle size={16} color="#dc2626" />
                              <span className="risk-tooltip-title">Risk Sentinel Alert</span>
                            </div>
                            <div className="risk-tooltip-content">
                              <span className={`risk-tooltip-severity ${riskSummary.highestSeverity?.toLowerCase()}`}>
                                {riskSummary.highestSeverity} Risk
                              </span>
                              <span className="risk-tooltip-count">
                                {riskSummary.alertCount} alert{riskSummary.alertCount !== 1 ? 's' : ''} in last 48h
                              </span>
                            </div>
                            <span className="risk-tooltip-action">Click to view details</span>
                          </div>
                        )}
                      </div>
                      <span className={`my-trades-picker-symbol ${isDarkMode ? 'dark' : ''} ${isSelected ? 'selected' : ''}`}>
                        {trade.symbol}
                      </span>
                      {trade.type === 'position' && (
                        <span className={`my-trades-picker-pl ${(trade as Position).profitLoss >= 0 ? 'positive' : 'negative'}`}>
                          {(trade as Position).profitLoss >= 0 ? '+' : ''}
                          {formatCurrency((trade as Position).profitLoss)}
                        </span>
                      )}
                      {trade.type === 'order' && (
                        <span className={`my-trades-picker-order-type ${isDarkMode ? 'dark' : ''}`}>
                          {(trade as PendingOrder).action}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Main Scrollable Content - Chart + Trade Details */}
            {selectedTrade && (
              <div className="my-trades-scrollable-content">
                {/* TradingView Chart Widget - Shows chart with built-in market data */}
                {/* Skip chart for Cash positions since there's no meaningful chart */}
                {selectedTrade.assetType !== 'Cash' && (
                  <>
                    {/* For options, show the underlying stock chart since TradingView doesn't support option symbols */}
                    <div className="my-trades-chart-container">
                      <TradingViewWidget
                        symbol={getChartSymbol(selectedTrade)}
                        isDarkMode={isDarkMode}
                        height={450}
                        interval="D"
                        hideSideToolbar={true}
                      />
                    </div>

                    {/* Option chart indicator - show when viewing an option */}
                    {selectedTrade.assetType === 'Options' && 'underlyingSymbol' in selectedTrade && selectedTrade.underlyingSymbol && (
                      <div className={`my-trades-option-chart-note ${isDarkMode ? 'dark' : ''}`}>
                        <Activity size={14} />
                        <span>Showing {selectedTrade.underlyingSymbol} underlying chart</span>
                      </div>
                    )}
                  </>
                )}

                {/* Cash position indicator - no chart available */}
                {selectedTrade.assetType === 'Cash' && (
                  <div className={`my-trades-cash-note ${isDarkMode ? 'dark' : ''}`}>
                    <DollarSign size={24} />
                    <span>Cash Balance</span>
                  </div>
                )}

                {/* Trade Detail View */}
                <div className="my-trades-detail-container">
                {selectedTradeType === 'position' ? (
                  // Position Detail View
                  <div className={`my-trades-detail-card ${isDarkMode ? 'dark' : ''}`}>
                    {/* Position Details */}
                    <div className="my-trades-position-details">
                      <div className="my-trades-position-header">
                        <div className="my-trades-position-header-left">
                          <BrokerageLogo
                            institution={selectedTrade.institution}
                            accountName={selectedTrade.accountName}
                            logoUrl={selectedTrade.logoUrl}
                            size={40}
                            isDarkMode={isDarkMode}
                          />
                          <div className="my-trades-position-info">
                            <div className="my-trades-position-symbol-row">
                              <span className={`my-trades-position-symbol ${isDarkMode ? 'dark' : ''}`}>
                                {selectedTrade.symbol}
                              </span>
                              {/* Short Position Type Badge - shown for negative quantity positions */}
                              {(selectedTrade as Position).quantity < 0 && (
                                <span className="my-trades-position-type-badge short">
                                  <TrendingDown size={12} color="#ffffff" />
                                  SHORT
                                </span>
                              )}
                              {/* Long Position Type Badge - shown for positive quantity positions */}
                              {(selectedTrade as Position).quantity > 0 && (
                                <span className="my-trades-position-type-badge long">
                                  <TrendingUp size={12} color="#ffffff" />
                                  LONG
                                </span>
                              )}
                            </div>
                            <span className={`my-trades-position-description ${isDarkMode ? 'dark' : ''}`}>
                              {selectedTrade.description}
                            </span>
                            <span className={`my-trades-position-account ${isDarkMode ? 'dark' : ''}`}>
                              {selectedTrade.accountName}
                            </span>
                          </div>
                        </div>
                        <div className="my-trades-price-container">
                          <div className="my-trades-live-price-row">
                            <span className={`my-trades-position-price ${isDarkMode ? 'dark' : ''}`}>
                              {formatCurrency((selectedTrade as Position).currentPrice)}
                            </span>
                            <div className="my-trades-live-indicator">
                              <div className="my-trades-live-dot" />
                              <span className="my-trades-live-text">LIVE</span>
                            </div>
                          </div>
                          <span className={`my-trades-profit-loss ${(selectedTrade as Position).profitLoss >= 0 ? 'positive' : 'negative'}`}>
                            {(selectedTrade as Position).profitLoss >= 0 ? '+' : ''}
                            {formatCurrency((selectedTrade as Position).profitLoss)}
                            ({formatPercent((selectedTrade as Position).profitLossPercent)})
                          </span>
                          <span className={`my-trades-last-update ${isDarkMode ? 'dark' : ''}`}>
                            Updated: {lastPriceUpdate.toLocaleTimeString()}
                          </span>
                        </div>
                      </div>

                      <div className={`my-trades-stats ${isDarkMode ? 'dark' : ''}`}>
                        <div className="my-trades-stat-item">
                          <span className={`my-trades-stat-label ${isDarkMode ? 'dark' : ''}`}>Quantity</span>
                          <span className={`my-trades-stat-value ${isDarkMode ? 'dark' : ''}`}>
                            {formatNumber((selectedTrade as Position).quantity)}
                          </span>
                        </div>
                        <div className="my-trades-stat-item">
                          <span className={`my-trades-stat-label ${isDarkMode ? 'dark' : ''}`}>Avg Cost</span>
                          <span className={`my-trades-stat-value ${isDarkMode ? 'dark' : ''}`}>
                            {formatCurrency((selectedTrade as Position).averagePurchasePrice)}
                          </span>
                        </div>
                        <div className="my-trades-stat-item">
                          <span className={`my-trades-stat-label ${isDarkMode ? 'dark' : ''}`}>Total Value</span>
                          <span className={`my-trades-stat-value ${isDarkMode ? 'dark' : ''}`}>
                            {formatCurrency((selectedTrade as Position).totalValue)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Pending Order Detail View
                  <div className={`my-trades-detail-card ${isDarkMode ? 'dark' : ''}`}>
                    <div className="my-trades-pending-header">
                      <div className="my-trades-pending-header-left">
                        <BrokerageLogo
                          institution={selectedTrade.institution}
                          accountName={selectedTrade.accountName}
                          logoUrl={selectedTrade.logoUrl}
                          size={40}
                          isDarkMode={isDarkMode}
                        />
                        <span className={`my-trades-action-badge ${(selectedTrade as PendingOrder).action === 'BUY' ? 'buy' : 'sell'}`}>
                          {(selectedTrade as PendingOrder).action}
                        </span>
                        <div className="my-trades-pending-info">
                          <span className={`my-trades-pending-symbol ${isDarkMode ? 'dark' : ''}`}>
                            {selectedTrade.symbol}
                          </span>
                          <span className={`my-trades-pending-description ${isDarkMode ? 'dark' : ''}`}>
                            {selectedTrade.description}
                          </span>
                        </div>
                      </div>
                      <div className="my-trades-status-badge pending">
                        <Clock size={12} color="#f59e0b" />
                        <span className="my-trades-status-badge-text">{(selectedTrade as PendingOrder).status}</span>
                      </div>
                    </div>

                    <div className="my-trades-pending-stats">
                      <div className="my-trades-pending-stat">
                        <span className={`my-trades-stat-label ${isDarkMode ? 'dark' : ''}`}>Quantity</span>
                        <span className={`my-trades-stat-value ${isDarkMode ? 'dark' : ''}`}>
                          {(selectedTrade as PendingOrder).quantity}
                        </span>
                      </div>
                      <div className="my-trades-pending-stat">
                        <span className={`my-trades-stat-label ${isDarkMode ? 'dark' : ''}`}>Order Type</span>
                        <span className={`my-trades-stat-value ${isDarkMode ? 'dark' : ''}`}>
                          {(selectedTrade as PendingOrder).orderType}
                        </span>
                      </div>
                      {(selectedTrade as PendingOrder).limitPrice && (
                        <div className="my-trades-pending-stat">
                          <span className={`my-trades-stat-label ${isDarkMode ? 'dark' : ''}`}>Limit Price</span>
                          <span className={`my-trades-stat-value ${isDarkMode ? 'dark' : ''}`}>
                            {formatCurrency((selectedTrade as PendingOrder).limitPrice!)}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className={`my-trades-pending-footer ${isDarkMode ? 'dark' : ''}`}>
                      <div className="my-trades-pending-row">
                        <span className={`my-trades-pending-label ${isDarkMode ? 'dark' : ''}`}>
                          Account
                        </span>
                        <span className={`my-trades-pending-value ${isDarkMode ? 'dark' : ''}`}>
                          {selectedTrade.accountName}
                        </span>
                      </div>
                      <div className="my-trades-pending-row">
                        <span className={`my-trades-pending-label ${isDarkMode ? 'dark' : ''}`}>
                          Time Placed
                        </span>
                        <span className={`my-trades-pending-value ${isDarkMode ? 'dark' : ''}`}>
                          {new Date((selectedTrade as PendingOrder).timePlaced).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Metamorphosis Panel - Inline at bottom of page */}
        {showMetamorphosis && (
          <MetamorphosisPanel
            onClose={() => setShowMetamorphosis(false)}
            isDarkMode={isDarkMode}
          />
        )}
      </div>
    </div>
  );
};

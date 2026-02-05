/**
 * TradesDataService - Background data loading and caching for My Trades screen
 *
 * This singleton service:
 * - Fetches pre-cached data from server (trades-cache-worker refreshes every 60s)
 * - Falls back to direct API calls if server cache is unavailable
 * - Provides instant access to cached data
 * - Supports subscribers for real-time updates
 */

import { snaptradeConnectionService, ConnectedAccount } from './snaptradeConnectionService';
import { snaptradeAccountService } from './snaptradeAccountService';
import { ocoTradeService, OCOTrade } from './ocoTradeService';
import { supabase } from './authService';
import { API_ENDPOINTS, buildUrl } from '../config/api';
import { binancePriceService } from './binancePriceService';

// Cache TTL for brokerage logos (24 hours in milliseconds)
const LOGO_CACHE_TTL = 24 * 60 * 60 * 1000;
const LOGO_CACHE_KEY = 'brokerage_logos_cache';

// Data types for cached trades
export interface Position {
  symbol: string;
  description: string;
  quantity: number;
  averagePurchasePrice: number;
  currentPrice: number;
  totalValue: number;
  profitLoss: number;
  profitLossPercent: number;
  assetType: string;
  accountName: string;
  accountId: string;
  institution?: string;
  logoUrl?: string;
  // For options: the underlying stock symbol (e.g., "SPY" for SPY options)
  underlyingSymbol?: string;
}

export interface PendingOrder {
  id: string;
  symbol: string;
  description: string;
  action: string;
  quantity: number;
  orderType: string;
  status: string;
  timePlaced: string;
  accountName: string;
  accountId: string;
  limitPrice?: number;
  stopPrice?: number;
  institution?: string;
  logoUrl?: string;
  assetType: string;
  // For options: the underlying stock symbol (e.g., "SPY" for SPY options)
  underlyingSymbol?: string;
}

// Cached data structure
export interface TradesData {
  accounts: ConnectedAccount[];
  positions: Position[];
  pendingOrders: PendingOrder[];
  ocoTradesMap: Record<string, OCOTrade[]>;
  brokerageLogos: Record<string, string>;
  lastUpdated: Date | null;
  lastFullRefreshAt: Date | null; // Timestamp of last full cache refresh from server
  isLoading: boolean;
  error: string | null;
}

// Sync result types for cache synchronization
export type SyncType = 'NONE' | 'FULL' | 'PRICES_ONLY';

export interface SyncResult {
  success: boolean;
  synced: boolean;
  syncType: SyncType;
  data: any | null;
}

// Subscriber callback type
type TradesDataSubscriber = (data: TradesData) => void;

/**
 * Determine asset type from SnapTrade's SecurityType field
 * Uses the type property from UniversalSymbol for accurate classification
 *
 * SnapTrade SecurityType codes (from API docs):
 * - et: ETF
 * - crypto: Cryptocurrency
 * - cs: Common Stock
 * - ps: Preferred Stock
 * - bnd: Bond
 * - oef: Open Ended Fund
 * - cef: Closed End Fund
 * - ad: ADR
 * - wt: Warrant
 * - rt: Right
 * - ut: Unit
 * - pm: Precious Metals
 * - struct: Structured Product
 * - wi: When Issued
 */
function determineAssetType(symbolData: any): string {
  if (!symbolData) return 'Stocks';

  // Extract type - can be a string or an object with code/id/description
  const typeValue = symbolData.type;
  if (!typeValue) return 'Stocks';

  // Handle object type (SecurityType with code, id, or description)
  const typeCode = typeof typeValue === 'string'
    ? typeValue.toUpperCase()
    : (typeValue.code || '').toString().toUpperCase();

  const typeDescription = typeof typeValue === 'object' && typeValue.description
    ? typeValue.description.toUpperCase()
    : '';

  // Map SnapTrade SecurityType codes to filter categories
  // Check code first (more reliable), then description as fallback

  // Crypto detection: code 'CRYPTO' or description contains 'CRYPTO'
  if (typeCode === 'CRYPTO' || typeCode.includes('CRYPTO') || typeDescription.includes('CRYPTO')) {
    return 'Crypto';
  }

  // ETF detection: code 'ET' or description contains 'ETF' or 'EXCHANGE TRADED'
  if (typeCode === 'ET' || typeCode === 'ETF' || typeDescription.includes('ETF') || typeDescription.includes('EXCHANGE TRADED')) {
    return 'ETFs';
  }

  // Options detection: code contains 'OPTION' or description contains 'OPTION'
  if (typeCode.includes('OPTION') || typeDescription.includes('OPTION')) {
    return 'Options';
  }

  // Default: Common Stock (cs), Preferred Stock (ps), ADR (ad), etc. -> Stocks
  return 'Stocks';
}

/**
 * TradesDataService singleton class
 * Manages background loading and caching of trades data
 */
class TradesDataService {
  private static instance: TradesDataService;

  // Cached data
  private data: TradesData = {
    accounts: [],
    positions: [],
    pendingOrders: [],
    ocoTradesMap: {},
    brokerageLogos: {},
    lastUpdated: null,
    lastFullRefreshAt: null,
    isLoading: false,
    error: null,
  };

  // Subscribers for data updates
  private subscribers: Set<TradesDataSubscriber> = new Set();

  // Loading state tracking
  private loadPromise: Promise<void> | null = null;
  private isInitialized = false;

  // Supabase Realtime subscription for instant cache updates
  private realtimeChannel: ReturnType<typeof supabase.channel> | null = null;
  private currentUserId: string | null = null;

  // OCO polling interval (10 seconds) - backup for when Realtime doesn't work
  private ocoPollingInterval: ReturnType<typeof setInterval> | null = null;
  private readonly OCO_POLL_INTERVAL_MS = 10000;

  // Guest mode flag - when true, returns demo data instead of real API calls
  private isGuestMode = false;
  private guestSessionToken: string | null = null;

  private constructor() {
    // Load cached logos from localStorage on initialization
    this.loadCachedLogos();
  }

  /**
   * Enable guest mode with demo data
   * When enabled, all data fetches return predefined demo positions
   */
  setGuestMode(enabled: boolean, sessionToken?: string): void {
    this.isGuestMode = enabled;
    this.guestSessionToken = sessionToken || null;
    console.log('[TradesDataService] Guest mode:', enabled ? 'ENABLED' : 'DISABLED');

    if (enabled) {
      // Reset data state for guest mode
      this.data = {
        accounts: [],
        positions: [],
        pendingOrders: [],
        ocoTradesMap: {},
        brokerageLogos: {},
        lastUpdated: null,
        lastFullRefreshAt: null,
        isLoading: false,
        error: null,
      };
      this.isInitialized = false;
      this.loadPromise = null;
    }
  }

  /**
   * Check if currently in guest mode
   */
  getIsGuestMode(): boolean {
    return this.isGuestMode;
  }

  /**
   * Get singleton instance
   */
  static getInstance(): TradesDataService {
    if (!TradesDataService.instance) {
      TradesDataService.instance = new TradesDataService();
    }
    return TradesDataService.instance;
  }

  /**
   * Subscribe to data updates
   * Returns unsubscribe function
   */
  subscribe(callback: TradesDataSubscriber): () => void {
    this.subscribers.add(callback);
    // Immediately notify with current data
    callback(this.data);
    return () => this.subscribers.delete(callback);
  }

  /**
   * Notify all subscribers of data changes
   */
  private notifySubscribers(): void {
    this.subscribers.forEach(callback => callback(this.data));
  }

  /**
   * Get current cached data (synchronous)
   */
  getData(): TradesData {
    return this.data;
  }

  /**
   * Check if data is loaded and available
   */
  isDataReady(): boolean {
    return this.isInitialized && !this.data.isLoading && this.data.lastUpdated !== null;
  }

  /**
   * Load cached logos from localStorage
   */
  private loadCachedLogos(): void {
    try {
      const cached = localStorage.getItem(LOGO_CACHE_KEY);
      if (cached) {
        const { logos, timestamp } = JSON.parse(cached);
        // Check if cache is still valid (within TTL)
        if (Date.now() - timestamp < LOGO_CACHE_TTL) {
          this.data.brokerageLogos = logos;
          console.log('[TradesDataService] Loaded cached logos:', Object.keys(logos).length);
        }
      }
    } catch (error) {
      console.error('[TradesDataService] Error loading cached logos:', error);
    }
  }

  /**
   * Save logos to localStorage cache
   */
  private saveCachedLogos(logos: Record<string, string>): void {
    try {
      localStorage.setItem(LOGO_CACHE_KEY, JSON.stringify({
        logos,
        timestamp: Date.now(),
      }));
      console.log('[TradesDataService] Saved logos to cache:', Object.keys(logos).length);
    } catch (error) {
      console.error('[TradesDataService] Error saving logos to cache:', error);
    }
  }

  /**
   * Load brokerage logos (uses cache or fetches fresh)
   */
  private async loadBrokerageLogos(): Promise<Record<string, string>> {
    // If we have cached logos, use them
    if (Object.keys(this.data.brokerageLogos).length > 0) {
      return this.data.brokerageLogos;
    }

    try {
      const result = await snaptradeConnectionService.listBrokerages();
      if (result.success && result.brokerages) {
        const logos: Record<string, string> = {};
        result.brokerages.forEach((brokerage: any) => {
          const slug = brokerage.slug || brokerage.name?.toUpperCase().replace(/\s+/g, '-');
          if (slug) {
            logos[slug] = brokerage.aws_s3_square_logo_url || brokerage.aws_s3_logo_url;
          }
          if (brokerage.name) {
            logos[brokerage.name.toUpperCase()] = brokerage.aws_s3_square_logo_url || brokerage.aws_s3_logo_url;
          }
        });
        this.data.brokerageLogos = logos;
        this.saveCachedLogos(logos);
        return logos;
      }
    } catch (error) {
      console.error('[TradesDataService] Failed to load brokerage logos:', error);
    }
    return {};
  }

  /**
   * Load all account data in parallel (positions, options, orders)
   */
  private async loadAccountData(
    account: ConnectedAccount & { logoUrl?: string },
    logos: Record<string, string>
  ): Promise<{ positions: Position[]; pendingOrders: PendingOrder[] }> {
    const positions: Position[] = [];
    const pendingOrders: PendingOrder[] = [];

    try {
      // Load positions, options, and orders in parallel for this account
      const [positionsResult, optionsResult, ordersResult] = await Promise.all([
        snaptradeAccountService.getAccountPositions(account.id),
        snaptradeAccountService.getOptionHoldings(account.id),
        snaptradeAccountService.getAllOrders(account.id, 'all', 30),
      ]);

      // Process regular positions
      if (positionsResult.success && positionsResult.data) {
        positionsResult.data.forEach((pos: any) => {
          const quantity = parseFloat(pos.units || pos.quantity || '0');
          const priceFromApi = parseFloat(pos.price || '0');
          const avgPurchasePriceFromApi = parseFloat(pos.average_purchase_price || '0');
          const marketValueFromApi = parseFloat(pos.market_value || '0');
          const openPnlFromApi = parseFloat(pos.open_pnl || '0');

          // Determine if this is a short position (negative quantity)
          const isShort = quantity < 0;
          const absQuantity = Math.abs(quantity);

          // Calculate current price - handle both long and short positions
          // For shorts, marketValue may be negative so we use absolute values
          const currentPrice = priceFromApi > 0
            ? priceFromApi
            : (absQuantity > 0 && marketValueFromApi !== 0 ? Math.abs(marketValueFromApi) / absQuantity : 0);

          // Calculate total value - for shorts this represents what you owe (negative)
          // but for display we often want the absolute market value
          const totalValue = marketValueFromApi !== 0
            ? marketValueFromApi
            : currentPrice * quantity;

          let profitLoss: number;
          let profitLossPercent: number;

          if (avgPurchasePriceFromApi > 0) {
            // For shorts: costBasis is negative (avgPrice * negative qty)
            // totalValue is also negative for shorts
            // profitLoss = totalValue - costBasis works correctly:
            //   SHORT profit when price drops: -900 - (-1000) = +100
            //   SHORT loss when price rises: -1100 - (-1000) = -100
            const costBasis = avgPurchasePriceFromApi * quantity;
            profitLoss = totalValue - costBasis;
            // Use absolute value of costBasis for percentage calculation
            const absCostBasis = Math.abs(costBasis);
            profitLossPercent = absCostBasis > 0 ? (profitLoss / absCostBasis) * 100 : 0;
          } else if (openPnlFromApi !== 0) {
            profitLoss = openPnlFromApi;
            const absTotalValue = Math.abs(totalValue);
            profitLossPercent = absTotalValue > 0 ? (profitLoss / (absTotalValue - Math.abs(profitLoss))) * 100 : 0;
          } else {
            profitLoss = 0;
            profitLossPercent = 0;
          }

          positions.push({
            symbol: pos.symbol?.symbol?.symbol || pos.symbol?.symbol || 'N/A',
            description: pos.symbol?.symbol?.description || pos.symbol?.description || '',
            quantity,
            // Average purchase price should always be positive (price per share when position was opened)
            averagePurchasePrice: avgPurchasePriceFromApi > 0 ? avgPurchasePriceFromApi : (absQuantity > 0 ? Math.abs(totalValue) / absQuantity : 0),
            currentPrice,
            totalValue,
            profitLoss,
            profitLossPercent,
            assetType: determineAssetType(pos.symbol?.symbol),
            accountName: account.name || account.number || 'Unknown Account',
            accountId: account.id,
            institution: account.institution,
            logoUrl: account.logoUrl,
          });
        });
      }

      // Process option positions
      // NOTE: SnapTrade API returns:
      //   - price: per SHARE (e.g., $4.30)
      //   - average_purchase_price: per CONTRACT (e.g., $580 = $5.80 × 100 shares)
      // We need to normalize both to per-contract values (multiply price by 100)
      if (optionsResult.success && optionsResult.data && Array.isArray(optionsResult.data)) {
        optionsResult.data.forEach((opt: any) => {
          const contracts = parseFloat(opt.units || '0');
          // Check if it's a mini option (10 shares) or standard (100 shares)
          const multiplier = opt.symbol?.option_symbol?.is_mini_option ? 10 : 100;
          // price is per share, convert to per contract
          const pricePerShare = parseFloat(opt.price || '0');
          const pricePerContract = pricePerShare * multiplier;
          // average_purchase_price is already per contract from SnapTrade
          const avgCostPerContract = parseFloat(opt.average_purchase_price || '0');
          const totalValue = pricePerContract * Math.abs(contracts);
          const costBasis = avgCostPerContract * Math.abs(contracts);
          const profitLoss = costBasis > 0 ? totalValue - costBasis : 0;
          const profitLossPercent = costBasis > 0 ? (profitLoss / costBasis) * 100 : 0;

          // option_symbol is an object with 'ticker' property (OCC format)
          // Structure: opt.symbol.option_symbol.ticker = "AAPL  261218C00240000"
          const optionSymbol = opt.symbol?.option_symbol;
          const symbolTicker = typeof optionSymbol === 'string'
            ? optionSymbol
            : optionSymbol?.ticker || opt.symbol?.symbol?.symbol || 'N/A';

          // Extract underlying symbol for chart display (e.g., "SPY" from "SPY   251204C00684000")
          // First try from the API response, then parse from OCC symbol
          let underlyingSymbol = optionSymbol?.underlying_symbol?.symbol;
          if (!underlyingSymbol && typeof symbolTicker === 'string') {
            // Parse from OCC format: first chars before space or digits
            const match = symbolTicker.match(/^([A-Z]+)/);
            underlyingSymbol = match ? match[1] : undefined;
          }

          positions.push({
            symbol: symbolTicker,
            description: opt.symbol?.option_symbol?.underlying_symbol?.description || opt.symbol?.description || 'Option Contract',
            quantity: contracts,
            averagePurchasePrice: avgCostPerContract,
            currentPrice: pricePerContract,
            totalValue,
            profitLoss,
            profitLossPercent,
            assetType: 'Options',
            accountName: account.name || account.number || 'Unknown Account',
            accountId: account.id,
            institution: account.institution,
            logoUrl: account.logoUrl,
            underlyingSymbol,
          });
        });
      }

      // Process pending orders (filter for pending status)
      if (ordersResult.success && ordersResult.data && Array.isArray(ordersResult.data)) {
        ordersResult.data
          .filter((order: any) => {
            const status = order.status?.toUpperCase();
            const isFilled = order.filled_quantity && parseFloat(order.filled_quantity) > 0;
            const isPending = ['PENDING', 'OPEN', 'NEW', 'SUBMITTED', 'ACCEPTED'].includes(status);
            return isPending && !isFilled;
          })
          .forEach((order: any) => {
            pendingOrders.push({
              id: order.brokerage_order_id || order.id,
              symbol: order.universal_symbol?.symbol || 'N/A',
              description: order.universal_symbol?.description || '',
              action: order.action || 'N/A',
              quantity: parseFloat(order.total_quantity || order.quantity || '0'),
              orderType: order.order_type || 'MARKET',
              status: order.status,
              timePlaced: order.time_placed || order.created_at || '',
              accountName: account.name || account.number || 'Unknown Account',
              accountId: account.id,
              limitPrice: order.limit_price ? parseFloat(order.limit_price) : undefined,
              stopPrice: order.stop_price ? parseFloat(order.stop_price) : undefined,
              institution: account.institution,
              logoUrl: account.logoUrl,
              assetType: determineAssetType(order.universal_symbol),
            });
          });
      }
    } catch (error) {
      console.error(`[TradesDataService] Error loading data for account ${account.id}:`, error);
    }

    return { positions, pendingOrders };
  }

  /**
   * Load OCO trades for all positions in parallel
   */
  private async loadAllOCOTrades(positions: Position[]): Promise<Record<string, OCOTrade[]>> {
    const ocoMap: Record<string, OCOTrade[]> = {};

    // Get unique symbol+accountId pairs
    const pairs = positions.map(p => ({ symbol: p.symbol, accountId: p.accountId }));
    const uniquePairs = pairs.filter((p, i) =>
      pairs.findIndex(x => x.symbol === p.symbol && x.accountId === p.accountId) === i
    );

    // Load all OCO trades concurrently
    const results = await Promise.all(
      uniquePairs.map(async ({ symbol, accountId }) => {
        try {
          const ocoData = await ocoTradeService.getActiveOCOTradesForSymbol(symbol, accountId);
          return { symbol, ocoData };
        } catch (error) {
          console.error(`[TradesDataService] Error loading OCO trades for ${symbol}:`, error);
          return { symbol, ocoData: [] };
        }
      })
    );

    // Build map from results
    results.forEach(({ symbol, ocoData }) => {
      ocoMap[symbol] = ocoData;
    });

    console.log('[TradesDataService] OCO trades loaded:', {
      symbols: Object.keys(ocoMap).length,
      total: Object.values(ocoMap).reduce((sum, trades) => sum + trades.length, 0),
    });

    return ocoMap;
  }

  /**
   * Start background loading of all trades data
   * This is the main entry point - call on app startup
   * In guest mode, loads demo data from server instead of real API calls
   */
  async startBackgroundLoading(): Promise<void> {
    // Avoid multiple simultaneous loads
    if (this.loadPromise) {
      return this.loadPromise;
    }

    // Guest mode: load demo data from server
    if (this.isGuestMode) {
      console.log('[TradesDataService] Guest mode - loading demo data...');
      this.loadPromise = this.loadGuestDemoData();
      try {
        await this.loadPromise;
        console.log('[TradesDataService] Guest demo data loaded');
      } finally {
        this.loadPromise = null;
      }
      return;
    }

    // If data was loaded recently (within 30 seconds), don't reload
    // This prevents unnecessary reloads on macOS fullscreen transitions
    if (this.data.lastUpdated) {
      const timeSinceLastUpdate = Date.now() - this.data.lastUpdated.getTime();
      if (timeSinceLastUpdate < 30000 && this.data.positions.length > 0) {
        console.log('[TradesDataService] Skipping reload - data is fresh (loaded', Math.round(timeSinceLastUpdate / 1000), 'seconds ago)');
        return;
      }
    }

    console.log('[TradesDataService] Starting background loading...');
    const startTime = Date.now();

    this.data.isLoading = true;
    this.data.error = null;
    this.notifySubscribers();

    this.loadPromise = this.loadAllData();

    try {
      await this.loadPromise;
      console.log(`[TradesDataService] Background loading complete in ${Date.now() - startTime}ms`);
    } catch (error: any) {
      console.error('[TradesDataService] Background loading failed:', error);
      this.data.error = error.message || 'Failed to load trades data';
    } finally {
      this.data.isLoading = false;
      this.isInitialized = true;
      this.loadPromise = null;
      this.notifySubscribers();
    }
  }

  /**
   * Load demo data for guest mode from server
   * Fetches predefined demo positions from the guest trades endpoint
   */
  private async loadGuestDemoData(): Promise<void> {
    this.data.isLoading = true;
    this.data.error = null;
    this.notifySubscribers();

    try {
      const guestToken = this.guestSessionToken || localStorage.getItem('guest_session_token');
      if (!guestToken) {
        throw new Error('No guest session token available');
      }

      const response = await fetch(buildUrl(API_ENDPOINTS.GUEST_TRADES), {
        method: 'GET',
        headers: {
          'X-Guest-Token': guestToken,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch guest demo data: ${response.status}`);
      }

      const result = await response.json();

      if (!result.success || !result.data) {
        throw new Error('Invalid guest demo data response');
      }

      // Map demo data to our data structure
      this.data.accounts = result.data.accounts || [];
      this.data.positions = result.data.positions || [];
      this.data.pendingOrders = result.data.pendingOrders || [];
      this.data.ocoTradesMap = {};
      this.data.brokerageLogos = {};
      this.data.lastUpdated = new Date();
      this.data.lastFullRefreshAt = new Date();

      console.log('[TradesDataService] Guest demo data loaded:', {
        accounts: this.data.accounts.length,
        positions: this.data.positions.length,
        pendingOrders: this.data.pendingOrders.length,
      });

      // Start live crypto price streaming (Binance WebSocket - FREE)
      this.startCryptoPriceStreaming();

    } catch (error: any) {
      console.error('[TradesDataService] Failed to load guest demo data:', error);
      this.data.error = error.message || 'Failed to load demo data';
    } finally {
      this.data.isLoading = false;
      this.isInitialized = true;
      this.notifySubscribers();
    }
  }

  /**
   * Try to load data from server cache first (instant)
   * Returns true if successful, false if cache unavailable or stale
   */
  private async tryLoadFromServerCache(): Promise<boolean> {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        console.log('[TradesDataService] No session, cannot fetch from server cache');
        return false;
      }

      const response = await fetch(buildUrl(API_ENDPOINTS.TRADES_CACHE), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.log('[TradesDataService] Server cache request failed:', response.status);
        return false;
      }

      const result = await response.json();

      if (!result.success || !result.data) {
        console.log('[TradesDataService] No cached data available');
        return false;
      }

      // Check if data is stale (older than 2 minutes)
      const lastUpdated = new Date(result.data.lastUpdatedAt);
      const ageMs = Date.now() - lastUpdated.getTime();
      if (ageMs > 2 * 60 * 1000) {
        console.log('[TradesDataService] Server cache is stale:', Math.round(ageMs / 1000), 'seconds old');
        return false;
      }

      // Use cached data
      this.data.accounts = result.data.accounts || [];
      this.data.positions = result.data.positions || [];
      this.data.pendingOrders = result.data.pendingOrders || [];
      this.data.ocoTradesMap = result.data.ocoTradesMap || {};
      this.data.brokerageLogos = result.data.brokerageLogos || {};
      this.data.lastUpdated = lastUpdated;
      this.data.lastFullRefreshAt = result.data.lastFullRefreshAt
        ? new Date(result.data.lastFullRefreshAt)
        : null;

      // Save logos to local cache for future use
      if (Object.keys(this.data.brokerageLogos).length > 0) {
        this.saveCachedLogos(this.data.brokerageLogos);
      }

      console.log('[TradesDataService] Loaded from server cache:', {
        accounts: this.data.accounts.length,
        positions: this.data.positions.length,
        pendingOrders: this.data.pendingOrders.length,
        ocoSymbols: Object.keys(this.data.ocoTradesMap).length,
        cacheAge: Math.round(ageMs / 1000) + 's',
      });

      // Start live crypto price streaming (Binance WebSocket - FREE)
      this.startCryptoPriceStreaming();

      return true;
    } catch (error) {
      console.error('[TradesDataService] Error fetching from server cache:', error);
      return false;
    }
  }

  /**
   * Load all data - tries server cache first, falls back to direct API calls
   */
  private async loadAllData(): Promise<void> {
    // Try server cache first (instant loading)
    const cacheLoaded = await this.tryLoadFromServerCache();
    if (cacheLoaded) {
      return;
    }

    console.log('[TradesDataService] Falling back to direct API calls...');

    // Fallback: Load directly from SnapTrade APIs
    // Phase 1: Load accounts and logos in parallel
    const [accountsResult, logos] = await Promise.all([
      snaptradeConnectionService.listAccounts(),
      this.loadBrokerageLogos(),
    ]);

    if (!accountsResult.success || !accountsResult.accounts) {
      throw new Error('Failed to load accounts');
    }

    // Map accounts with logo URLs
    const connectedAccounts = accountsResult.accounts.map((acc: any) => {
      const institution = acc.institution || acc.institution_name || '';
      const brokerSlug = institution.toUpperCase().replace(/\s+/g, '-');
      const logoUrl = logos[brokerSlug] || logos[institution.toUpperCase()];
      return {
        id: acc.id,
        number: acc.number || acc.account_number || '',
        name: acc.name || institution || 'Unknown Account',
        type: acc.type,
        institution,
        logoUrl,
        brokerage_authorization: acc.brokerage_authorization,
      };
    });

    this.data.accounts = connectedAccounts;

    // Phase 2: Load all account data in parallel (positions, options, orders for ALL accounts)
    const accountDataPromises = connectedAccounts.map(account =>
      this.loadAccountData(account, logos)
    );

    const accountDataResults = await Promise.all(accountDataPromises);

    // Merge all positions and pending orders
    const allPositions: Position[] = [];
    const allPendingOrders: PendingOrder[] = [];

    accountDataResults.forEach(({ positions, pendingOrders }) => {
      allPositions.push(...positions);
      allPendingOrders.push(...pendingOrders);
    });

    this.data.positions = allPositions;
    this.data.pendingOrders = allPendingOrders;

    // Phase 3: Load OCO trades in parallel (after positions are loaded)
    if (allPositions.length > 0) {
      this.data.ocoTradesMap = await this.loadAllOCOTrades(allPositions);
    }

    this.data.lastUpdated = new Date();
    console.log('[TradesDataService] Data loaded via direct API:', {
      accounts: connectedAccounts.length,
      positions: allPositions.length,
      pendingOrders: allPendingOrders.length,
      ocoSymbols: Object.keys(this.data.ocoTradesMap).length,
    });

    // Start live crypto price streaming (Binance WebSocket - FREE)
    this.startCryptoPriceStreaming();
  }

  /**
   * Force refresh all data
   */
  async refresh(): Promise<void> {
    console.log('[TradesDataService] Refreshing data...');
    this.loadPromise = null;
    await this.startBackgroundLoading();
  }

  /**
   * Update positions with new prices (for live price updates)
   */
  updatePositionPrices(updatedPositions: Position[]): void {
    this.data.positions = updatedPositions;
    this.data.lastUpdated = new Date();
    this.notifySubscribers();
  }

  /**
   * Update OCO trades map (when an OCO trade is added/removed)
   */
  updateOCOTrades(symbol: string, ocoTrades: OCOTrade[]): void {
    this.data.ocoTradesMap[symbol] = ocoTrades;
    this.notifySubscribers();
  }

  /**
   * Refresh OCO trades for a specific symbol
   * Called after an OCO trade is created to immediately update the UI
   */
  async refreshOCOTradesForSymbol(symbol: string, accountId: string): Promise<void> {
    try {
      console.log('[TradesDataService] Refreshing OCO trades for symbol:', symbol);
      const ocoTrades = await ocoTradeService.getActiveOCOTradesForSymbol(symbol, accountId);
      this.data.ocoTradesMap[symbol] = ocoTrades;
      this.notifySubscribers();
      console.log('[TradesDataService] OCO trades refreshed for symbol:', {
        symbol,
        count: ocoTrades.length,
      });
    } catch (error) {
      console.error('[TradesDataService] Failed to refresh OCO trades for symbol:', symbol, error);
    }
  }

  /**
   * Refresh all OCO trades after a trade execution
   * This reloads OCO trades for all current positions
   */
  async refreshAllOCOTrades(): Promise<void> {
    try {
      console.log('[TradesDataService] Refreshing all OCO trades...');
      const ocoMap = await this.loadAllOCOTrades(this.data.positions);
      this.data.ocoTradesMap = ocoMap;
      this.notifySubscribers();
      console.log('[TradesDataService] All OCO trades refreshed:', {
        symbols: Object.keys(ocoMap).length,
        total: Object.values(ocoMap).reduce((sum, trades) => sum + trades.length, 0),
      });
    } catch (error) {
      console.error('[TradesDataService] Failed to refresh all OCO trades:', error);
    }
  }

  /**
   * Update a single OCO trade in-place from Realtime payload
   * This is faster than refreshAllOCOTrades() which makes an API call
   * Used for live streaming of OCO updates (every poll cycle)
   */
  updateOCOTradeFromRealtime(ocoData: any): void {
    if (!ocoData?.id) return;

    // Find the OCO trade in the map by iterating through all symbols
    for (const symbol of Object.keys(this.data.ocoTradesMap)) {
      const trades = this.data.ocoTradesMap[symbol];
      const tradeIndex = trades.findIndex(t => t.id === ocoData.id);

      if (tradeIndex !== -1) {
        // Update the trade in-place with new data from Realtime payload
        this.data.ocoTradesMap[symbol][tradeIndex] = {
          ...this.data.ocoTradesMap[symbol][tradeIndex],
          stop_loss_price: ocoData.stop_loss_price,
          take_profit_price: ocoData.take_profit_price,
          status: ocoData.status,
          updated_at: ocoData.updated_at,
          last_poll_at: ocoData.last_poll_at,
          metadata: ocoData.metadata || this.data.ocoTradesMap[symbol][tradeIndex].metadata,
        };

        // Notify subscribers of the update
        this.notifySubscribers();
        return;
      }
    }

    // OCO trade not found in current map - might be for a different symbol format
    // Fall back to full refresh to ensure data consistency
    console.log('[TradesDataService] OCO trade not found in map, doing full refresh:', ocoData.id);
    this.refreshAllOCOTrades();
  }

  /**
   * Notify that a new trade was executed (with potential OCO)
   * This triggers a full data refresh to ensure My Trades screen shows latest data
   */
  async onTradeExecuted(): Promise<void> {
    console.log('[TradesDataService] Trade executed - triggering data refresh...');
    // Reset the lastUpdated to force a refresh even within 30 seconds
    this.data.lastUpdated = null;
    this.loadPromise = null;
    await this.startBackgroundLoading();
  }

  /**
   * Sync with server cache on screen entry
   *
   * Sends current client state to server which compares and returns
   * data only if client is out of sync. Minimizes data transfer.
   *
   * @returns SyncResult indicating if sync occurred and what type
   */
  async syncWithServer(): Promise<SyncResult> {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        console.log('[TradesDataService] No session, cannot sync with server');
        return { success: false, synced: false, syncType: 'NONE', data: null };
      }

      const syncPayload = {
        lastFullRefreshAt: this.data.lastFullRefreshAt?.toISOString() || null,
        lastUpdatedAt: this.data.lastUpdated?.toISOString() || null,
        positionCount: this.data.positions.length,
        pendingOrderCount: this.data.pendingOrders.length,
      };

      console.log('[TradesDataService] Syncing with server:', syncPayload);

      const response = await fetch(buildUrl(API_ENDPOINTS.TRADES_CACHE_SYNC), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(syncPayload),
      });

      if (!response.ok) {
        console.error('[TradesDataService] Sync request failed:', response.status);
        return { success: false, synced: false, syncType: 'NONE', data: null };
      }

      const result = await response.json();

      if (!result.success) {
        console.error('[TradesDataService] Sync failed:', result.error);
        return { success: false, synced: false, syncType: 'NONE', data: null };
      }

      // If synced, no action needed
      if (result.synced) {
        console.log('[TradesDataService] Already in sync with server');
        return { success: true, synced: true, syncType: 'NONE', data: null };
      }

      // Update local data from server response
      if (result.data) {
        this.updateFromServerData(result.data);
      }

      console.log('[TradesDataService] Synced with server:', {
        syncType: result.syncType,
        positionsCount: result.data?.positions?.length || 0,
      });

      return {
        success: true,
        synced: false,
        syncType: result.syncType as SyncType,
        data: result.data,
      };
    } catch (error) {
      console.error('[TradesDataService] Sync error:', error);
      return { success: false, synced: false, syncType: 'NONE', data: null };
    }
  }

  /**
   * Update local data from server cache response
   * Used by syncWithServer and can be used by Supabase Realtime subscription
   */
  updateFromServerData(serverData: any): void {
    if (!serverData) return;

    this.data.accounts = serverData.accounts || [];
    this.data.positions = serverData.positions || [];
    this.data.pendingOrders = serverData.pendingOrders || [];
    this.data.ocoTradesMap = serverData.ocoTradesMap || {};
    this.data.brokerageLogos = serverData.brokerageLogos || {};
    this.data.lastUpdated = serverData.lastUpdatedAt
      ? new Date(serverData.lastUpdatedAt)
      : new Date();
    this.data.lastFullRefreshAt = serverData.lastFullRefreshAt
      ? new Date(serverData.lastFullRefreshAt)
      : null;

    // Save logos to local cache
    if (Object.keys(this.data.brokerageLogos).length > 0) {
      this.saveCachedLogos(this.data.brokerageLogos);
    }

    this.notifySubscribers();

    console.log('[TradesDataService] Updated from server data:', {
      accounts: this.data.accounts.length,
      positions: this.data.positions.length,
      pendingOrders: this.data.pendingOrders.length,
      ocoSymbols: Object.keys(this.data.ocoTradesMap).length,
    });

    // Start live crypto price streaming (Binance WebSocket - FREE)
    this.startCryptoPriceStreaming();
  }

  /**
   * Initialize Supabase Realtime subscription for instant cache updates
   *
   * Subscribes to user_trades_cache table changes for the current user.
   * When cache is updated (after trade execution), UI updates instantly.
   *
   * @param userId - The authenticated user's ID
   */
  async initRealtimeSubscription(userId: string): Promise<void> {
    // Clean up existing subscription if user changed
    if (this.realtimeChannel && this.currentUserId !== userId) {
      await this.cleanupRealtimeSubscription();
    }

    // Skip if already subscribed for this user
    if (this.realtimeChannel && this.currentUserId === userId) {
      console.log('[TradesDataService] Realtime subscription already active for user');
      return;
    }

    this.currentUserId = userId;

    console.log('[TradesDataService] Initializing Supabase Realtime subscription for trades cache');

    // Create channel for real-time cache updates and OCO trade changes
    this.realtimeChannel = supabase
      .channel(`trades-cache-${userId}`)
      // Subscribe to user_trades_cache updates (positions, orders, etc.)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'user_trades_cache',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          console.log('[TradesDataService] Realtime cache update received:', {
            eventType: payload.eventType,
            timestamp: new Date().toISOString(),
          });

          // Extract the updated cache data from payload
          const newData = payload.new as any;
          if (newData) {
            // Transform database column names to camelCase for frontend
            this.updateFromServerData({
              accounts: newData.accounts || [],
              positions: newData.positions || [],
              pendingOrders: newData.pending_orders || [],
              ocoTradesMap: newData.oco_trades_map || {},
              brokerageLogos: newData.brokerage_logos || {},
              lastUpdatedAt: newData.last_updated_at,
              lastFullRefreshAt: newData.last_full_refresh_at,
            });
          }
        }
      )
      // Subscribe to ALL oco_trades events (INSERT, UPDATE, DELETE)
      // Using '*' event instead of separate handlers to ensure all events are received
      // Supabase Realtime can have issues with filtered UPDATE events
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'oco_trades',
        },
        (payload) => {
          const eventType = payload.eventType;
          const newData = payload.new as any;
          const oldData = payload.old as any;

          // Log all OCO events for debugging
          console.log('[TradesDataService] OCO Realtime event:', {
            eventType,
            id: newData?.id || oldData?.id,
            symbol: newData?.symbol || oldData?.symbol,
            user_id: newData?.user_id || oldData?.user_id,
            currentUserId: this.currentUserId,
            timestamp: new Date().toISOString(),
          });

          // Filter by user_id in callback (Supabase filter param has issues with UPDATE events)
          const userId = newData?.user_id || oldData?.user_id;
          if (userId !== this.currentUserId) {
            return; // Ignore events for other users
          }

          if (eventType === 'INSERT') {
            console.log('[TradesDataService] OCO INSERT - refreshing all OCO trades');
            this.refreshAllOCOTrades();
          } else if (eventType === 'UPDATE') {
            console.log('[TradesDataService] OCO UPDATE received:', {
              symbol: newData?.symbol,
              updated_at: newData?.updated_at,
            });
            // Update OCO trade directly from Realtime payload (fast, no API call)
            this.updateOCOTradeFromRealtime(newData);
          } else if (eventType === 'DELETE') {
            console.log('[TradesDataService] OCO DELETE - refreshing all OCO trades');
            this.refreshAllOCOTrades();
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('[TradesDataService] Supabase Realtime connected (trades cache + OCO trades)');
        } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR') {
          console.warn('[TradesDataService] Supabase Realtime disconnected:', status);
        }
      });

    // Start OCO polling interval (10 seconds) as reliable backup
    // Supabase Realtime can be unreliable for UPDATE events
    this.startOCOPolling();
  }

  /**
   * Start polling for OCO trades every 10 seconds
   * This is a reliable backup since Supabase Realtime UPDATE events can be unreliable
   */
  private startOCOPolling(): void {
    // Clear any existing interval
    if (this.ocoPollingInterval) {
      clearInterval(this.ocoPollingInterval);
    }

    console.log('[TradesDataService] Starting OCO polling interval (every 10 seconds)');

    this.ocoPollingInterval = setInterval(() => {
      console.log('[TradesDataService] OCO polling - refreshing OCO trades');
      this.refreshAllOCOTrades();
    }, this.OCO_POLL_INTERVAL_MS);
  }

  /**
   * Stop OCO polling interval
   */
  private stopOCOPolling(): void {
    if (this.ocoPollingInterval) {
      console.log('[TradesDataService] Stopping OCO polling interval');
      clearInterval(this.ocoPollingInterval);
      this.ocoPollingInterval = null;
    }
  }

  /**
   * Cleanup Supabase Realtime subscription and OCO polling
   * Call this when user logs out or component unmounts
   */
  async cleanupRealtimeSubscription(): Promise<void> {
    // Stop OCO polling
    this.stopOCOPolling();

    if (this.realtimeChannel) {
      console.log('[TradesDataService] Cleaning up Supabase Realtime subscription');
      await supabase.removeChannel(this.realtimeChannel);
      this.realtimeChannel = null;
      this.currentUserId = null;
    }
  }

  /**
   * Clear all cached data on sign out
   * Resets all data to initial state and cleans up subscriptions
   * Call this when user logs out to ensure no stale data remains
   */
  async clearCache(): Promise<void> {
    console.log('[TradesDataService] Clearing all cached data on sign out');

    // Cleanup realtime subscription first
    await this.cleanupRealtimeSubscription();

    // Stop crypto price streaming
    this.stopCryptoPriceStreaming();

    // Reset all data to initial state
    this.data = {
      accounts: [],
      positions: [],
      pendingOrders: [],
      ocoTradesMap: {},
      brokerageLogos: {},
      lastUpdated: null,
      lastFullRefreshAt: null,
      isLoading: false,
      error: null,
    };

    // Reset loading state
    this.loadPromise = null;
    this.isInitialized = false;

    // Reset guest mode flags
    this.isGuestMode = false;
    this.guestSessionToken = null;

    // Notify all subscribers that data has been cleared
    this.notifySubscribers();

    console.log('[TradesDataService] Cache cleared successfully');
  }

  // ============================================================================
  // LIVE CRYPTO PRICE STREAMING (Binance WebSocket - FREE, no API key needed)
  // ============================================================================

  private cryptoPriceUnsubscribe: (() => void) | null = null;

  /**
   * Start streaming live crypto prices from Binance
   * Updates position prices in real-time and recalculates P&L
   */
  startCryptoPriceStreaming(): void {
    // Get all crypto positions
    const cryptoPositions = this.data.positions.filter(
      p => p.assetType?.toLowerCase() === 'crypto'
    );

    if (cryptoPositions.length === 0) {
      console.log('[TradesDataService] No crypto positions - skipping price streaming');
      return;
    }

    // Get unique crypto symbols
    const cryptoSymbols = [...new Set(cryptoPositions.map(p => p.symbol))];
    console.log('[TradesDataService] Starting crypto price streaming for:', cryptoSymbols);

    // Subscribe to Binance price updates
    binancePriceService.subscribe(cryptoSymbols);

    // Register callback for price updates
    this.cryptoPriceUnsubscribe = binancePriceService.onPriceUpdate((symbol, price) => {
      this.updateCryptoPrice(symbol, price);
    });
  }

  /**
   * Update crypto position with live price from Binance
   */
  private updateCryptoPrice(symbol: string, livePrice: number): void {
    let updated = false;

    const updatedPositions = this.data.positions.map(position => {
      // Match crypto positions by symbol
      if (position.assetType?.toLowerCase() !== 'crypto') {
        return position;
      }

      // Check if symbol matches (handle different formats)
      const posSymbol = position.symbol.toUpperCase().replace('-', '');
      const updateSymbol = symbol.toUpperCase().replace('-', '');

      // Match BTC with BTC, BTCUSDT, BTC-USD, etc.
      if (posSymbol === updateSymbol ||
          posSymbol.startsWith(updateSymbol) ||
          updateSymbol.startsWith(posSymbol)) {

        // Calculate new values
        const quantity = position.quantity;
        const avgPrice = position.averagePurchasePrice;
        const newTotalValue = livePrice * quantity;
        const costBasis = avgPrice * quantity;
        const newProfitLoss = newTotalValue - costBasis;
        const newProfitLossPercent = costBasis > 0 ? (newProfitLoss / costBasis) * 100 : 0;

        updated = true;

        return {
          ...position,
          currentPrice: livePrice,
          totalValue: newTotalValue,
          profitLoss: newProfitLoss,
          profitLossPercent: newProfitLossPercent,
        };
      }

      return position;
    });

    if (updated) {
      this.data.positions = updatedPositions;
      console.log(`[TradesDataService] Updated crypto price for ${symbol}: $${livePrice.toFixed(2)}`);
      this.notifySubscribers();
    }
  }

  /**
   * Stop crypto price streaming
   */
  stopCryptoPriceStreaming(): void {
    if (this.cryptoPriceUnsubscribe) {
      this.cryptoPriceUnsubscribe();
      this.cryptoPriceUnsubscribe = null;
    }
    binancePriceService.disconnect();
    console.log('[TradesDataService] Stopped crypto price streaming');
  }
}

// Export singleton instance
export const tradesDataService = TradesDataService.getInstance();


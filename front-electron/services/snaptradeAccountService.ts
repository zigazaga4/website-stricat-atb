import { buildUrl, API_ENDPOINTS } from '../config/api';
import { supabase } from './authService';

/**
 * Get access token from current session
 */
async function getAccessToken(): Promise<string> {
  const { data: { session }, error } = await supabase.auth.getSession();

  if (error || !session) {
    throw new Error('No active session. Please sign in.');
  }

  return session.access_token;
}

/**
 * Generic API response interface
 */
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Service for fetching detailed SnapTrade account information
 * Provides methods to retrieve balances, positions, activities, performance, and options
 */
class SnapTradeAccountService {
  /**
   * Get detailed account information
   * @param accountId - Account ID
   * @returns Account details including name, number, institution, sync status
   */
  async getAccountDetails(accountId: string): Promise<ApiResponse<any>> {
    try {
      const token = await getAccessToken();

      const response = await fetch(buildUrl(API_ENDPOINTS.SNAPTRADE_ACCOUNT_DETAILS(accountId)), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to get account details:', error);
      return {
        success: false,
        error: error.message || 'Failed to get account details',
      };
    }
  }

  /**
   * Get account balance information
   * @param accountId - Account ID
   * @returns Balance information including cash, buying power, total value
   */
  async getAccountBalance(accountId: string): Promise<ApiResponse<any>> {
    try {
      const token = await getAccessToken();

      const response = await fetch(buildUrl(API_ENDPOINTS.SNAPTRADE_ACCOUNT_BALANCE(accountId)), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to get account balance:', error);
      return {
        success: false,
        error: error.message || 'Failed to get account balance',
      };
    }
  }

  /**
   * Get account positions (stocks, ETFs, crypto, mutual funds)
   * @param accountId - Account ID
   * @returns Array of positions with symbol, quantity, price, value, profit/loss
   */
  async getAccountPositions(accountId: string): Promise<ApiResponse<any[]>> {
    try {
      const token = await getAccessToken();

      const response = await fetch(buildUrl(API_ENDPOINTS.SNAPTRADE_ACCOUNT_POSITIONS(accountId)), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to get account positions:', error);
      return {
        success: false,
        error: error.message || 'Failed to get account positions',
      };
    }
  }

  /**
   * Get account activities/transactions
   * @param accountId - Account ID
   * @param startDate - Optional start date (YYYY-MM-DD)
   * @param endDate - Optional end date (YYYY-MM-DD)
   * @returns Array of activities/transactions
   */
  async getAccountActivities(
    accountId: string,
    startDate?: string,
    endDate?: string
  ): Promise<ApiResponse<any[]>> {
    try {
      const token = await getAccessToken();

      let url = buildUrl(API_ENDPOINTS.SNAPTRADE_ACCOUNT_ACTIVITIES(accountId));
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to get account activities:', error);
      return {
        success: false,
        error: error.message || 'Failed to get account activities',
      };
    }
  }

  /**
   * Get account performance/return rates
   * @param accountId - Account ID
   * @returns Return rates for different timeframes (ALL, 1Y, 6M, 3M, 1M)
   */
  async getAccountPerformance(accountId: string): Promise<ApiResponse<any>> {
    try {
      const token = await getAccessToken();

      const response = await fetch(buildUrl(API_ENDPOINTS.SNAPTRADE_ACCOUNT_PERFORMANCE(accountId)), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to get account performance:', error);
      return {
        success: false,
        error: error.message || 'Failed to get account performance',
      };
    }
  }

  /**
   * Get option holdings for an account
   * @param accountId - Account ID
   * @returns Array of option positions
   */
  async getOptionHoldings(accountId: string): Promise<ApiResponse<any[]>> {
    try {
      const token = await getAccessToken();

      const response = await fetch(buildUrl(API_ENDPOINTS.SNAPTRADE_ACCOUNT_OPTIONS(accountId)), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to get option holdings:', error);
      return {
        success: false,
        error: error.message || 'Failed to get option holdings',
      };
    }
  }

  /**
   * Get all account data in parallel for maximum efficiency
   * @param accountId - Account ID
   * @returns Object containing all account data
   */
  async getAllAccountData(accountId: string): Promise<{
    details?: any;
    balance?: any;
    positions?: any[];
    activities?: any[];
    performance?: any;
    options?: any[];
    errors: string[];
  }> {
    const results = await Promise.allSettled([
      this.getAccountDetails(accountId),
      this.getAccountBalance(accountId),
      this.getAccountPositions(accountId),
      this.getAccountActivities(accountId),
      this.getAccountPerformance(accountId),
      this.getOptionHoldings(accountId),
    ]);

    const errors: string[] = [];
    const data: any = {};

    if (results[0].status === 'fulfilled' && results[0].value.success) {
      data.details = results[0].value.data;
    } else {
      errors.push('Failed to load account details');
    }

    if (results[1].status === 'fulfilled' && results[1].value.success) {
      data.balance = results[1].value.data;
    } else {
      errors.push('Failed to load account balance');
    }

    if (results[2].status === 'fulfilled' && results[2].value.success) {
      data.positions = results[2].value.data;
    } else {
      errors.push('Failed to load account positions');
    }

    if (results[3].status === 'fulfilled' && results[3].value.success) {
      data.activities = results[3].value.data;
    }
    // Don't show error for activities - it's optional

    if (results[4].status === 'fulfilled' && results[4].value.success) {
      data.performance = results[4].value.data;
    }
    // Don't show error for performance - not all brokerages support it

    if (results[5].status === 'fulfilled' && results[5].value.success) {
      data.options = results[5].value.data;
    }
    // Don't show error for options - not all accounts have options

    return { ...data, errors };
  }

  /**
   * Get detailed holdings for an account
   * @param accountId - Account ID
   * @returns Detailed holdings data
   */
  async getAccountHoldings(accountId: string): Promise<ApiResponse<any[]>> {
    try {
      const token = await getAccessToken();

      const response = await fetch(buildUrl(API_ENDPOINTS.SNAPTRADE_ACCOUNT_HOLDINGS(accountId)), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to get account holdings:', error);
      return {
        success: false,
        error: error.message || 'Failed to get account holdings',
      };
    }
  }

  /**
   * Get recent orders (last 24 hours, real-time)
   * @param accountId - Account ID
   * @param onlyExecuted - Only return executed orders
   * @returns Recent orders data
   */
  async getRecentOrders(accountId: string, onlyExecuted: boolean = false): Promise<ApiResponse<any[]>> {
    try {
      const token = await getAccessToken();

      const url = `${buildUrl(API_ENDPOINTS.SNAPTRADE_ACCOUNT_RECENT_ORDERS(accountId))}?onlyExecuted=${onlyExecuted}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to get recent orders:', error);
      return {
        success: false,
        error: error.message || 'Failed to get recent orders',
      };
    }
  }

  /**
   * Get all orders (up to 30 days, cached)
   * @param accountId - Account ID
   * @param state - Filter by order state (all, open, executed)
   * @param days - Number of days to look back
   * @returns Orders data
   */
  async getAllOrders(accountId: string, state?: 'all' | 'open' | 'executed', days?: number): Promise<ApiResponse<any[]>> {
    try {
      const token = await getAccessToken();

      let url = buildUrl(API_ENDPOINTS.SNAPTRADE_ACCOUNT_ORDERS(accountId));
      const params = new URLSearchParams();
      if (state) params.append('state', state);
      if (days) params.append('days', days.toString());
      if (params.toString()) url += `?${params.toString()}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to get orders:', error);
      return {
        success: false,
        error: error.message || 'Failed to get orders',
      };
    }
  }

  /**
   * @deprecated SnapTrade quotes endpoint removed due to API restrictions.
   * Use Polygon.io for stocks/ETFs, Binance for crypto prices instead.
   */
  async getQuotes(_accountId: string, _symbols: string, _useTicker: boolean = true): Promise<ApiResponse<any>> {
    console.warn('getQuotes is deprecated - SnapTrade quotes endpoint was removed');
    return {
      success: false,
      error: 'SnapTrade quotes endpoint removed. Use alternative price APIs.',
    };
  }

  /**
   * Cancel an existing order
   * @param accountId - Account ID
   * @param brokerageOrderId - Brokerage order ID to cancel
   * @returns Cancellation result
   */
  async cancelOrder(accountId: string, brokerageOrderId: string): Promise<ApiResponse<any>> {
    try {
      const token = await getAccessToken();

      const response = await fetch(buildUrl(API_ENDPOINTS.SNAPTRADE_CANCEL_ORDER(accountId)), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ brokerageOrderId }),
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to cancel order:', error);
      return {
        success: false,
        error: error.message || 'Failed to cancel order',
      };
    }
  }

  /**
   * Modify/Replace an existing order
   * @param accountId - Account ID
   * @param params - Order modification parameters
   * @returns Modified order result
   */
  async modifyOrder(accountId: string, params: {
    brokerageOrderId: string;
    action?: string;
    orderType?: string;
    timeInForce?: string;
    price?: number;
    symbol?: string;
    stop?: number;
    units?: number;
  }): Promise<ApiResponse<any>> {
    try {
      const token = await getAccessToken();

      const response = await fetch(buildUrl(API_ENDPOINTS.SNAPTRADE_MODIFY_ORDER(accountId)), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(params),
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to modify order:', error);
      return {
        success: false,
        error: error.message || 'Failed to modify order',
      };
    }
  }

  /**
   * Execute a trade (sell position, buy, etc.)
   * @param params - Trade execution parameters
   * @returns Trade execution result
   */
  async executeTrade(params: {
    accountId: string;
    assetType: 'EQUITY' | 'CRYPTO' | 'OPTION' | 'OPTION_SPREAD' | 'BRACKET';
    action: 'BUY' | 'SELL' | 'BUY_TO_OPEN' | 'BUY_TO_CLOSE' | 'SELL_TO_OPEN' | 'SELL_TO_CLOSE';
    symbol: string;
    orderType: 'MARKET' | 'LIMIT' | 'STOP' | 'STOP_LIMIT';
    timeInForce: 'Day' | 'GTC' | 'FOK' | 'IOC' | 'GTD';
    quantity?: number | string;
    limitPrice?: number;
    stopPrice?: number;
    notionalValue?: number;
    [key: string]: any;
  }): Promise<ApiResponse<any>> {
    try {
      const token = await getAccessToken();

      const response = await fetch(buildUrl(API_ENDPOINTS.SNAPTRADE_TRADE), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(params),
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to execute trade:', error);
      return {
        success: false,
        error: error.message || 'Failed to execute trade',
      };
    }
  }

  /**
   * Get connection-level performance
   * @param authorizationId - Brokerage authorization ID
   * @returns Connection performance data
   */
  async getConnectionPerformance(authorizationId: string): Promise<ApiResponse<any>> {
    try {
      const token = await getAccessToken();

      const response = await fetch(buildUrl(API_ENDPOINTS.SNAPTRADE_CONNECTION_PERFORMANCE(authorizationId)), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to get connection performance:', error);
      return {
        success: false,
        error: error.message || 'Failed to get connection performance',
      };
    }
  }
}

export const snaptradeAccountService = new SnapTradeAccountService();
export default snaptradeAccountService;


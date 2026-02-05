import { supabase } from './authService';
import { buildUrl, API_ENDPOINTS } from '../config/api';

/**
 * OCO Trade data structure from Supabase
 */
export interface OCOTrade {
  id: string;
  user_id: string;
  account_id: string;
  main_order_id: string;
  symbol: string;
  action: string;
  quantity: number;
  entry_price: number | null;
  stop_loss_price: number | null;
  take_profit_price: number | null;
  // Per-trade OCO monitoring settings
  // oco_enabled: When false, the OCO worker skips monitoring this trade
  oco_enabled: boolean;
  // poll_interval_seconds: How often the OCO worker checks this trade
  // Valid values: 10 (default), 900 (15min), 1800 (30min), 3600 (1h), 10800 (3h),
  // 32400 (9h), 86400 (1d), 172800 (2d), 259200 (3d), up to 2592000 (30d)
  poll_interval_seconds: number;
  // last_poll_at: When the OCO worker last checked this trade
  last_poll_at: string | null;
  // trailing_stop_loss_enabled: When true, stop loss will trail price up to lock in profits
  trailing_stop_loss_enabled: boolean;
  // trailing_take_profit_enabled: When true, take profit will trail price up
  trailing_take_profit_enabled: boolean;
  status: 'PENDING_MAIN_ORDER' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  completed_by: string | null;
  metadata: {
    stop_loss_percentage?: number;
    take_profit_percentage?: number;
    volatility_score?: number;
    activated_at?: string;
    monitoring_started?: boolean;
    calculated_from_percentages?: boolean;
    // Two-phase trailing stop-loss tracking
    // Phase 1: Stop loss remains at initial position until conditions allow jump to break-even
    // Phase 2: Normal trailing behavior after reaching break-even
    break_even_reached?: boolean;
    break_even_timestamp?: string;
    original_stop_loss?: number;
    last_trailing_adjustment?: string;
    // Trailing stop-loss history with phase events
    trailing_stop_history?: Array<{
      timestamp: string;
      event?: 'BREAK_EVEN_JUMP' | 'PHASE_2_TRAIL';
      previousStopLoss: number;
      newStopLoss: number;
      currentPrice: number;
      profitLockedPercent?: number;
      profitLockedDollar?: number;
      priceGainPercent: number;
      jumpDistance?: number;
      jumpPercentage?: number;
    }>;
  } | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

/**
 * OCO Trade Service
 * Handles fetching OCO trade data from Supabase for displaying on charts
 */
export class OCOTradeService {
  /**
   * Get all active OCO trades for a specific symbol and account
   * Returns array of all ACTIVE or PENDING_MAIN_ORDER trades (supports multiple OCO orders per symbol)
   */
  async getActiveOCOTradesForSymbol(
    symbol: string,
    accountId: string
  ): Promise<OCOTrade[]> {
    try {
      // Get auth token from Supabase session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      if (sessionError || !session) {
        console.error('[OCOTradeService] No active session:', sessionError);
        return [];
      }

      // Call backend API to fetch OCO trades (bypasses RLS)
      const url = buildUrl(API_ENDPOINTS.OCO_TRADE(accountId, symbol));
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      if (!response.ok) {
        console.error('[OCOTradeService] API error:', response.status, response.statusText);
        return [];
      }

      const result = await response.json();

      if (!result.success) {
        console.error('[OCOTradeService] API returned error:', result.error);
        return [];
      }

      // API now returns array of OCO trades
      return (result.data as OCOTrade[]) || [];
    } catch (error) {
      console.error('[OCOTradeService] Exception fetching OCO trades:', error);
      return [];
    }
  }

  /**
   * Get all OCO trades for the authenticated user (for statistics)
   * Uses backend API to bypass RLS and returns all statuses (active, completed, cancelled)
   */
  async getAllOCOTrades(): Promise<OCOTrade[]> {
    try {
      // Get auth token from Supabase session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      if (sessionError || !session) {
        console.error('[OCOTradeService] No active session:', sessionError);
        return [];
      }

      // Call backend API to fetch all OCO trades (bypasses RLS)
      const url = buildUrl(API_ENDPOINTS.OCO_TRADES_ALL);
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      if (!response.ok) {
        console.error('[OCOTradeService] API error:', response.status, response.statusText);
        return [];
      }

      const result = await response.json();

      if (!result.success) {
        console.error('[OCOTradeService] API returned error:', result.error);
        return [];
      }

      console.log('[OCOTradeService] All OCO trades fetched:', {
        total: result.data?.length || 0,
      });

      return (result.data as OCOTrade[]) || [];
    } catch (error) {
      console.error('[OCOTradeService] Exception fetching all OCO trades:', error);
      return [];
    }
  }

  /**
   * Get OCO trade by main order ID
   * Useful when you have the order ID from SnapTrade
   */
  async getOCOTradeByOrderId(mainOrderId: string): Promise<OCOTrade | null> {
    try {
      const { data, error } = await supabase
        .from('oco_trades')
        .select('*')
        .eq('main_order_id', mainOrderId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null;
        }
        console.error('[OCOTradeService] Error fetching OCO trade by order ID:', error);
        return null;
      }

      return data as OCOTrade;
    } catch (error) {
      console.error('[OCOTradeService] Exception fetching OCO trade by order ID:', error);
      return null;
    }
  }

  /**
   * Delete an OCO trade (sets status to CANCELLED)
   * This stops the OCO worker from monitoring the trade
   */
  async deleteOCOTrade(ocoTradeId: string): Promise<boolean> {
    try {
      // Get auth token from Supabase session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      if (sessionError || !session) {
        console.error('[OCOTradeService] No active session:', sessionError);
        return false;
      }

      // Call backend API to delete OCO trade
      const url = buildUrl(API_ENDPOINTS.OCO_TRADE_DELETE(ocoTradeId));
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      if (!response.ok) {
        console.error('[OCOTradeService] API error:', response.status, response.statusText);
        return false;
      }

      const result = await response.json();

      if (!result.success) {
        console.error('[OCOTradeService] API returned error:', result.error);
        return false;
      }

      console.log('[OCOTradeService] OCO trade deleted successfully:', ocoTradeId);
      return true;
    } catch (error) {
      console.error('[OCOTradeService] Exception deleting OCO trade:', error);
      return false;
    }
  }

  /**
   * Update OCO trade settings (enable/disable, poll interval, stop loss, take profit)
   * Settings interface for per-trade OCO configuration
   */
  async updateOCOSettings(
    ocoTradeId: string,
    settings: {
      oco_enabled?: boolean;
      poll_interval_seconds?: number;
      stop_loss_price?: number;
      take_profit_price?: number;
    }
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Get auth token from Supabase session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      if (sessionError || !session) {
        console.error('[OCOTradeService] No active session:', sessionError);
        return { success: false, error: 'Not authenticated' };
      }

      // Call backend API to update OCO settings
      const url = buildUrl(API_ENDPOINTS.OCO_TRADE_UPDATE_SETTINGS(ocoTradeId));
      const response = await fetch(url, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(settings),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[OCOTradeService] API error:', response.status, errorText);
        return { success: false, error: `API error: ${response.status}` };
      }

      const result = await response.json();

      if (!result.success) {
        console.error('[OCOTradeService] API returned error:', result.error);
        return { success: false, error: result.error };
      }

      console.log('[OCOTradeService] OCO settings updated successfully:', ocoTradeId, settings);
      return { success: true };
    } catch (error) {
      console.error('[OCOTradeService] Exception updating OCO settings:', error);
      return { success: false, error: 'Failed to update settings' };
    }
  }
}

// Export singleton instance
export const ocoTradeService = new OCOTradeService();


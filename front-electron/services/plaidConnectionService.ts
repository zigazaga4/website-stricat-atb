/**
 * Plaid Connection Service
 * Handles Plaid Link integration for connecting brokerage accounts
 *
 * Note: Plaid is read-only - it can view holdings but NOT execute trades
 */

import { API_ENDPOINTS, buildUrl } from '../config/api';
import { authService } from './authService';

// Plaid account type from API
interface PlaidAccount {
  accountId: string;
  name: string;
  officialName: string | null;
  type: string;
  subtype: string | null;
  mask: string | null;
  balances: {
    available: number | null;
    current: number | null;
    limit: number | null;
    currency: string | null;
  };
}

// Plaid holding type from API
interface PlaidHolding {
  accountId: string;
  securityId: string;
  symbol: string;
  name: string;
  quantity: number;
  costBasis: number | null;
  currentValue: number;
  currentPrice: number;
  currency: string;
  type: string;
  institutionName?: string;
}

// Connected institution
interface PlaidInstitution {
  itemId: string;
  institutionId: string | null;
  institutionName: string | null;
  accounts: PlaidAccount[];
  connectedAt: string;
}

// Connection status response
interface PlaidStatusResponse {
  success: boolean;
  connected: boolean;
  connectionCount: number;
  institutions: Array<{
    itemId: string;
    name: string | null;
    accountCount: number;
  }>;
}

// Holdings response
interface PlaidHoldingsResponse {
  success: boolean;
  holdings: PlaidHolding[];
  accounts: PlaidAccount[];
}

class PlaidConnectionService {
  /**
   * Create a Plaid Link token for opening Plaid Link
   */
  async createLinkToken(redirectUri?: string): Promise<{ success: boolean; linkToken?: string; error?: string }> {
    try {
      const { session } = await authService.getSession();
      const token = session?.access_token;
      if (!token) {
        return { success: false, error: 'Not authenticated' };
      }

      const response = await fetch(buildUrl(API_ENDPOINTS.PLAID_LINK_TOKEN), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ redirectUri }),
      });

      const data = await response.json();

      if (!response.ok) {
        return { success: false, error: data.error || 'Failed to create link token' };
      }

      return {
        success: true,
        linkToken: data.linkToken,
      };
    } catch (error: any) {
      console.error('[PlaidConnectionService] Error creating link token:', error);
      return { success: false, error: error.message || 'Network error' };
    }
  }

  /**
   * Exchange public token after Plaid Link completion
   */
  async exchangePublicToken(
    publicToken: string,
    institutionId?: string,
    institutionName?: string
  ): Promise<{ success: boolean; itemId?: string; accounts?: PlaidAccount[]; holdings?: PlaidHolding[]; error?: string }> {
    try {
      const { session } = await authService.getSession();
      const token = session?.access_token;
      if (!token) {
        return { success: false, error: 'Not authenticated' };
      }

      const response = await fetch(buildUrl(API_ENDPOINTS.PLAID_EXCHANGE_TOKEN), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          publicToken,
          institutionId,
          institutionName,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        return { success: false, error: data.error || 'Failed to exchange token' };
      }

      return {
        success: true,
        itemId: data.itemId,
        accounts: data.accounts,
        holdings: data.holdings,
      };
    } catch (error: any) {
      console.error('[PlaidConnectionService] Error exchanging token:', error);
      return { success: false, error: error.message || 'Network error' };
    }
  }

  /**
   * Get connection status
   */
  async getConnectionStatus(): Promise<PlaidStatusResponse> {
    try {
      const { session } = await authService.getSession();
      const token = session?.access_token;
      if (!token) {
        return { success: false, connected: false, connectionCount: 0, institutions: [] };
      }

      const response = await fetch(buildUrl(API_ENDPOINTS.PLAID_STATUS), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        return { success: false, connected: false, connectionCount: 0, institutions: [] };
      }

      return data;
    } catch (error: any) {
      console.error('[PlaidConnectionService] Error getting status:', error);
      return { success: false, connected: false, connectionCount: 0, institutions: [] };
    }
  }

  /**
   * Get all connected accounts
   */
  async getConnectedAccounts(): Promise<{ success: boolean; institutions?: PlaidInstitution[]; error?: string }> {
    try {
      const { session } = await authService.getSession();
      const token = session?.access_token;
      if (!token) {
        return { success: false, error: 'Not authenticated' };
      }

      const response = await fetch(buildUrl(API_ENDPOINTS.PLAID_ACCOUNTS), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        return { success: false, error: data.error || 'Failed to get accounts' };
      }

      return {
        success: true,
        institutions: data.institutions || [],
      };
    } catch (error: any) {
      console.error('[PlaidConnectionService] Error getting accounts:', error);
      return { success: false, error: error.message || 'Network error' };
    }
  }

  /**
   * Get all holdings across all connected accounts
   */
  async getHoldings(): Promise<PlaidHoldingsResponse> {
    try {
      const { session } = await authService.getSession();
      const token = session?.access_token;
      if (!token) {
        return { success: false, holdings: [], accounts: [] };
      }

      const response = await fetch(buildUrl(API_ENDPOINTS.PLAID_HOLDINGS), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        return { success: false, holdings: [], accounts: [] };
      }

      return {
        success: true,
        holdings: data.holdings || [],
        accounts: data.accounts || [],
      };
    } catch (error: any) {
      console.error('[PlaidConnectionService] Error getting holdings:', error);
      return { success: false, holdings: [], accounts: [] };
    }
  }

  /**
   * Disconnect a Plaid connection
   */
  async disconnectAccount(itemId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { session } = await authService.getSession();
      const token = session?.access_token;
      if (!token) {
        return { success: false, error: 'Not authenticated' };
      }

      const response = await fetch(buildUrl(API_ENDPOINTS.PLAID_DISCONNECT(itemId)), {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        return { success: false, error: data.error || 'Failed to disconnect' };
      }

      return { success: true };
    } catch (error: any) {
      console.error('[PlaidConnectionService] Error disconnecting:', error);
      return { success: false, error: error.message || 'Network error' };
    }
  }
}

export const plaidConnectionService = new PlaidConnectionService();

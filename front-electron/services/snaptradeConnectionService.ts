import { buildUrl } from '../config/api';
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

export interface ConnectedAccount {
  id: string;
  number: string;
  name: string;
  type?: string;
  institution?: string;
  logoUrl?: string;
  // Authorization ID for disconnecting the account
  brokerage_authorization?: string;
}

export interface SnapTradeStatus {
  success: boolean;
  registered: boolean;
  connected: boolean;
  accounts: ConnectedAccount[];
  lastConnectionAt?: string;
}

export interface SnapTradeConnectionResponse {
  success: boolean;
  redirectURI?: string;
  message?: string;
  error?: string;
}

export interface SnapTradeAccountsResponse {
  success: boolean;
  accounts?: any[];
  error?: string;
}

export interface SnapTradeBrokeragesResponse {
  success: boolean;
  brokerages?: any[];
  count?: number;
  error?: string;
}

/**
 * Service for managing SnapTrade brokerage connections
 * Registration with SnapTrade happens automatically when getting connection URL
 */
class SnapTradeConnectionService {
  /**
   * Get connection portal URL for linking brokerage accounts
   * Automatically registers user with SnapTrade if not already registered
   * @param brokerSlug - Optional broker slug to connect to a specific brokerage
   */
  async getConnectionPortalUrl(brokerSlug?: string): Promise<SnapTradeConnectionResponse> {
    console.log('[SnapTradeService] getConnectionPortalUrl called with broker:', brokerSlug);
    try {
      const token = await getAccessToken();
      console.log('[SnapTradeService] Got access token');

      // Get the OAuth callback port from Electron main process
      console.log('[SnapTradeService] Getting OAuth port from electronAPI...');
      const callbackPort = await window.electronAPI?.getOAuthPort();
      console.log('[SnapTradeService] Callback port:', callbackPort);

      if (!callbackPort) {
        throw new Error('Failed to get OAuth callback port from Electron');
      }

      // Build URL with query parameters - always use localhost HTTP callback for Electron
      const params = new URLSearchParams();
      if (brokerSlug) {
        params.append('broker', brokerSlug);
      }
      const redirectUrl = `http://127.0.0.1:${callbackPort}/snaptrade-callback`;
      console.log('[SnapTradeService] Using redirect URL:', redirectUrl);
      params.append('redirectUrl', redirectUrl);

      const queryString = params.toString();
      const url = buildUrl(`/api/snaptrade/connection-url?${queryString}`);
      console.log('[SnapTradeService] Requesting URL:', url);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      console.log('[SnapTradeService] Response:', data);
      return data;
    } catch (error: any) {
      console.error('[SnapTradeService] Failed to get connection portal URL:', error);
      return {
        success: false,
        error: error.message || 'Failed to get connection portal URL',
      };
    }
  }

  /**
   * List all connected brokerage accounts
   */
  async listAccounts(): Promise<SnapTradeAccountsResponse> {
    try {
      const token = await getAccessToken();

      const response = await fetch(buildUrl('/api/snaptrade/accounts'), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to list accounts:', error);
      return {
        success: false,
        error: error.message || 'Failed to list accounts',
      };
    }
  }

  /**
   * Get connection status
   */
  async getStatus(): Promise<SnapTradeStatus> {
    try {
      const token = await getAccessToken();

      const response = await fetch(buildUrl('/api/snaptrade/status'), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to get status:', error);
      return {
        success: false,
        registered: false,
        connected: false,
        accounts: [],
      };
    }
  }

  /**
   * Disconnect a specific brokerage account
   * @param authorizationId - The authorization ID to disconnect
   */
  async disconnectAccount(authorizationId: string): Promise<SnapTradeConnectionResponse> {
    try {
      const token = await getAccessToken();

      const response = await fetch(buildUrl(`/api/snaptrade/connections/${authorizationId}`), {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to disconnect brokerage account:', error);
      return {
        success: false,
        error: error.message || 'Failed to disconnect brokerage account',
      };
    }
  }

  /**
   * Delete user from SnapTrade (for testing/debugging)
   * WARNING: This will permanently delete the user and all their connections
   */
  async deleteUser(): Promise<SnapTradeConnectionResponse> {
    try {
      const token = await getAccessToken();

      const response = await fetch(buildUrl('/api/snaptrade/user'), {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to delete SnapTrade user:', error);
      return {
        success: false,
        error: error.message || 'Failed to delete SnapTrade user',
      };
    }
  }

  /**
   * List all available brokerages (authenticated)
   */
  async listBrokerages(): Promise<SnapTradeBrokeragesResponse> {
    try {
      const token = await getAccessToken();

      const response = await fetch(buildUrl('/api/snaptrade/brokerages'), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to list brokerages:', error);
      return {
        success: false,
        error: error.message || 'Failed to list brokerages',
      };
    }
  }

  /**
   * Sync positions after brokerage connection
   * This fetches fresh positions from SnapTrade and updates the cache
   */
  async syncPositions(): Promise<{
    success: boolean;
    message?: string;
    error?: string;
    accountCount?: number;
    brokerageConnected?: boolean;
    brokerages?: string[];
  }> {
    try {
      const token = await getAccessToken();

      const response = await fetch(buildUrl('/api/snaptrade/sync-positions'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to sync positions:', error);
      return {
        success: false,
        error: error.message || 'Failed to sync positions',
      };
    }
  }

  /**
   * List all available brokerages (public - no authentication required)
   * Used for guest mode to display available brokerages with their logos
   */
  async listBrokeragesPublic(): Promise<SnapTradeBrokeragesResponse> {
    try {
      const response = await fetch(buildUrl('/api/snaptrade/brokerages'), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Failed to list brokerages (public):', error);
      return {
        success: false,
        error: error.message || 'Failed to list brokerages',
      };
    }
  }
}

export const snaptradeConnectionService = new SnapTradeConnectionService();


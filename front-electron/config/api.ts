/**
 * API Configuration
 * Centralized API endpoints and base URL configuration
 */

import { BACKEND_URL } from './env';
import { appConfigService } from '../services/appConfigService';

/**
 * Base backend URL - will be loaded from Supabase on app start
 * Falls back to environment variable or localhost
 */
export let BASE_URL = BACKEND_URL || 'http://136.255.110.194:8547';

/**
 * Initialize the base URL from Supabase
 * Should be called on app startup
 */
export const initializeApiConfig = async (): Promise<void> => {
  try {
    const serverUrl = await appConfigService.getServerUrl();
    if (serverUrl) {
      BASE_URL = serverUrl;
      console.log('Server URL loaded from Supabase:', serverUrl);
    }
  } catch (error) {
    console.error('Failed to load server URL from Supabase:', error);
  }
};

/**
 * Get the current base URL
 */
export const getBaseUrl = (): string => BASE_URL;

/**
 * API Endpoints
 */
export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH_REGISTER: '/api/auth/register',
  AUTH_LOGIN: '/api/auth/login',
  AUTH_VERIFY_CODE: '/api/auth/verify-code',
  AUTH_RESEND_CODE: '/api/auth/resend-code',
  AUTH_DELETE_ACCOUNT: '/api/auth/delete-account',
  AUTH_SETTINGS_VERIFICATION: '/api/auth/settings-verification',
  AUTH_CHANGE_PASSWORD: '/api/auth/change-password',
  AUTH_GOOGLE_PROFILE: '/api/auth/google/profile',
  AUTH_COMPLETE_PROFILE: '/api/auth/complete-profile',
  AUTH_PROFILE_STATUS: '/api/auth/profile-status',

  // Chat endpoints (streaming only)
  CHAT_STREAM: '/api/chat/stream',

  // Conversation management endpoints
  CONVERSATIONS: '/api/conversations',
  // Pagination params: limit (number of messages), offset (skip from newest)
  CONVERSATION_MESSAGES: (conversationId: string, limit?: number, offset?: number) => {
    const baseUrl = `/api/conversation/${conversationId}`;
    const params = new URLSearchParams();
    if (limit !== undefined) params.append('limit', limit.toString());
    if (offset !== undefined) params.append('offset', offset.toString());
    const queryString = params.toString();
    return queryString ? `${baseUrl}?${queryString}` : baseUrl;
  },
  // Lightweight endpoint to get message count (for cache validation)
  CONVERSATION_MESSAGE_COUNT: (conversationId: string) => `/api/conversation/${conversationId}/count`,
  DELETE_CONVERSATION: (conversationId: string) => `/api/conversations/${conversationId}`,

  // Agent execution endpoints
  AGENT_EXECUTION_PDF: (toolCallId: string) => `/api/agent-execution/${toolCallId}/pdf`,

  // Speech-to-Text endpoints
  STT_TRANSCRIBE: '/api/stt/transcribe',

  // Plaid endpoints - Brokerage Connection (Read-Only)
  PLAID_LINK_TOKEN: '/api/plaid/link-token',
  PLAID_EXCHANGE_TOKEN: '/api/plaid/exchange-token',
  PLAID_ACCOUNTS: '/api/plaid/accounts',
  PLAID_HOLDINGS: '/api/plaid/holdings',
  PLAID_STATUS: '/api/plaid/status',
  PLAID_DISCONNECT: (itemId: string) => `/api/plaid/connection/${itemId}`,

  // SnapTrade endpoints - Connection Management (LEGACY - DISABLED)
  SNAPTRADE_REGISTER: '/api/snaptrade/register',
  SNAPTRADE_CONNECTION_URL: '/api/snaptrade/connection-url',
  SNAPTRADE_ACCOUNTS: '/api/snaptrade/accounts',
  SNAPTRADE_STATUS: '/api/snaptrade/status',
  SNAPTRADE_BROKERAGES: '/api/snaptrade/brokerages',

  // SnapTrade endpoints - Account Details
  SNAPTRADE_ACCOUNT_DETAILS: (accountId: string) => `/api/snaptrade/accounts/${accountId}/details`,
  SNAPTRADE_ACCOUNT_BALANCE: (accountId: string) => `/api/snaptrade/accounts/${accountId}/balance`,
  SNAPTRADE_ACCOUNT_POSITIONS: (accountId: string) => `/api/snaptrade/accounts/${accountId}/positions`,
  SNAPTRADE_ACCOUNT_ACTIVITIES: (accountId: string) => `/api/snaptrade/accounts/${accountId}/activities`,
  SNAPTRADE_ACCOUNT_PERFORMANCE: (accountId: string) => `/api/snaptrade/accounts/${accountId}/performance`,
  SNAPTRADE_ACCOUNT_OPTIONS: (accountId: string) => `/api/snaptrade/accounts/${accountId}/options`,
  SNAPTRADE_ACCOUNT_HOLDINGS: (accountId: string) => `/api/snaptrade/accounts/${accountId}/holdings`,
  SNAPTRADE_ACCOUNT_RECENT_ORDERS: (accountId: string) => `/api/snaptrade/accounts/${accountId}/orders/recent`,
  SNAPTRADE_ACCOUNT_ORDERS: (accountId: string) => `/api/snaptrade/accounts/${accountId}/orders`,
  SNAPTRADE_ACCOUNT_QUOTES: (accountId: string) => `/api/snaptrade/accounts/${accountId}/quotes`,
  SNAPTRADE_CONNECTION_PERFORMANCE: (authorizationId: string) => `/api/snaptrade/connections/${authorizationId}/performance`,

  // SnapTrade endpoints - Order Management
  SNAPTRADE_CANCEL_ORDER: (accountId: string) => `/api/snaptrade/accounts/${accountId}/orders/cancel`,
  SNAPTRADE_MODIFY_ORDER: (accountId: string) => `/api/snaptrade/accounts/${accountId}/orders/modify`,
  SNAPTRADE_TRADE: '/api/snaptrade/trade',

  // OCO Trade endpoints
  OCO_TRADE: (accountId: string, symbol: string) => `/api/oco-trades/${accountId}/${symbol}`,
  OCO_TRADE_DELETE: (ocoTradeId: string) => `/api/oco-trades/${ocoTradeId}`,
  OCO_TRADE_UPDATE_SETTINGS: (ocoTradeId: string) => `/api/oco-trades/${ocoTradeId}/settings`,
  OCO_TRADES_ALL: '/api/oco-trades/all',

  // Statistics endpoints
  STATISTICS_USER_SECTORS: '/api/statistics/user/sectors',
  STATISTICS_USER_TRADES: '/api/statistics/user/trades',
  STATISTICS_PLATFORM: '/api/statistics/platform',

  // Trades Cache endpoints - Pre-fetched My Trades screen data
  TRADES_CACHE: '/api/user/trades-cache',
  TRADES_CACHE_REFRESH: '/api/user/trades-cache/refresh',
  TRADES_CACHE_SYNC: '/api/user/trades-cache/sync',

  // AI Agents Team Mode endpoints - Controls whether AI can start the multi-agent research team
  // When enabled: AI can use comprehensive research agents for thorough analysis (slower but more accurate)
  // When disabled: AI responds faster but without agents team capability
  AGENTS_TEAM_MODE: '/api/user/agents-team-mode',

  // Sentiment Mode endpoints - Controls whether AI uses sentiment analysis for trading
  SENTIMENT_MODE: '/api/user/sentiment-mode',

  // Risk Sentinel endpoints - AI fraud detection alerts
  RISK_SENTINEL_ALERTS: '/api/risk-sentinel/alerts',
  RISK_SENTINEL_ALERT_READ: (alertId: string) => `/api/risk-sentinel/alerts/${alertId}/read`,
  RISK_SENTINEL_ALERT_DISMISS: (alertId: string) => `/api/risk-sentinel/alerts/${alertId}/dismiss`,

  // Sentiment Analysis endpoints
  SENTIMENT_ANALYZE: '/api/sentiment/analyze',

  // Health check
  HEALTH: '/api/health',

  // Guest mode endpoints - for anonymous users exploring the app
  GUEST_SESSION: '/api/guest/session',
  GUEST_TRADES: '/api/guest/trades',
  GUEST_CHAT: '/api/guest/chat',

  // Chart Data endpoints - for TradingView Lightweight Charts
  // Supports stocks, ETFs, options (underlying), and crypto
  // For crypto, pass assetType='Crypto' to format symbol correctly for Polygon API
  CHART_OHLCV: (symbol: string, timeframe?: string, limit?: number, assetType?: string) => {
    const params = new URLSearchParams();
    if (timeframe) params.append('timeframe', timeframe);
    if (limit !== undefined) params.append('limit', limit.toString());
    if (assetType) params.append('assetType', assetType);
    const queryString = params.toString();
    return queryString ? `/api/chart/ohlcv/${symbol}?${queryString}` : `/api/chart/ohlcv/${symbol}`;
  },

  // Comprehensive chart data with quote, indicators, and OHLCV history
  CHART_COMPREHENSIVE: (symbol: string, timeframe?: string) => {
    const params = new URLSearchParams();
    if (timeframe) params.append('timeframe', timeframe);
    const queryString = params.toString();
    return queryString ? `/api/chart/comprehensive/${symbol}?${queryString}` : `/api/chart/comprehensive/${symbol}`;
  },

  // Options chart data with underlying OHLCV and Greeks
  CHART_OPTIONS: (optionSymbol: string) => `/api/chart/options/${optionSymbol}`,

  // Real-time quote endpoint
  CHART_QUOTE: (symbol: string) => `/api/chart/quote/${symbol}`,

  // Economic Calendar endpoint - macroeconomic events (GDP, employment, interest rates, etc.)
  ECONOMIC_CALENDAR: (from?: string, to?: string) => {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    const queryString = params.toString();
    return queryString ? `/api/economic-calendar?${queryString}` : '/api/economic-calendar';
  },

  // Economic Calendar AI Synthesis - POST endpoint for AI analysis of economic events
  ECONOMIC_CALENDAR_SYNTHESIZE: '/api/economic-calendar/synthesize',

  // Economic Calendar AI Synthesis Streaming - SSE endpoint for streaming synthesis
  ECONOMIC_CALENDAR_SYNTHESIZE_STREAM: '/api/economic-calendar/synthesize/stream',

  // Economic Calendar Synthesis History - CRUD endpoints for saved analysis
  ECONOMIC_CALENDAR_SYNTHESIS: '/api/economic-calendar/synthesis',
  ECONOMIC_CALENDAR_SYNTHESIS_BY_ID: (id: string) => `/api/economic-calendar/synthesis/${id}`,
} as const;

// Chart WebSocket configuration
export const CHART_WEBSOCKET = {
  // WebSocket path for Socket.IO connection
  PATH: '/chart-ws',
  // Namespace for chart streaming
  NAMESPACE: '/chart',
} as const;

/**
 * Build full URL for an endpoint
 */
export const buildUrl = (endpoint: string): string => {
  return `${getBaseUrl()}${endpoint}`;
};


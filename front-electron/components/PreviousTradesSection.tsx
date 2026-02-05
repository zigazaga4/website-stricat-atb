import React, { useState, useEffect, memo } from 'react';
import { ChevronDown, ChevronUp, TrendingUp, TrendingDown, AlertCircle } from 'react-feather';
import { snaptradeAccountService } from '../services/snaptradeAccountService';
import { BrokerageLogo } from './BrokerageLogo';
import './PreviousTradesSection.css';

// Symbol can be a string or an object from SnapTrade API
interface SymbolInfo {
  description?: string;
  id?: string;
  symbol?: string;
  raw_symbol?: string;
  currency?: { code?: string } | string;
  exchange?: string;
  logo_url?: string;
  type?: string;
  figi_code?: string;
  figi_instrument?: string;
}

// Trade activity from SnapTrade API
interface TradeActivity {
  id?: string;
  type: string;  // BUY, SELL, DIVIDEND, etc.
  symbol?: string | SymbolInfo;
  description?: string;
  units?: number;
  price?: number;
  amount?: number;
  currency?: string;
  trade_date?: string;
  settlement_date?: string;
  // Account info (added by us)
  accountId: string;
  accountName: string;
  institution?: string;
  logoUrl?: string;
}

interface PreviousTradesSectionProps {
  accounts: Array<{
    id: string;
    name: string;
    institution?: string;
    logoUrl?: string;
  }>;
  isDarkMode?: boolean;
}

// Filter only trade-related activities (exclude deposits, fees, etc.)
const TRADE_TYPES = ['BUY', 'SELL', 'BUY_TO_OPEN', 'BUY_TO_CLOSE', 'SELL_TO_OPEN', 'SELL_TO_CLOSE'];

/**
 * PreviousTradesSection - Displays historical trade activities
 * Memoized to prevent re-renders when parent state changes (e.g., live price updates)
 */
const PreviousTradesSectionComponent: React.FC<PreviousTradesSectionProps> = ({
  accounts,
  isDarkMode = false,
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [trades, setTrades] = useState<TradeActivity[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    loadPreviousTrades();
  }, [accounts]);

  const loadPreviousTrades = async () => {
    if (accounts.length === 0) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Calculate date range (last 90 days)
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 90);

      const formatDate = (d: Date) => d.toISOString().split('T')[0];

      // Fetch activities from all accounts in parallel
      const activitiesPromises = accounts.map(async (account) => {
        const result = await snaptradeAccountService.getAccountActivities(
          account.id,
          formatDate(startDate),
          formatDate(endDate)
        );

        if (result.success && Array.isArray(result.data)) {
          // Add account info to each activity and filter for trades only
          return result.data
            .filter((activity: any) => TRADE_TYPES.includes(activity.type?.toUpperCase()))
            .map((activity: any) => ({
              ...activity,
              accountId: account.id,
              accountName: account.name,
              institution: account.institution,
              logoUrl: account.logoUrl,
            }));
        }
        return [];
      });

      const allActivities = await Promise.all(activitiesPromises);
      const flattenedTrades = allActivities.flat();

      // Sort by trade date (most recent first)
      flattenedTrades.sort((a, b) => {
        const dateA = new Date(a.trade_date || a.settlement_date || 0);
        const dateB = new Date(b.trade_date || b.settlement_date || 0);
        return dateB.getTime() - dateA.getTime();
      });

      setTrades(flattenedTrades);
    } catch (err: any) {
      console.error('Failed to load previous trades:', err);
      setError(err.message || 'Failed to load trade history');
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (value: number | undefined, currency?: string): string => {
    if (value === undefined) return '-';
    // Validate currency code - must be 3 letter ISO code
    const validCurrency = currency && /^[A-Z]{3}$/i.test(currency) ? currency.toUpperCase() : 'USD';
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: validCurrency,
        minimumFractionDigits: 2,
      }).format(Math.abs(value));
    } catch (err) {
      // Fallback if currency formatting fails
      return `$${Math.abs(value).toFixed(2)}`;
    }
  };

  const formatDate = (dateStr?: string): string => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getTradeTypeClass = (type: string): string => {
    const upperType = type?.toUpperCase() || '';
    if (upperType.includes('BUY')) return 'buy-type';
    if (upperType.includes('SELL')) return 'sell-type';
    return '';
  };

  const getTradeTypeIcon = (type: string) => {
    const upperType = type?.toUpperCase() || '';
    if (upperType.includes('BUY')) return <TrendingDown size={12} color="#fff" />;
    if (upperType.includes('SELL')) return <TrendingUp size={12} color="#fff" />;
    return <AlertCircle size={12} color="#fff" />;
  };

  // Extract symbol string from symbol object or string
  const getSymbolString = (symbol: string | SymbolInfo | undefined): string => {
    if (!symbol) return 'Unknown';
    if (typeof symbol === 'string') return symbol;
    // Symbol is an object with nested symbol property
    if (typeof symbol === 'object') {
      return symbol.symbol || symbol.raw_symbol || symbol.description || 'Unknown';
    }
    return 'Unknown';
  };

  // Extract currency from symbol object or use provided currency
  const getCurrency = (item: TradeActivity): string => {
    if (item.currency && typeof item.currency === 'string') return item.currency;
    if (item.symbol && typeof item.symbol === 'object' && item.symbol.currency) {
      const curr = item.symbol.currency;
      if (typeof curr === 'string') return curr;
      if (typeof curr === 'object' && curr.code) return curr.code;
    }
    return 'USD';
  };

  const renderTradeItem = (item: TradeActivity, index: number) => (
    <div key={`${item.accountId}-${getSymbolString(item.symbol)}-${item.trade_date}-${index}`} className={`trade-item ${isDarkMode ? 'dark' : ''}`}>
      <div className="trade-item-left">
        <div className="trade-item-header">
          <BrokerageLogo
            institution={item.institution}
            accountName={item.accountName}
            logoUrl={item.logoUrl}
            size={28}
            isDarkMode={isDarkMode}
          />
          <div className="trade-item-info">
            <span className={`trade-symbol ${isDarkMode ? 'dark' : ''}`}>
              {getSymbolString(item.symbol)}
            </span>
            <span className={`trade-date ${isDarkMode ? 'dark' : ''}`}>
              {formatDate(item.trade_date || item.settlement_date)}
            </span>
          </div>
        </div>
      </div>
      <div className="trade-item-right">
        <div className={`trade-type-badge ${getTradeTypeClass(item.type)}`}>
          {getTradeTypeIcon(item.type)}
          <span className="trade-type-text">{item.type}</span>
        </div>
        <span className={`trade-quantity ${isDarkMode ? 'dark' : ''}`}>
          {item.units ? `${item.units} shares` : '-'}
        </span>
        <span className={`trade-price ${isDarkMode ? 'dark' : ''}`}>
          @ {formatCurrency(item.price, getCurrency(item))}
        </span>
        <span className={`trade-total ${isDarkMode ? 'dark' : ''}`}>
          {formatCurrency(item.amount, getCurrency(item))}
        </span>
      </div>
    </div>
  );

  // Show only first 5 trades when collapsed
  const displayedTrades = isExpanded ? trades : trades.slice(0, 5);

  return (
    <div className={`previous-trades-container ${isDarkMode ? 'dark' : ''}`}>
      {/* Section Header */}
      <button className="section-header" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="section-header-left">
          <ChevronDown size={20} color={isDarkMode ? '#94a3b8' : '#64748b'} style={{ display: 'none' }} />
          <span className={`section-title ${isDarkMode ? 'dark' : ''}`}>Previous Trades</span>
          <span className={`trade-count ${isDarkMode ? 'dark' : ''}`}>({trades.length})</span>
        </div>
        {isExpanded ? (
          <ChevronUp size={20} color={isDarkMode ? '#94a3b8' : '#64748b'} />
        ) : (
          <ChevronDown size={20} color={isDarkMode ? '#94a3b8' : '#64748b'} />
        )}
      </button>

      {/* Content */}
      {isLoading ? (
        <div className="loading-container">
          <div className="spinner" />
          <span className={`loading-text ${isDarkMode ? 'dark' : ''}`}>Loading trade history...</span>
        </div>
      ) : error ? (
        <div className="error-container">
          <span className={`error-text ${isDarkMode ? 'dark' : ''}`}>{error}</span>
        </div>
      ) : trades.length === 0 ? (
        <div className="empty-container">
          <span className={`empty-text ${isDarkMode ? 'dark' : ''}`}>
            No trade history found in the last 90 days
          </span>
        </div>
      ) : (
        <>
          <div className="trades-list">
            {displayedTrades.map((item: TradeActivity, index: number) => renderTradeItem(item, index))}
          </div>
          {trades.length > 5 && (
            <button className="show-more-button" onClick={() => setIsExpanded(!isExpanded)}>
              {isExpanded ? 'Show Less' : `Show ${trades.length - 5} More`}
            </button>
          )}
        </>
      )}
    </div>
  );
};

export const PreviousTradesSection = memo(PreviousTradesSectionComponent);

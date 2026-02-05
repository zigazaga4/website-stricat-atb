import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'react-feather';
import { plaidConnectionService } from '../services/plaidConnectionService';
import './AccountDetailScreen.css';

// Simplified account interface for Plaid
interface ConnectedAccount {
  id: string;
  name: string;
  number?: string;
  type?: string;
  institution?: string;
  itemId: string;
}

// Plaid holding interface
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
}

interface AccountDetailScreenProps {
  account: ConnectedAccount;
  onClose: () => void;
  isDarkMode?: boolean;
}

export const AccountDetailScreen: React.FC<AccountDetailScreenProps> = ({
  account,
  onClose,
  isDarkMode = true,
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [holdings, setHoldings] = useState<PlaidHolding[]>([]);
  const [totalValue, setTotalValue] = useState<number>(0);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    loadAccountData();
  }, [account.id]);

  const loadAccountData = async () => {
    setIsLoading(true);
    try {
      const result = await plaidConnectionService.getHoldings();

      if (result.success && result.holdings) {
        // Filter holdings for this specific account
        const accountHoldings = result.holdings.filter(
          (h: PlaidHolding) => h.accountId === account.id
        );
        setHoldings(accountHoldings);

        // Calculate total value
        const total = accountHoldings.reduce(
          (sum: number, h: PlaidHolding) => sum + (h.currentValue || 0),
          0
        );
        setTotalValue(total);
        setErrors([]);
      } else {
        setErrors(['Failed to load holdings data']);
      }
    } catch (error) {
      console.error('Failed to load account data:', error);
      setErrors(['Failed to load account data']);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadAccountData();
    setIsRefreshing(false);
  };

  const formatCurrency = (value: number | undefined, currency: string = 'USD'): string => {
    if (value === undefined || value === null) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(value);
  };

  const formatPercentage = (value: number | undefined): string => {
    if (value === undefined || value === null) return 'N/A';
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
  };

  const formatNumber = (value: number | undefined): string => {
    if (value === undefined || value === null) return 'N/A';
    return new Intl.NumberFormat('en-US').format(value);
  };

  if (isLoading) {
    return (
      <div className={`account-detail-container ${isDarkMode ? 'dark' : ''}`}>
        <div className={`account-detail-header ${isDarkMode ? 'dark' : ''}`}>
          <button className={`back-button ${isDarkMode ? 'dark' : ''}`} onClick={onClose}>
            <ArrowLeft size={24} color={isDarkMode ? '#ffffff' : '#000000'} />
          </button>
          <h1 className={`account-detail-header-title ${isDarkMode ? 'dark' : ''}`}>Account Details</h1>
          <div className="header-spacer" />
        </div>
        <div className="loading-container">
          <div className="spinner-large" />
          <span className={`loading-text ${isDarkMode ? 'dark' : ''}`}>Loading account data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`account-detail-container ${isDarkMode ? 'dark' : ''}`}>
      {/* Header with back button */}
      <div className={`account-detail-header ${isDarkMode ? 'dark' : ''}`}>
        <button className={`back-button ${isDarkMode ? 'dark' : ''}`} onClick={onClose}>
          <ArrowLeft size={24} color={isDarkMode ? '#ffffff' : '#000000'} />
        </button>
        <h1 className={`account-detail-header-title ${isDarkMode ? 'dark' : ''}`}>{account.name || 'Account Details'}</h1>
        <div className="header-spacer" />
      </div>

      <div className="account-detail-content">
        {/* Refresh button */}
        <button className="refresh-button" onClick={handleRefresh} disabled={isRefreshing}>
          {isRefreshing ? <span className="spinner-small" /> : 'Refresh'}
        </button>

        {/* Account Info Card */}
        <div className={`card ${isDarkMode ? 'dark' : ''}`}>
          <h2 className={`card-title ${isDarkMode ? 'dark' : ''}`}>Account Information</h2>
          <div className="info-row">
            <span className={`info-label ${isDarkMode ? 'dark' : ''}`}>Institution</span>
            <span className={`info-value ${isDarkMode ? 'dark' : ''}`}>{account.institution || 'N/A'}</span>
          </div>
          <div className="info-row">
            <span className={`info-label ${isDarkMode ? 'dark' : ''}`}>Account Number</span>
            <span className={`info-value ${isDarkMode ? 'dark' : ''}`}>{account.number || 'N/A'}</span>
          </div>
          {account.type && (
            <div className="info-row">
              <span className={`info-label ${isDarkMode ? 'dark' : ''}`}>Account Type</span>
              <span className={`info-value ${isDarkMode ? 'dark' : ''}`}>{account.type}</span>
            </div>
          )}
        </div>

        {/* Total Value Card */}
        <div className={`card ${isDarkMode ? 'dark' : ''}`}>
          <h3 className={`card-title ${isDarkMode ? 'dark' : ''}`}>Portfolio Value</h3>
          <div className="total-balance-row">
            <span className={`total-balance-label ${isDarkMode ? 'dark' : ''}`}>Total Holdings Value</span>
            <span className={`total-balance-value ${isDarkMode ? 'dark' : ''}`}>
              {formatCurrency(totalValue)}
            </span>
          </div>
        </div>

        {/* Holdings Card */}
        {holdings.length > 0 && (
          <div className={`card ${isDarkMode ? 'dark' : ''}`}>
            <h3 className={`card-title ${isDarkMode ? 'dark' : ''}`}>Holdings ({holdings.length})</h3>
            {holdings.slice(0, 20).map((holding, index) => (
              <div key={index} className="holding-row">
                <div className="holding-header">
                  <span className={`holding-symbol ${isDarkMode ? 'dark' : ''}`}>{holding.symbol || 'N/A'}</span>
                  <span className={`holding-value ${isDarkMode ? 'dark' : ''}`}>{formatCurrency(holding.currentValue, holding.currency)}</span>
                </div>
                <div className="holding-details">
                  <span className={`holding-detail-text ${isDarkMode ? 'dark' : ''}`}>
                    {formatNumber(holding.quantity)} shares @ {formatCurrency(holding.currentPrice, holding.currency)}
                  </span>
                  {holding.costBasis && (
                    <span className={`holding-detail-text ${isDarkMode ? 'dark' : ''}`}>
                      Cost Basis: {formatCurrency(holding.costBasis, holding.currency)}
                    </span>
                  )}
                </div>
                <div className="holding-name">
                  <span className={`holding-name-text ${isDarkMode ? 'dark' : ''}`}>{holding.name}</span>
                  <span className={`holding-type-badge ${isDarkMode ? 'dark' : ''}`}>{holding.type}</span>
                </div>
              </div>
            ))}
            {holdings.length > 20 && (
              <span className={`more-text ${isDarkMode ? 'dark' : ''}`}>+ {holdings.length - 20} more holdings</span>
            )}
          </div>
        )}

        {/* Empty State */}
        {holdings.length === 0 && errors.length === 0 && (
          <div className={`card ${isDarkMode ? 'dark' : ''}`}>
            <div className="empty-holdings">
              <span className={`empty-text ${isDarkMode ? 'dark' : ''}`}>No holdings found in this account.</span>
            </div>
          </div>
        )}

        {/* Note about read-only access */}
        <div className={`card info-card ${isDarkMode ? 'dark' : ''}`}>
          <span className={`info-card-text ${isDarkMode ? 'dark' : ''}`}>
            This account is connected via Plaid for read-only portfolio viewing. Trading is not available through this connection.
          </span>
        </div>

        {/* Error Messages */}
        {errors.length > 0 && (
          <div className="card error-card">
            <span className="error-title">Some data could not be loaded:</span>
            {errors.map((error, index) => (
              <span key={index} className="error-text">- {error}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

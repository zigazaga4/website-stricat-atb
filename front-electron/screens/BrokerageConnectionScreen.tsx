import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Trash2 } from 'react-feather';
import { plaidConnectionService } from '../services/plaidConnectionService';
import { PlaidLinkButton } from '../components/PlaidLinkButton';
import { AccountDetailScreen } from './AccountDetailScreen';
import { GuestTutorialOverlay } from '../components/GuestTutorialOverlay';
import { guestTutorialService } from '../services/guestTutorialService';
import { useNotification } from '../components/notifications';
import './BrokerageConnectionScreen.css';

// Interface for connected account (Plaid-based)
interface ConnectedAccount {
  id: string;
  name: string;
  number?: string;
  type?: string;
  institution?: string;
  itemId: string;
}

// Interface for Plaid institution
interface PlaidInstitution {
  itemId: string;
  institutionId: string | null;
  institutionName: string | null;
  accounts: any[];
  connectedAt: string;
}

interface BrokerageConnectionScreenProps {
  onClose: () => void;
  isDarkMode?: boolean;
  isGuestMode?: boolean;
  onNavigateToMyTrades?: () => void;
}

export const BrokerageConnectionScreen: React.FC<BrokerageConnectionScreenProps> = ({
  onClose,
  isDarkMode = true,
  isGuestMode = false,
  onNavigateToMyTrades,
}) => {
  const { alert, confirm } = useNotification();
  const [isLoading, setIsLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);
  const [institutions, setInstitutions] = useState<PlaidInstitution[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<ConnectedAccount | null>(null);
  const [disconnectingItemId, setDisconnectingItemId] = useState<string | null>(null);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  // Start My Accounts tutorial when in guest mode
  useEffect(() => {
    if (isGuestMode) {
      // Start the My Accounts tutorial after a short delay to allow UI to render
      const timer = setTimeout(() => {
        guestTutorialService.start('myAccounts');
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isGuestMode]);

  // Load initial status
  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    setIsLoading(true);
    try {
      const status = await plaidConnectionService.getConnectionStatus();
      setIsConnected(status.connected);

      // Load full account details if connected
      if (status.connected && status.connectionCount > 0) {
        const accountsResult = await plaidConnectionService.getConnectedAccounts();
        if (accountsResult.success && accountsResult.institutions) {
          setInstitutions(accountsResult.institutions);

          // Flatten accounts from all institutions
          const allAccounts: ConnectedAccount[] = [];
          accountsResult.institutions.forEach((inst: PlaidInstitution) => {
            inst.accounts.forEach((acc: any) => {
              allAccounts.push({
                id: acc.accountId,
                name: acc.name || acc.officialName || 'Account',
                number: acc.mask ? `****${acc.mask}` : undefined,
                type: acc.type || acc.subtype,
                institution: inst.institutionName || 'Connected Institution',
                itemId: inst.itemId,
              });
            });
          });
          setAccounts(allAccounts);
        }
      } else {
        setAccounts([]);
        setInstitutions([]);
      }
    } catch (error) {
      console.error('Failed to load status:', error);
      alert('Error: Failed to load connection status');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle successful Plaid Link connection
  const handlePlaidSuccess = useCallback((itemId: string, newAccounts: any[], holdings: any[]) => {
    console.log('[BrokerageConnection] Plaid connection successful:', {
      itemId,
      accountCount: newAccounts.length,
      holdingsCount: holdings.length,
    });

    alert(`Success: Connected ${newAccounts.length} account(s)!`);

    // Refresh the accounts list
    loadStatus();
  }, []);

  // Handle Plaid Link errors
  const handlePlaidError = useCallback((error: string) => {
    console.error('[BrokerageConnection] Plaid error:', error);
    setConnectionError(error);
  }, []);

  // Handle Plaid Link exit (user closed without completing)
  const handlePlaidExit = useCallback(() => {
    console.log('[BrokerageConnection] Plaid Link closed');
    setConnectionError(null);
  }, []);

  const handleRefreshAccounts = async () => {
    setIsRefreshing(true);
    try {
      await loadStatus();
    } catch (error: any) {
      alert(`Error: ${error.message || 'Failed to refresh accounts'}`);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Handle disconnecting a Plaid connection
  const handleDisconnectAccount = async (account: ConnectedAccount, event: React.MouseEvent) => {
    // Prevent the click from propagating to the parent card
    event.stopPropagation();

    const itemId = account.itemId;
    if (!itemId) {
      alert('Error: Cannot disconnect account - item ID not found');
      return;
    }

    // Confirm with user before disconnecting
    const confirmed = await confirm(
      `Are you sure you want to disconnect ${account.institution || 'this account'}? This will remove the connection between this app and your brokerage account. You can reconnect it later.`,
      'Disconnect Account'
    );

    if (!confirmed) {
      return;
    }

    setDisconnectingItemId(itemId);
    try {
      const result = await plaidConnectionService.disconnectAccount(itemId);
      if (result.success) {
        alert('Success: Account disconnected successfully');
        // Refresh the accounts list
        await loadStatus();
      } else {
        alert(`Error: ${result.error || 'Failed to disconnect account'}`);
      }
    } catch (error: any) {
      alert(`Error: ${error.message || 'Failed to disconnect account'}`);
    } finally {
      setDisconnectingItemId(null);
    }
  };

  if (isLoading) {
    return (
      <div className={`brokerage-screen-container center-content ${isDarkMode ? 'dark' : ''}`}>
        <div className="spinner-large" />
        <span className={`loading-text ${isDarkMode ? 'dark' : ''}`}>Loading...</span>
      </div>
    );
  }

  return (
    <div className={`brokerage-screen-container ${isDarkMode ? 'dark' : ''}`}>
      {/* Guest Tutorial Overlay - Shows tutorial steps for guest mode */}
      {isGuestMode && (
        <GuestTutorialOverlay
          isDarkMode={isDarkMode}
          onNavigateToMyTrades={onNavigateToMyTrades}
        />
      )}

      {/* Header with back button */}
      <div className={`brokerage-header ${isDarkMode ? 'dark' : ''}`}>
        <button className={`back-button ${isDarkMode ? 'dark' : ''}`} onClick={onClose}>
          <ArrowLeft size={24} color={isDarkMode ? '#ffffff' : '#000000'} />
        </button>
        <h1 className={`brokerage-header-title ${isDarkMode ? 'dark' : ''}`}>Trading Accounts</h1>
        <div className="header-spacer" />
      </div>

      <div className="brokerage-content">
        {/* Connected Accounts */}
        {isConnected && accounts.length > 0 && (
          <div className="accounts-container">
            {accounts.map((account, index) => {
              const isDisconnecting = disconnectingItemId === account.itemId;

              return (
                <div key={account.id || index} className={`account-card-wrapper ${isDarkMode ? 'dark' : ''}`}>
                  <button
                    className={`account-card ${isDarkMode ? 'dark' : ''}`}
                    onClick={() => setSelectedAccount(account)}
                  >
                    <div className="account-header">
                      <div className="account-info">
                        <span className={`account-institution ${isDarkMode ? 'dark' : ''}`}>
                          {account.institution || 'Brokerage'}
                        </span>
                        <span className={`account-name ${isDarkMode ? 'dark' : ''}`}>
                          {account.name || 'Account'}
                        </span>
                      </div>
                    </div>
                    <div className="account-details">
                      <div className="account-detail-row">
                        <span className={`account-detail-label ${isDarkMode ? 'dark' : ''}`}>
                          Account Number
                        </span>
                        <span className={`account-detail-value ${isDarkMode ? 'dark' : ''}`}>
                          {account.number || 'N/A'}
                        </span>
                      </div>
                      {account.type && (
                        <div className="account-detail-row">
                          <span className={`account-detail-label ${isDarkMode ? 'dark' : ''}`}>
                            Type
                          </span>
                          <span className={`account-detail-value ${isDarkMode ? 'dark' : ''}`}>
                            {account.type}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="view-details-container">
                      <span className="view-details-text">Click to view details</span>
                    </div>
                  </button>
                  {/* Disconnect button */}
                  <button
                    className={`disconnect-button ${isDarkMode ? 'dark' : ''}`}
                    onClick={(e) => handleDisconnectAccount(account, e)}
                    disabled={isDisconnecting}
                    title="Disconnect this account"
                  >
                    {isDisconnecting ? (
                      <div className="spinner-small" />
                    ) : (
                      <Trash2 size={18} color="#ff4444" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty State - Only shown for non-guest mode */}
        {!isConnected && !isGuestMode && (
          <div className="empty-state">
            <h2 className={`empty-state-title ${isDarkMode ? 'dark' : ''}`}>
              No Trading Accounts Connected
            </h2>
            <p className={`empty-state-text ${isDarkMode ? 'dark' : ''}`}>
              Connect your brokerage account to start trading
            </p>
          </div>
        )}

        {/* Guest Mode - Info Section */}
        {isGuestMode && (
          <div className="guest-brokerages-section">
            <h2 className={`section-title ${isDarkMode ? 'dark' : ''}`}>
              Connect Your Brokerage
            </h2>
            <p className={`section-subtitle ${isDarkMode ? 'dark' : ''}`}>
              Sign up and connect your brokerage account to view your portfolio. We support major brokerages including Alpaca, Schwab, and more.
            </p>
            <div className="guest-info-card">
              <p className={`guest-info-text ${isDarkMode ? 'dark' : ''}`}>
                Create an account to connect your brokerage and start viewing your holdings.
              </p>
            </div>
          </div>
        )}

        {/* Connection Error Display */}
        {connectionError && (
          <div className={`error-banner ${isDarkMode ? 'dark' : ''}`}>
            <span className="error-text">{connectionError}</span>
            <button
              className="error-dismiss"
              onClick={() => setConnectionError(null)}
            >
              ×
            </button>
          </div>
        )}

        {/* Action Buttons - Only shown for non-guest mode */}
        {!isGuestMode && (
          <div className="actions-container">
            <PlaidLinkButton
              onSuccess={handlePlaidSuccess}
              onExit={handlePlaidExit}
              onError={handlePlaidError}
              className={`primary-button ${isDarkMode ? 'dark' : ''}`}
            >
              {isConnected ? '+ Add Account' : 'Connect Account'}
            </PlaidLinkButton>

            {isConnected && (
              <button
                className={`secondary-button ${isDarkMode ? 'dark' : ''}`}
                onClick={handleRefreshAccounts}
                disabled={isRefreshing}
              >
                {isRefreshing ? <div className="spinner-small" /> : 'Refresh'}
              </button>
            )}
          </div>
        )}

      </div>

      {/* Account Detail Modal */}
      {selectedAccount && (
        <div className="modal-overlay">
          <AccountDetailScreen
            account={selectedAccount}
            onClose={() => setSelectedAccount(null)}
            isDarkMode={isDarkMode}
          />
        </div>
      )}
    </div>
  );
};

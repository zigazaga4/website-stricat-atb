/**
 * Plaid Link Button Component
 * Opens Plaid Link for connecting brokerage accounts
 */

import React, { useCallback, useEffect, useState, useRef } from 'react';
import { usePlaidLink, PlaidLinkOptions, PlaidLinkOnSuccess, PlaidLinkOnExit } from 'react-plaid-link';
import { plaidConnectionService } from '../services/plaidConnectionService';

interface PlaidLinkButtonProps {
  onSuccess: (itemId: string, accounts: any[], holdings: any[]) => void;
  onExit?: () => void;
  onError?: (error: string) => void;
  children?: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

// Inner component that only renders when we have a token
const PlaidLinkOpener: React.FC<{
  linkToken: string;
  onSuccess: PlaidLinkOnSuccess;
  onExit: PlaidLinkOnExit;
  onReady: (open: () => void, ready: boolean) => void;
  onError?: (error: string) => void;
}> = ({ linkToken, onSuccess, onExit, onReady, onError }) => {
  const config: PlaidLinkOptions = {
    token: linkToken,
    onSuccess,
    onExit,
  };

  const { open, ready, error: plaidError } = usePlaidLink(config);

  useEffect(() => {
    onReady(open, ready);
  }, [open, ready, onReady]);

  useEffect(() => {
    if (plaidError) {
      onError?.('Failed to initialize Plaid Link');
    }
  }, [plaidError, onError]);

  return null;
};

export const PlaidLinkButton: React.FC<PlaidLinkButtonProps> = ({
  onSuccess,
  onExit,
  onError,
  children,
  className = '',
  disabled = false,
}) => {
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const openRef = useRef<(() => void) | null>(null);
  const fetchedRef = useRef(false);

  // Fetch link token on mount (only once)
  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    const fetchLinkToken = async () => {
      setIsLoading(true);

      const result = await plaidConnectionService.createLinkToken();

      if (result.success && result.linkToken) {
        setLinkToken(result.linkToken);
      } else {
        onError?.(result.error || 'Failed to initialize connection');
      }

      setIsLoading(false);
    };

    fetchLinkToken();
  }, [onError]);

  // Handle successful Plaid Link completion
  const handleSuccess: PlaidLinkOnSuccess = useCallback(async (publicToken, metadata) => {
    console.log('[PlaidLink] Success:', {
      publicToken: publicToken ? 'received' : 'missing',
      institutionName: metadata.institution?.name,
      institutionId: metadata.institution?.institution_id,
      accountCount: metadata.accounts?.length,
    });

    setIsLoading(true);

    // Exchange public token for access token
    const result = await plaidConnectionService.exchangePublicToken(
      publicToken,
      metadata.institution?.institution_id,
      metadata.institution?.name
    );

    setIsLoading(false);

    if (result.success && result.itemId) {
      console.log('[PlaidLink] Token exchanged successfully');
      onSuccess(result.itemId, result.accounts || [], result.holdings || []);
    } else {
      console.error('[PlaidLink] Token exchange failed:', result.error);
      onError?.(result.error || 'Failed to complete connection');
    }
  }, [onSuccess, onError]);

  // Handle Plaid Link exit (user closed without completing)
  const handleExit: PlaidLinkOnExit = useCallback((err, metadata) => {
    console.log('[PlaidLink] Exit:', {
      error: err?.error_message,
      status: metadata.status,
    });

    if (err) {
      onError?.(err.error_message || 'Connection cancelled');
    }

    onExit?.();
  }, [onExit, onError]);

  // Handle ready callback from PlaidLinkOpener
  const handleReady = useCallback((open: () => void, ready: boolean) => {
    openRef.current = open;
    setIsReady(ready);
  }, []);

  // Handle click
  const handleClick = () => {
    if (isReady && openRef.current) {
      openRef.current();
    }
  };

  return (
    <>
      {/* Only render PlaidLinkOpener when we have a token */}
      {linkToken && (
        <PlaidLinkOpener
          linkToken={linkToken}
          onSuccess={handleSuccess}
          onExit={handleExit}
          onReady={handleReady}
          onError={onError}
        />
      )}
      <button
        onClick={handleClick}
        disabled={disabled || isLoading || !isReady || !linkToken}
        className={className}
        style={{
          cursor: disabled || isLoading || !isReady || !linkToken ? 'not-allowed' : 'pointer',
          opacity: disabled || isLoading || !isReady || !linkToken ? 0.6 : 1,
        }}
      >
        {isLoading ? 'Connecting...' : children || 'Connect Account'}
      </button>
    </>
  );
};

export default PlaidLinkButton;

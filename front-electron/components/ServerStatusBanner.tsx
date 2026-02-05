import React, { useState, useEffect } from 'react';
import { subscribeToServerStatus, forceServerStatusCheck, ServerStatus } from '../services/serverStatusService';
import './ServerStatusBanner.css';

/**
 * Server Status Banner Component
 * Non-invasive notification banner that appears at the top when server is unavailable
 * Cannot be dismissed - stays visible until server becomes available
 */

interface ServerStatusBannerProps {
  isDarkMode?: boolean;
}

export const ServerStatusBanner: React.FC<ServerStatusBannerProps> = ({ isDarkMode = true }) => {
  const [serverStatus, setServerStatus] = useState<ServerStatus>({ isAvailable: true, message: null });
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Subscribe to server status changes
    const unsubscribe = subscribeToServerStatus((status) => {
      console.log('[ServerStatusBanner] Status update received:', status);
      setServerStatus(status);

      // Show banner when server becomes unavailable
      if (!status.isAvailable) {
        setIsVisible(true);
      } else {
        // Hide banner when server becomes available again
        setIsVisible(false);
      }
    });

    // Force an immediate check when the component mounts
    forceServerStatusCheck();

    return () => {
      unsubscribe();
    };
  }, []);

  // Do not render if server is available or no message
  if (serverStatus.isAvailable || !serverStatus.message) {
    return null;
  }

  return (
    <div className={`server-status-banner ${isDarkMode ? 'dark' : ''} ${isVisible ? 'visible' : ''}`}>
      <div className="server-status-banner-content">
        {/* Warning icon */}
        <svg
          className="server-status-banner-icon"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>

        {/* Message text */}
        <span className="server-status-banner-message">{serverStatus.message}</span>
      </div>
    </div>
  );
};


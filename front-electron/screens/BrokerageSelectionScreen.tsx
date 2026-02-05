import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'react-feather';
import { buildUrl } from '../config/api';
import { supabase } from '../services/authService';
import { useNotification } from '../components/notifications';
import './BrokerageSelectionScreen.css';

interface Brokerage {
  id: string;
  slug: string;
  name: string;
  display_name: string;
  description: string;
  aws_s3_logo_url: string;
  aws_s3_square_logo_url: string | null;
  url: string;
  enabled: boolean;
  maintenance_mode: boolean;
}

interface BrokerageSelectionScreenProps {
  onBrokerageSelected: (brokerSlug: string) => void;
  onBack: () => void;
  isDarkMode?: boolean;
}

export const BrokerageSelectionScreen: React.FC<BrokerageSelectionScreenProps> = ({
  onBrokerageSelected,
  onBack,
  isDarkMode = true,
) => {
  const { alert } = useNotification();
  const [brokerages, setBrokerages] = useState<Brokerage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadBrokerages();
  }, []);

  const loadBrokerages = async () => {
    setIsLoading(true);
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      if (sessionError || !session) {
        alert('Error: No active session. Please sign in.');
        return;
      }

      const response = await fetch(buildUrl('/api/snaptrade/brokerages'), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      const data = await response.json();

      if (data.success && data.brokerages) {
        // Filter only enabled brokerages not in maintenance mode
        const availableBrokerages = data.brokerages.filter(
          (b: Brokerage) => b.enabled && !b.maintenance_mode
        );
        setBrokerages(availableBrokerages);
      } else {
        alert(`Error: ${data.error || 'Failed to load brokerages'}`);
      }
    } catch (error: any) {
      console.error('Failed to load brokerages:', error);
      alert('Error: Failed to load brokerages');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredBrokerages = brokerages.filter((brokerage: Brokerage) =>
    brokerage.display_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    brokerage.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderBrokerageItem = (item: Brokerage) => (
    <button
      key={item.id}
      className={`brokerage-card ${isDarkMode ? 'dark' : ''}`}
      onClick={() => onBrokerageSelected(item.slug)}
    >
      <img
        src={item.aws_s3_square_logo_url || item.aws_s3_logo_url}
        alt={item.display_name}
        className="brokerage-logo"
      />
      <div className="brokerage-info">
        <span className={`brokerage-name ${isDarkMode ? 'dark' : ''}`}>
          {item.display_name}
        </span>
        {item.description && (
          <span className={`brokerage-description ${isDarkMode ? 'dark' : ''}`}>
            {item.description}
          </span>
        )}
      </div>
    </button>
  );

  // Loading state - centered spinner and text
  if (isLoading) {
    return (
      <div className={`selection-loading-container ${isDarkMode ? 'dark' : ''}`}>
        <div className="spinner-large" />
        <span className={`loading-text ${isDarkMode ? 'dark' : ''}`}>Loading brokerages...</span>
      </div>
    );
  }

  return (
    <div className={`selection-screen-container ${isDarkMode ? 'dark' : ''}`}>
      {/* Header with back button - matches BrokerageConnectionScreen design */}
      <div className={`selection-header ${isDarkMode ? 'dark' : ''}`}>
        <button className={`selection-back-button ${isDarkMode ? 'dark' : ''}`} onClick={onBack}>
          <ArrowLeft size={24} color={isDarkMode ? '#ffffff' : '#000000'} />
        </button>
        <h1 className={`selection-header-title ${isDarkMode ? 'dark' : ''}`}>Select Brokerage</h1>
        <div className="selection-header-spacer" />
      </div>

      {/* Scrollable content area */}
      <div className="selection-content">
        {/* Brokerage Count */}
        <div className="count-container">
          <span className={`count-text ${isDarkMode ? 'dark' : ''}`}>
            {filteredBrokerages.length} brokerages available
          </span>
        </div>

        {/* Brokerages List */}
        <div className="list-content">
          {filteredBrokerages.map((item: Brokerage) => renderBrokerageItem(item))}
        </div>
      </div>
    </div>
  );
};

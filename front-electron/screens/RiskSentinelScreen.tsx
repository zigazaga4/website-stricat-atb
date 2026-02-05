/**
 * RiskSentinelScreen - Display AI Insider Risk Sentinel Alerts
 * Shows fraud detection and risk warning alerts from the autonomous AI agent
 * Features real-time streaming updates with smooth animations
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, RefreshCw, AlertTriangle, AlertCircle, Info, Shield, Clock, Filter, Zap, FileText, X } from 'react-feather';
import './RiskSentinelScreen.css';
import { API_ENDPOINTS, buildUrl } from '../config/api';
import { authService } from '../services/authService';
import { ArticleModal, extractArticleSources } from '../components/ArticleModal';

// Alert severity levels
type AlertSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

// Alert category types
type AlertCategory = 'GREY_ZONE_ACTIVITY' | 'WHALE_MOVEMENT' | 'OPTIONS_SWEEP' | 'INSTITUTIONAL_FLOW' | 'SENTIMENT_SHIFT' | 'PATTERN_WARNING' | 'NEWS_EVENT';

// Risk Sentinel Alert interface with animation state
interface RiskSentinelAlert {
  id: string;
  alert_id: string;
  timestamp: string;
  category: AlertCategory;
  severity: AlertSeverity;
  symbol: string | null;
  title: string;
  description: string;
  data: Record<string, any>;  // Contains relatedSymbols array
  source: string;
}

// Alert with animation state tracking
interface AlertWithAnimation extends RiskSentinelAlert {
  isNew?: boolean;
}

// Time range filter options
type TimeRangeFilter = 'ALL' | '24H' | '48H' | '7D' | '30D';

// Filter configuration passed from other screens
export interface RiskSentinelFilterConfig {
  symbol?: string;
  hoursBack?: number;
  severity?: AlertSeverity;
}

interface RiskSentinelScreenProps {
  onClose: () => void;
  isDarkMode?: boolean;
  initialFilters?: RiskSentinelFilterConfig;
}

// Severity filter type
type SeverityFilter = 'ALL' | AlertSeverity;

// Polling interval in milliseconds (15 seconds)
const POLLING_INTERVAL_MS = 15000;

// Time range options in hours
const TIME_RANGE_HOURS: Record<TimeRangeFilter, number | null> = {
  'ALL': null,
  '24H': 24,
  '48H': 48,
  '7D': 168,
  '30D': 720,
};

export const RiskSentinelScreen: React.FC<RiskSentinelScreenProps> = ({ onClose, isDarkMode = false, initialFilters }) => {
  const [alerts, setAlerts] = useState<AlertWithAnimation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>(initialFilters?.severity || 'ALL');
  const [symbolFilter, setSymbolFilter] = useState<string>(initialFilters?.symbol || '');
  const [timeRangeFilter, setTimeRangeFilter] = useState<TimeRangeFilter>(
    initialFilters?.hoursBack === 24 ? '24H' :
    initialFilters?.hoursBack === 48 ? '48H' :
    initialFilters?.hoursBack === 168 ? '7D' :
    initialFilters?.hoursBack === 720 ? '30D' : '24H'  // Default to 24H
  );
  const [isLiveUpdating, setIsLiveUpdating] = useState(!initialFilters?.symbol); // Disable live updates when filtering by symbol
  const [newAlertCount, setNewAlertCount] = useState(0);

  // Article modal state
  const [articleModalOpen, setArticleModalOpen] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<RiskSentinelAlert | null>(null);

  // Refs for tracking state across polling intervals
  const knownAlertIdsRef = useRef<Set<string>>(new Set());
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isInitialLoadRef = useRef(true);

  // Handler to open article modal
  const handleShowArticle = useCallback((alert: RiskSentinelAlert) => {
    setSelectedAlert(alert);
    setArticleModalOpen(true);
  }, []);

  // Handler to close article modal
  const handleCloseArticleModal = useCallback(() => {
    setArticleModalOpen(false);
    setSelectedAlert(null);
  }, []);

  // Fetch alerts from backend with optional background mode
  const fetchAlerts = useCallback(async (options: { showRefresh?: boolean; isBackground?: boolean } = {}) => {
    const { showRefresh = false, isBackground = false } = options;

    if (showRefresh) setIsRefreshing(true);
    else if (!isBackground) setIsLoading(true);

    if (!isBackground) setError(null);

    try {
      const { session } = await authService.getSession();
      if (!session?.access_token) {
        if (!isBackground) {
          setError('Not authenticated');
          setIsLoading(false);
          setIsRefreshing(false);
        }
        return;
      }

      // Build URL with query parameters based on filters
      let url = buildUrl(API_ENDPOINTS.RISK_SENTINEL_ALERTS);
      const params = new URLSearchParams();

      // Add symbol filter
      if (symbolFilter) {
        params.append('symbol', symbolFilter.toUpperCase());
      }

      // Add time range filter
      const hoursBack = TIME_RANGE_HOURS[timeRangeFilter];
      if (hoursBack) {
        params.append('hoursBack', hoursBack.toString());
      }

      if (params.toString()) {
        url += '?' + params.toString();
      }

      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${session.access_token}`, 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch alerts: ${response.statusText}`);
      }

      const data = await response.json();
      const fetchedAlerts: RiskSentinelAlert[] = data.alerts || [];

      // Process alerts and detect new ones
      setAlerts(prevAlerts => {
        const newAlertsWithAnimation: AlertWithAnimation[] = [];
        let newCount = 0;

        for (const alert of fetchedAlerts) {
          const isNewAlert = !knownAlertIdsRef.current.has(alert.id);

          // Mark as new only if not initial load and this is a genuinely new alert
          if (isNewAlert && !isInitialLoadRef.current) {
            newAlertsWithAnimation.push({ ...alert, isNew: true });
            newCount++;
          } else {
            // Check if alert exists in previous state to preserve animation state
            const existingAlert = prevAlerts.find(a => a.id === alert.id);
            newAlertsWithAnimation.push({
              ...alert,
              isNew: existingAlert?.isNew || false
            });
          }

          // Add to known IDs
          knownAlertIdsRef.current.add(alert.id);
        }

        // Update new alert count for indicator
        if (newCount > 0) {
          setNewAlertCount(prev => prev + newCount);

          // Clear new alert animation after delay
          setTimeout(() => {
            setAlerts(current =>
              current.map(a => ({ ...a, isNew: false }))
            );
          }, 3000);
        }

        return newAlertsWithAnimation;
      });

      // Mark initial load as complete
      isInitialLoadRef.current = false;

    } catch (err) {
      if (!isBackground) {
        setError(err instanceof Error ? err.message : 'Failed to fetch alerts');
      }
      console.error('[RiskSentinel] Fetch error:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [symbolFilter, timeRangeFilter]);

  // Initial load and re-fetch when filters change
  useEffect(() => {
    // Reset known alerts when filters change
    knownAlertIdsRef.current.clear();
    isInitialLoadRef.current = true;
    fetchAlerts();
  }, [fetchAlerts]);

  // Set up polling for real-time updates
  useEffect(() => {
    if (!isLiveUpdating) {
      // Clear interval if live updating is disabled
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
      return;
    }

    // Set up polling interval
    pollingIntervalRef.current = setInterval(() => {
      fetchAlerts({ isBackground: true });
    }, POLLING_INTERVAL_MS);

    // Cleanup on unmount or when live updating changes
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    };
  }, [isLiveUpdating, fetchAlerts]);

  // Reset new alert count when user scrolls or interacts
  const handleContentInteraction = useCallback(() => {
    if (newAlertCount > 0) {
      setNewAlertCount(0);
    }
  }, [newAlertCount]);

  // Get severity icon and color
  const getSeverityInfo = (severity: AlertSeverity) => {
    switch (severity) {
      case 'CRITICAL': return { icon: AlertTriangle, color: '#ef4444', bgColor: 'rgba(239, 68, 68, 0.1)' };
      case 'HIGH': return { icon: AlertCircle, color: '#f97316', bgColor: 'rgba(249, 115, 22, 0.1)' };
      case 'MEDIUM': return { icon: Info, color: '#eab308', bgColor: 'rgba(234, 179, 8, 0.1)' };
      case 'LOW': return { icon: Shield, color: '#22c55e', bgColor: 'rgba(34, 197, 94, 0.1)' };
      default: return { icon: Info, color: '#6b7280', bgColor: 'rgba(107, 114, 128, 0.1)' };
    }
  };

  // Get category display name
  const getCategoryDisplay = (category: AlertCategory) => {
    const names: Record<AlertCategory, string> = {
      GREY_ZONE_ACTIVITY: 'Grey Zone', WHALE_MOVEMENT: 'Whale Movement', OPTIONS_SWEEP: 'Options Sweep',
      INSTITUTIONAL_FLOW: 'Institutional Flow', SENTIMENT_SHIFT: 'Sentiment', PATTERN_WARNING: 'Pattern', NEWS_EVENT: 'News'
    };
    return names[category] || category;
  };

  // Format timestamp
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  // Filter alerts by severity
  const filteredAlerts = severityFilter === 'ALL' ? alerts : alerts.filter(a => a.severity === severityFilter);

  return (
    <div className={`risk-sentinel-container ${isDarkMode ? 'dark' : ''}`}>
      {/* Header */}
      <header className={`risk-sentinel-header ${isDarkMode ? 'dark' : ''}`}>
        <button className={`risk-sentinel-back-btn ${isDarkMode ? 'dark' : ''}`} onClick={onClose}>
          <ArrowLeft size={24} color={isDarkMode ? '#e8e8e8' : '#333333'} />
        </button>
        <div className="risk-sentinel-header-content">
          <div className="risk-sentinel-title-row">
            <h1 className={`risk-sentinel-title ${isDarkMode ? 'dark' : ''}`}>AI Insider Risk Sentinel</h1>
            {/* Live indicator */}
            {isLiveUpdating && (
              <div className={`live-indicator ${isDarkMode ? 'dark' : ''}`}>
                <span className="live-dot" />
                <span className="live-text">LIVE</span>
              </div>
            )}
          </div>
          <p className={`risk-sentinel-subtitle ${isDarkMode ? 'dark' : ''}`}>Autonomous fraud detection alerts</p>
        </div>
        <button
          className={`risk-sentinel-refresh-btn ${isDarkMode ? 'dark' : ''}`}
          onClick={() => fetchAlerts({ showRefresh: true })}
          disabled={isRefreshing}
        >
          <RefreshCw size={20} color={isDarkMode ? '#e8e8e8' : '#333333'} className={isRefreshing ? 'spinning' : ''} />
        </button>
      </header>

      {/* Filter Bar */}
      <div className={`risk-sentinel-filter-bar ${isDarkMode ? 'dark' : ''}`}>
        <Filter size={16} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
        {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as SeverityFilter[]).map((filter) => (
          <button key={filter} className={`risk-sentinel-filter-btn ${severityFilter === filter ? 'active' : ''} ${isDarkMode ? 'dark' : ''}`}
            onClick={() => setSeverityFilter(filter)}>
            {filter === 'ALL' ? 'All' : filter.charAt(0) + filter.slice(1).toLowerCase()}
          </button>
        ))}
        {/* Separator */}
        <div className="filter-separator" />
        {/* Symbol Filter */}
        <div className="filter-group-inline">
          <label className={`filter-label ${isDarkMode ? 'dark' : ''}`}>Symbol:</label>
          <input
            type="text"
            className={`filter-input ${isDarkMode ? 'dark' : ''}`}
            placeholder="e.g. AAPL"
            value={symbolFilter}
            onChange={(e) => setSymbolFilter(e.target.value.toUpperCase())}
          />
          {symbolFilter && (
            <button className="filter-clear-btn" onClick={() => setSymbolFilter('')} title="Clear">
              <X size={14} />
            </button>
          )}
        </div>
        {/* Separator */}
        <div className="filter-separator" />
        {/* Time Range Filter */}
        <div className="filter-group-inline">
          <label className={`filter-label ${isDarkMode ? 'dark' : ''}`}>Time:</label>
          {(['24H', '48H', '7D', '30D', 'ALL'] as TimeRangeFilter[]).map((range) => (
            <button
              key={range}
              className={`filter-range-btn ${timeRangeFilter === range ? 'active' : ''} ${isDarkMode ? 'dark' : ''}`}
              onClick={() => setTimeRangeFilter(range)}
            >
              {range === 'ALL' ? 'All' : range}
            </button>
          ))}
        </div>
        {/* New alerts indicator */}
        {newAlertCount > 0 && (
          <div className="new-alerts-badge">
            <Zap size={12} />
            <span>{newAlertCount} new</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="risk-sentinel-content" onScroll={handleContentInteraction} onClick={handleContentInteraction}>
        {isLoading ? (
          <div className="risk-sentinel-loading"><div className="loading-spinner" /><p className={isDarkMode ? 'dark' : ''}>Loading alerts...</p></div>
        ) : error ? (
          <div className="risk-sentinel-error"><AlertTriangle size={48} color="#ef4444" /><p>{error}</p>
            <button onClick={() => fetchAlerts()}>Retry</button></div>
        ) : filteredAlerts.length === 0 ? (
          <div className="risk-sentinel-empty"><Shield size={64} color={isDarkMode ? '#4ade80' : '#22c55e'} />
            <h3 className={isDarkMode ? 'dark' : ''}>All Clear</h3>
            <p className={isDarkMode ? 'dark' : ''}>No risk alerts detected. The AI sentinel is monitoring.</p></div>
        ) : (
          <div className="risk-sentinel-alerts-list">
            {filteredAlerts.map((alert) => {
              const severityInfo = getSeverityInfo(alert.severity);
              const SeverityIcon = severityInfo.icon;
              const isNewAlert = alert.isNew;
              return (
                <div
                  key={alert.id}
                  className={`risk-sentinel-alert-card ${isDarkMode ? 'dark' : ''} ${isNewAlert ? 'alert-new' : ''}`}
                  style={{ borderLeftColor: severityInfo.color }}
                >
                  {isNewAlert && <div className="new-alert-glow" style={{ backgroundColor: severityInfo.color }} />}
                  <div className="alert-header">
                    <div className="alert-severity" style={{ backgroundColor: severityInfo.bgColor }}>
                      <SeverityIcon size={16} color={severityInfo.color} />
                      <span style={{ color: severityInfo.color }}>{alert.severity}</span>
                    </div>
                    <div className="alert-meta">
                      {isNewAlert && <span className="new-badge">NEW</span>}
                      <Clock size={12} />
                      <span>{formatTimestamp(alert.timestamp)}</span>
                    </div>
                  </div>
                  <h4 className={`alert-title ${isDarkMode ? 'dark' : ''}`}>{alert.title}</h4>
                  <p className={`alert-description ${isDarkMode ? 'dark' : ''}`}>{alert.description}</p>
                  <div className="alert-footer">
                    <div className="alert-tags">
                      {/* Primary symbol */}
                      {alert.symbol && <span className="alert-tag symbol">{alert.symbol}</span>}
                      {/* Related symbols from data field */}
                      {alert.data?.relatedSymbols?.map((sym: string) => (
                        <span key={sym} className="alert-tag symbol related">{sym}</span>
                      ))}
                      <span className="alert-tag category">{getCategoryDisplay(alert.category)}</span>
                    </div>
                    {/* Show Article button - only if alert has article sources */}
                    {extractArticleSources(alert.data).length > 0 && (
                      <button
                        className={`show-article-btn ${isDarkMode ? 'dark' : ''}`}
                        onClick={() => handleShowArticle(alert)}
                      >
                        <FileText size={14} />
                        <span>Show Article</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Article Modal */}
      <ArticleModal
        isOpen={articleModalOpen}
        onClose={handleCloseArticleModal}
        alertTitle={selectedAlert?.title || ''}
        alertData={selectedAlert?.data || {}}
        isDarkMode={isDarkMode}
      />
    </div>
  );
};


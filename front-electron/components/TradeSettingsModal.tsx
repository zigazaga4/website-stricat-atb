import React, { useState, useEffect } from 'react';
import { Settings, X, AlertTriangle, Clock, TrendingDown, TrendingUp, Info } from 'react-feather';
import { ocoTradeService, OCOTrade } from '../services/ocoTradeService';
import './TradeSettingsModal.css';

// Valid poll interval options with labels
// 10s, 15min, 30min, 1h, 2h, 1d
const POLL_INTERVAL_OPTIONS = [
  { value: 10, label: '10 seconds' },
  { value: 900, label: '15 minutes' },
  { value: 1800, label: '30 minutes' },
  { value: 3600, label: '1 hour' },
  { value: 7200, label: '2 hours' },
  { value: 86400, label: '1 day' },
];

interface TradeSettingsModalProps {
  visible: boolean;
  onClose: () => void;
  ocoTrade: OCOTrade | null;
  isDarkMode?: boolean;
  onSuccess?: () => void;
}

export const TradeSettingsModal: React.FC<TradeSettingsModalProps> = ({
  visible,
  onClose,
  ocoTrade,
  isDarkMode = false,
  onSuccess,
}) => {
  // Local state for form fields
  const [ocoEnabled, setOcoEnabled] = useState(true);
  const [pollInterval, setPollInterval] = useState(10);
  const [trailingStopLossEnabled, setTrailingStopLossEnabled] = useState(true);
  const [trailingTakeProfitEnabled, setTrailingTakeProfitEnabled] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize form values from ocoTrade
  useEffect(() => {
    if (ocoTrade) {
      setOcoEnabled(ocoTrade.oco_enabled ?? true);
      setPollInterval(ocoTrade.poll_interval_seconds || 10);
      setTrailingStopLossEnabled(ocoTrade.trailing_stop_loss_enabled ?? true);
      setTrailingTakeProfitEnabled(ocoTrade.trailing_take_profit_enabled ?? true);
      setError(null);
    }
  }, [ocoTrade]);

  if (!visible || !ocoTrade) return null;

  // Entry price for display
  const entryPrice = ocoTrade.entry_price || 0;

  const handleSave = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const settings: {
        oco_enabled?: boolean;
        poll_interval_seconds?: number;
        trailing_stop_loss_enabled?: boolean;
        trailing_take_profit_enabled?: boolean;
      } = {};

      // Only include changed values
      if (ocoEnabled !== (ocoTrade.oco_enabled ?? true)) {
        settings.oco_enabled = ocoEnabled;
      }
      if (pollInterval !== (ocoTrade.poll_interval_seconds || 10)) {
        settings.poll_interval_seconds = pollInterval;
      }
      if (trailingStopLossEnabled !== (ocoTrade.trailing_stop_loss_enabled ?? true)) {
        settings.trailing_stop_loss_enabled = trailingStopLossEnabled;
      }
      if (trailingTakeProfitEnabled !== (ocoTrade.trailing_take_profit_enabled ?? true)) {
        settings.trailing_take_profit_enabled = trailingTakeProfitEnabled;
      }

      // If no changes, just close
      if (Object.keys(settings).length === 0) {
        onClose();
        return;
      }

      const result = await ocoTradeService.updateOCOSettings(ocoTrade.id, settings);

      if (!result.success) {
        setError(result.error || 'Failed to update settings');
        return;
      }

      onSuccess?.();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to update settings');
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  };

  return (
    <div className="settings-modal-overlay" onClick={onClose}>
      <div
        className={`settings-modal-content ${isDarkMode ? 'dark' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="settings-modal-header">
          <div className="settings-modal-header-left">
            <Settings size={24} color={isDarkMode ? '#e8e8e8' : '#333'} />
            <span className={`settings-modal-title ${isDarkMode ? 'dark' : ''}`}>
              OCO Settings
            </span>
          </div>
          <button className="settings-modal-close" onClick={onClose}>
            <X size={20} color={isDarkMode ? '#e8e8e8' : '#333'} />
          </button>
        </div>

        {/* Symbol Info */}
        <div className={`settings-symbol-info ${isDarkMode ? 'dark' : ''}`}>
          <span className="settings-symbol">{ocoTrade.symbol}</span>
          <span className="settings-price">Entry: {formatCurrency(entryPrice)}</span>
        </div>

        <div className="settings-modal-scroll">
          {/* OCO Enabled Toggle */}
          <div className="settings-group">
            <div className="settings-toggle-row">
              <label className={`settings-label ${isDarkMode ? 'dark' : ''}`}>
                OCO Monitoring Enabled
              </label>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={ocoEnabled}
                  onChange={(e) => setOcoEnabled(e.target.checked)}
                />
                <span className="toggle-slider" />
              </label>
            </div>
            {!ocoEnabled && (
              <div className="settings-warning">
                <AlertTriangle size={14} color="#f59e0b" />
                <span>OCO monitoring is disabled for this trade</span>
              </div>
            )}
          </div>

          {/* Poll Interval Selector */}
          <div className="settings-group">
            <label className={`settings-label ${isDarkMode ? 'dark' : ''}`}>
              <Clock size={16} /> Monitoring Frequency
            </label>
            <select
              className={`settings-select ${isDarkMode ? 'dark' : ''}`}
              value={pollInterval}
              onChange={(e) => setPollInterval(parseInt(e.target.value))}
            >
              {POLL_INTERVAL_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Trailing Stop Loss Toggle */}
          <div className="settings-group">
            <div className="settings-toggle-row">
              <label className={`settings-label ${isDarkMode ? 'dark' : ''}`}>
                <TrendingDown size={16} color="#ef4444" /> Trailing Stop Loss
              </label>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={trailingStopLossEnabled}
                  onChange={(e) => setTrailingStopLossEnabled(e.target.checked)}
                />
                <span className="toggle-slider" />
              </label>
            </div>
            <span className={`settings-hint ${isDarkMode ? 'dark' : ''}`}>
              {trailingStopLossEnabled
                ? 'Stop loss will trail price up to lock in profits'
                : 'Stop loss will remain fixed at original position'}
            </span>
          </div>

          {/* Trailing Take Profit Toggle */}
          <div className="settings-group">
            <div className="settings-toggle-row">
              <label className={`settings-label ${isDarkMode ? 'dark' : ''}`}>
                <TrendingUp size={16} color="#10b981" /> Trailing Take Profit
              </label>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={trailingTakeProfitEnabled}
                  onChange={(e) => setTrailingTakeProfitEnabled(e.target.checked)}
                />
                <span className="toggle-slider" />
              </label>
            </div>
            <span className={`settings-hint ${isDarkMode ? 'dark' : ''}`}>
              {trailingTakeProfitEnabled
                ? 'Take profit will trail price up as gains increase'
                : 'Take profit will remain fixed at original position'}
            </span>
          </div>

          {/* Educational Info Box - Polling Frequency & Trailing Take Profit Interaction */}
          {trailingTakeProfitEnabled && (
            <div className={`settings-info-box ${isDarkMode ? 'dark' : ''}`}>
              <div className="settings-info-header">
                <Info size={16} color="#3b82f6" />
                <span>How Monitoring Frequency Affects Trailing Take Profit</span>
              </div>
              <div className="settings-info-content">
                {pollInterval <= 60 ? (
                  <>
                    <p className="settings-info-highlight short-interval">
                      <strong>Short interval ({POLL_INTERVAL_OPTIONS.find(o => o.value === pollInterval)?.label}):</strong>
                    </p>
                    <ul className="settings-info-list">
                      <li>Take profit will trail away frequently, rarely getting hit</li>
                      <li>Profits primarily come from trailing stop loss locking gains</li>
                      <li>Maximizes profit potential but risks giving back gains on sudden reversals</li>
                    </ul>
                  </>
                ) : pollInterval >= 86400 ? (
                  <>
                    <p className="settings-info-highlight long-interval">
                      <strong>Long interval ({POLL_INTERVAL_OPTIONS.find(o => o.value === pollInterval)?.label}):</strong>
                    </p>
                    <ul className="settings-info-list">
                      <li>Higher chance of hitting take profit before it trails away</li>
                      <li>Captures profits earlier but may leave money on the table</li>
                      <li>Good for volatile assets or when you want to secure gains</li>
                    </ul>
                  </>
                ) : (
                  <>
                    <p className="settings-info-highlight medium-interval">
                      <strong>Medium interval ({POLL_INTERVAL_OPTIONS.find(o => o.value === pollInterval)?.label}):</strong>
                    </p>
                    <ul className="settings-info-list">
                      <li>Balanced approach between capturing gains and letting profits run</li>
                      <li>Take profit may be hit during rapid moves, trail away during slow climbs</li>
                    </ul>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="settings-error">
              <AlertTriangle size={14} color="#ef4444" />
              <span>{error}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="settings-button-row">
            <button
              className={`settings-btn settings-cancel-btn ${isDarkMode ? 'dark' : ''}`}
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              className="settings-btn settings-save-btn"
              onClick={handleSave}
              disabled={isLoading}
            >
              {isLoading ? <span className="spinner" /> : 'Save Settings'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


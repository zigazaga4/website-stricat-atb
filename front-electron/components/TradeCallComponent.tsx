import React, { useState, useMemo } from 'react';
import {
  TrendingUpIcon,
  TrendingDownIcon,
  AlertTriangleIcon,
  EyeIcon,
  XIcon,
  DollarSignIcon,
  ClockIcon,
  CheckIcon,
  CloseCircleIcon,
  SettingsIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from './icons/SvgIcons';
import './TradeCallComponent.css';

/**
 * Formats an OCC option symbol into a human-readable string.
 * Example: "O:QQQ251204C00624000" -> "QQQ $624 Call 12/04"
 * OCC format: O:SYMBOL + YYMMDD + C/P + strike*1000 (8 digits)
 */
const formatOptionSymbol = (optionSymbol: string): string => {
  // Remove "O:" prefix if present
  const symbol = optionSymbol.startsWith('O:') ? optionSymbol.slice(2) : optionSymbol;

  // OCC format: SYMBOL (1-6 chars) + YYMMDD (6 chars) + C/P (1 char) + strike (8 chars)
  // Find where the date starts by looking for the pattern from the end
  // Strike is always 8 digits, C/P is 1 char, date is 6 digits
  const strikeAndType = symbol.slice(-9); // Last 9 chars: C/P + 8 digit strike
  const dateStr = symbol.slice(-15, -9); // 6 chars before that: YYMMDD
  const underlying = symbol.slice(0, -15); // Everything before that: underlying symbol

  // Validate we have enough data
  if (underlying.length === 0 || dateStr.length !== 6 || strikeAndType.length !== 9) {
    // Return original if parsing fails
    return optionSymbol;
  }

  const optionType = strikeAndType[0] === 'C' ? 'Call' : 'Put';
  const strikeRaw = parseInt(strikeAndType.slice(1), 10);
  const strike = strikeRaw / 1000; // Strike is stored as price * 1000

  // Parse date: YYMMDD
  const month = dateStr.slice(2, 4);
  const day = dateStr.slice(4, 6);

  // Format strike price (remove decimals if whole number)
  const strikeFormatted = strike % 1 === 0 ? strike.toString() : strike.toFixed(2);

  return `${underlying} $${strikeFormatted} ${optionType} ${month}/${day}`;
};

// Interface for modified trade arguments that can be passed to onApprove
export interface ModifiedTradeArgs {
  takeProfitPercent?: number | null;  // null = disabled
  stopLossPercent?: number | null;    // null = disabled
  trailingStopEnabled?: boolean;
  volatilityScore?: number;
}

interface TradeCallComponentProps {
  toolCallId?: string;
  toolName?: string;
  toolArguments?: string;
  toolResult?: any;
  isComplete: boolean;
  requiresApproval?: boolean;
  approvalStatus?: 'pending' | 'approved' | 'rejected';
  onApprove?: (toolCallId: string, modifiedArgs?: ModifiedTradeArgs) => void;
  onReject?: (toolCallId: string) => void;
}

export const TradeCallComponent: React.FC<TradeCallComponentProps> = ({
  toolCallId,
  toolName,
  toolArguments,
  toolResult,
  isComplete,
  requiresApproval,
  approvalStatus,
  onApprove,
  onReject,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Editable OCO settings state
  const [takeProfitEnabled, setTakeProfitEnabled] = useState(true);
  const [stopLossEnabled, setStopLossEnabled] = useState(true);
  const [trailingStopEnabled, setTrailingStopEnabled] = useState(true);
  const [takeProfitPercent, setTakeProfitPercent] = useState<number>(5);
  const [stopLossPercent, setStopLossPercent] = useState<number>(3);
  const [volatilityScore, setVolatilityScore] = useState<number>(50);
  const [settingsInitialized, setSettingsInitialized] = useState(false);

  const handleApprove = () => {
    if (toolCallId && onApprove) {
      // Build modified args based on user settings
      const modifiedArgs: ModifiedTradeArgs = {
        takeProfitPercent: takeProfitEnabled ? takeProfitPercent : null,
        stopLossPercent: stopLossEnabled ? stopLossPercent : null,
        trailingStopEnabled: trailingStopEnabled,
        volatilityScore: volatilityScore,
      };
      onApprove(toolCallId, modifiedArgs);
    }
  };

  const handleReject = () => {
    if (toolCallId && onReject) {
      onReject(toolCallId);
    }
  };

  // Helper function to extract fields from partial JSON during streaming
  // Uses regex to find complete key-value pairs even if JSON is incomplete
  const extractPartialJsonFields = (partialJson: string): any => {
    const result: any = {};

    // Match patterns like "key": "value" or "key": number
    const stringPattern = /"(\w+)":\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g;
    const numberPattern = /"(\w+)":\s*([\d.]+)/g;

    let match;
    while ((match = stringPattern.exec(partialJson)) !== null) {
      result[match[1]] = match[2];
    }
    while ((match = numberPattern.exec(partialJson)) !== null) {
      result[match[1]] = parseFloat(match[2]);
    }

    return result;
  };

  // Parse trade data - memoized to prevent re-parsing on every render
  // CRITICAL: Always parse toolArguments FIRST to preserve original trade parameters,
  // then merge toolResult data. This ensures trade info (symbol, comments, etc.) is
  // never lost, even when trades fail with error results.
  // STREAMING: When JSON parsing fails (incomplete JSON), extract available fields using regex
  const { tradeData, tradeAnalysis, orderDetails, errorInfo, isParsingIncomplete } = useMemo(() => {
    let parsedTradeData: any = {};
    let parsedTradeAnalysis: any = {};
    let parsedOrderDetails: any = {};
    let parsedErrorInfo: any = null;
    let parsingIncomplete = false;

    try {
      // STEP 1: Parse toolArguments first (original trade request parameters)
      // This contains: symbol, action, quantity, orderType, trade_comment, risk_level, etc.
      if (toolArguments) {
        // Sanitize JSON string by removing invalid newlines within string values
        let sanitizedArgs = toolArguments;
        if (typeof toolArguments === 'string') {
          // Replace literal newlines within JSON string values (but not escaped \n)
          sanitizedArgs = toolArguments.replace(/([^\\])\n/g, '$1');
        }
        const argsData = typeof sanitizedArgs === 'string' ? JSON.parse(sanitizedArgs) : sanitizedArgs;
        parsedTradeData = { ...argsData };
        console.log('[TradeCallComponent] Parsed toolArguments (original trade params):', {
          action: parsedTradeData.action,
          symbol: parsedTradeData.symbol,
          optionSymbol: parsedTradeData.optionSymbol,
          assetType: parsedTradeData.assetType,
          quantity: parsedTradeData.quantity,
          risk_level: parsedTradeData.risk_level,
          trade_comment: parsedTradeData.trade_comment?.substring(0, 50) + '...',
        });
      }

      // STEP 2: Parse toolResult and merge (execution results or error)
      // On success: contains tradeAnalysis, orderDetails (brokerage_order_id, etc.)
      // On error: contains status: "error", message: "..."
      if (toolResult) {
        const resultData = typeof toolResult === 'string' ? JSON.parse(toolResult) : toolResult;

        // Check if this is an error result
        if (resultData.status === 'error') {
          parsedErrorInfo = {
            message: resultData.message,
            timestamp: resultData.timestamp,
          };
          console.log('[TradeCallComponent] Trade execution failed:', parsedErrorInfo.message);
        } else {
          // Success result - merge additional data
          parsedTradeAnalysis = resultData.tradeAnalysis || {};
          parsedOrderDetails = resultData.orderDetails || {};

          // Merge result data, but preserve original trade params if they exist
          parsedTradeData = {
            ...parsedTradeData,  // Original params from toolArguments (preserved)
            ...resultData,       // Result data
            ...parsedTradeAnalysis,  // Trade analysis from result
          };

          console.log('[TradeCallComponent] Trade execution succeeded:', {
            orderId: parsedOrderDetails.brokerage_order_id,
            symbol: parsedTradeData.symbol,
            optionSymbol: parsedTradeData.optionSymbol,
          });
        }
      }
    } catch (e) {
      // JSON parsing failed - likely incomplete JSON during streaming
      // Try to extract whatever fields we can from the partial JSON
      console.log('[TradeCallComponent] JSON parsing incomplete, extracting partial fields');
      parsingIncomplete = true;

      if (toolArguments && typeof toolArguments === 'string') {
        parsedTradeData = extractPartialJsonFields(toolArguments);
        console.log('[TradeCallComponent] Extracted partial fields:', parsedTradeData);
      }
    }

    return {
      tradeData: parsedTradeData,
      tradeAnalysis: parsedTradeAnalysis,
      orderDetails: parsedOrderDetails,
      errorInfo: parsedErrorInfo,
      isParsingIncomplete: parsingIncomplete,
    };
  }, [toolResult, toolArguments]); // Only re-parse when these props change

  // Initialize editable settings from trade data (once, when data is available)
  React.useEffect(() => {
    if (!settingsInitialized && tradeData && Object.keys(tradeData).length > 0) {
      // Extract stop loss and take profit from trade data
      // These can come from different places depending on the tool
      const tp = tradeData.takeProfit?.percentage || tradeData.takeProfitPercentage;
      const sl = tradeData.stopLoss?.percentage || tradeData.stopLossPercentage;
      const vol = tradeData.volatilityScore;

      if (tp !== undefined) {
        setTakeProfitPercent(Math.abs(Number(tp)));
        setTakeProfitEnabled(true);
      }
      if (sl !== undefined) {
        setStopLossPercent(Math.abs(Number(sl)));
        setStopLossEnabled(true);
      }
      if (vol !== undefined) {
        setVolatilityScore(Number(vol));
        setTrailingStopEnabled(true);
      }

      setSettingsInitialized(true);
      console.log('[TradeCallComponent] Initialized OCO settings:', { tp, sl, vol });
    }
  }, [tradeData, settingsInitialized]);

  // Check if this is a trade tool that has OCO settings
  const hasOCOSettings = toolName === 'execute_trade' || toolName === 'place_oco_on_existing_holdings';

  // Check if we have minimal data to display the trade card
  // For OPTIONS, the symbol is in optionSymbol field (OCC format e.g., "O:SPY251205C00600000")
  const hasMinimalData = tradeData.symbol || tradeData.optionSymbol || tradeData.action;

  // Compute display symbol - use formatted optionSymbol for OPTIONS trades, symbol for others
  const displaySymbol = tradeData.assetType === 'OPTION'
    ? (tradeData.optionSymbol ? formatOptionSymbol(tradeData.optionSymbol) : tradeData.symbol)
    : tradeData.symbol || tradeData.optionSymbol;

  // Compute display unit - "contracts" for OPTIONS, "units" for CRYPTO, "shares" for others
  const displayUnit = tradeData.assetType === 'OPTION'
    ? 'contracts'
    : tradeData.assetType === 'CRYPTO'
      ? 'units'
      : 'shares';

  // Determine trade direction and color
  const isBuy = tradeData.action?.includes('BUY');
  const tradeColor = isBuy ? '#10b981' : '#ef4444';
  const TradeIcon = isBuy ? TrendingUpIcon : TrendingDownIcon;

  // Risk level color
  const getRiskColor = (risk: string) => {
    switch (risk?.toLowerCase()) {
      case 'low': return '#10b981';
      case 'medium': return '#f59e0b';
      case 'high': return '#ef4444';
      case 'very high': return '#dc2626';
      default: return '#6b7280';
    }
  };

  const riskColor = getRiskColor(tradeData.risk_level);

  // Determine status display
  const getStatusDisplay = () => {
    if (errorInfo) {
      return { text: 'Trade Failed', color: '#ef4444' };
    }
    if (isComplete) {
      return { text: 'Trade Executed', color: '#10b981' };
    }
    return { text: 'Executing Trade...', color: '#f59e0b' };
  };

  const statusDisplay = getStatusDisplay();

  // Show loading state when streaming and no data is available yet
  if (!isComplete && !hasMinimalData) {
    return (
      <div className="trade-card-container">
        <div className="trade-card-header">
          <div className="trade-card-header-left">
            <div className="status-dot status-dot-pulse" style={{ backgroundColor: '#f59e0b' }} />
            <span className="header-text">Preparing Trade...</span>
          </div>
        </div>
        <div className="summary-container">
          <div className="icon-circle" style={{ backgroundColor: '#6366f120' }}>
            <ClockIcon size={24} color="#6366f1" />
          </div>
          <div className="summary-text">
            <span className="trade-title">Loading trade details...</span>
            <span className="trade-subtitle">Receiving order parameters</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Compact Trade Card */}
      <div className="trade-card-container">
        {/* Header */}
        <div className="trade-card-header">
          <div className="trade-card-header-left">
            <div className="status-dot" style={{ backgroundColor: statusDisplay.color }} />
            <span className="header-text">{statusDisplay.text}</span>
          </div>
          <button className="eye-button" onClick={() => setShowModal(true)}>
            <EyeIcon size={20} color="#667eea" />
          </button>
        </div>

        {/* Trade Summary */}
        <div className="summary-container">
          <div className="icon-circle" style={{ backgroundColor: tradeColor + '20' }}>
            <TradeIcon size={24} color={tradeColor} />
          </div>
          <div className="summary-text">
            <span className="trade-title">{isBuy ? 'BUY' : 'SELL'} {displaySymbol || 'Loading...'}</span>
            <span className="trade-subtitle">
              {tradeData.quantity || '...'} {displayUnit} - {tradeData.orderType || '...'}
            </span>
          </div>
        </div>

        {/* Risk Badge */}
        {tradeData.risk_level && (
          <div className="risk-badge">
            <AlertTriangleIcon size={14} color={riskColor} />
            <span className="risk-text" style={{ color: riskColor }}>{tradeData.risk_level} Risk</span>
          </div>
        )}

        {/* Quick Stats */}
        <div className="quick-stats">
          {tradeData.limitPrice && (
            <div className="stat-item">
              <DollarSignIcon size={14} color="#9ca3af" />
              <span className="stat-text">Limit: ${tradeData.limitPrice}</span>
            </div>
          )}
          {tradeData.time_horizon && (
            <div className="stat-item">
              <ClockIcon size={14} color="#9ca3af" />
              <span className="stat-text">{tradeData.time_horizon}</span>
            </div>
          )}
        </div>

        {/* OCO Settings - Editable when pending approval */}
        {requiresApproval && approvalStatus === 'pending' && hasOCOSettings && (
          <div className="oco-settings-section">
            <button
              className="oco-settings-toggle"
              onClick={() => setShowSettings(!showSettings)}
            >
              <SettingsIcon size={16} color="#9ca3af" />
              <span className="oco-settings-toggle-text">Trade Settings</span>
              {showSettings ? (
                <ChevronUpIcon size={16} color="#9ca3af" />
              ) : (
                <ChevronDownIcon size={16} color="#9ca3af" />
              )}
            </button>

            {showSettings && (
              <div className="oco-settings-panel">
                {/* Take Profit */}
                <div className="oco-setting-row">
                  <div className="oco-setting-label-row">
                    <label className="oco-setting-checkbox">
                      <input
                        type="checkbox"
                        checked={takeProfitEnabled}
                        onChange={(e) => setTakeProfitEnabled(e.target.checked)}
                      />
                      <span className="oco-setting-label">Take Profit</span>
                    </label>
                  </div>
                  {takeProfitEnabled && (
                    <div className="oco-setting-input-row">
                      <input
                        type="number"
                        className="oco-setting-input"
                        value={takeProfitPercent}
                        onChange={(e) => setTakeProfitPercent(Math.max(0.1, parseFloat(e.target.value) || 0))}
                        min="0.1"
                        step="0.1"
                      />
                      <span className="oco-setting-unit">%</span>
                    </div>
                  )}
                </div>

                {/* Stop Loss */}
                <div className="oco-setting-row">
                  <div className="oco-setting-label-row">
                    <label className="oco-setting-checkbox">
                      <input
                        type="checkbox"
                        checked={stopLossEnabled}
                        onChange={(e) => setStopLossEnabled(e.target.checked)}
                      />
                      <span className="oco-setting-label">Stop Loss</span>
                    </label>
                  </div>
                  {stopLossEnabled && (
                    <div className="oco-setting-input-row">
                      <input
                        type="number"
                        className="oco-setting-input"
                        value={stopLossPercent}
                        onChange={(e) => setStopLossPercent(Math.max(0.1, parseFloat(e.target.value) || 0))}
                        min="0.1"
                        step="0.1"
                      />
                      <span className="oco-setting-unit">%</span>
                    </div>
                  )}
                </div>

                {/* Trailing Stop Loss */}
                {stopLossEnabled && (
                  <div className="oco-setting-row">
                    <div className="oco-setting-label-row">
                      <label className="oco-setting-checkbox">
                        <input
                          type="checkbox"
                          checked={trailingStopEnabled}
                          onChange={(e) => setTrailingStopEnabled(e.target.checked)}
                        />
                        <span className="oco-setting-label">Trailing Stop & Break-Even</span>
                      </label>
                    </div>
                    {trailingStopEnabled && (
                      <div className="oco-setting-input-row">
                        <span className="oco-setting-sublabel">Volatility:</span>
                        <input
                          type="range"
                          className="oco-setting-slider"
                          value={volatilityScore}
                          onChange={(e) => setVolatilityScore(parseInt(e.target.value))}
                          min="1"
                          max="100"
                        />
                        <span className="oco-setting-value">{volatilityScore}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Summary */}
                <div className="oco-settings-summary">
                  {takeProfitEnabled && <span className="oco-summary-item oco-profit">TP: +{takeProfitPercent}%</span>}
                  {stopLossEnabled && <span className="oco-summary-item oco-loss">SL: -{stopLossPercent}%</span>}
                  {stopLossEnabled && trailingStopEnabled && (
                    <span className="oco-summary-item oco-trailing">Trailing ON</span>
                  )}
                  {stopLossEnabled && !trailingStopEnabled && (
                    <span className="oco-summary-item oco-fixed">Fixed SL</span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Approval Buttons */}
        {requiresApproval && approvalStatus === 'pending' && (
          <div className="approval-buttons">
            <button className="approval-button reject-button" onClick={handleReject}>
              <CloseCircleIcon size={18} color="#ffffff" />
              <span>Reject Trade</span>
            </button>
            <button className="approval-button approve-button" onClick={handleApprove}>
              <CheckIcon size={18} color="#ffffff" />
              <span>Execute Trade</span>
            </button>
          </div>
        )}

        {/* Approval Status */}
        {approvalStatus === 'approved' && !errorInfo && (
          <div className="status-banner approved">
            <CheckIcon size={16} color="#10b981" />
            <span className="approved-text">Trade Approved - Executing...</span>
          </div>
        )}
        {approvalStatus === 'rejected' && (
          <div className="status-banner rejected">
            <CloseCircleIcon size={16} color="#ef4444" />
            <span className="rejected-text">Trade Rejected</span>
          </div>
        )}

        {/* Error Banner - Shows when trade execution fails (simplified - no technical details) */}
        {errorInfo && (
          <div className="error-banner">
            <AlertTriangleIcon size={16} color="#ef4444" />
            <div className="error-text-container">
              <span className="error-title">Trade Failed</span>
            </div>
          </div>
        )}
      </div>

      {/* Detailed Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-container" onClick={e => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="modal-header">
              <div className="modal-header-left">
                <div className="icon-circle" style={{ backgroundColor: tradeColor + '20' }}>
                  <TradeIcon size={24} color={tradeColor} />
                </div>
                <div>
                  <span className="modal-title">Trade Details</span>
                  <span className="modal-subtitle">{isBuy ? 'BUY' : 'SELL'} {displaySymbol}</span>
                </div>
              </div>
              <button className="close-button" onClick={() => setShowModal(false)}>
                <XIcon size={24} color="#9ca3af" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="modal-body">
              {/* Error Section - Shows when trade execution fails (simplified - no technical details) */}
              {errorInfo && (
                <div className="section">
                  <div className="modal-error-card">
                    <div className="modal-error-header">
                      <AlertTriangleIcon size={24} color="#ef4444" />
                      <span className="modal-error-title">Trade Failed</span>
                    </div>
                    <span className="modal-error-message">The AI assistant will explain what went wrong.</span>
                  </div>
                </div>
              )}

              {/* Trade Parameters */}
              <div className="section">
                <span className="section-title">Trade Parameters</span>
                <div className="info-grid">
                  <InfoRow label="Asset Type" value={tradeData.assetType} />
                  <InfoRow label="Action" value={tradeData.action} />
                  <InfoRow label="Quantity" value={tradeData.quantity?.toString()} />
                  <InfoRow label="Order Type" value={tradeData.orderType} />
                  <InfoRow label="Time in Force" value={tradeData.timeInForce} />
                  {tradeData.limitPrice && <InfoRow label="Limit Price" value={`$${tradeData.limitPrice}`} />}
                  {tradeData.stopPrice && <InfoRow label="Stop Price" value={`$${tradeData.stopPrice}`} />}
                </div>
              </div>

              {/* Trade Analysis */}
              {tradeData.trade_comment && (
                <div className="section">
                  <span className="section-title">Trade Rationale</span>
                  <p className="comment-text">{tradeData.trade_comment}</p>
                </div>
              )}

              {/* Risk Assessment */}
              <div className="section">
                <span className="section-title">Risk Assessment</span>
                <div className="risk-card" style={{ borderLeftColor: riskColor }}>
                  <div className="risk-header">
                    <AlertTriangleIcon size={20} color={riskColor} />
                    <span className="risk-level" style={{ color: riskColor }}>
                      {tradeData.risk_level || 'Not Assessed'}
                    </span>
                  </div>
                  {tradeData.market_context && (
                    <p className="risk-description">{tradeData.market_context}</p>
                  )}
                </div>
              </div>

              {/* Expected Outcome */}
              {tradeData.expected_outcome && (
                <div className="section">
                  <span className="section-title">Expected Outcome</span>
                  <p className="outcome-text">{tradeData.expected_outcome}</p>
                </div>
              )}

              {/* Stop Loss & Take Profit */}
              {(tradeData.stop_loss_rationale || tradeData.take_profit_rationale) && (
                <div className="section">
                  <span className="section-title">Exit Strategy</span>
                  {tradeData.stop_loss_rationale && (
                    <div className="exit-card">
                      <span className="exit-label">Stop Loss</span>
                      <p className="exit-text">{tradeData.stop_loss_rationale}</p>
                    </div>
                  )}
                  {tradeData.take_profit_rationale && (
                    <div className="exit-card">
                      <span className="exit-label">Take Profit</span>
                      <p className="exit-text">{tradeData.take_profit_rationale}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Additional Info */}
              <div className="section">
                <span className="section-title">Additional Information</span>
                <div className="info-grid">
                  {tradeData.time_horizon && <InfoRow label="Time Horizon" value={tradeData.time_horizon} />}
                  {tradeData.confidence_level && <InfoRow label="Confidence" value={tradeData.confidence_level} />}
                  {orderDetails.brokerage_order_id && <InfoRow label="Order ID" value={orderDetails.brokerage_order_id} />}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Helper component for info rows
const InfoRow: React.FC<{ label: string; value?: string }> = ({ label, value }) => {
  if (!value) return null;
  return (
    <div className="info-row">
      <span className="info-label">{label}</span>
      <span className="info-value">{value}</span>
    </div>
  );
};
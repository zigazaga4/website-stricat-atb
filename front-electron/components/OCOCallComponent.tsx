import React, { useState, useMemo } from 'react';
import {
  ShieldIcon,
  AlertTriangleIcon,
  EyeIcon,
  XIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  CheckIcon,
  CloseCircleIcon,
  ClockIcon,
} from './icons/SvgIcons';
import './OCOCallComponent.css';

/**
 * OCOCallComponent - Displays OCO (One-Cancels-Other) order placement with accept/reject buttons
 * Used when AI agent wants to place stop loss and take profit on existing holdings
 */

interface OCOCallComponentProps {
  toolCallId?: string;
  toolName?: string;
  toolArguments?: string;
  toolResult?: any;
  isComplete: boolean;
  requiresApproval?: boolean;
  approvalStatus?: 'pending' | 'approved' | 'rejected';
  onApprove?: (toolCallId: string) => void;
  onReject?: (toolCallId: string) => void;
}

export const OCOCallComponent: React.FC<OCOCallComponentProps> = ({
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

  const handleApprove = () => {
    if (toolCallId && onApprove) {
      onApprove(toolCallId);
    }
  };

  const handleReject = () => {
    if (toolCallId && onReject) {
      onReject(toolCallId);
    }
  };

  // Helper function to extract fields from partial JSON during streaming
  const extractPartialJsonFields = (partialJson: string): any => {
    const result: any = {};
    const stringPattern = /"(\w+)":\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g;
    const numberPattern = /"(\w+)":\s*([-\d.]+)/g;

    let match;
    while ((match = stringPattern.exec(partialJson)) !== null) {
      result[match[1]] = match[2];
    }
    while ((match = numberPattern.exec(partialJson)) !== null) {
      result[match[1]] = parseFloat(match[2]);
    }

    return result;
  };

  // Parse OCO data
  const { ocoData, errorInfo, isParsingIncomplete } = useMemo(() => {
    let parsedOCOData: any = {};
    let parsedErrorInfo: any = null;
    let parsingIncomplete = false;

    try {
      if (toolArguments) {
        let sanitizedArgs = toolArguments;
        if (typeof toolArguments === 'string') {
          sanitizedArgs = toolArguments.replace(/([^\\])\n/g, '$1');
        }
        const argsData = typeof sanitizedArgs === 'string' ? JSON.parse(sanitizedArgs) : sanitizedArgs;
        parsedOCOData = { ...argsData };
      }

      if (toolResult) {
        const resultData = typeof toolResult === 'string' ? JSON.parse(toolResult) : toolResult;
        if (resultData.status === 'error') {
          parsedErrorInfo = {
            message: resultData.message,
            errorType: resultData.errorType,
          };
        } else {
          parsedOCOData = { ...parsedOCOData, ...resultData };
        }
      }
    } catch (e) {
      parsingIncomplete = true;
      if (toolArguments && typeof toolArguments === 'string') {
        parsedOCOData = extractPartialJsonFields(toolArguments);
      }
    }

    return {
      ocoData: parsedOCOData,
      errorInfo: parsedErrorInfo,
      isParsingIncomplete: parsingIncomplete,
    };
  }, [toolResult, toolArguments]);

  // Check if we have minimal data to display
  const hasMinimalData = ocoData.symbol || ocoData.quantity;

  // Compute display unit based on asset type
  const displayUnit = ocoData.assetType === 'OPTION'
    ? 'contracts'
    : ocoData.assetType === 'CRYPTO'
      ? 'units'
      : 'shares';

  // Determine status display
  const getStatusDisplay = () => {
    if (errorInfo) {
      return { text: 'OCO Failed', color: '#ef4444' };
    }
    if (isComplete) {
      return { text: 'OCO Active', color: '#10b981' };
    }
    return { text: 'Setting Up OCO...', color: '#f59e0b' };
  };

  const statusDisplay = getStatusDisplay();

  // Show loading state when streaming and no data is available yet
  if (!isComplete && !hasMinimalData) {
    return (
      <div className="oco-card-container">
        <div className="oco-card-header">
          <div className="oco-card-header-left">
            <div className="status-dot status-dot-pulse" style={{ backgroundColor: '#f59e0b' }} />
            <span className="header-text">Preparing OCO Order...</span>
          </div>
        </div>
        <div className="summary-container">
          <div className="icon-circle" style={{ backgroundColor: '#6366f120' }}>
            <ClockIcon size={24} color="#6366f1" />
          </div>
          <div className="summary-text">
            <span className="oco-title">Loading OCO details...</span>
            <span className="oco-subtitle">Receiving order parameters</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Compact OCO Card */}
      <div className="oco-card-container">
        {/* Header */}
        <div className="oco-card-header">
          <div className="oco-card-header-left">
            <div className="status-dot" style={{ backgroundColor: statusDisplay.color }} />
            <span className="header-text">{statusDisplay.text}</span>
          </div>
          <button className="eye-button" onClick={() => setShowModal(true)}>
            <EyeIcon size={20} color="#667eea" />
          </button>
        </div>

        {/* OCO Summary */}
        <div className="summary-container">
          <div className="icon-circle" style={{ backgroundColor: '#6366f120' }}>
            <ShieldIcon size={24} color="#6366f1" />
          </div>
          <div className="summary-text">
            <span className="oco-title">OCO Protection: {ocoData.symbol || 'Loading...'}</span>
            <span className="oco-subtitle">
              {ocoData.quantity || '...'} {displayUnit} - {ocoData.brokerageName || 'Account'}
            </span>
          </div>
        </div>

        {/* Stop Loss and Take Profit Display */}
        <div className="oco-targets">
          <div className="target-item stop-loss">
            <TrendingDownIcon size={16} color="#ef4444" />
            <span className="target-label">Stop Loss:</span>
            <span className="target-value stop-loss-value">
              {ocoData.stopLossPercentage !== undefined ? `${ocoData.stopLossPercentage}%` : '...'}
            </span>
          </div>
          <div className="target-item take-profit">
            <TrendingUpIcon size={16} color="#10b981" />
            <span className="target-label">Take Profit:</span>
            <span className="target-value take-profit-value">
              {ocoData.takeProfitPercentage !== undefined ? `+${ocoData.takeProfitPercentage}%` : '...'}
            </span>
          </div>
        </div>

        {/* Volatility Score Badge */}
        {ocoData.volatilityScore !== undefined && (
          <div className="volatility-badge">
            <AlertTriangleIcon size={14} color="#f59e0b" />
            <span className="volatility-text">Volatility Score: {ocoData.volatilityScore}</span>
          </div>
        )}

        {/* Approval Buttons */}
        {requiresApproval && approvalStatus === 'pending' && (
          <div className="approval-buttons">
            <button className="approval-button reject-button" onClick={handleReject}>
              <CloseCircleIcon size={18} color="#ffffff" />
              <span>Reject OCO</span>
            </button>
            <button className="approval-button approve-button" onClick={handleApprove}>
              <CheckIcon size={18} color="#ffffff" />
              <span>Activate OCO</span>
            </button>
          </div>
        )}

        {/* Approval Status */}
        {approvalStatus === 'approved' && !errorInfo && (
          <div className="status-banner approved">
            <CheckIcon size={16} color="#10b981" />
            <span className="approved-text">OCO Approved - Activating...</span>
          </div>
        )}
        {approvalStatus === 'rejected' && (
          <div className="status-banner rejected">
            <CloseCircleIcon size={16} color="#ef4444" />
            <span className="rejected-text">OCO Rejected</span>
          </div>
        )}

        {/* Error Banner */}
        {errorInfo && (
          <div className="error-banner">
            <AlertTriangleIcon size={16} color="#ef4444" />
            <div className="error-text-container">
              <span className="error-title">OCO Failed</span>
              <span className="error-message">{errorInfo.message}</span>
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
                <div className="icon-circle" style={{ backgroundColor: '#6366f120' }}>
                  <ShieldIcon size={24} color="#6366f1" />
                </div>
                <div>
                  <span className="modal-title">OCO Order Details</span>
                  <span className="modal-subtitle">{ocoData.symbol} Protection</span>
                </div>
              </div>
              <button className="close-button" onClick={() => setShowModal(false)}>
                <XIcon size={24} color="#9ca3af" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="modal-body">
              {/* Error Section */}
              {errorInfo && (
                <div className="section">
                  <div className="modal-error-card">
                    <div className="modal-error-header">
                      <AlertTriangleIcon size={24} color="#ef4444" />
                      <span className="modal-error-title">OCO Placement Failed</span>
                    </div>
                    <span className="modal-error-message">{errorInfo.message}</span>
                  </div>
                </div>
              )}

              {/* OCO Parameters */}
              <div className="section">
                <span className="section-title">OCO Parameters</span>
                <div className="info-grid">
                  <InfoRow label="Symbol" value={ocoData.symbol} />
                  <InfoRow label="Asset Type" value={ocoData.assetType} />
                  <InfoRow label="Quantity" value={ocoData.quantity?.toString()} />
                  <InfoRow label="Account" value={ocoData.brokerageName} />
                  <InfoRow label="Account ID" value={ocoData.accountId?.substring(0, 8) + '...'} />
                </div>
              </div>

              {/* Exit Targets */}
              <div className="section">
                <span className="section-title">Exit Targets</span>
                <div className="targets-detail">
                  <div className="target-detail-card stop-loss-card">
                    <TrendingDownIcon size={20} color="#ef4444" />
                    <div className="target-detail-content">
                      <span className="target-detail-label">Stop Loss</span>
                      <span className="target-detail-value stop-loss-value">
                        {ocoData.stopLossPercentage}%
                      </span>
                    </div>
                  </div>
                  <div className="target-detail-card take-profit-card">
                    <TrendingUpIcon size={20} color="#10b981" />
                    <div className="target-detail-content">
                      <span className="target-detail-label">Take Profit</span>
                      <span className="target-detail-value take-profit-value">
                        +{ocoData.takeProfitPercentage}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Volatility Info */}
              {ocoData.volatilityScore !== undefined && (
                <div className="section">
                  <span className="section-title">Volatility Assessment</span>
                  <div className="volatility-card">
                    <AlertTriangleIcon size={20} color="#f59e0b" />
                    <div className="volatility-content">
                      <span className="volatility-score">Score: {ocoData.volatilityScore}/100</span>
                      <span className="volatility-description">
                        {ocoData.volatilityScore >= 70 ? 'High volatility - Smart trailing stop enabled' :
                         ocoData.volatilityScore >= 40 ? 'Moderate volatility' : 'Low volatility'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Success Info */}
              {ocoData.ocoTradeId && (
                <div className="section">
                  <span className="section-title">OCO Trade Info</span>
                  <div className="info-grid">
                    <InfoRow label="OCO Trade ID" value={ocoData.ocoTradeId?.substring(0, 8) + '...'} />
                    <InfoRow label="Status" value={ocoData.status} />
                  </div>
                </div>
              )}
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

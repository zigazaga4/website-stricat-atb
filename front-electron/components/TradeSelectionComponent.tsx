import React, { useState, useMemo } from 'react';
import {
  TrendingUpIcon,
  TrendingDownIcon,
  CheckIcon,
  CloseIcon,
} from './icons/SvgIcons';
import './TradeSelectionComponent.css';

interface Trade {
  symbol: string;
  action: 'LONG' | 'SHORT';
  assetType?: 'STOCK' | 'CRYPTO' | 'CRYPTO_FUTURES' | 'FOREX' | 'CFD' | 'OPTION' | 'ETF' | 'INDEX';
  price?: number;
  takeProfit: number;
  stopLoss: number;
  rationale?: string;
}

interface TradeSelectionComponentProps {
  toolCallId?: string;
  toolArguments?: string;
  toolResult?: any;
  isComplete: boolean;
  onSubmit?: (toolCallId: string, selectedTrades: Trade[]) => void;
  onCancel?: (toolCallId: string) => void;
}

export const TradeSelectionComponent: React.FC<TradeSelectionComponentProps> = ({
  toolCallId,
  toolArguments,
  toolResult,
  isComplete,
  onSubmit,
  onCancel,
}) => {
  // Parse trades from tool arguments (only when complete to avoid streaming JSON parse errors)
  const trades = useMemo(() => {
    // Don't try to parse incomplete JSON during streaming
    if (!isComplete || !toolArguments) {
      return [] as Trade[];
    }

    try {
      let parsed = typeof toolArguments === 'string' ? JSON.parse(toolArguments) : toolArguments;
      if (typeof parsed === 'string') {
        parsed = JSON.parse(parsed);
      }
      return (parsed.trades || []) as Trade[];
    } catch (e) {
      // Only log error if we expected valid JSON (isComplete is true)
      console.error('Failed to parse trades:', e);
      return [] as Trade[];
    }
  }, [toolArguments, isComplete]);

  // Track which trades are selected
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());
  const [isSubmitted, setIsSubmitted] = useState(false);

  const toggleTrade = (index: number) => {
    if (isSubmitted) return;
    const newSelected = new Set(selectedIndices);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedIndices(newSelected);
  };

  const handleSubmit = () => {
    if (toolCallId && onSubmit) {
      const selectedTrades = trades.filter((_, idx) => selectedIndices.has(idx));
      onSubmit(toolCallId, selectedTrades);
      setIsSubmitted(true);
    }
  };

  const handleCancel = () => {
    if (toolCallId && onCancel) {
      onCancel(toolCallId);
      setIsSubmitted(true);
    }
  };

  // Check if already submitted from result (handle both string and object)
  const parsedResult = useMemo(() => {
    if (!toolResult) return null;
    if (typeof toolResult === 'string') {
      try {
        return JSON.parse(toolResult);
      } catch {
        return null;
      }
    }
    return toolResult;
  }, [toolResult]);

  const hasResult = parsedResult && (parsedResult.status === 'submitted' || parsedResult.status === 'cancelled');

  // Get selected trade symbols from saved result (for displaying checkmarks on reload)
  const savedSelectedSymbols = useMemo(() => {
    if (!hasResult || !parsedResult?.selectedTrades) return new Set<string>();
    return new Set(parsedResult.selectedTrades.map((t: Trade) => t.symbol));
  }, [hasResult, parsedResult]);

  // Check if a trade was selected (either from current selection or saved result)
  const isTradeSelected = (trade: Trade, index: number): boolean => {
    if (hasResult) {
      // Use saved selection
      return savedSelectedSymbols.has(trade.symbol);
    }
    // Use current selection
    return selectedIndices.has(index);
  };

  if (trades.length === 0 && !isComplete) {
    return (
      <div className="trade-selection-container">
        <div className="trade-selection-loading">
          <span>Loading trade recommendations...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="trade-selection-container">
      <div className="trade-selection-gradient-border">
        <div className="trade-selection-inner">
          {/* Header */}
          <div className="trade-selection-header">
            <span className="trade-selection-title">Which trades did you execute?</span>
            <span className="trade-selection-subtitle">
              Select the trades you made from the recommendations
            </span>
          </div>

          {/* Trade List */}
          <div className="trade-selection-list">
            {trades.map((trade, index) => {
              const isSelected = isTradeSelected(trade, index);
              const isLong = trade.action === 'LONG';
              const isDisabled = isSubmitted || hasResult;

              return (
                <div
                  key={index}
                  className={`trade-selection-item ${isSelected ? 'selected' : ''} ${isDisabled ? 'disabled' : ''}`}
                  onClick={isDisabled ? undefined : () => toggleTrade(index)}
                  style={isDisabled ? { cursor: 'default', pointerEvents: 'none' } : undefined}
                >
                  {/* Checkbox */}
                  <div className={`trade-selection-checkbox ${isSelected ? 'checked' : ''}`}>
                    {isSelected && <CheckIcon size={14} color="#ffffff" />}
                  </div>

                  {/* Trade Info */}
                  <div className="trade-selection-info">
                    <div className="trade-selection-symbol-row">
                      <span className="trade-selection-symbol">{trade.symbol}</span>
                      {trade.price && (
                        <span className="trade-selection-price">${trade.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: trade.price < 1 ? 6 : 2 })}</span>
                      )}
                      <div className={`trade-selection-action ${isLong ? 'long' : 'short'}`}>
                        {isLong ? (
                          <TrendingUpIcon size={14} color="#10b981" />
                        ) : (
                          <TrendingDownIcon size={14} color="#ef4444" />
                        )}
                        <span>{trade.action}</span>
                      </div>
                    </div>

                    <div className="trade-selection-levels">
                      <span className="trade-selection-tp">TP: {trade.takeProfit > 0 ? '+' : ''}{trade.takeProfit}%</span>
                      <span className="trade-selection-sl">SL: {trade.stopLoss}%</span>
                    </div>

                    {trade.rationale && (
                      <div className="trade-selection-rationale">
                        {trade.rationale}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action Buttons */}
          {!isSubmitted && !hasResult && (
            <div className="trade-selection-buttons">
              <button className="trade-selection-cancel" onClick={handleCancel}>
                <CloseIcon size={16} color="#9ca3af" />
                <span>Cancel</span>
              </button>
              <button
                className="trade-selection-submit"
                onClick={handleSubmit}
                disabled={selectedIndices.size === 0}
              >
                <CheckIcon size={16} color="#ffffff" />
                <span>Send ({selectedIndices.size} selected)</span>
              </button>
            </div>
          )}

          {/* Submitted State */}
          {(isSubmitted || hasResult) && (
            <div className="trade-selection-submitted">
              <CheckIcon size={18} color="#10b981" />
              <span>
                {hasResult && parsedResult?.status === 'cancelled'
                  ? 'Selection cancelled'
                  : `${selectedIndices.size || parsedResult?.selectedTrades?.length || 0} trade${(selectedIndices.size || parsedResult?.selectedTrades?.length || 0) !== 1 ? 's' : ''} recorded`}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

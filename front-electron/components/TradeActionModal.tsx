import React, { useState } from 'react';
import { TrendingDown, XCircle, Edit, X } from 'react-feather';
import { snaptradeAccountService } from '../services/snaptradeAccountService';
import { useNotification } from './notifications';
import './TradeActionModal.css';

interface Position {
  symbol: string;
  description: string;
  quantity: number;
  averagePurchasePrice: number;
  currentPrice: number;
  totalValue: number;
  profitLoss: number;
  profitLossPercent: number;
  accountId: string;
  accountName: string;
  assetType?: string;
}

interface PendingOrder {
  id: string;
  symbol: string;
  description: string;
  action: string;
  quantity: number;
  orderType: string;
  status: string;
  timePlaced: string;
  accountName: string;
  accountId: string;
  limitPrice?: number;
  stopPrice?: number;
}

interface TradeActionModalProps {
  visible: boolean;
  onClose: () => void;
  item: Position | PendingOrder | null;
  itemType: 'position' | 'order';
  isDarkMode?: boolean;
  onSuccess?: () => void;
}

export const TradeActionModal: React.FC<TradeActionModalProps> = ({
  visible,
  onClose,
  item,
  itemType,
  isDarkMode = false,
  onSuccess,
) => {
  const { alert } = useNotification();
  const [isLoading, setIsLoading] = useState(false);
  const [actionType, setActionType] = useState<'sell' | 'cancel' | 'modify' | null>(null);
  const [quantity, setQuantity] = useState('');
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT'>('MARKET');
  const [limitPrice, setLimitPrice] = useState('');

  if (!item) return null;

  const isPosition = itemType === 'position';
  const position = isPosition ? (item as Position) : null;
  const order = !isPosition ? (item as PendingOrder) : null;

  const handleSellPosition = async () => {
    if (!position) return;

    const sellQuantity = parseFloat(quantity) || position.quantity;
    if (sellQuantity <= 0 || sellQuantity > position.quantity) {
      alert('Invalid Quantity: Please enter a valid quantity to sell');
      return;
    }

    setIsLoading(true);
    try {
      // Map display asset types to backend API values
      const mapAssetType = (displayType?: string): string => {
        if (!displayType) return 'EQUITY';
        const typeMap: Record<string, string> = {
          'Stocks': 'EQUITY',
          'Options': 'OPTION',
          'Crypto': 'CRYPTO',
          'EQUITY': 'EQUITY',
          'OPTION': 'OPTION',
          'CRYPTO': 'CRYPTO',
        };
        return typeMap[displayType] || 'EQUITY';
      };

      const assetType = mapAssetType(position.assetType);

      const tradeParams: any = {
        accountId: position.accountId,
        assetType: assetType,
        action: assetType === 'OPTION' ? 'SELL_TO_CLOSE' : 'SELL',
        symbol: position.symbol,
        orderType: orderType,
        timeInForce: 'Day',
        quantity: sellQuantity,
      };

      // For options, the symbol IS the OCC format - pass it as optionSymbol
      if (assetType === 'OPTION') {
        tradeParams.optionSymbol = position.symbol;
      }

      if (orderType === 'LIMIT' && limitPrice) {
        tradeParams.limitPrice = parseFloat(limitPrice);
      }

      const result = await snaptradeAccountService.executeTrade(tradeParams);

      if (result.success) {
        alert(`Success: Successfully placed sell order for ${sellQuantity} shares of ${position.symbol}`);
        onSuccess?.();
        onClose();
      } else {
        alert(`Error: ${result.error || 'Failed to place sell order'}`);
      }
    } catch (error: any) {
      alert(`Error: ${error.message || 'Failed to place sell order'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!order) return;

    setIsLoading(true);
    try {
      const result = await snaptradeAccountService.cancelOrder(order.accountId, order.id);

      if (result.success) {
        alert(`Success: Successfully canceled order for ${order.symbol}`);
        onSuccess?.();
        onClose();
      } else {
        alert(`Error: ${result.error || 'Failed to cancel order'}`);
      }
    } catch (error: any) {
      alert(`Error: ${error.message || 'Failed to cancel order'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleModifyOrder = async () => {
    if (!order) return;

    const modifyQuantity = parseFloat(quantity);
    const modifyLimitPrice = parseFloat(limitPrice);

    if (!modifyQuantity && !modifyLimitPrice) {
      alert('Invalid Input: Please enter quantity or price to modify');
      return;
    }

    setIsLoading(true);
    try {
      const modifyParams: any = {
        brokerageOrderId: order.id,
        action: order.action,
        orderType: orderType,
        timeInForce: 'Day',
      };

      if (modifyQuantity) modifyParams.units = modifyQuantity;
      if (modifyLimitPrice) modifyParams.price = modifyLimitPrice;

      const result = await snaptradeAccountService.modifyOrder(order.accountId, modifyParams);

      if (result.success) {
        alert(`Success: Successfully modified order for ${order.symbol}`);
        onSuccess?.();
        onClose();
      } else {
        alert(`Error: ${result.error || 'Failed to modify order'}`);
      }
    } catch (error: any) {
      alert(`Error: ${error.message || 'Failed to modify order'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const resetAndClose = () => {
    setActionType(null);
    setQuantity('');
    setOrderType('MARKET');
    setLimitPrice('');
    onClose();
  };

  const renderActionSelection = () => (
    <div className="action-selection">
      <h2 className={`modal-title ${isDarkMode ? 'dark' : ''}`}>
        {isPosition ? 'Manage Position' : 'Manage Order'}
      </h2>
      <p className={`modal-subtitle ${isDarkMode ? 'dark' : ''}`}>
        {item.symbol} - {item.description}
      </p>

      {isPosition && (
        <button className="action-button sell-button" onClick={() => setActionType('sell')}>
          <TrendingDown size={20} color="#fff" />
          <span>Sell Position</span>
        </button>
      )}

      {!isPosition && order?.status === 'PENDING' && (
        <>
          <button className="action-button cancel-order-button" onClick={() => setActionType('cancel')}>
            <XCircle size={20} color="#fff" />
            <span>Cancel Order</span>
          </button>

          <button className="action-button modify-button" onClick={() => setActionType('modify')}>
            <Edit size={20} color="#fff" />
            <span>Modify Order</span>
          </button>
        </>
      )}

      <button className={`action-button close-button ${isDarkMode ? 'dark' : ''}`} onClick={resetAndClose}>
        <X size={20} color={isDarkMode ? '#e8e8e8' : '#333'} />
        <span className={isDarkMode ? 'dark' : ''}>Close</span>
      </button>
    </div>
  );

  const renderSellForm = () => (
    <div className="form-container">
      <h2 className={`modal-title ${isDarkMode ? 'dark' : ''}`}>Sell {position?.symbol}</h2>

      <div className="info-row">
        <span className={`info-label ${isDarkMode ? 'dark' : ''}`}>Available:</span>
        <span className={`info-value ${isDarkMode ? 'dark' : ''}`}>{position?.quantity} shares</span>
      </div>

      <div className="info-row">
        <span className={`info-label ${isDarkMode ? 'dark' : ''}`}>Current Price:</span>
        <span className={`info-value ${isDarkMode ? 'dark' : ''}`}>${position?.currentPrice.toFixed(2)}</span>
      </div>

      <div className="input-group">
        <label className={`input-label ${isDarkMode ? 'dark' : ''}`}>Quantity</label>
        <input
          type="number"
          className={`input ${isDarkMode ? 'dark' : ''}`}
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder={`Max: ${position?.quantity}`}
        />
      </div>

      <div className="input-group">
        <label className={`input-label ${isDarkMode ? 'dark' : ''}`}>Order Type</label>
        <div className="order-type-buttons">
          <button
            className={`order-type-button ${orderType === 'MARKET' ? 'active' : ''}`}
            onClick={() => setOrderType('MARKET')}
          >
            Market
          </button>
          <button
            className={`order-type-button ${orderType === 'LIMIT' ? 'active' : ''}`}
            onClick={() => setOrderType('LIMIT')}
          >
            Limit
          </button>
        </div>
      </div>

      {orderType === 'LIMIT' && (
        <div className="input-group">
          <label className={`input-label ${isDarkMode ? 'dark' : ''}`}>Limit Price</label>
          <input
            type="number"
            className={`input ${isDarkMode ? 'dark' : ''}`}
            value={limitPrice}
            onChange={(e) => setLimitPrice(e.target.value)}
            placeholder="Enter limit price"
          />
        </div>
      )}

      <div className="button-row">
        <button className={`btn cancel-btn-secondary ${isDarkMode ? 'dark' : ''}`} onClick={() => setActionType(null)}>
          Back
        </button>
        <button className="btn confirm-btn" onClick={handleSellPosition} disabled={isLoading}>
          {isLoading ? <span className="spinner" /> : 'Sell'}
        </button>
      </div>
    </div>
  );

  const renderCancelForm = () => (
    <div className="form-container">
      <h2 className={`modal-title ${isDarkMode ? 'dark' : ''}`}>Cancel Order</h2>

      <div className="info-row">
        <span className={`info-label ${isDarkMode ? 'dark' : ''}`}>Symbol:</span>
        <span className={`info-value ${isDarkMode ? 'dark' : ''}`}>{order?.symbol}</span>
      </div>

      <div className="info-row">
        <span className={`info-label ${isDarkMode ? 'dark' : ''}`}>Action:</span>
        <span className={`info-value ${isDarkMode ? 'dark' : ''}`}>{order?.action}</span>
      </div>

      <div className="info-row">
        <span className={`info-label ${isDarkMode ? 'dark' : ''}`}>Quantity:</span>
        <span className={`info-value ${isDarkMode ? 'dark' : ''}`}>{order?.quantity}</span>
      </div>

      <p className={`warning-text ${isDarkMode ? 'dark' : ''}`}>
        Are you sure you want to cancel this order?
      </p>

      <div className="button-row">
        <button className={`btn cancel-btn-secondary ${isDarkMode ? 'dark' : ''}`} onClick={() => setActionType(null)}>
          Back
        </button>
        <button className="btn confirm-btn danger-btn" onClick={handleCancelOrder} disabled={isLoading}>
          {isLoading ? <span className="spinner" /> : 'Cancel Order'}
        </button>
      </div>
    </div>
  );

  const renderModifyForm = () => (
    <div className="form-container">
      <h2 className={`modal-title ${isDarkMode ? 'dark' : ''}`}>Modify Order</h2>

      <div className="info-row">
        <span className={`info-label ${isDarkMode ? 'dark' : ''}`}>Symbol:</span>
        <span className={`info-value ${isDarkMode ? 'dark' : ''}`}>{order?.symbol}</span>
      </div>

      <div className="info-row">
        <span className={`info-label ${isDarkMode ? 'dark' : ''}`}>Current Quantity:</span>
        <span className={`info-value ${isDarkMode ? 'dark' : ''}`}>{order?.quantity}</span>
      </div>

      <div className="input-group">
        <label className={`input-label ${isDarkMode ? 'dark' : ''}`}>New Quantity (optional)</label>
        <input
          type="number"
          className={`input ${isDarkMode ? 'dark' : ''}`}
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder={`Current: ${order?.quantity}`}
        />
      </div>

      <div className="input-group">
        <label className={`input-label ${isDarkMode ? 'dark' : ''}`}>Order Type</label>
        <div className="order-type-buttons">
          <button
            className={`order-type-button ${orderType === 'MARKET' ? 'active' : ''}`}
            onClick={() => setOrderType('MARKET')}
          >
            Market
          </button>
          <button
            className={`order-type-button ${orderType === 'LIMIT' ? 'active' : ''}`}
            onClick={() => setOrderType('LIMIT')}
          >
            Limit
          </button>
        </div>
      </div>

      {orderType === 'LIMIT' && (
        <div className="input-group">
          <label className={`input-label ${isDarkMode ? 'dark' : ''}`}>New Limit Price (optional)</label>
          <input
            type="number"
            className={`input ${isDarkMode ? 'dark' : ''}`}
            value={limitPrice}
            onChange={(e) => setLimitPrice(e.target.value)}
            placeholder={order?.limitPrice ? `Current: $${order.limitPrice}` : 'Enter limit price'}
          />
        </div>
      )}

      <div className="button-row">
        <button className={`btn cancel-btn-secondary ${isDarkMode ? 'dark' : ''}`} onClick={() => setActionType(null)}>
          Back
        </button>
        <button className="btn confirm-btn" onClick={handleModifyOrder} disabled={isLoading}>
          {isLoading ? <span className="spinner" /> : 'Modify'}
        </button>
      </div>
    </div>
  );

  if (!visible) return null;

  return (
    <div className="modal-overlay" onClick={resetAndClose}>
      <div className={`modal-content ${isDarkMode ? 'dark' : ''}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal-scroll">
          {!actionType && renderActionSelection()}
          {actionType === 'sell' && renderSellForm()}
          {actionType === 'cancel' && renderCancelForm()}
          {actionType === 'modify' && renderModifyForm()}
        </div>
      </div>
    </div>
  );
};

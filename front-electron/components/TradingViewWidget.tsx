/**
 * TradingView Widget Component
 *
 * Uses TradingView's official widget with built-in market data.
 * No need to fetch historical data or manage WebSocket connections.
 */

import React, { useEffect, useRef, memo } from 'react';

interface TradingViewWidgetProps {
  symbol: string;
  isDarkMode?: boolean;
  height?: number | string;
  width?: number | string;
  interval?: string;
  autosize?: boolean;
  hideTopToolbar?: boolean;
  hideSideToolbar?: boolean;
}

// Convert our symbol format to TradingView format
const toTradingViewSymbol = (symbol: string): string => {
  if (!symbol) return 'NASDAQ:AAPL';

  const upperSymbol = symbol.toUpperCase();

  // Crypto symbols - use BINANCE exchange
  if (upperSymbol.includes('-USD') || upperSymbol.includes('USDT') ||
      upperSymbol.includes('BTC') || upperSymbol.includes('ETH')) {
    // Convert BTC-USD to BINANCE:BTCUSDT
    const base = upperSymbol.split('-')[0].replace('USDT', '').replace('USD', '');
    return `BINANCE:${base}USDT`;
  }

  // Common stock exchanges - try NASDAQ first, then NYSE
  // TradingView will handle finding the correct exchange
  return upperSymbol;
};

const TradingViewWidgetComponent: React.FC<TradingViewWidgetProps> = ({
  symbol,
  isDarkMode = false,
  height = 400,
  width = '100%',
  interval = 'D',
  autosize = false,
  hideTopToolbar = false,
  hideSideToolbar = true,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scriptRef = useRef<HTMLScriptElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Clear previous widget
    containerRef.current.innerHTML = '';

    // Create container div for widget
    const widgetContainer = document.createElement('div');
    widgetContainer.className = 'tradingview-widget-container__widget';
    widgetContainer.style.height = typeof height === 'number' ? `${height}px` : height;
    widgetContainer.style.width = typeof width === 'number' ? `${width}px` : width;
    containerRef.current.appendChild(widgetContainer);

    // Create and inject the TradingView widget script
    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.type = 'text/javascript';
    script.async = true;

    const tvSymbol = toTradingViewSymbol(symbol);

    script.innerHTML = JSON.stringify({
      autosize: autosize,
      symbol: tvSymbol,
      interval: interval,
      timezone: 'Etc/UTC',
      theme: isDarkMode ? 'dark' : 'light',
      style: '1', // Candlestick
      locale: 'en',
      range: '1M', // Show 1 month (30 days) of data by default
      enable_publishing: false,
      hide_top_toolbar: hideTopToolbar,
      hide_side_toolbar: hideSideToolbar,
      allow_symbol_change: false,
      save_image: false,
      hide_volume: false,
      support_host: 'https://www.tradingview.com',
    });

    widgetContainer.appendChild(script);
    scriptRef.current = script;

    // Cleanup
    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [symbol, isDarkMode, height, width, interval, autosize, hideTopToolbar, hideSideToolbar]);

  return (
    <div
      ref={containerRef}
      className="tradingview-widget-container"
      style={{
        height: typeof height === 'number' ? `${height}px` : height,
        width: typeof width === 'number' ? `${width}px` : width,
      }}
    />
  );
};

// Memoize to prevent unnecessary re-renders
export const TradingViewWidget = memo(TradingViewWidgetComponent);

export default TradingViewWidget;

import React, { useRef, useEffect, useState, memo } from 'react';
import './TradingViewChart.css';

interface OCOTargets {
  entryPrice: number;
  stopLossPrice: number;
  takeProfitPrice: number;
}

interface TradingViewChartProps {
  symbol: string;
  isDarkMode?: boolean;
  height?: number;
  ocoTargets?: OCOTargets | null;
}

type Timeframe = '1' | '5' | '15' | '30' | '60' | '240' | 'D' | 'W' | 'M';

const TIMEFRAMES: { label: string; value: Timeframe }[] = [
  { label: '1m', value: '1' },
  { label: '5m', value: '5' },
  { label: '15m', value: '15' },
  { label: '30m', value: '30' },
  { label: '1h', value: '60' },
  { label: '4h', value: '240' },
  { label: '1D', value: 'D' },
  { label: '1W', value: 'W' },
  { label: '1M', value: 'M' },
];

/**
 * TradingViewChart - Displays TradingView Advanced Chart widget
 * Memoized to prevent re-renders when parent state changes (e.g., price updates)
 * Only re-renders when symbol, isDarkMode, height, or ocoTargets change
 */
const TradingViewChartComponent: React.FC<TradingViewChartProps> = ({
  symbol,
  isDarkMode = false,
  height = 200,
  ocoTargets = null,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>('D');
  const [isLoading, setIsLoading] = useState(true);

  // Generate HTML for TradingView Advanced Chart Widget
  const generateHTML = (timeframe: Timeframe) => {
    const theme = isDarkMode ? 'dark' : 'light';
    const backgroundColor = isDarkMode ? '#0f0f0f' : '#ffffff';
    const gridColor = isDarkMode ? 'rgba(242, 242, 242, 0.06)' : 'rgba(46, 46, 46, 0.06)';

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    html, body {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background-color: ${backgroundColor};
    }
    .tradingview-widget-container {
      width: 100%;
      height: 100%;
    }
    .tradingview-widget-container__widget {
      width: 100%;
      height: 100%;
    }
  </style>
</head>
<body>
  <div class="tradingview-widget-container">
    <div class="tradingview-widget-container__widget"></div>
    <script type="text/javascript" src="https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js">
    {
      "autosize": true,
      "symbol": "${symbol}",
      "interval": "${timeframe}",
      "timezone": "Etc/UTC",
      "theme": "${theme}",
      "style": "1",
      "locale": "en",
      "backgroundColor": "${backgroundColor}",
      "gridColor": "${gridColor}",
      "allow_symbol_change": false,
      "calendar": false,
      "hide_top_toolbar": true,
      "hide_legend": true,
      "save_image": false,
      "support_host": "https://www.tradingview.com"
    }
    </script>
  </div>
</body>
</html>
    `;
  };

  // Reload chart when timeframe or OCO targets change
  useEffect(() => {
    setIsLoading(true);
  }, [selectedTimeframe, ocoTargets, symbol]);

  // Handle iframe load
  const handleIframeLoad = () => {
    setIsLoading(false);
  };

  return (
    <div className={`tradingview-container ${isDarkMode ? 'dark' : ''}`} style={{ height }}>
      {/* Timeframe Selector */}
      <div className={`timeframe-selector ${isDarkMode ? 'dark' : ''}`}>
        {TIMEFRAMES.map((tf) => (
          <button
            key={tf.value}
            className={`timeframe-button ${selectedTimeframe === tf.value ? 'active' : ''} ${isDarkMode ? 'dark' : ''}`}
            onClick={() => setSelectedTimeframe(tf.value)}
          >
            {tf.label}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="chart-wrapper">
        {isLoading && (
          <div className="loading-container">
            <div className="loading-spinner" />
          </div>
        )}
        <iframe
          ref={iframeRef}
          srcDoc={generateHTML(selectedTimeframe)}
          className="chart-iframe"
          onLoad={handleIframeLoad}
          title="TradingView Chart"
        />
      </div>

      {/* OCO Targets Info Section */}
      {ocoTargets && (
        <div className={`oco-info-container ${isDarkMode ? 'dark' : ''}`}>
          <div className="oco-info-row">
            <div className="oco-info-item">
              <div className="oco-indicator green" />
              <span className={`oco-label ${isDarkMode ? 'dark' : ''}`}>Take Profit:</span>
              <span className="oco-value green">${ocoTargets.takeProfitPrice.toFixed(2)}</span>
            </div>
            <div className="oco-info-item">
              <div className="oco-indicator blue" />
              <span className={`oco-label ${isDarkMode ? 'dark' : ''}`}>Entry:</span>
              <span className="oco-value blue">${ocoTargets.entryPrice.toFixed(2)}</span>
            </div>
            <div className="oco-info-item">
              <div className="oco-indicator red" />
              <span className={`oco-label ${isDarkMode ? 'dark' : ''}`}>Stop Loss:</span>
              <span className="oco-value red">${ocoTargets.stopLossPrice.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Memoized TradingViewChart export
 * Custom comparison to prevent re-renders on parent price updates
 * Only re-renders when chart-relevant props change
 */
export const TradingViewChart = memo(TradingViewChartComponent, (prevProps, nextProps) => {
  // Return true if props are equal (skip re-render)
  // Return false if props changed (trigger re-render)
  const symbolEqual = prevProps.symbol === nextProps.symbol;
  const darkModeEqual = prevProps.isDarkMode === nextProps.isDarkMode;
  const heightEqual = prevProps.height === nextProps.height;

  // Deep compare OCO targets (handle null and undefined)
  const prevOco = prevProps.ocoTargets;
  const nextOco = nextProps.ocoTargets;
  let ocoEqual = false;
  if (!prevOco && !nextOco) {
    ocoEqual = true;
  } else if (prevOco && nextOco) {
    ocoEqual =
      prevOco.entryPrice === nextOco.entryPrice &&
      prevOco.stopLossPrice === nextOco.stopLossPrice &&
      prevOco.takeProfitPrice === nextOco.takeProfitPrice;
  }

  return symbolEqual && darkModeEqual && heightEqual && ocoEqual;
});
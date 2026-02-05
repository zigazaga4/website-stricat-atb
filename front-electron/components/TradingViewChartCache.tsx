import React, { useState, useEffect, useCallback, useRef, memo } from 'react';
import { createChart, IChartApi, ISeriesApi, CandlestickData, CandlestickSeries, ColorType, PriceLineOptions, IPriceLine } from 'lightweight-charts';
import { API_ENDPOINTS, buildUrl } from '../config/api';
import { chartWebSocket, BarUpdateEvent } from '../services/chartWebSocketService';
import './TradingViewChart.css';

// ============================================================================
// BINANCE WEBSOCKET FOR CRYPTO (Direct connection, no backend needed)
// ============================================================================
type BinanceTimeframe = '1' | '5' | '15' | '30' | '60' | '240' | 'D' | 'W' | 'M';

const BINANCE_WS_URL = 'wss://stream.binance.com:9443/ws';

const TIMEFRAME_TO_BINANCE_INTERVAL: Record<BinanceTimeframe, string> = {
  '1': '1m',
  '5': '5m',
  '15': '15m',
  '30': '30m',
  '60': '1h',
  '240': '4h',
  'D': '1d',
  'W': '1w',
  'M': '1M',
};

// Binance kline message structure
interface BinanceKlineMessage {
  e: 'kline';
  E: number;
  s: string;
  k: {
    t: number;  // Kline start time (ms)
    o: string;  // Open
    h: string;  // High
    l: string;  // Low
    c: string;  // Close
    v: string;  // Volume
    x: boolean; // Is closed
    i: string;  // Interval
  };
}

// Convert symbol to Binance format
const toBinanceWsSymbol = (symbol: string): string => {
  const upper = symbol.toUpperCase().replace('-', '');
  if (upper.endsWith('USDT') || upper.endsWith('BUSD') || upper.endsWith('USDC')) {
    return upper.toLowerCase();
  }
  if (upper.endsWith('USD')) {
    return (upper.slice(0, -3) + 'USDT').toLowerCase();
  }
  return (upper + 'USDT').toLowerCase();
};

// Create Binance WebSocket connection for a symbol/timeframe
const createBinanceWebSocket = (
  symbol: string,
  timeframe: BinanceTimeframe,
  onKline: (kline: { time: number; open: number; high: number; low: number; close: number }) => void
): WebSocket => {
  const binanceSymbol = toBinanceWsSymbol(symbol);
  const interval = TIMEFRAME_TO_BINANCE_INTERVAL[timeframe];
  const streamName = `${binanceSymbol}@kline_${interval}`;
  const wsUrl = `${BINANCE_WS_URL}/${streamName}`;

  console.log(`[Binance WS] Connecting to ${wsUrl}`);
  const ws = new WebSocket(wsUrl);

  ws.onopen = () => {
    console.log(`[Binance WS] Connected for ${symbol} ${timeframe}`);
  };

  ws.onmessage = (event) => {
    try {
      const msg: BinanceKlineMessage = JSON.parse(event.data);
      if (msg.e === 'kline') {
        const kline = msg.k;
        onKline({
          time: Math.floor(kline.t / 1000), // Convert ms to seconds
          open: parseFloat(kline.o),
          high: parseFloat(kline.h),
          low: parseFloat(kline.l),
          close: parseFloat(kline.c),
        });
      }
    } catch (err) {
      console.error('[Binance WS] Parse error:', err);
    }
  };

  ws.onerror = (err) => {
    console.error(`[Binance WS] Error for ${symbol}:`, err);
  };

  ws.onclose = () => {
    console.log(`[Binance WS] Closed for ${symbol} ${timeframe}`);
  };

  return ws;
};
// ============================================================================

// Single OCO target with entry, stop loss, take profit, quantity, id for deletion, and trailing info
interface OCOTarget {
  id: string;
  entryPrice: number;
  stopLossPrice: number;
  takeProfitPrice: number;
  quantity: number;
  // Quote currency for displaying correct currency symbol (e.g., "EUR", "USD", "USDC")
  quoteCurrency?: string;
  // Trailing status for visual indicators
  trailingStopLossEnabled?: boolean;
  trailingTakeProfitEnabled?: boolean;
  breakEvenReached?: boolean;
  lastTrailingAdjustment?: string;
}

interface TradingViewChartCacheProps {
  symbols: string[];
  selectedSymbol: string;
  isDarkMode?: boolean;
  height?: number;
  minHeight?: number;
  maxHeight?: number;
  // Map of symbol to array of OCO targets (supports multiple OCO orders per symbol)
  ocoTargetsMap?: Record<string, OCOTarget[]>;
  // Map of symbol to entry price (averagePurchasePrice) for drawing entry line on all positions
  entryPricesMap?: Record<string, number>;
  // Map of symbol to asset type (Stocks, ETFs, Options, Crypto) for proper API formatting
  assetTypesMap?: Record<string, string>;
  // Callback when user wants to delete an OCO trade
  onDeleteOCO?: (ocoTradeId: string) => void;
}

// Custom confirmation modal for OCO deletion
interface DeleteOCOModalProps {
  isOpen: boolean;
  isDarkMode: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const DeleteOCOModal: React.FC<DeleteOCOModalProps> = ({ isOpen, isDarkMode, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="oco-delete-modal-overlay" onClick={onCancel}>
      <div className={`oco-delete-modal ${isDarkMode ? 'dark' : ''}`} onClick={e => e.stopPropagation()}>
        <div className="oco-delete-modal-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
            <path d="M12 9v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="oco-delete-modal-title">Delete OCO Order?</h3>
        <p className="oco-delete-modal-message">
          This will permanently remove the automatic <strong>Take Profit</strong> and <strong>Stop Loss</strong> monitoring for this position.
        </p>
        <p className="oco-delete-modal-warning">
          You will need to manually manage this trade after deletion.
        </p>
        <div className="oco-delete-modal-buttons">
          <button className={`oco-delete-modal-btn cancel ${isDarkMode ? 'dark' : ''}`} onClick={onCancel}>
            Cancel
          </button>
          <button className="oco-delete-modal-btn confirm" onClick={onConfirm}>
            Delete OCO
          </button>
        </div>
      </div>
    </div>
  );
};

type Timeframe = '1' | '5' | '15' | '30' | '60' | '240' | 'D' | 'W' | 'M';

/**
 * Smart price formatter that shows appropriate decimal places based on price magnitude
 * - Very small prices (crypto like PEPE): show 8 decimals
 * - Small prices (< $1): show 6 decimals
 * - Medium prices ($1-$100): show 4 decimals
 * - Large prices (> $100): show 2 decimals
 */
const formatPrice = (price: number): string => {
  if (price < 0.0001) {
    return price.toFixed(8);
  } else if (price < 1) {
    return price.toFixed(6);
  } else if (price < 100) {
    return price.toFixed(4);
  } else {
    return price.toFixed(2);
  }
};

/**
 * Get the currency symbol for a given quote currency
 * Maps common crypto quote currencies to their display symbols
 */
const getCurrencySymbol = (quoteCurrency?: string): string => {
  if (!quoteCurrency) return '$';
  const currency = quoteCurrency.toUpperCase();
  switch (currency) {
    case 'EUR':
      return '\u20AC'; // Euro sign
    case 'GBP':
      return '\u00A3'; // Pound sign
    case 'JPY':
      return '\u00A5'; // Yen sign
    case 'BTC':
      return '\u20BF'; // Bitcoin sign
    case 'ETH':
      return '\u039E'; // Ethereum Xi
    case 'USD':
    case 'USDC':
    case 'USDT':
    case 'BUSD':
    default:
      return '$';
  }
};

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

// OHLCV data structure from backend
interface OHLCVData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// Cache for chart data per symbol and timeframe
const chartDataCache: Record<string, { data: OHLCVData[]; timestamp: number }> = {};
const CACHE_TTL_MS = 60000; // 1 minute cache TTL

// Binance API URL (free, no API key required)
const BINANCE_API_URL = 'https://api.binance.com/api/v3/klines';

// Map our timeframes to Binance intervals
const TIMEFRAME_TO_BINANCE: Record<Timeframe, string> = {
  '1': '1m',
  '5': '5m',
  '15': '15m',
  '30': '30m',
  '60': '1h',
  '240': '4h',
  'D': '1d',
  'W': '1w',
  'M': '1M',
};

/**
 * Convert symbol to Binance format (e.g., BTC -> BTCUSDT)
 */
const toBinanceSymbol = (symbol: string): string => {
  const upper = symbol.toUpperCase().replace('-', '');
  if (upper.endsWith('USDT') || upper.endsWith('BUSD') || upper.endsWith('USDC')) {
    return upper;
  }
  if (upper.endsWith('USD')) {
    return upper.slice(0, -3) + 'USDT';
  }
  return `${upper}USDT`;
};

/**
 * Fetch crypto data directly from Binance (FREE, no API key needed)
 * Called directly from Electron app - no backend involved
 */
const fetchFromBinance = async (symbol: string, timeframe: Timeframe): Promise<OHLCVData[]> => {
  const binanceSymbol = toBinanceSymbol(symbol);
  const interval = TIMEFRAME_TO_BINANCE[timeframe];

  // Binance returns max 1000 bars per request
  const url = `${BINANCE_API_URL}?symbol=${binanceSymbol}&interval=${interval}&limit=1000`;

  console.log(`[Binance] Fetching ${binanceSymbol} ${interval} directly from Binance...`);

  const response = await fetch(url);

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`[Binance] Error: ${response.status} - ${errorText}`);
    throw new Error(`Binance API error: ${response.status}`);
  }

  const data = await response.json();

  if (!data || !Array.isArray(data) || data.length === 0) {
    console.warn(`[Binance] No data for ${binanceSymbol}`);
    return [];
  }

  // Binance kline format: [openTime, open, high, low, close, volume, ...]
  // Convert to our format (timestamps in seconds)
  const bars: OHLCVData[] = data.map((kline: any[]) => ({
    time: Math.floor(kline[0] / 1000), // Convert ms to seconds
    open: parseFloat(kline[1]),
    high: parseFloat(kline[2]),
    low: parseFloat(kline[3]),
    close: parseFloat(kline[4]),
    volume: parseFloat(kline[5]),
  }));

  console.log(`[Binance] Fetched ${bars.length} bars for ${binanceSymbol}`);
  return bars;
};

/**
 * Fetch OHLCV chart data
 * - Crypto: Fetches directly from Binance (FREE, no backend needed)
 * - Stocks/ETFs/Options: Fetches from backend (uses Alpaca/Polygon with API keys)
 */
const fetchChartData = async (symbol: string, timeframe: Timeframe, assetType?: string): Promise<OHLCVData[]> => {
  const cacheKey = `${symbol}-${timeframe}`;
  const cached = chartDataCache[cacheKey];
  const isCrypto = assetType?.toLowerCase() === 'crypto';

  // Return cached data if still valid
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    console.log(`[fetchChartData] Using cached data for ${cacheKey}, age: ${Date.now() - cached.timestamp}ms`);
    return cached.data;
  }

  console.log(`[fetchChartData] Fetching fresh data for ${cacheKey}, isCrypto: ${isCrypto}`);

  let data: OHLCVData[];

  if (isCrypto) {
    // CRYPTO: Fetch directly from Binance (FREE, no backend needed)
    data = await fetchFromBinance(symbol, timeframe);
  } else {
    // STOCKS/ETFs/OPTIONS: Fetch from backend (uses API keys)
    const barCount = ['D', 'W', 'M'].includes(timeframe) ? 1000 : 500;
    const url = buildUrl(API_ENDPOINTS.CHART_OHLCV(symbol, timeframe, barCount, assetType));
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Failed to fetch chart data: ${response.statusText}`);
    }

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.error || 'Failed to fetch chart data');
    }

    data = result.data;
  }

  // Cache the data
  chartDataCache[cacheKey] = {
    data,
    timestamp: Date.now()
  };

  return data;
};

/**
 * LightweightChart - Single chart component using TradingView Lightweight Charts
 * Renders candlestick chart with OHLCV data from backend
 */
interface LightweightChartProps {
  symbol: string;
  timeframe: Timeframe;
  isDarkMode: boolean;
  isVisible: boolean;
  onLoad: () => void;
  ocoTargets?: OCOTarget[];
  // Entry price from position's averagePurchasePrice (for positions without OCO)
  entryPrice?: number;
  // Asset type for proper API formatting (especially for crypto)
  assetType?: string;
}

const LightweightChart = memo(({
  symbol,
  timeframe,
  isDarkMode,
  isVisible,
  onLoad,
  ocoTargets = [],
  entryPrice,
  assetType
}: LightweightChartProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const priceLinesRef = useRef<IPriceLine[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize chart
  useEffect(() => {
    if (!containerRef.current) return;

    // Create chart with theme-appropriate colors
    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: isDarkMode ? '#0f0f0f' : '#ffffff' },
        textColor: isDarkMode ? '#d1d5db' : '#374151',
      },
      grid: {
        vertLines: { color: isDarkMode ? 'rgba(242, 242, 242, 0.06)' : 'rgba(46, 46, 46, 0.06)' },
        horzLines: { color: isDarkMode ? 'rgba(242, 242, 242, 0.06)' : 'rgba(46, 46, 46, 0.06)' },
      },
      crosshair: {
        mode: 1, // Normal crosshair mode
      },
      rightPriceScale: {
        borderColor: isDarkMode ? 'rgba(242, 242, 242, 0.1)' : 'rgba(46, 46, 46, 0.1)',
      },
      timeScale: {
        borderColor: isDarkMode ? 'rgba(242, 242, 242, 0.1)' : 'rgba(46, 46, 46, 0.1)',
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 5, // Reserve space on right for live updates
        fixLeftEdge: false,
        fixRightEdge: false,
      },
      handleScroll: true,
      handleScale: true,
    });

    // Add candlestick series
    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#10b981',
      downColor: '#ef4444',
      borderUpColor: '#10b981',
      borderDownColor: '#ef4444',
      wickUpColor: '#10b981',
      wickDownColor: '#ef4444',
    });

    chartRef.current = chart;
    seriesRef.current = candlestickSeries;

    // Handle resize
    const handleResize = () => {
      if (containerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };

    // Use ResizeObserver for responsive sizing
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(containerRef.current);

    // Cleanup
    return () => {
      resizeObserver.disconnect();
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
      seriesRef.current = null;
      priceLinesRef.current = [];
    };
  }, [isDarkMode]);

  // Fetch and set data when symbol or timeframe changes
  useEffect(() => {
    if (!seriesRef.current) return;

    const loadData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Pass assetType to API for proper symbol formatting (especially for crypto)
        const data = await fetchChartData(symbol, timeframe, assetType);

        if (seriesRef.current && data.length > 0) {
          // Debug: Log data info for 1-minute timeframe
          if (timeframe === '1') {
            // Check for data issues
            const firstBarTime = data[0].time;
            const lastBarTime = data[data.length - 1].time;
            const timeSpanSeconds = lastBarTime - firstBarTime;
            const expectedBarCount = Math.floor(timeSpanSeconds / 60); // 1-minute bars

            console.log(`[Chart ${symbol}] 1-minute data received:`, {
              barCount: data.length,
              firstBar: data[0],
              lastBar: data[data.length - 1],
              firstTime: new Date(firstBarTime * 1000).toISOString(),
              lastTime: new Date(lastBarTime * 1000).toISOString(),
              nowTime: new Date().toISOString(),
              timeSpanHours: timeSpanSeconds / 3600,
              expectedBarCount,
              actualVsExpected: `${data.length}/${expectedBarCount}`,
              // Check if timestamps look like seconds (should be ~10 digits)
              timestampDigits: String(firstBarTime).length,
              // Check if data might be in milliseconds (wrong)
              mightBeMillis: firstBarTime > 1700000000000,
            });

            // Check for duplicate timestamps
            const uniqueTimes = new Set(data.map(b => b.time));
            if (uniqueTimes.size !== data.length) {
              console.warn(`[Chart ${symbol}] WARNING: ${data.length - uniqueTimes.size} duplicate timestamps found!`);
            }
          }

          // Convert to CandlestickData format
          const candleData: CandlestickData[] = data.map(bar => ({
            time: bar.time as CandlestickData['time'],
            open: bar.open,
            high: bar.high,
            low: bar.low,
            close: bar.close,
          }));

          seriesRef.current.setData(candleData);

          // Set visible range based on timeframe to show appropriate amount of data
          if (chartRef.current && candleData.length > 0) {
            const lastBar = candleData[candleData.length - 1];
            const lastTime = lastBar.time as number;

            // Calculate number of bars to show based on timeframe
            // Show enough bars to fill the chart width appropriately
            let barsToShow: number;
            switch (timeframe) {
              case '1':
                barsToShow = 120; // ~2 hours of 1-minute bars
                break;
              case '5':
                barsToShow = 78; // ~6.5 hours (1 trading day) of 5-minute bars
                break;
              case '15':
                barsToShow = 52; // ~13 hours (~2 trading days) of 15-minute bars
                break;
              case '30':
                barsToShow = 48; // ~24 hours (1 day) of 30-minute bars
                break;
              case '60':
                barsToShow = 65; // ~10 trading days of hourly bars
                break;
              case '240':
                barsToShow = 60; // ~10 days of 4-hour bars
                break;
              case 'D':
                barsToShow = 90; // ~3 months of daily bars
                break;
              case 'W':
                barsToShow = 52; // ~1 year of weekly bars
                break;
              case 'M':
                barsToShow = 36; // ~3 years of monthly bars
                break;
              default:
                barsToShow = 100;
            }

            // Calculate the start time for visible range
            // Each bar's width in seconds based on timeframe
            let barWidthSeconds: number;
            switch (timeframe) {
              case '1':
                barWidthSeconds = 60;
                break;
              case '5':
                barWidthSeconds = 300;
                break;
              case '15':
                barWidthSeconds = 900;
                break;
              case '30':
                barWidthSeconds = 1800;
                break;
              case '60':
                barWidthSeconds = 3600;
                break;
              case '240':
                barWidthSeconds = 14400;
                break;
              case 'D':
                barWidthSeconds = 86400;
                break;
              case 'W':
                barWidthSeconds = 604800;
                break;
              case 'M':
                barWidthSeconds = 2592000; // ~30 days
                break;
              default:
                barWidthSeconds = 86400;
            }

            // Calculate from time (go back barsToShow bars from last bar)
            const fromTime = lastTime - (barsToShow * barWidthSeconds);

            // Extend 'to' time slightly into the future to accommodate live updates
            // Add 10 bar widths worth of space for live bars
            const toTime = lastTime + (10 * barWidthSeconds);

            // Debug: Log visible range for 1-minute
            if (timeframe === '1') {
              console.log(`[Chart ${symbol}] 1-minute visible range calc:`, {
                barsToShow,
                barWidthSeconds,
                lastTime,
                fromTime,
                toTime,
                fromTimeISO: new Date(fromTime * 1000).toISOString(),
                toTimeISO: new Date(toTime * 1000).toISOString(),
                visibleHours: (toTime - fromTime) / 3600,
                totalDataBars: candleData.length,
              });
            }

            // Set visible range to show recent data with space for live updates
            chartRef.current.timeScale().setVisibleRange({
              from: fromTime as CandlestickData['time'],
              to: toTime as CandlestickData['time'],
            });

            // Verify the visible range was set correctly
            if (timeframe === '1') {
              const actualRange = chartRef.current.timeScale().getVisibleRange();
              console.log(`[Chart ${symbol}] Visible range after setting:`, {
                requested: { from: fromTime, to: toTime },
                actual: actualRange,
                rangeSet: actualRange ? 'YES' : 'NO (null)',
              });
            }
          }
        }

        setIsLoading(false);
        onLoad();
      } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load chart data';
        setError(errorMessage);
        setIsLoading(false);
      }
    };

    loadData();
  }, [symbol, timeframe, assetType, onLoad]);

  // Subscribe to WebSocket for live bar updates
  // CRYPTO: Uses Binance WebSocket directly (no backend)
  // STOCKS/ETFs/OPTIONS: Uses backend WebSocket
  useEffect(() => {
    if (!seriesRef.current || !isVisible) return;

    const currentSymbol = symbol.toUpperCase();
    const isCrypto = assetType?.toLowerCase() === 'crypto';

    console.log(`[Chart] Subscribing to WebSocket for ${currentSymbol}, timeframe: ${timeframe}, isCrypto: ${isCrypto}`);

    // For CRYPTO: Connect directly to Binance WebSocket
    if (isCrypto) {
      const binanceWs = createBinanceWebSocket(
        currentSymbol,
        timeframe as BinanceTimeframe,
        (kline) => {
          if (!seriesRef.current || !chartRef.current) return;

          const candleData: CandlestickData = {
            time: kline.time as CandlestickData['time'],
            open: kline.open,
            high: kline.high,
            low: kline.low,
            close: kline.close,
          };

          // Update the chart with new candle data
          seriesRef.current.update(candleData);
        }
      );

      // Cleanup: close Binance WebSocket
      return () => {
        console.log(`[Binance WS] Closing for ${currentSymbol}`);
        binanceWs.close();
      };
    }

    // For STOCKS/ETFs/OPTIONS: Use backend WebSocket
    chartWebSocket.connect();
    chartWebSocket.subscribe([currentSymbol]);

    const unsubscribeBarUpdate = chartWebSocket.onBarUpdate(currentSymbol, (event: BarUpdateEvent) => {
      if (!seriesRef.current || !chartRef.current) return;

      if (event.symbol.toUpperCase() !== currentSymbol) {
        console.warn(`[Chart] Ignoring bar update for wrong symbol: got ${event.symbol}, expected ${currentSymbol}`);
        return;
      }

      if (event.timeframe === timeframe) {
        const candleData: CandlestickData = {
          time: event.bar.time as CandlestickData['time'],
          open: event.bar.open,
          high: event.bar.high,
          low: event.bar.low,
          close: event.bar.close,
        };

        seriesRef.current.update(candleData);

        if (event.isNew) {
          chartRef.current.timeScale().scrollToRealTime();
        }
      }
    });

    // Cleanup: unsubscribe from backend WebSocket
    return () => {
      console.log(`[Chart] Unsubscribing from WebSocket for ${currentSymbol}`);
      unsubscribeBarUpdate();
    };
  }, [symbol, timeframe, isVisible, assetType]);

  // Update OCO price lines and entry price line when targets or entryPrice change
  useEffect(() => {
    if (!seriesRef.current) return;

    // Remove existing price lines
    priceLinesRef.current.forEach(line => {
      try {
        seriesRef.current?.removePriceLine(line);
      } catch {
        // Line may already be removed
      }
    });
    priceLinesRef.current = [];

    // Check if any OCO target already has an entry price line
    // to avoid drawing duplicate entry lines
    const hasOcoEntryLine = ocoTargets.length > 0;

    // Add new price lines for each OCO target
    ocoTargets.forEach((target, index) => {
      const prefix = ocoTargets.length > 1 ? `OCO${index + 1} ` : '';

      // Take Profit line (green)
      const tpLineOptions: Partial<PriceLineOptions> = {
        price: target.takeProfitPrice,
        color: '#10b981',
        lineWidth: 2,
        lineStyle: 2, // Dashed
        axisLabelVisible: true,
        title: `${prefix}TP`,
      };
      const tpLine = seriesRef.current?.createPriceLine(tpLineOptions as PriceLineOptions);
      if (tpLine) priceLinesRef.current.push(tpLine);

      // Entry line from OCO target (blue)
      const entryLineOptions: Partial<PriceLineOptions> = {
        price: target.entryPrice,
        color: '#3b82f6',
        lineWidth: 2,
        lineStyle: 0, // Solid
        axisLabelVisible: true,
        title: `${prefix}Entry`,
      };
      const entryLine = seriesRef.current?.createPriceLine(entryLineOptions as PriceLineOptions);
      if (entryLine) priceLinesRef.current.push(entryLine);

      // Stop Loss line (red)
      const slLineOptions: Partial<PriceLineOptions> = {
        price: target.stopLossPrice,
        color: '#ef4444',
        lineWidth: 2,
        lineStyle: 2, // Dashed
        axisLabelVisible: true,
        title: `${prefix}SL`,
      };
      const slLine = seriesRef.current?.createPriceLine(slLineOptions as PriceLineOptions);
      if (slLine) priceLinesRef.current.push(slLine);
    });

    // If no OCO entry line exists, draw entry line from position's averagePurchasePrice
    // This ensures all positions show their entry price, not just those with OCO trades
    if (!hasOcoEntryLine && entryPrice && entryPrice > 0) {
      const positionEntryLineOptions: Partial<PriceLineOptions> = {
        price: entryPrice,
        color: '#f59e0b', // Amber/orange color to distinguish from OCO entry (blue)
        lineWidth: 2,
        lineStyle: 0, // Solid
        axisLabelVisible: true,
        title: 'Avg Entry',
      };
      const positionEntryLine = seriesRef.current?.createPriceLine(positionEntryLineOptions as PriceLineOptions);
      if (positionEntryLine) priceLinesRef.current.push(positionEntryLine);
    }
  }, [ocoTargets, entryPrice]);

  return (
    <div
      ref={containerRef}
      className="lightweight-chart-container"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: isVisible ? 10 : 1,
        opacity: isVisible ? 1 : 0,
        pointerEvents: isVisible ? 'auto' : 'none',
        backgroundColor: isDarkMode ? '#0f0f0f' : '#ffffff',
      }}
    >
      {isLoading && (
        <div className="loading-container" style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: isDarkMode ? 'rgba(15, 15, 15, 0.8)' : 'rgba(255, 255, 255, 0.8)',
          zIndex: 20,
        }}>
          <div className="loading-spinner" />
        </div>
      )}
      {error && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          color: '#ef4444',
          fontSize: '14px',
          textAlign: 'center',
          padding: '20px',
          zIndex: 20,
        }}>
          {error}
        </div>
      )}
    </div>
  );
}, (prevProps, nextProps) => {
  // Re-render when visibility, timeframe, isDarkMode, or ocoTargets changes
  const ocoEqual = JSON.stringify(prevProps.ocoTargets) === JSON.stringify(nextProps.ocoTargets);
  return prevProps.symbol === nextProps.symbol &&
         prevProps.timeframe === nextProps.timeframe &&
         prevProps.isDarkMode === nextProps.isDarkMode &&
         prevProps.isVisible === nextProps.isVisible &&
         ocoEqual;
});

/**
 * TradingViewChartCache - Preloads and caches charts for all symbols
 * Charts load in background and are shown/hidden instantly when selected
 * Includes draggable resize handle at bottom for height adjustment
 * Supports stocks, ETFs, options (underlying), and crypto
 */
const TradingViewChartCacheComponent: React.FC<TradingViewChartCacheProps> = ({
  symbols,
  selectedSymbol,
  isDarkMode = false,
  height: initialHeight = 340,
  minHeight = 200,
  maxHeight = 800,
  ocoTargetsMap = {},
  entryPricesMap = {},
  assetTypesMap = {},
  onDeleteOCO,
}) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>('D');
  const [loadedCharts, setLoadedCharts] = useState<Set<string>>(new Set());
  const [chartHeight, setChartHeight] = useState<number>(initialHeight);
  const [isResizing, setIsResizing] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const startYRef = useRef<number>(0);
  const startHeightRef = useRef<number>(0);

  // State for delete confirmation modal
  const [deleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Handle delete button click - opens confirmation modal
  const handleDeleteClick = useCallback((ocoTradeId: string) => {
    setPendingDeleteId(ocoTradeId);
    setDeleteModalOpen(true);
  }, []);

  // Handle delete confirmation
  const handleDeleteConfirm = useCallback(() => {
    if (pendingDeleteId && onDeleteOCO) {
      onDeleteOCO(pendingDeleteId);
    }
    setDeleteModalOpen(false);
    setPendingDeleteId(null);
  }, [pendingDeleteId, onDeleteOCO]);

  // Handle delete cancel
  const handleDeleteCancel = useCallback(() => {
    setDeleteModalOpen(false);
    setPendingDeleteId(null);
  }, []);

  // Track loaded charts
  const handleChartLoad = useCallback((symbol: string) => {
    setLoadedCharts(prev => new Set([...prev, symbol]));
  }, []);

  // Handle resize start
  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
    startYRef.current = e.clientY;
    startHeightRef.current = chartHeight;
  }, [chartHeight]);

  // Handle resize move and end
  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaY = e.clientY - startYRef.current;
      const newHeight = Math.min(maxHeight, Math.max(minHeight, startHeightRef.current + deltaY));
      setChartHeight(newHeight);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    // Add listeners to document for smooth dragging even outside component
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, minHeight, maxHeight]);



  // Check if selected chart is loaded
  const isSelectedLoaded = loadedCharts.has(selectedSymbol);
  // Get array of OCO targets for selected symbol (can be empty or have multiple)
  const ocoTargets = ocoTargetsMap[selectedSymbol] || [];
  // Get entry price from position's averagePurchasePrice for selected symbol
  const selectedEntryPrice = entryPricesMap[selectedSymbol];

  return (
    <div
      ref={containerRef}
      className={`tradingview-container ${isDarkMode ? 'dark' : ''} ${isResizing ? 'resizing' : ''}`}
      style={{ height: chartHeight }}
    >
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

      {/* Chart Container - All charts preloaded, only selected one visible */}
      <div className="chart-wrapper">
        {/* Loading indicator for selected chart */}
        {!isSelectedLoaded && (
          <div className="loading-container">
            <div className="loading-spinner" />
          </div>
        )}

        {/* Single chart for selected symbol only - prevents race conditions */}
        <LightweightChart
          key={`${selectedSymbol}-${selectedTimeframe}`}
          symbol={selectedSymbol}
          timeframe={selectedTimeframe}
          isDarkMode={isDarkMode}
          isVisible={true}
          onLoad={() => handleChartLoad(selectedSymbol)}
          ocoTargets={ocoTargetsMap[selectedSymbol] || []}
          entryPrice={entryPricesMap[selectedSymbol]}
          assetType={assetTypesMap[selectedSymbol]}
        />
      </div>

      {/* OCO Targets Info Section - Displays all OCO orders for this symbol */}
      {/* Using inline styles as fallback for macOS CSS loading issues */}
      {ocoTargets.length > 0 && (
        <div
          className={`oco-info-container ${isDarkMode ? 'dark' : ''}`}
          style={{
            backgroundColor: isDarkMode ? '#1a1a1a' : '#ffffff',
            borderTop: `1px solid ${isDarkMode ? '#2a2a2a' : '#e5e7eb'}`,
            padding: '10px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            maxHeight: '140px',
            overflowY: 'auto',
            flexShrink: 0,
          }}
        >
          {ocoTargets.map((target, index) => (
            <div
              key={target.id}
              className="oco-info-row"
              style={{
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'flex-start',
                alignItems: 'center',
                gap: '12px',
                padding: '6px 8px',
                borderBottom: `1px solid ${isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}`,
                backgroundColor: isDarkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
                borderRadius: '6px',
                flexWrap: 'wrap',
                minHeight: '36px',
              }}
            >
              {/* Show OCO order number if multiple orders exist */}
              {ocoTargets.length > 1 && (
                <span
                  className={`oco-order-label ${isDarkMode ? 'dark' : ''}`}
                  style={{ fontSize: '12px', fontWeight: 600, color: isDarkMode ? '#d1d5db' : '#374151', minWidth: '55px', flexShrink: 0 }}
                >
                  OCO {index + 1}:
                </span>
              )}
              <div className="oco-info-item" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '4px', backgroundColor: '#10b981', flexShrink: 0 }} />
                <span style={{ fontSize: '11px', fontWeight: 500, color: isDarkMode ? '#9ca3af' : '#6b7280', whiteSpace: 'nowrap' }}>TP:</span>
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#10b981', whiteSpace: 'nowrap', fontFamily: '-apple-system, BlinkMacSystemFont, SF Mono, Menlo, monospace' }}>{getCurrencySymbol(target.quoteCurrency)}{formatPrice(target.takeProfitPrice)}</span>
              </div>
              <div className="oco-info-item" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '4px', backgroundColor: '#3b82f6', flexShrink: 0 }} />
                <span style={{ fontSize: '11px', fontWeight: 500, color: isDarkMode ? '#9ca3af' : '#6b7280', whiteSpace: 'nowrap' }}>Entry:</span>
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#3b82f6', whiteSpace: 'nowrap', fontFamily: '-apple-system, BlinkMacSystemFont, SF Mono, Menlo, monospace' }}>{getCurrencySymbol(target.quoteCurrency)}{formatPrice(target.entryPrice)}</span>
              </div>
              <div className="oco-info-item" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '4px', backgroundColor: '#ef4444', flexShrink: 0 }} />
                <span style={{ fontSize: '11px', fontWeight: 500, color: isDarkMode ? '#9ca3af' : '#6b7280', whiteSpace: 'nowrap' }}>SL:</span>
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#ef4444', whiteSpace: 'nowrap', fontFamily: '-apple-system, BlinkMacSystemFont, SF Mono, Menlo, monospace' }}>{getCurrencySymbol(target.quoteCurrency)}{formatPrice(target.stopLossPrice)}</span>
              </div>
              <div className="oco-info-item" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
                <span style={{ fontSize: '11px', fontWeight: 500, color: isDarkMode ? '#9ca3af' : '#6b7280', whiteSpace: 'nowrap' }}>Qty:</span>
                <span style={{ fontSize: '12px', fontWeight: 600, color: isDarkMode ? '#e5e7eb' : '#374151', whiteSpace: 'nowrap', fontFamily: '-apple-system, BlinkMacSystemFont, SF Mono, Menlo, monospace' }}>{target.quantity.toLocaleString()}</span>
              </div>
              {/* Break-even indicator - shows if trailing has reached break-even */}
              {(target.trailingStopLossEnabled || target.trailingTakeProfitEnabled) && (
                <div className="oco-info-item" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '3px',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    backgroundColor: target.breakEvenReached
                      ? (isDarkMode ? 'rgba(16, 185, 129, 0.2)' : 'rgba(16, 185, 129, 0.15)')
                      : (isDarkMode ? 'rgba(239, 68, 68, 0.2)' : 'rgba(239, 68, 68, 0.15)'),
                  }}>
                    <span style={{
                      fontSize: '10px',
                      fontWeight: 600,
                      color: target.breakEvenReached ? '#10b981' : '#ef4444',
                      whiteSpace: 'nowrap',
                    }}>
                      {target.breakEvenReached ? 'BE' : 'NOT BE'}
                    </span>
                  </div>
                </div>
              )}
              {/* Live indicator */}
              <div className="oco-info-item" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '3px', flexShrink: 0 }}>
                <div style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: '#22c55e',
                  animation: 'pulse 2s infinite'
                }} />
                <span style={{ fontSize: '10px', fontWeight: 600, color: '#22c55e', whiteSpace: 'nowrap' }}>
                  LIVE
                </span>
              </div>
              {/* Delete button for this OCO trade - styled as obvious delete button */}
              {onDeleteOCO && (
                <button
                  className={`oco-delete-btn ${isDarkMode ? 'dark' : ''}`}
                  onClick={() => handleDeleteClick(target.id)}
                  title="Delete this OCO order"
                  style={{
                    backgroundColor: isDarkMode ? '#b91c1c' : '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '4px 10px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    marginLeft: 'auto',
                    boxShadow: '0 1px 3px rgba(239, 68, 68, 0.3)',
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                  </svg>
                  <span>Delete</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Entry Price Info Section - Shows when no OCO targets but entry price exists */}
      {ocoTargets.length === 0 && selectedEntryPrice && selectedEntryPrice > 0 && (
        <div
          className={`entry-price-info-container ${isDarkMode ? 'dark' : ''}`}
          style={{
            backgroundColor: isDarkMode ? '#1a1a1a' : '#ffffff',
            borderTop: `1px solid ${isDarkMode ? '#2a2a2a' : '#e5e7eb'}`,
            padding: '8px 16px',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '8px',
            flexShrink: 0,
          }}
        >
          <div style={{ width: '8px', height: '8px', borderRadius: '4px', backgroundColor: '#f59e0b', flexShrink: 0 }} />
          <span style={{ fontSize: '11px', fontWeight: 500, color: isDarkMode ? '#9ca3af' : '#6b7280', whiteSpace: 'nowrap' }}>Avg Entry:</span>
          <span style={{ fontSize: '12px', fontWeight: 600, color: '#f59e0b', whiteSpace: 'nowrap', fontFamily: '-apple-system, BlinkMacSystemFont, SF Mono, Menlo, monospace' }}>${formatPrice(selectedEntryPrice)}</span>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <DeleteOCOModal
        isOpen={deleteModalOpen}
        isDarkMode={isDarkMode}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />

      {/* Resize Handle - Draggable bar at bottom */}
      <div
        className={`chart-resize-handle ${isDarkMode ? 'dark' : ''}`}
        onMouseDown={handleResizeStart}
        title="Drag to resize chart"
      >
        <div className="chart-resize-handle-bar" />
      </div>
    </div>
  );
};

export const TradingViewChartCache = memo(TradingViewChartCacheComponent, (prevProps, nextProps) => {
  // Check if symbols array changed
  const symbolsEqual = prevProps.symbols.length === nextProps.symbols.length &&
    prevProps.symbols.every((s, i) => s === nextProps.symbols[i]);
  
  return symbolsEqual && 
         prevProps.selectedSymbol === nextProps.selectedSymbol &&
         prevProps.isDarkMode === nextProps.isDarkMode && 
         prevProps.height === nextProps.height;
});


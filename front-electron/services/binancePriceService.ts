/**
 * Binance Price Streaming Service
 *
 * Connects directly to Binance WebSocket for FREE real-time crypto prices.
 * No API key required - uses public market data streams.
 *
 * WebSocket URL: wss://stream.binance.com:9443/ws
 * Stream: <symbol>@kline_1m (1-minute candlestick data - same as chart uses)
 *
 * Uses kline stream to ensure position prices match chart prices exactly.
 */

// Binance kline message structure (same as chart uses for consistency)
interface BinanceKlineMessage {
  e: 'kline';       // Event type
  E: number;        // Event time
  s: string;        // Symbol (e.g., BTCUSDT)
  k: {
    t: number;      // Kline start time
    o: string;      // Open price
    h: string;      // High price
    l: string;      // Low price
    c: string;      // Close price (current price)
    v: string;      // Volume
    x: boolean;     // Is closed
  };
}

// Combined stream message wrapper
interface BinanceStreamMessage {
  stream: string;
  data: BinanceKlineMessage;
}

// Price update callback type
type PriceUpdateCallback = (symbol: string, price: number) => void;

// Convert our symbol format to Binance format
const toBinanceSymbol = (symbol: string): string => {
  const upper = symbol.toUpperCase().replace('-', '');
  if (upper.endsWith('USDT') || upper.endsWith('BUSD') || upper.endsWith('USDC')) {
    return upper;
  }
  if (upper.endsWith('USD')) {
    return upper.slice(0, -3) + 'USDT';
  }
  if (upper.endsWith('EUR')) {
    return upper.slice(0, -3) + 'USDT'; // Binance doesn't have EUR pairs, use USDT
  }
  return upper + 'USDT';
};

// Convert Binance symbol back to our format
const fromBinanceSymbol = (binanceSymbol: string): string => {
  const upper = binanceSymbol.toUpperCase();
  if (upper.endsWith('USDT')) return upper.slice(0, -4);
  if (upper.endsWith('BUSD')) return upper.slice(0, -4);
  if (upper.endsWith('USDC')) return upper.slice(0, -4);
  return upper;
};

class BinancePriceService {
  private ws: WebSocket | null = null;
  private subscribedSymbols: Map<string, string> = new Map(); // ourSymbol -> binanceSymbol
  private priceCallbacks: Set<PriceUpdateCallback> = new Set();
  private prices: Map<string, number> = new Map(); // symbol -> price
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private reconnectDelay = 3000;
  private isConnecting = false;

  /**
   * Subscribe to live price updates for crypto symbols
   */
  subscribe(symbols: string[]): void {
    for (const symbol of symbols) {
      const binanceSymbol = toBinanceSymbol(symbol);
      this.subscribedSymbols.set(symbol.toUpperCase(), binanceSymbol);
    }

    // Connect or reconnect with new symbols
    this.connect();
  }

  /**
   * Unsubscribe from a symbol
   */
  unsubscribe(symbol: string): void {
    this.subscribedSymbols.delete(symbol.toUpperCase());

    // Reconnect without this symbol if we have other subscriptions
    if (this.subscribedSymbols.size > 0) {
      this.reconnect();
    } else {
      this.disconnect();
    }
  }

  /**
   * Add a callback for price updates
   */
  onPriceUpdate(callback: PriceUpdateCallback): () => void {
    this.priceCallbacks.add(callback);

    // Return unsubscribe function
    return () => {
      this.priceCallbacks.delete(callback);
    };
  }

  /**
   * Get current price for a symbol (from cache)
   */
  getPrice(symbol: string): number | undefined {
    return this.prices.get(symbol.toUpperCase());
  }

  /**
   * Get all current prices
   */
  getAllPrices(): Map<string, number> {
    return new Map(this.prices);
  }

  /**
   * Connect to Binance WebSocket
   */
  private connect(): void {
    if (this.isConnecting) return;
    if (this.subscribedSymbols.size === 0) return;

    // Close existing connection
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    this.isConnecting = true;

    // Build combined stream URL for all symbols using kline_1m (same as chart)
    const streams = Array.from(this.subscribedSymbols.values())
      .map(s => `${s.toLowerCase()}@kline_1m`)
      .join('/');

    const wsUrl = `wss://stream.binance.com:9443/stream?streams=${streams}`;

    console.log(`[BinancePrice] Connecting to ${this.subscribedSymbols.size} streams...`);

    try {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.isConnecting = false;
        this.reconnectAttempts = 0;
        console.log(`[BinancePrice] Connected - streaming ${this.subscribedSymbols.size} symbols`);
      };

      this.ws.onmessage = (event) => {
        this.handleMessage(event.data);
      };

      this.ws.onerror = (error) => {
        this.isConnecting = false;
        console.error('[BinancePrice] WebSocket error:', error);
      };

      this.ws.onclose = () => {
        this.isConnecting = false;
        console.log('[BinancePrice] WebSocket closed');
        this.handleReconnect();
      };

    } catch (error) {
      this.isConnecting = false;
      console.error('[BinancePrice] Failed to connect:', error);
    }
  }

  /**
   * Handle incoming WebSocket messages
   */
  private handleMessage(data: string): void {
    try {
      const message = JSON.parse(data) as BinanceStreamMessage;

      // Combined stream format: { stream: 'btcusdt@kline_1m', data: {...} }
      if (message.stream && message.data) {
        const kline = message.data;
        if (kline.e === 'kline') {
          this.processKline(kline);
        } else {
          console.log('[BinancePrice] Unknown event type:', kline.e);
        }
      } else {
        console.log('[BinancePrice] Unexpected message format:', Object.keys(message));
      }
    } catch (error) {
      console.error('[BinancePrice] Failed to parse message:', error);
    }
  }

  /**
   * Process kline update and notify callbacks (same data source as chart)
   */
  private processKline(kline: BinanceKlineMessage): void {
    const binanceSymbol = kline.s;
    const price = parseFloat(kline.k.c); // Close price from kline data

    // Find our symbol from binance symbol
    let ourSymbol: string | undefined;
    for (const [sym, binSym] of this.subscribedSymbols) {
      if (binSym === binanceSymbol) {
        ourSymbol = sym;
        break;
      }
    }

    if (!ourSymbol) {
      ourSymbol = fromBinanceSymbol(binanceSymbol);
    }

    // Update price cache
    this.prices.set(ourSymbol, price);

    // Log price updates for debugging (only for BTC to avoid spam)
    if (ourSymbol === 'BTC') {
      console.log(`[BinancePrice] BTC price update: $${price.toFixed(2)}`);
    }

    // Notify all callbacks
    for (const callback of this.priceCallbacks) {
      try {
        callback(ourSymbol, price);
      } catch (error) {
        console.error('[BinancePrice] Callback error:', error);
      }
    }
  }

  /**
   * Handle reconnection
   */
  private handleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('[BinancePrice] Max reconnect attempts reached');
      return;
    }

    if (this.subscribedSymbols.size === 0) {
      return; // No need to reconnect if no subscriptions
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(1.5, this.reconnectAttempts - 1);

    console.log(`[BinancePrice] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);

    setTimeout(() => {
      this.connect();
    }, delay);
  }

  /**
   * Force reconnect (e.g., when subscriptions change)
   */
  private reconnect(): void {
    this.reconnectAttempts = 0;
    this.connect();
  }

  /**
   * Disconnect from WebSocket
   */
  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.subscribedSymbols.clear();
    this.prices.clear();
    console.log('[BinancePrice] Disconnected');
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }
}

// Singleton instance
export const binancePriceService = new BinancePriceService();
export default binancePriceService;

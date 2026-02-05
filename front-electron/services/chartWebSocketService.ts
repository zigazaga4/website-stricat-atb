/**
 * Chart WebSocket Service
 *
 * Connects to the backend Socket.IO server for real-time chart data streaming.
 * Receives live bar updates and forwards them to chart components.
 */

import { io, Socket } from 'socket.io-client';
import { BASE_URL, CHART_WEBSOCKET } from '../config/api';

// OHLCV bar structure from backend
export interface LiveOHLCVBar {
  time: number; // Unix timestamp in seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// Bar update event from backend
export interface BarUpdateEvent {
  symbol: string;
  timeframe: string;
  bar: LiveOHLCVBar;
  isNew: boolean; // true if new bar, false if update to existing bar
}

// Aggregate event from Polygon (1-minute OHLCV)
export interface AggregateEvent {
  ev: 'AM';
  sym: string;
  v: number;
  o: number;
  c: number;
  h: number;
  l: number;
  s: number; // Start timestamp (Unix ms)
  e: number; // End timestamp (Unix ms)
}

// Event listeners type
type BarUpdateListener = (event: BarUpdateEvent) => void;
type AggregateListener = (event: AggregateEvent) => void;

class ChartWebSocketService {
  private socket: Socket | null = null;
  private subscribedSymbols: Set<string> = new Set();
  private barUpdateListeners: Map<string, Set<BarUpdateListener>> = new Map();
  private aggregateListeners: Map<string, Set<AggregateListener>> = new Map();
  private isConnected: boolean = false;

  /**
   * Connect to the chart WebSocket server
   */
  connect(): void {
    if (this.socket?.connected) {
      return;
    }

    const wsUrl = `${BASE_URL}${CHART_WEBSOCKET.NAMESPACE}`;

    this.socket = io(wsUrl, {
      path: CHART_WEBSOCKET.PATH,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('[ChartWS] Connected to chart WebSocket');
      this.isConnected = true;
      // Resubscribe to all symbols after reconnect
      if (this.subscribedSymbols.size > 0) {
        this.socket?.emit('subscribe', {
          symbols: Array.from(this.subscribedSymbols),
          eventTypes: ['AM'],
        });
      }
    });

    this.socket.on('disconnect', () => {
      console.log('[ChartWS] Disconnected from chart WebSocket');
      this.isConnected = false;
    });

    // Handle live bar updates from chart storage service
    this.socket.on('bar-update', (event: BarUpdateEvent) => {
      this.notifyBarUpdateListeners(event.symbol, event);
    });

    // Handle raw aggregate events from Polygon
    this.socket.on('aggregate', (event: AggregateEvent) => {
      this.notifyAggregateListeners(event.sym, event);
    });

    this.socket.on('error', (error: { message: string }) => {
      console.error('[ChartWS] Error:', error.message);
    });

    this.socket.on('subscribed', (data: { symbols: string[] }) => {
      console.log('[ChartWS] Subscribed to:', data.symbols.join(', '));
    });
  }

  /**
   * Subscribe to symbols for live updates
   */
  subscribe(symbols: string[]): void {
    if (!this.socket?.connected) {
      // Store for later when connected
      for (const sym of symbols) {
        this.subscribedSymbols.add(sym.toUpperCase());
      }
      return;
    }

    const newSymbols = symbols.filter(s => !this.subscribedSymbols.has(s.toUpperCase()));
    if (newSymbols.length === 0) return;

    for (const sym of newSymbols) {
      this.subscribedSymbols.add(sym.toUpperCase());
    }

    this.socket.emit('subscribe', {
      symbols: newSymbols,
      eventTypes: ['AM'],
    });
  }

  /**
   * Unsubscribe from symbols
   */
  unsubscribe(symbols: string[]): void {
    if (!this.socket?.connected) return;

    for (const sym of symbols) {
      this.subscribedSymbols.delete(sym.toUpperCase());
    }

    this.socket.emit('unsubscribe', { symbols });
  }

  /**
   * Add listener for bar updates on a specific symbol
   */
  onBarUpdate(symbol: string, listener: BarUpdateListener): () => void {
    const upperSymbol = symbol.toUpperCase();
    if (!this.barUpdateListeners.has(upperSymbol)) {
      this.barUpdateListeners.set(upperSymbol, new Set());
    }
    this.barUpdateListeners.get(upperSymbol)!.add(listener);

    // Return unsubscribe function
    return () => {
      this.barUpdateListeners.get(upperSymbol)?.delete(listener);
    };
  }

  /**
   * Add listener for aggregate events on a specific symbol
   */
  onAggregate(symbol: string, listener: AggregateListener): () => void {
    const upperSymbol = symbol.toUpperCase();
    if (!this.aggregateListeners.has(upperSymbol)) {
      this.aggregateListeners.set(upperSymbol, new Set());
    }
    this.aggregateListeners.get(upperSymbol)!.add(listener);

    return () => {
      this.aggregateListeners.get(upperSymbol)?.delete(listener);
    };
  }

  /**
   * Notify all bar update listeners for a symbol
   */
  private notifyBarUpdateListeners(symbol: string, event: BarUpdateEvent): void {
    const upperSymbol = symbol.toUpperCase();
    const listeners = this.barUpdateListeners.get(upperSymbol);
    if (listeners) {
      for (const listener of listeners) {
        listener(event);
      }
    }
  }

  /**
   * Notify all aggregate listeners for a symbol
   */
  private notifyAggregateListeners(symbol: string, event: AggregateEvent): void {
    const upperSymbol = symbol.toUpperCase();
    const listeners = this.aggregateListeners.get(upperSymbol);
    if (listeners) {
      for (const listener of listeners) {
        listener(event);
      }
    }
  }

  /**
   * Disconnect from the WebSocket server
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.isConnected = false;
    this.subscribedSymbols.clear();
    this.barUpdateListeners.clear();
    this.aggregateListeners.clear();
  }

  /**
   * Check if connected
   */
  isSocketConnected(): boolean {
    return this.isConnected;
  }
}

// Singleton instance
export const chartWebSocket = new ChartWebSocketService();

export default chartWebSocket;


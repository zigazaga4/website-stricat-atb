/**
 * Guest Demo Service
 * Manages the interactive demo flow that showcases AI-powered trading functionality
 * Triggered after the trading mode pill tutorial step
 *
 * Flow: User asks for advice -> AI triggers research -> Agent team analyzes -> AI suggests trades -> Auto-execute
 */

// Demo trade data with comprehensive fields matching real trade structure
export interface DemoTrade {
  id: string;
  symbol: string;
  action: 'BUY' | 'SELL';
  quantity: number;
  orderType: string;
  limitPrice?: number;
  stopPrice?: number;
  risk_level: string;
  trade_comment: string;
  assetType: string;
  timeInForce: string;
  // Enhanced fields for realistic demo
  stopLoss?: { percentage: number };
  takeProfit?: { percentage: number };
  entryRationale?: string;
  technicalSignals?: string[];
  riskRewardRatio?: string;
  estimatedGain?: string;
  confidenceScore?: number;
}

// Demo flow states - Auto-accept flow (no user interaction needed for trades)
export type DemoState =
  | 'idle'
  | 'typing_user_message'           // User types trading request
  | 'showing_ai_response'           // AI acknowledges and starts research
  | 'showing_analysis_card'         // Show request_investment_analysis tool call
  | 'waiting_for_analysis_accept'   // Wait for user to accept the analysis
  | 'running_analysis'              // Simulating agent team research with narrator messages
  | 'analysis_complete'             // Research done, AI presenting findings with Mermaid
  | 'showing_trade_recommendations' // AI recommends trades based on research
  | 'waiting_for_trade_accept'      // Brief pause before auto-accepting
  | 'executing_trades'              // Trades auto-executing with ghost cursor
  | 'completed';                    // Demo finished

// Demo step definition
export interface DemoStep {
  state: DemoState;
  duration?: number; // Duration in ms before auto-advancing
}

// Investment analysis request for the demo
export const DEMO_ANALYSIS_REQUEST = {
  id: 'demo_analysis_1',
  name: 'request_investment_analysis',
  investment_request: 'Find the best scalping opportunities in the tech sector today. Focus on high-volume stocks with strong momentum patterns. Looking to use approximately 10% of my buying power per trade with strict 2% stop losses to manage risk. Prefer stocks with at least 5M average daily volume.',
};

// Narrator messages showing actual research results with Mermaid diagrams
export const DEMO_NARRATOR_MESSAGES: string[] = [
  `**Market Scanner:** Scanning 847 tech stocks...

\`\`\`mermaid
pie title Volume Analysis
    "Normal Volume" : 824
    "High Volume (>2x)" : 18
    "Unusual Spike (>2.5x)" : 5
\`\`\`

Found **23 candidates** with unusual activity.`,

  `**Technical Analyst:** TSLA Breakout Signal

\`\`\`mermaid
graph LR
    A[Price $245] -->|Breakout| B[Resistance $247]
    B -->|Target| C[$260]
    A -.->|Stop Loss| D[$243]

    style B fill:#10b981,color:#fff
    style C fill:#667eea,color:#fff
    style D fill:#ef4444,color:#fff
\`\`\`

MACD bullish crossover confirmed. RSI 58 - room to run.`,

  `**Technical Analyst:** NVDA Pattern Recognition

\`\`\`mermaid
graph TD
    A[Cup Formation] --> B[Handle Consolidation]
    B --> C[Breakout Point $142]
    C --> D[Target $151]

    style C fill:#f59e0b,color:#fff
    style D fill:#10b981,color:#fff
\`\`\`

Cup & handle completing on daily chart. Measured move target: **$151**`,

  `**Sentiment Agent:** Social & News Analysis

\`\`\`mermaid
graph LR
    subgraph AAPL Sentiment
        A[News Score] --> B((+87%))
        C[Social Score] --> D((+92%))
        E[Options Flow] --> F((Bullish))
    end

    style B fill:#10b981,color:#fff
    style D fill:#10b981,color:#fff
    style F fill:#667eea,color:#fff
\`\`\`

iPhone 16 pre-orders exceeding expectations per channel checks.`,

  `**Risk Assessment:** Position Sizing Complete

\`\`\`mermaid
graph TD
    A[Buying Power $50,000] --> B[10% Per Trade]
    B --> C[TSLA: 15 shares]
    B --> D[NVDA: 8 shares]
    B --> E[AAPL: 20 shares]
    B --> F[META: 12 shares - SELL]

    style C fill:#10b981,color:#fff
    style D fill:#10b981,color:#fff
    style E fill:#10b981,color:#fff
    style F fill:#ef4444,color:#fff
\`\`\`

Max risk per trade: **2%** | Portfolio heat: **8%**`,

  `**Strategy Agent:** Final Recommendations

\`\`\`mermaid
graph TD
    A[4 Trade Setups] --> B[TSLA 87%]
    A --> C[NVDA 84%]
    A --> D[AAPL 91%]
    A --> E[META 78%]

    B --> F[R/R 2.5:1]
    C --> G[R/R 3.0:1]
    D --> H[R/R 2.7:1]
    E --> I[Exit Trade]

    style B fill:#10b981,color:#fff
    style C fill:#10b981,color:#fff
    style D fill:#10b981,color:#fff
    style E fill:#f59e0b,color:#fff
\`\`\`

All setups validated. Ready to execute.`,
];

// Mermaid diagram showing analysis workflow
export const DEMO_ANALYSIS_MERMAID = `\`\`\`mermaid
graph TD
    A[User Request] --> B[Market Scanner]
    B --> C[Technical Analysis]
    B --> D[Sentiment Analysis]
    C --> E[Risk Assessment]
    D --> E
    E --> F[Strategy Formation]
    F --> G[Trade Recommendations]

    style A fill:#667eea,color:#fff
    style G fill:#10b981,color:#fff
\`\`\``;

// Primary demo trade with full details
export const PRIMARY_DEMO_TRADE: DemoTrade = {
  id: 'demo_trade_1',
  symbol: 'TSLA',
  action: 'BUY',
  quantity: 15,
  orderType: 'LIMIT',
  limitPrice: 248.50,
  stopLoss: { percentage: -2 },
  takeProfit: { percentage: 5 },
  risk_level: 'Medium',
  trade_comment: 'Strong momentum breakout above $247 resistance with 3.2x average volume. MACD bullish crossover confirmed on 15-min chart. RSI at 58 indicates room for upside before overbought conditions.',
  assetType: 'EQUITY',
  timeInForce: 'Day',
  entryRationale: 'Breakout above key resistance with volume confirmation',
  technicalSignals: ['MACD Bullish Crossover', 'RSI 58 (Neutral-Bullish)', 'Volume 3.2x Avg', 'Above 20 EMA'],
  riskRewardRatio: '2.5:1',
  estimatedGain: '+$186.38',
  confidenceScore: 87,
};

// Additional demo trades with comprehensive details - these auto-accept
export const ADDITIONAL_DEMO_TRADES: DemoTrade[] = [
  {
    id: 'demo_trade_2',
    symbol: 'NVDA',
    action: 'BUY',
    quantity: 8,
    orderType: 'LIMIT',
    limitPrice: 142.75,
    stopLoss: { percentage: -2 },
    takeProfit: { percentage: 6 },
    risk_level: 'Medium',
    trade_comment: 'AI sector leader showing relative strength. Cup and handle pattern completing on daily chart. Institutional accumulation detected via unusual options flow. Target $151 based on measured move.',
    assetType: 'EQUITY',
    timeInForce: 'Day',
    entryRationale: 'Cup & handle breakout with institutional flow',
    technicalSignals: ['Cup & Handle Pattern', 'Unusual Options Activity', 'Relative Strength vs QQQ', 'Golden Cross on 4H'],
    riskRewardRatio: '3:1',
    estimatedGain: '+$68.40',
    confidenceScore: 84,
  },
  {
    id: 'demo_trade_3',
    symbol: 'AAPL',
    action: 'BUY',
    quantity: 20,
    orderType: 'LIMIT',
    limitPrice: 195.25,
    stopLoss: { percentage: -1.5 },
    takeProfit: { percentage: 4 },
    risk_level: 'Low',
    trade_comment: 'Bouncing off 50-day moving average support at $193.50. iPhone 16 pre-order data exceeding expectations per channel checks. Low volatility entry with defined risk at prior support.',
    assetType: 'EQUITY',
    timeInForce: 'GTC',
    entryRationale: '50 DMA bounce with positive catalyst',
    technicalSignals: ['50 DMA Support Hold', 'Bullish Divergence RSI', 'Volume Dry-Up Pattern', 'Positive News Flow'],
    riskRewardRatio: '2.7:1',
    estimatedGain: '+$156.20',
    confidenceScore: 91,
  },
  {
    id: 'demo_trade_4',
    symbol: 'META',
    action: 'SELL',
    quantity: 12,
    orderType: 'MARKET',
    risk_level: 'High',
    trade_comment: 'Taking profits on existing position after 18% run from earnings. Price approaching resistance at $595. RSI overbought at 74. Reducing exposure ahead of potential pullback to lock in gains.',
    assetType: 'EQUITY',
    timeInForce: 'Day',
    entryRationale: 'Profit taking at resistance zone',
    technicalSignals: ['RSI Overbought (74)', 'Price at Resistance $595', 'Bearish Divergence Forming', 'Volume Declining'],
    riskRewardRatio: 'N/A (Exit)',
    estimatedGain: '+$412.80 (Realized)',
    confidenceScore: 78,
  },
];

// Demo messages - Detailed AI responses
export const DEMO_USER_MESSAGE = "What should I trade for scalp trades in the tech sector today?";

export const DEMO_AI_INITIAL_RESPONSE = `Great question! I will start the **AI Research Team** to analyze the tech sector and identify the best scalping opportunities for you right now.

The team will scan for:
- High-momentum stocks with volume confirmation
- Technical setups with favorable risk/reward ratios
- Recent catalysts and sentiment analysis
- Optimal position sizing based on your account

Let me initiate the research process...`;

export const DEMO_ANALYSIS_COMPLETE_RESPONSE = `The analysis is complete. After scanning **847 tech stocks**, the AI Research Team has identified **4 high-probability trading opportunities** that match your scalping criteria.

**Summary of Findings:**

| Symbol | Setup Type | Confidence | Risk/Reward |
|--------|-----------|------------|-------------|
| TSLA | Momentum Breakout | 87% | 2.5:1 |
| NVDA | Cup & Handle | 84% | 3.0:1 |
| AAPL | 50 DMA Bounce | 91% | 2.7:1 |
| META | Profit Taking | 78% | N/A |

**TSLA** shows the strongest momentum signal with a confirmed breakout above key resistance and 3.2x average volume. This is our **primary recommendation** for immediate entry.

Here are the detailed trade recommendations. Each trade will auto-execute after review:`;

export const DEMO_TRADES_EXECUTED_RESPONSE = `**All 4 trades have been successfully submitted!**

Your positions are now being executed:

- **TSLA**: Limit order at $248.50 with -2% stop loss, +5% take profit
- **NVDA**: Limit order at $142.75 with -2% stop loss, +6% take profit
- **AAPL**: Limit order at $195.25 with -1.5% stop loss, +4% take profit (GTC)
- **META**: Market sell order - profits locked in

The AI will continue monitoring these positions in real-time and will alert you to:
- Fill confirmations and execution prices
- Stop loss or take profit triggers
- Significant price movements or news events
- Optimal exit timing based on market conditions

You can view all your positions in the **My Trades** screen.`;

export const DEMO_COMPLETION_MESSAGE = `**Demo Complete!**

You have just experienced the full AllTradeBot trading workflow:

1. **Natural Language Request** - Simply tell the AI what you want to achieve
2. **AI Research Team** - Multiple specialized agents analyze the market in parallel
3. **Smart Recommendations** - Receive trades with detailed rationale and risk metrics
4. **Automated Execution** - One-click approval sends orders directly to your brokerage

**Key Features Demonstrated:**
- Real-time technical and sentiment analysis
- Risk-adjusted position sizing
- Automatic stop loss and take profit orders
- Portfolio-wide monitoring and alerts

**Ready to start trading?** Sign up now and connect your brokerage account to begin trading with AI-powered insights!`;

type Listener = () => void;
type NextCallback = () => void;

// States where tutorial overlay appears and waits for "Next" button
export const TUTORIAL_PAUSE_STATES: DemoState[] = [
  'typing_user_message',      // Step 1: User message
  'showing_ai_response',      // Step 2: AI response
  'showing_analysis_card',    // Step 3: Analysis tool call
  'showing_trade_recommendations', // Step 4: First trade recommendation
];

class GuestDemoService {
  private state: DemoState = 'idle';
  private listeners: Listener[] = [];
  private currentTradeIndex = 0;
  private currentNarratorIndex = 0;
  private ghostCursorPosition = { x: 0, y: 0 };
  private ghostCursorVisible = false;
  private waitingForNext = false;
  private onNextCallback: NextCallback | null = null;

  // Subscribe to state changes
  subscribe(listener: Listener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify(): void {
    this.listeners.forEach(l => l());
  }

  // Start the demo flow
  start(): void {
    console.log('[GuestDemoService] Starting demo flow');
    this.state = 'typing_user_message';
    this.currentTradeIndex = 0;
    this.currentNarratorIndex = 0;
    this.waitingForNext = false;
    this.onNextCallback = null;
    this.notify();
  }

  // Stop/reset the demo
  stop(): void {
    console.log('[GuestDemoService] Stopping demo');
    this.state = 'idle';
    this.currentTradeIndex = 0;
    this.currentNarratorIndex = 0;
    this.ghostCursorVisible = false;
    this.waitingForNext = false;
    this.onNextCallback = null;
    this.notify();
  }

  // Advance to next state
  advanceState(nextState: DemoState): void {
    console.log(`[GuestDemoService] Advancing from ${this.state} to ${nextState}`);
    this.state = nextState;
    this.waitingForNext = false;
    this.notify();
  }

  // Pause and wait for user to click "Next" - returns a promise that resolves when user clicks
  waitForNext(callback: NextCallback): void {
    console.log(`[GuestDemoService] Waiting for Next at state: ${this.state}`);
    this.waitingForNext = true;
    this.onNextCallback = callback;
    this.notify();
  }

  // User clicked "Next" in the tutorial overlay
  handleNextClick(): void {
    console.log(`[GuestDemoService] Next clicked at state: ${this.state}`);
    if (this.waitingForNext && this.onNextCallback) {
      this.waitingForNext = false;
      const callback = this.onNextCallback;
      this.onNextCallback = null;
      this.notify();
      // Execute callback after state update
      callback();
    }
  }

  // Handle user clicking Accept on analysis
  handleAnalysisAccept(): void {
    if (this.state === 'waiting_for_analysis_accept') {
      this.advanceState('running_analysis');
    }
  }

  // Handle user clicking Accept on trades
  handleTradeAccept(): void {
    if (this.state === 'waiting_for_trade_accept') {
      this.advanceState('executing_trades');
    }
  }

  // Move to next narrator message for analysis progress
  nextNarratorMessage(): number {
    this.currentNarratorIndex++;
    this.notify();
    return this.currentNarratorIndex;
  }

  // Move to next additional trade for auto-accept
  nextAdditionalTrade(): number {
    this.currentTradeIndex++;
    this.notify();
    return this.currentTradeIndex;
  }

  // Ghost cursor controls
  setGhostCursorPosition(x: number, y: number): void {
    this.ghostCursorPosition = { x, y };
    this.notify();
  }

  setGhostCursorVisible(visible: boolean): void {
    this.ghostCursorVisible = visible;
    this.notify();
  }

  // Getters
  getState(): DemoState { return this.state; }
  isActive(): boolean { return this.state !== 'idle' && this.state !== 'completed'; }
  isWaitingForNext(): boolean { return this.waitingForNext; }
  shouldShowTutorial(): boolean {
    return this.waitingForNext && TUTORIAL_PAUSE_STATES.includes(this.state);
  }
  getCurrentTradeIndex(): number { return this.currentTradeIndex; }
  getCurrentNarratorIndex(): number { return this.currentNarratorIndex; }
  getGhostCursorPosition(): { x: number; y: number } { return this.ghostCursorPosition; }
  isGhostCursorVisible(): boolean { return this.ghostCursorVisible; }
}

// Singleton instance
export const guestDemoService = new GuestDemoService();


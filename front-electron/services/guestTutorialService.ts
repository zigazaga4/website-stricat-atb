/**
 * Guest Tutorial Service
 * Manages the tutorial state and steps for guest mode users
 * Provides step-by-step guidance through the app's features
 */

// Tutorial step definition
export interface TutorialStep {
  id: string;
  targetSelector: string; // CSS selector for the element to highlight
  title: string;
  description: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  screen: 'chat' | 'myAccounts' | 'myTrades'; // Which screen this step belongs to
}

// Chat screen tutorial steps
export const CHAT_TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    targetSelector: '.chat-container',
    title: 'Welcome to AllTradeBot!',
    description: 'This is your AI trading assistant. You can ask questions about trading, get market analysis, and execute trades through natural conversation.',
    position: 'bottom',
    screen: 'chat',
  },
  {
    id: 'chat-input',
    targetSelector: '.input-container',
    title: 'Chat Input',
    description: 'Type your questions or trading requests here. Ask about stock prices, market trends, or request trade execution.',
    position: 'top',
    screen: 'chat',
  },
  {
    id: 'agents-team-mode',
    targetSelector: '.trading-mode-pill',
    title: 'AI Agents Team Toggle',
    description: 'When ON, the AI can start its multi-agent research team for comprehensive market analysis. When OFF, the AI responds faster with direct answers.',
    position: 'bottom',
    screen: 'chat',
  },
  {
    id: 'menu',
    targetSelector: '.menu-buttons-list',
    title: 'Navigation Menu',
    description: 'Access your trading accounts, view your trades, check statistics, get AI news analysis, and configure settings.',
    position: 'right',
    screen: 'chat',
  },
  {
    id: 'conversations',
    targetSelector: '.conversations-list',
    title: 'Conversation History',
    description: 'Your chat history is saved here. Each conversation can track different symbols and trading strategies.',
    position: 'right',
    screen: 'chat',
  },
  {
    id: 'conversation-symbols',
    targetSelector: '.conversation-symbols-tags',
    title: 'Symbol Tags',
    description: 'Conversations are automatically tagged with the stock/crypto symbols discussed. Click a tag to quickly reference that asset.',
    position: 'right',
    screen: 'chat',
  },
  {
    id: 'new-conversation',
    targetSelector: '.new-conversation-button',
    title: 'New Conversation',
    description: 'Start a fresh conversation to discuss different trading topics or strategies.',
    position: 'bottom',
    screen: 'chat',
  },
];

// My Accounts (Trading Accounts) screen tutorial steps
export const MY_ACCOUNTS_TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'accounts-overview',
    targetSelector: '.brokerage-content',
    title: 'Your Trading Accounts',
    description: 'This screen shows all your connected brokerage accounts. Connect your real brokerage accounts here to enable live trading with the AI assistant.',
    position: 'bottom',
    screen: 'myAccounts',
  },
  {
    id: 'available-brokerages',
    targetSelector: '.guest-brokerages-list',
    title: 'Supported Brokerages',
    description: 'We support 20+ brokerages including Alpaca, E*Trade, Schwab, TradeStation, Webull, and more. Each brokerage shows supported regions and asset types (stocks, options, crypto).',
    position: 'top',
    screen: 'myAccounts',
  },
  {
    id: 'brokerage-features',
    targetSelector: '.guest-brokerage-card',
    title: 'Brokerage Features',
    description: 'Each brokerage card shows the regions where it operates and the asset types you can trade. Sign up to connect your favorite brokerage and start trading with AI assistance.',
    position: 'bottom',
    screen: 'myAccounts',
  },
];

// My Trades screen tutorial steps
export const MY_TRADES_TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'trades-picker',
    targetSelector: '.my-trades-picker-container',
    title: 'Your Positions',
    description: 'View all your open positions across connected brokerages. Click on any position to see details and charts.',
    position: 'bottom',
    screen: 'myTrades',
  },
  {
    id: 'trade-chart',
    targetSelector: '.tradingview-container',
    title: 'Live Chart',
    description: 'Interactive TradingView chart showing price action for the selected position. Switch timeframes and analyze trends.',
    position: 'bottom',
    screen: 'myTrades',
  },
  {
    id: 'trade-details',
    targetSelector: '.my-trades-detail-section',
    title: 'Position Details',
    description: 'Detailed information about your selected position including entry price, current value, and performance metrics.',
    position: 'left',
    screen: 'myTrades',
  },
  {
    id: 'asset-filter',
    targetSelector: '.my-trades-filter-bar',
    title: 'Asset Type Filter',
    description: 'Filter your positions by asset type: All, Stocks, Crypto, ETFs, or Options. Only filters with positions are shown.',
    position: 'bottom',
    screen: 'myTrades',
  },
  {
    id: 'metamorphosis',
    targetSelector: '.metamorphosis-btn',
    title: 'Metamorphosis',
    description: 'Advanced AI-powered position transformation. Convert positions between different asset types or strategies.',
    position: 'bottom',
    screen: 'myTrades',
  },
];

// Type for tutorial screens - flow: chat -> myAccounts -> myTrades
type TutorialScreen = 'chat' | 'myAccounts' | 'myTrades';

// Helper to get steps for a given screen
function getStepsForScreen(screen: TutorialScreen): TutorialStep[] {
  switch (screen) {
    case 'chat':
      return CHAT_TUTORIAL_STEPS;
    case 'myAccounts':
      return MY_ACCOUNTS_TUTORIAL_STEPS;
    case 'myTrades':
      return MY_TRADES_TUTORIAL_STEPS;
    default:
      return [];
  }
}

// Tutorial state management
class GuestTutorialService {
  private currentStepIndex: number = 0;
  private isActive: boolean = false;
  private currentScreen: TutorialScreen = 'chat';
  private listeners: Set<() => void> = new Set();

  // Start the tutorial
  start(screen: TutorialScreen = 'chat'): void {
    this.currentScreen = screen;
    this.currentStepIndex = 0;
    this.isActive = true;
    this.notifyListeners();
  }

  // Stop the tutorial
  stop(): void {
    this.isActive = false;
    this.currentStepIndex = 0;
    this.notifyListeners();
  }

  // Get current step
  getCurrentStep(): TutorialStep | null {
    if (!this.isActive) return null;
    const steps = getStepsForScreen(this.currentScreen);
    return steps[this.currentStepIndex] || null;
  }

  // Get current screen
  getCurrentScreen(): TutorialScreen {
    return this.currentScreen;
  }

  // Move to next step
  nextStep(): void {
    const steps = getStepsForScreen(this.currentScreen);
    if (this.currentStepIndex < steps.length - 1) {
      this.currentStepIndex++;
      this.notifyListeners();
    } else {
      this.stop();
    }
  }

  // Move to previous step
  previousStep(): void {
    if (this.currentStepIndex > 0) {
      this.currentStepIndex--;
      this.notifyListeners();
    }
  }

  // Skip to specific step
  goToStep(stepId: string): void {
    const steps = getStepsForScreen(this.currentScreen);
    const index = steps.findIndex(s => s.id === stepId);
    if (index !== -1) {
      this.currentStepIndex = index;
      this.notifyListeners();
    }
  }

  // Get total steps count
  getTotalSteps(): number {
    const steps = getStepsForScreen(this.currentScreen);
    return steps.length;
  }

  // Get current step number (1-indexed)
  getCurrentStepNumber(): number {
    return this.currentStepIndex + 1;
  }

  // Check if tutorial is active
  getIsActive(): boolean {
    return this.isActive;
  }

  // Subscribe to state changes
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // Notify all listeners of state change
  private notifyListeners(): void {
    this.listeners.forEach(listener => listener());
  }
}

// Export singleton instance
export const guestTutorialService = new GuestTutorialService();


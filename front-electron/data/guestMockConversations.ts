/**
 * Guest Mode Mock Conversations
 * Demo conversations with symbol tags for guest mode users
 * These are displayed in the sidebar to demonstrate the conversation feature
 */

export interface MockConversation {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: Date;
  symbols: string[]; // Symbol tags for this conversation
}

// Generate timestamps relative to now for realistic display
const now = new Date();
const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 60 * 60 * 1000);
const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

export const GUEST_MOCK_CONVERSATIONS: MockConversation[] = [
  {
    id: 'guest_conv_1',
    title: 'Bitcoin Analysis',
    lastMessage: 'Based on the current RSI and moving averages, BTC shows strong support at $42,000...',
    timestamp: hoursAgo(2),
    symbols: ['BTC', 'ETH'],
  },
  {
    id: 'guest_conv_2',
    title: 'Tesla Options Strategy',
    lastMessage: 'For a bullish play on TSLA, consider a call spread with strikes at $250 and $270...',
    timestamp: hoursAgo(5),
    symbols: ['TSLA', 'NVDA'],
  },
  {
    id: 'guest_conv_3',
    title: 'Tech Portfolio Review',
    lastMessage: 'Your tech allocation is 35% of portfolio. Consider diversifying into healthcare ETFs...',
    timestamp: daysAgo(1),
    symbols: ['AAPL', 'MSFT', 'GOOGL', 'QQQ'],
  },
  {
    id: 'guest_conv_4',
    title: 'S&P 500 Market Outlook',
    lastMessage: 'The SPY is approaching resistance at $480. Watch for a potential pullback to $470...',
    timestamp: daysAgo(2),
    symbols: ['SPY', 'VOO'],
  },
  {
    id: 'guest_conv_5',
    title: 'Crypto DCA Strategy',
    lastMessage: 'Dollar-cost averaging into ETH at current levels could be a good long-term strategy...',
    timestamp: daysAgo(3),
    symbols: ['ETH', 'SOL', 'AVAX'],
  },
];

// Get mock conversations formatted for display in the conversations list
export const getGuestMockConversations = (): MockConversation[] => {
  // Return fresh copies with updated relative timestamps
  const now = new Date();
  return GUEST_MOCK_CONVERSATIONS.map(conv => ({
    ...conv,
    timestamp: conv.timestamp,
  }));
};


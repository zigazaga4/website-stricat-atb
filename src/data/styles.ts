export interface StyleData {
  title: string;
  description: string;
  keyFeatures: string[];
  typicalMatters: string[];
}

export const styleDetails: Record<string, StyleData> = {
  'position-trading': {
    title: 'Position Trading',
    description: 'Long-term investment strategies focused on capturing major market trends over weeks, months, or years.',
    keyFeatures: ['Fundamental Analysis', 'Macroeconomic Trends', 'Sector Rotation Analysis', 'Long-term Chart Patterns', 'Economic Cycle Tracking', 'Dividend Yield Analysis', 'Valuation Metrics', 'Corporate Earnings Analysis'],
    typicalMatters: ['Long-term Investing', 'Wealth Building', 'Portfolio Management', 'Asset Allocation', 'Dividend Investing', 'Value Investing', 'Growth Investing', 'Thematic Investing']
  },
  'swing-trading': {
    title: 'Swing Trading',
    description: 'Medium-term trading strategy capturing price swings over several days to weeks, balancing risk and reward.',
    keyFeatures: ['Trend Following Indicators', 'Momentum Oscillators', 'Support/Resistance Levels', 'Volume Analysis', 'Gap Trading Strategies', 'Swing High/Low Identification', 'Risk Management Tools', 'Position Sizing Calculators'],
    typicalMatters: ['Multi-day Holds', 'Trend Riding', 'Momentum Plays', 'Breakout Trading', 'Pullback Entries', 'Risk/Reward Optimization', 'Overnight Position Management', 'Weekend Gap Risk']
  },
  'day-trading': {
    title: 'Day Trading',
    description: 'Intraday trading strategy opening and closing all positions within the same trading day, avoiding overnight risk.',
    keyFeatures: ['Real-time Market Scanner', 'Level 2 Market Data', 'Time & Sales Analysis', 'Order Flow Tracking', 'Volatility Indicators', 'Intraday Pattern Recognition', 'Pre-market Analysis', 'After-hours Monitoring'],
    typicalMatters: ['Intraday Momentum', 'Opening Range Breakouts', 'News-based Trading', 'Earnings Plays', 'Economic Data Reactions', 'High-frequency Opportunities', 'Commission Management', 'Screen Time Management']
  },
  'scalp-trading': {
    title: 'Scalp Trading',
    description: 'Ultra-short-term trading strategy capturing small price movements with high frequency and tight risk management.',
    keyFeatures: ['Tick Chart Analysis', 'Micro-order Flow', 'Bid/Ask Spread Monitoring', 'Liquidity Tracking', 'High-speed Execution Tools', 'Commission Cost Analysis', 'Slippage Prevention', 'Volume Profile Analysis'],
    typicalMatters: ['Quick In/Out Trades', 'Spread Capturing', 'Liquidity Provision', 'Market Making Strategies', 'High-frequency Execution', 'Commission Optimization', 'Slippage Control', 'Psychological Discipline']
  }
};

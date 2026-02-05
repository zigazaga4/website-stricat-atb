export interface UseCaseData {
  title: string;
  description: string;
  keyFeatures: string[];
  typicalMatters: string[];
}

export const useCaseDetails: Record<string, UseCaseData> = {
  'market-analysis-research': {
    title: 'Market Analysis & Research',
    description: 'Comprehensive AI-powered market analysis tools that process thousands of data points to identify trends, patterns, and opportunities across all timeframes.',
    keyFeatures: [
      'AI-Powered Technical Analysis',
      'Fundamental Data Processing',
      'Multi-Timeframe Pattern Recognition',
      'Sector & Industry Analysis',
      'Economic Indicator Tracking',
      'Chart Pattern Detection',
      'Volume Analysis Tools',
      'Market Regime Classification'
    ],
    typicalMatters: [
      'Identifying market trends and reversals',
      'Analyzing sector performance',
      'Technical pattern recognition',
      'Fundamental data interpretation',
      'Multi-timeframe coordination'
    ]
  },
  'trade-decision-support': {
    title: 'Trade Decision Support',
    description: 'AI-driven decision support system that validates trade setups, calculates probabilities, and provides objective analysis to eliminate emotional trading.',
    keyFeatures: [
      'Trade Setup Validation',
      'Probability Scoring System',
      'Entry/Exit Point Identification',
      'Risk-Reward Optimization',
      'Multi-Timeframe Confirmation',
      'Bias Detection Algorithms',
      'Historical Pattern Analysis',
      'Real-time Opportunity Scoring'
    ],
    typicalMatters: [
      'Validating trade ideas objectively',
      'Identifying high-probability setups',
      'Optimizing entry and exit timing',
      'Reducing emotional decision-making',
      'Improving trade consistency'
    ]
  },
  'risk-management': {
    title: 'Risk Management',
    description: 'Advanced risk management tools that protect your capital with automated position sizing, stop-loss optimization, and real-time risk monitoring.',
    keyFeatures: [
      'Automated Position Sizing',
      'Dynamic Stop-Loss Optimization',
      'Real-time Volatility Monitoring',
      'Portfolio Risk Scoring',
      'Drawdown Protection Systems',
      'Liquidity Risk Assessment',
      'Event Risk Calendar Integration',
      'Correlation Analysis Tools'
    ],
    typicalMatters: [
      'Protecting trading capital',
      'Optimizing position sizes',
      'Managing portfolio risk',
      'Preventing catastrophic losses',
      'Adapting to market volatility'
    ]
  },
  'portfolio-management': {
    title: 'Portfolio Management',
    description: 'Comprehensive portfolio management tools for optimal asset allocation, diversification analysis, performance tracking, and automated rebalancing.',
    keyFeatures: [
      'Asset Allocation Optimization',
      'Diversification Analysis',
      'Performance Attribution',
      'Automated Rebalancing',
      'Correlation Matrix Analysis',
      'Sector Exposure Monitoring',
      'Tax Optimization Strategies',
      'Goal-Based Portfolio Planning'
    ],
    typicalMatters: [
      'Optimizing portfolio diversification',
      'Tracking performance metrics',
      'Managing asset allocation',
      'Rebalancing portfolios efficiently',
      'Aligning with investment goals'
    ]
  },
  'news-sentiment-analysis': {
    title: 'News & Sentiment Analysis',
    description: 'Real-time news and sentiment analysis tools that process financial news, social media, and macroeconomic data to anticipate market-moving events.',
    keyFeatures: [
      'Real-time News Processing',
      'Social Media Sentiment Tracking',
      'AI News Summarization',
      'Economic Calendar Integration',
      'Central Bank Policy Analysis',
      'Earnings Report Automation',
      'Market Sentiment Indicators',
      'Event Impact Assessment'
    ],
    typicalMatters: [
      'Trading around news events',
      'Understanding market sentiment',
      'Analyzing macroeconomic data',
      'Anticipating market reactions',
      'Filtering relevant information'
    ]
  },
  'trading-opportunities': {
    title: 'Trading Opportunities',
    description: 'Advanced opportunity scanning technology that identifies high-probability trading setups across multiple markets and timeframes in real-time.',
    keyFeatures: [
      'Real-time Market Scanning',
      'Pattern Recognition Algorithms',
      'Setup Probability Scoring',
      'Multi-Market Opportunity Detection',
      'Time-Sensitive Alert Systems',
      'Liquidity Zone Identification',
      'Breakout Detection',
      'Momentum Signal Generation'
    ],
    typicalMatters: [
      'Identifying trading opportunities',
      'Timing market entries',
      'Scanning multiple markets',
      'Receiving real-time alerts',
      'Capitalizing on market movements'
    ]
  }
};

export interface MarketData {
  title: string;
  description: string;
  longDescription: string;
  challenges: { title: string; description: string }[];
  solutions: { title: string; description: string }[];
  keyFeatures: string[];
  typicalMatters: string[];
}

export const marketDetails: Record<string, MarketData> = {
  'stock': {
    title: 'Stock Trading',
    description: 'Advanced equity trading solutions for individual stocks, ETFs, and market indices. Harness institutional-grade data and AI-powered analysis to outperform the market.',
    longDescription: 'Stock trading requires more than just watching price charts. AllTradeBot provides comprehensive tools for fundamental analysis, technical analysis, and sentiment tracking across global equity markets. Whether you trade blue-chip stocks, small-cap opportunities, or sector-specific ETFs, our platform delivers the insights you need to make informed decisions. We integrate real-time market data, earnings reports, analyst ratings, and dark pool activity to give you a complete picture of market dynamics.',
    challenges: [
      { title: 'Information Overload', description: 'Thousands of earnings reports, news headlines, and analyst updates flood the market daily, making it impossible to track everything manually.' },
      { title: 'Market Manipulation', description: 'Dark pool trading and institutional order flow can significantly impact stock prices without retail traders noticing.' },
      { title: 'Timing Precision', description: 'Entering and exiting positions at optimal prices requires real-time analysis and rapid execution capabilities.' }
    ],
    solutions: [
      { title: 'AI-Powered News Filtering', description: 'Our algorithms scan thousands of sources to highlight only the most impactful news affecting your watchlist and portfolio.' },
      { title: 'Dark Pool Intelligence', description: 'Track institutional order flow and unusual trading activity that often precedes major price movements.' },
      { title: 'Smart Order Routing', description: 'Algorithmic execution tools that help you enter and exit positions at optimal prices across multiple brokers.' }
    ],
    keyFeatures: ['Real-Time Market Data', 'Fundamental Analysis', 'Technical Indicators', 'Earnings Calendar', 'Insider Trading Alerts', 'Sector Rotation Analysis', 'Short Interest Data', 'Options Flow Monitoring'],
    typicalMatters: ['Day Trading', 'Swing Trading', 'Long-Term Investing', 'Dividend Investing', 'Sector Rotation', 'IPO Trading', 'Momentum Trading', 'Value Investing']
  },
  'crypto': {
    title: 'Cryptocurrency Trading',
    description: 'Comprehensive crypto trading tools for Bitcoin, Ethereum, and altcoins. Monitor on-chain data, DeFi protocols, and exchange activity across centralized and decentralized platforms.',
    longDescription: 'The cryptocurrency market operates 24/7 with extreme volatility and rapid innovation cycles. AllTradeBot provides institutional-grade tools for navigating this dynamic landscape. From tracking whale movements and exchange flows to monitoring smart contract security and yield farming opportunities, we cover every aspect of crypto trading. Our platform aggregates data from CEXs, DEXs, blockchain explorers, and social media to give you a complete view of the crypto ecosystem.',
    challenges: [
      { title: 'Market Fragmentation', description: 'Liquidity is spread across hundreds of exchanges and decentralized protocols, making price discovery complex.' },
      { title: 'Security Risks', description: 'Smart contract vulnerabilities, exchange hacks, and rug pulls present constant threats to crypto investors.' },
      { title: 'Regulatory Uncertainty', description: 'Evolving regulations and compliance requirements create additional complexity for crypto traders.' }
    ],
    solutions: [
      { title: 'Multi-Exchange Aggregation', description: 'View prices, order books, and liquidity across all major CEXs and DEXs in a unified interface.' },
      { title: 'Smart Contract Auditing', description: 'Automated security scoring for new tokens and DeFi protocols based on contract code analysis.' },
      { title: 'Regulatory Intelligence', description: 'Real-time updates on regulatory developments and compliance requirements across different jurisdictions.' }
    ],
    keyFeatures: ['On-Chain Analytics', 'Exchange Flow Monitoring', 'DeFi Yield Opportunities', 'NFT Market Data', 'Staking Rewards', 'Liquidity Pool Analysis', 'Social Sentiment Tracking', 'Arbitrage Detection', 'Whale Transaction Alerts', 'Gas Fee Optimization'],
    typicalMatters: ['Spot Trading', 'Derivatives Trading', 'Yield Farming', 'Staking', 'NFT Trading', 'DeFi Protocol Usage', 'ICO/IEO Participation', 'Cross-Exchange Arbitrage']
  },
  'forex': {
    title: 'Forex Trading',
    description: 'Professional forex trading solutions for major, minor, and exotic currency pairs. Analyze macroeconomic factors, central bank policies, and geopolitical events impacting currency markets.',
    longDescription: 'Forex trading involves understanding complex interrelationships between global economies, interest rates, and geopolitical events. AllTradeBot provides comprehensive tools for analyzing currency markets, from macroeconomic indicators and central bank communications to technical patterns and order flow analysis. Our platform covers all major currency pairs, crosses, and exotic currencies with real-time data from liquidity providers and prime brokers.',
    challenges: [
      { title: 'Macro Complexity', description: 'Currency values are influenced by countless economic indicators, political events, and central bank policies worldwide.' },
      { title: 'Leverage Management', description: 'High leverage in forex trading amplifies both gains and losses, requiring sophisticated risk management tools.' },
      { title: 'Market Timing', description: 'Currency markets move rapidly in response to economic data releases and geopolitical developments, requiring instant analysis.' }
    ],
    solutions: [
      { title: 'Economic Calendar AI', description: 'Smart analysis of economic events with predicted market impact based on historical reactions and current market conditions.' },
      { title: 'Central Bank Policy Tracker', description: 'Real-time monitoring of central bank communications, interest rate decisions, and monetary policy statements.' },
      { title: 'Correlation Matrix', description: 'Dynamic visualization of currency pair correlations and how they change during different market regimes.' }
    ],
    keyFeatures: ['Real-Time Forex Quotes', 'Economic Calendar', 'Central Bank Monitoring', 'Carry Trade Analysis', 'Volatility Indicators', 'Order Book Analysis', 'Correlation Tools', 'Risk Management Calculators', 'Pip Value Calculators', 'Position Sizing Tools'],
    typicalMatters: ['Day Trading', 'Swing Trading', 'Carry Trading', 'News Trading', 'Algorithmic Trading', 'Hedging', 'Portfolio Diversification', 'Macro Trading']
  },
  'options': {
    title: 'Options Trading',
    description: 'Sophisticated options trading tools for equities, indices, and commodities. Analyze volatility surfaces, Greeks, and complex multi-leg strategies with institutional-grade analytics.',
    longDescription: 'Options trading requires deep understanding of volatility, time decay, and complex pricing models. AllTradeBot provides professional-grade tools for options analysis, from basic covered calls to complex multi-leg strategies. Our platform includes real-time options chains, volatility surface analysis, Greeks calculators, and strategy backtesting. We cover equity options, index options, ETF options, and commodity options across all major exchanges.',
    challenges: [
      { title: 'Complex Pricing Models', description: 'Options pricing involves multiple variables including volatility, time decay, interest rates, and dividend expectations.' },
      { title: 'Volatility Analysis', description: 'Understanding implied vs. historical volatility and volatility skew is essential for successful options trading.' },
      { title: 'Strategy Complexity', description: 'Multi-leg options strategies require careful management of multiple positions and Greeks simultaneously.' }
    ],
    solutions: [
      { title: 'Advanced Options Analytics', description: 'Real-time Greeks calculations, volatility surface visualization, and probability analysis for all options contracts.' },
      { title: 'Strategy Builder', description: 'Visual tools for constructing, analyzing, and managing complex multi-leg options strategies with risk/reward profiles.' },
      { title: 'Volatility Forecasting', description: 'Machine learning models that predict future volatility based on historical patterns and current market conditions.' }
    ],
    keyFeatures: ['Options Chain Analysis', 'Volatility Surface', 'Greeks Calculators', 'Strategy Backtesting', 'Probability Analysis', 'Risk/Reward Profiles', 'Earnings Impact Analysis', 'Dividend Adjustment Tools', 'Position Management', 'Portfolio Margin Analysis'],
    typicalMatters: ['Covered Calls', 'Cash-Secured Puts', 'Credit Spreads', 'Iron Condors', 'Straddles/Strangles', 'Delta-Neutral Trading', 'Volatility Trading', 'Earnings Plays', 'Dividend Capture']
  },
  'commodities': {
    title: 'Commodities Trading',
    description: 'Specialized commodity trading solutions for energy, metals, agriculture, and soft commodities. Track physical supply chains, futures curves, and geopolitical factors impacting commodity prices.',
    longDescription: 'Commodities trading connects physical world fundamentals with financial markets. AllTradeBot provides comprehensive tools for analyzing energy markets (crude oil, natural gas), precious metals (gold, silver), industrial metals (copper, aluminum), and agricultural commodities (wheat, corn, soybeans). Our platform integrates real-time futures data, physical supply chain information, weather patterns, geopolitical risk assessments, and inventory reports to help you understand the fundamental drivers of commodity prices.',
    challenges: [
      { title: 'Physical Supply Chains', description: 'Commodity prices are heavily influenced by physical production, transportation, and storage constraints around the world.' },
      { title: 'Geopolitical Risk', description: 'Political events, sanctions, and international conflicts can dramatically impact commodity supply and demand.' },
      { title: 'Seasonality Patterns', description: 'Agricultural and energy commodities exhibit strong seasonal patterns that must be understood for successful trading.' }
    ],
    solutions: [
      { title: 'Supply Chain Intelligence', description: 'Real-time tracking of production, shipping, and inventory data across global commodity supply chains.' },
      { title: 'Geopolitical Risk Dashboard', description: 'AI-powered analysis of political events and their potential impact on specific commodity markets.' },
      { title: 'Seasonality Analysis', description: 'Historical pattern recognition and seasonal adjustment tools for timing commodity trades.' }
    ],
    keyFeatures: ['Futures Market Data', 'Supply/Demand Analysis', 'Inventory Reports', 'Shipping & Logistics', 'Weather Impact Analysis', 'Geopolitical Risk Assessment', 'Seasonality Patterns', 'Term Structure Analysis', 'Spread Trading Tools', 'Physical Delivery Monitoring'],
    typicalMatters: ['Energy Trading', 'Precious Metals', 'Industrial Metals', 'Agricultural Products', 'Spread Trading', 'Hedging', 'Speculation', 'Physical Trading', 'Futures Roll Management']
  }
};

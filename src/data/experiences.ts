export interface ExperienceData {
  title: string;
  description: string;
  longDescription?: string;
  keyFeatures: string[];
  typicalMatters: string[];
}

export const experienceDetails: Record<string, ExperienceData> = {
  'beginner-traders': {
    title: 'Beginner Traders',
    description: 'Access AI-powered market analysis and data insights to make more informed trading decisions with reduced information gaps.',
    longDescription: 'For beginner traders, navigating complex markets can be overwhelming. AllTradeBot provides AI-powered data analysis across 150+ market functions, giving you access to comprehensive market information, sentiment analysis, and real-time insights. Our AI can explain trading concepts, market mechanics, and indicators when you ask questions, helping you understand how trading works. Our platform connects to your trading account to analyze your activity and provide contextual information about market conditions, helping you understand what\'s happening and make more informed decisions. We don\'t trade for you, guarantee results, or provide financial advice - we give you the data, analysis tools, and explanations to trade smarter with better information.',
    keyFeatures: ['Market Data Analysis', 'Sentiment Tracking', 'Performance Analytics', 'Real-time Insights', 'Pattern Recognition', 'Risk Assessment Tools', 'Portfolio Monitoring', 'Market Alerts'],
    typicalMatters: ['Market Understanding', 'Decision Support', 'Risk Awareness', 'Platform Integration', 'Data Interpretation', 'Performance Review']
  },
  'intermediate-traders': {
    title: 'Intermediate Traders',
    description: 'Refine your trading strategies with AI-powered performance analysis, risk management tools, and advanced market insights.',
    longDescription: 'As an intermediate trader, you\'ve moved beyond basics and need tools to refine your strategies and improve consistency. AllTradeBot provides advanced data analysis across your trading activity, helping you identify patterns in your successful trades, optimize risk management, and develop more sophisticated approaches. Our AI analyzes your trading patterns, compares market conditions, and provides insights to help you refine entry/exit strategies and improve risk-reward ratios. We don\'t trade for you or provide financial advice - we give you the analytical tools to evolve from basic trading to more strategic decision-making.',
    keyFeatures: ['Strategy Performance Analysis', 'Risk Management Optimization', 'Pattern Recognition Analytics', 'Portfolio Correlation Insights', 'Advanced Charting Tools', 'Trade Journal Integration', 'Market Condition Comparison', 'Custom Alert Systems'],
    typicalMatters: ['Strategy Refinement', 'Risk Optimization', 'Performance Consistency', 'Technical Analysis', 'Market Timing', 'Portfolio Balance']
  },
  'advanced-traders': {
    title: 'Advanced Traders',
    description: 'Optimize complex trading workflows with AI-powered cross-market analysis, automated research, and sophisticated risk modeling.',
    longDescription: 'As an advanced trader, you need to streamline complex analysis and decision-making processes. AllTradeBot serves as your AI research assistant, automating data collection across multiple markets, identifying high-probability setups, and providing real-time confluence analysis. Our AI processes vast amounts of market data to surface correlations, volatility patterns, and regime changes that impact your strategies. We don\'t trade for you - we accelerate your research, validate your assumptions, and help you manage complex multi-asset portfolios with greater efficiency and precision.',
    keyFeatures: ['Cross-Market Data Synthesis', 'Automated Research Workflows', 'Advanced Risk Modeling', 'Multi-Timeframe Analysis', 'Volatility Regime Detection', 'Correlation Matrix Analysis', 'Custom Algorithm Integration', 'Real-time Confluence Alerts'],
    typicalMatters: ['Workflow Efficiency', 'Research Automation', 'Complex Analysis', 'Multi-Asset Management', 'Strategy Validation', 'Risk Optimization']
  },
  'professional-traders': {
    title: 'Professional Traders',
    description: 'Maximize trading efficiency with AI-powered data acceleration, multi-account monitoring, and institutional-grade research automation.',
    longDescription: 'Professional traders use AllTradeBot as a pure data acceleration tool - not for education, but for operational efficiency. Our AI automates data collection across 150+ market functions, monitors multi-account activity in real-time, and provides actionable research summaries that accelerate your decision-making process. We surface market movement drivers, sentiment shifts, and portfolio exposure changes instantly, giving you the speed and coverage needed for high-volume trading environments. This is a tool to enhance your existing expertise, providing the data infrastructure to support professional trading operations at scale.',
    keyFeatures: ['High-Frequency Data Aggregation', 'Multi-Account Portfolio Monitoring', 'Institutional Research Automation', 'Dark Pool Data Integration', 'Advanced Risk Analytics', 'Liquidity Analysis Tools', 'API Integration Capabilities', 'Custom Algorithm Deployment'],
    typicalMatters: ['Data Acceleration', 'Operational Efficiency', 'Multi-Market Monitoring', 'Research Automation', 'Risk Management', 'Execution Optimization']
  }
};

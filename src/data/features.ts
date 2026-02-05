export interface FeatureDetail {
  title: string;
  content: string;
  features: string[];
  slug: string;
  sectionIndex?: number;
}

export const featureDetails: { [key: string]: FeatureDetail } = {
  "economic-calendar": {
    slug: "economic-calendar",
    title: "Economic Calendar",
    content: "Stay ahead of market-moving events with our intelligent Economic Calendar. Unlike standard calendars, our AI analyzes historical data to predict the potential market impact of upcoming releases (NFP, CPI, FOMC). It automatically filters out low-impact noise, allowing you to focus on the events that truly matter to your portfolio. Get real-time updates on consensus vs. actual figures and instant volatility alerts the moment data is released.",
    features: [
      "Global Economic Events",
      "Impact Ratings",
      "Consensus vs. Actual",
      "Historical Impact Analysis"
    ],
    sectionIndex: 0
  },
  "multi-agent-ai-analysis": {
    slug: "multi-agent-ai-analysis",
    title: "Multi-Agent AI Analysis",
    content: "Experience the power of a decentralized AI workforce. Our Multi-Agent System assigns specialized AI agents to different aspects of the market—one for technical patterns, one for sentiment, one for macroeconomics, and another for risk. These agents debate and synthesize their findings to provide a single, high-confidence trading signal. It’s like having a team of Wall Street veterans working for you 24/7.",
    features: [
      "Technical Analysis Agents",
      "Sentiment Analysis Agents",
      "Macro-Economic Agents",
      "Risk Assessment Agents"
    ],
    sectionIndex: 1
  },
  "technical-indicators-analysis": {
    slug: "technical-indicators-analysis",
    title: "Technical Indicators Analysis",
    content: "Stop staring at charts and let our AI do the heavy lifting. Our engine scans thousands of assets simultaneously across multiple timeframes (1m to 1M), identifying complex patterns like Head & Shoulders, Elliot Waves, and Wyckoff accumulations. It combines over 100 technical indicators—including RSI, MACD, Bollinger Bands, and Ichimoku Clouds—to pinpoint high-probability entry and exit zones with laser precision.",
    features: [
      "Multi-timeframe Analysis",
      "Pattern Recognition",
      "Custom Indicator Logic",
      "Volume Profile Analysis"
    ],
    sectionIndex: 2
  },
  "news-sentiment-analysis": {
    slug: "news-sentiment-analysis",
    title: "News Sentiment Analysis",
    content: "Markets move on news, and our AI reads it faster than any human. Our Natural Language Processing (NLP) engine monitors over 50,000 news sources, social media channels (Twitter/X, Reddit), and financial blogs in real-time. It quantifies sentiment (Bullish/Bearish) and intensity, detecting viral narratives before they impact price. Whether it’s a CEO tweet or a regulatory announcement, you’ll know the market’s mood instantly.",
    features: [
      "Real-time News Feed",
      "Sentiment Scoring",
      "Trend Detection",
      "Source Credibility Rating"
    ],
    sectionIndex: 3
  },
  "sentinel-monitoring-system": {
    slug: "sentinel-monitoring-system",
    title: "Sentinel Monitoring System",
    content: "Sleep soundly while Sentinel watches the markets. This 24/7 guardian monitors your portfolio and watchlist for critical anomalies. Set custom triggers for price breakouts, volume spikes, or sentiment shifts. Sentinel doesn't just alert you; it can automatically execute defensive measures like trailing stops or position reductions if pre-set risk parameters are breached, ensuring your capital is always protected.",
    features: [
      "Price Threshold Alerts",
      "News Sentiment Triggers",
      "Volatility Spikes",
      "Whale Movement Tracking"
    ],
    sectionIndex: 4
  },
  "market-specialist-agents": {
    slug: "market-specialist-agents",
    title: "Market Specialist Agents",
    content: "Different markets require different strategies. Our Specialist Agents are fine-tuned for specific sectors—Crypto, Forex, Stocks, and Commodities. The Crypto Agent understands on-chain metrics and meme cycles, while the Forex Agent focuses on interest rate differentials and geopolitical flows. This domain-specific expertise ensures that your analysis is always context-aware and relevant to the asset you're trading.",
    features: [
      "Sector-Specific Analysis",
      "Asset Correlation",
      "Market Regime Detection",
      "Specialized Data Feeds"
    ],
    sectionIndex: 5
  },
  "130-financial-tools": {
    slug: "130-financial-tools",
    title: "150+ Financial Tools",
    content: "Your all-in-one trading command center. Access a comprehensive library of over 150 essential financial calculators and tools. From Position Size Calculators and Fibonacci Retracements to Correlation Matrices and Pivot Point generators, everything you need for precise trade planning is right at your fingertips. Eliminate guesswork and make data-driven decisions with professional-grade utilities.",
    features: [
      "Calibrate risk per trade and automate protective exits",
      "Size positions with volatility-aware sizing",
      "Map cross-asset correlations to reduce concentration risk",
      "Plan entries and exits with key levels and pivots",
      "Validate symbols and tradeable assets across markets",
      "Track price action, gaps, and momentum shifts",
      "Assess financial health, cash flow, and valuation context",
      "Monitor catalysts, event risk, and market timing",
      "Evaluate support and resistance zones for cleaner setups",
      "Compare peer groups to spot relative strength",
      "Surface liquidity conditions and tradability checks",
      "Spot sector rotation and regime shifts early",
      "Measure sentiment trends across news and social feeds",
      "Follow institutional positioning and fund flows",
      "Quantify overbought and oversold conditions",
      "Track macro drivers and cross-asset dependencies",
      "Plan around corporate actions and trading calendars",
      "Validate fair value ranges and valuation history",
      "Monitor open interest and derivatives positioning",
      "Identify momentum leaders and laggards",
      "Flag unusual volume and anomaly detection",
      "Measure portfolio exposure and allocation balance"
    ],
    sectionIndex: 6
  },
  "portfolio-monitoring": {
    slug: "portfolio-monitoring",
    title: "Portfolio Monitoring",
    content: "Get a holistic view of your wealth. Our Portfolio Monitor aggregates your holdings across multiple exchanges and wallets into a single, intuitive dashboard. Track real-time P&L, analyze performance metrics (Sharpe Ratio, Drawdown), and visualize your asset allocation. With automatic rebalancing suggestions and exposure alerts, maintaining a healthy, diversified portfolio has never been easier.",
    features: [
      "Unified Dashboard",
      "Real-time P&L",
      "Asset Allocation",
      "Performance History"
    ],
    sectionIndex: 7
  },
  "multiple-trading-accounts-connection": {
    slug: "multiple-trading-accounts-connection",
    title: "Multiple Trading Accounts Connection",
    content: "Connect and monitor multiple exchange accounts from a single, secure dashboard. (Content to be provided)",
    features: [
      "Multi-Exchange Support",
      "Unified View",
      "Secure API Management",
      "Cross-Account Analysis"
    ],
    sectionIndex: 8
  },
  "institutional-access": {
    slug: "institutional-access",
    title: "Institutional Grade Access",
    content: "Built with trust and security at the forefront. Exclusive environment for verified traders, preserving professional integrity and strategy confidentiality.",
    features: [
      "KYC/KYB Verification - Ensure counterparty trust",
      "Institutional APIs - High-throughput, low-latency access",
      "Sub-Account Management - Manage multiple desks or funds",
      "Audit Logs - Complete activity tracking for compliance",
      "Priority Support - Dedicated account manager"
    ],
    sectionIndex: 12
  }
};

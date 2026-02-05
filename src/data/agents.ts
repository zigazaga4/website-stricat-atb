import { ReactNode } from 'react';

export interface AgentDetail {
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  features: string[];
  capabilities: string[];
  technicalDetails: string;
  useCases: string[];
}

export const agentsData: AgentDetail[] = [
  {
    slug: 'market-data-agent',
    title: 'Market Data Agent',
    shortDescription: 'Real-time market data streaming',
    fullDescription: `The Market Data Agent is the foundational sensory system of the AllTradeBot ecosystem. It is responsible for ingesting, normalizing, and distributing massive volumes of financial data in real-time with microsecond latency. Unlike standard data feeds, this agent doesn't just pass data through; it actively cleans and verifies tick data against multiple sources to eliminate anomalies and bad prints that could trigger false signals.

    It connects directly to over 50 global exchanges, including major equity markets (NYSE, NASDAQ, LSE), crypto exchanges (Binance, Coinbase, Kraken), and forex liquidity providers. The agent handles the complexity of different order book structures (L2/L3 data), trade prints, and volume aggregations, presenting a unified data stream to downstream analytical agents.`,
    features: [
      'Multi-Exchange Connectivity',
      'Real-time Anomaly Detection',
      'L2/L3 Order Book Reconstruction',
      'Cross-Venue Arbitrage Monitoring',
      'Microsecond Latency Optimization'
    ],
    capabilities: [
      'Processes 100,000+ ticks per second',
      'Synthesizes global price consensus',
      'Detects spoofing and wash trading',
      'Maintains historical tick repositories'
    ],
    technicalDetails: 'Built on a high-performance Rust core with gRPC streaming interfaces. Uses a custom binary protocol for internal data transmission to minimize serialization overhead. Implements redundant connection paths to critical exchanges to ensure 99.999% uptime.',
    useCases: [
      'High-Frequency Trading (HFT)',
      'Smart Order Routing',
      'Market Making',
      'Liquidity Analysis'
    ]
  },
  {
    slug: 'technical-analysis-agent',
    title: 'Technical Analysis Agent',
    shortDescription: 'Advanced chart pattern recognition',
    fullDescription: `The Technical Analysis Agent is a sophisticated pattern recognition engine that goes far beyond basic moving averages. It scans thousands of assets simultaneously across multiple timeframes (from 1-second bars to monthly charts) to identify complex geometric structures, harmonic patterns, and indicator confluences.

    Utilizing computer vision and mathematical modeling, it identifies classic patterns like Head & Shoulders, Flags, and Pennants, as well as advanced Elliott Wave structures and Wyckoff accumulation/distribution phases. It dynamically adjusts its sensitivity based on current market volatility, reducing false positives in choppy markets while capturing early breakouts in trending conditions.`,
    features: [
      'Automated Pattern Recognition',
      'Multi-Timeframe Confluence',
      'Dynamic Support/Resistance Levels',
      'Harmonic Pattern Scanner (Gartley, Butterfly, Bat)',
      'Elliott Wave Auto-Labeling'
    ],
    capabilities: [
      'Scans 5,000+ assets in real-time',
      'Calculates 100+ technical indicators',
      'Identifies divergence (Regular & Hidden)',
      'Backtests patterns in real-time'
    ],
    technicalDetails: 'Powered by a custom TensorFlow model trained on 20 years of historical price data across all asset classes. The pattern matching engine uses dynamic time warping (DTW) to identify non-linear pattern variations.',
    useCases: [
      'Breakout Trading',
      'Trend Following',
      'Mean Reversion Strategies',
      'Swing Trading'
    ]
  },
  {
    slug: 'fundamental-analysis-agent',
    title: 'Fundamental Analysis Agent',
    shortDescription: 'Financial metrics evaluation',
    fullDescription: `The Fundamental Analysis Agent provides the deep context required for long-term value assessment. It autonomously parses earnings reports, balance sheets, and cash flow statements the moment they are released via SEC EDGAR filings and other regulatory bodies.

    Beyond just reading numbers, it compares current metrics against historical averages and peer group performance to determine fair value. It calculates key ratios (P/E, PEG, ROE, Debt/Equity) instantly and adjusts them for non-recurring items. For crypto assets, it analyzes on-chain metrics like network growth, transaction volume/value ratios (NVT), and developer activity.`,
    features: [
      'Automated Financial Statement Parsing',
      'Fair Value Modeling (DCF, DDM)',
      'Peer Group Comparative Analysis',
      'On-Chain Fundamental Metrics (Crypto)',
      'Earnings Surprise Prediction'
    ],
    capabilities: [
      'Reads 10-K and 10-Q filings in milliseconds',
      'Generates intrinsic value estimates',
      'Tracks insider buying/selling trends',
      'Evaluates dividend sustainability'
    ],
    technicalDetails: 'Uses specialized NLP models finetuned on financial accounting standards (GAAP/IFRS). Connects to a proprietary graph database mapping corporate structures and supply chain relationships.',
    useCases: [
      'Value Investing',
      'Earnings Play Strategies',
      'Long-Term Portfolio Construction',
      'Sector Rotation'
    ]
  },
  {
    slug: 'institutional-insider-agent',
    title: 'Institutional & Insider Agent',
    shortDescription: 'Tracking smart money flows',
    fullDescription: `The Institutional & Insider Agent is designed to follow the "Smart Money." It tracks the movements of large funds, institutional investors, and corporate insiders. By analyzing 13F filings, Form 4 insider transaction reports, and dark pool block trade data, it reveals where the big players are positioning themselves.

    This agent specializes in distinguishing between routine hedging activities and high-conviction directional bets. It alerts you when a CEO buys a significant amount of their own stock or when a hedge fund accumulates a massive position in a specific sector before the public takes notice.`,
    features: [
      'Dark Pool Block Trade Monitoring',
      'Insider Transaction Alerts (Form 4)',
      'Institutional Holdings Analysis (13F)',
      'Options Flow Analysis (Unusual Whales)',
      'Smart Money Flow Index'
    ],
    capabilities: [
      'Detects hidden institutional accumulation',
      'Identifies sector rotation early',
      'Tracks congressional trading activity',
      'Analyzes options market sentiment'
    ],
    technicalDetails: 'Aggregates data from regulatory feeds and proprietary options flow providers. Uses clustering algorithms to detect "stealth" accumulation where large orders are broken into smaller chunks to hide intent.',
    useCases: [
      'Copy Trading Institutions',
      'Front-running Sector Rotations',
      'Short Squeeze Identification',
      'Conviction Validation'
    ]
  },
  {
    slug: 'alternative-data-agent',
    title: 'Alternative Data Agent',
    shortDescription: 'Non-traditional data analysis',
    fullDescription: `In today's market, edge is often found outside traditional financial reports. The Alternative Data Agent harvests and analyzes non-traditional datasets to gauge economic health and company performance before it shows up in official numbers.

    From satellite imagery of retail parking lots and oil storage tanks to credit card transaction data, app download statistics, and job posting trends, this agent turns raw, unstructured data into tradable insights. It provides a leading indicator of revenue and growth surprises.`,
    features: [
      'Satellite Imagery Analysis',
      'Web Traffic & App Download Tracking',
      'Supply Chain Disruption Monitoring',
      'Consumer Transaction Data Analysis',
      'Job Posting & Hiring Trends'
    ],
    capabilities: [
      'Predicts retail earnings beats/misses',
      'Estimates commodity inventory levels',
      'Gauges brand popularity trends',
      'Monitors global shipping activity'
    ],
    technicalDetails: 'Integrates with specialized alternative data providers and web scraping clusters. Uses regression models to correlate alternative signals with stock price performance.',
    useCases: [
      'Earnings Prediction',
      'Macro Economic Forecasting',
      'Commodity Trading',
      'Retail Sector Analysis'
    ]
  },
  {
    slug: 'news-sentiment-agent',
    title: 'News & Sentiment Agent',
    shortDescription: 'Real-time sentiment analysis',
    fullDescription: `The News & Sentiment Agent is your ear to the ground of the global financial conversation. It monitors over 50,000 news sources, including major financial outlets (Bloomberg, Reuters), social media platforms (Twitter/X, Reddit), and niche financial blogs.

    Using advanced Natural Language Processing (NLP), it quantifies the sentiment (Bullish/Bearish) and intensity of every news item. It can detect viral narratives before they impact price and distinguish between credible news and FUD (Fear, Uncertainty, Doubt). It also tracks the velocity of news propagation to estimate potential market impact.`,
    features: [
      'Global News Aggregation (50k+ sources)',
      'Social Media Sentiment Scoring',
      'Narrative Trend Detection',
      'FUD/Fake News Filtering',
      'Event Impact Prediction'
    ],
    capabilities: [
      'Processes 5,000+ news items per minute',
      'Scores sentiment from -100 to +100',
      'Detects sudden spikes in asset mentions',
      'Correlates news flow with price action'
    ],
    technicalDetails: 'Built on transformer-based LLMs (like BERT and GPT variants) fine-tuned for financial sentiment. Features a real-time event processing engine to trigger alerts milliseconds after news breaks.',
    useCases: [
      'News Trading',
      'Sentiment Analysis',
      'Crisis Management',
      'Meme Stock Tracking'
    ]
  },
  {
    slug: 'multi-asset-agent',
    title: 'Multi-Asset Agent',
    shortDescription: 'Cross-asset correlation analysis',
    fullDescription: `Markets are interconnected. The Multi-Asset Agent analyzes the complex web of relationships between different asset classes—Stocks, Bonds, Forex, Commodities, and Crypto. It identifies lead-lag relationships, correlation breakdowns, and contagion risks.

    For example, it monitors how a move in the US Dollar Index (DXY) impacts Gold, Emerging Markets, and Bitcoin. It alerts you when historical correlations break down, which often signals a regime change or a high-probability mean reversion opportunity. It helps in constructing truly diversified portfolios that are resilient to systemic shocks.`,
    features: [
      'Cross-Asset Correlation Matrix',
      'Lead-Lag Relationship Analysis',
      'Macro Regime Identification',
      'Currency Impact Analysis',
      'Inter-market Divergence Alerts'
    ],
    capabilities: [
      'Calculates dynamic correlations',
      'Models systemic risk scenarios',
      'Optimizes portfolio hedging',
      'Detects safe-haven flows'
    ],
    technicalDetails: 'Uses vector autoregression (VAR) models and cointegration tests to map asset relationships. Continually updates correlation coefficients based on rolling windows.',
    useCases: [
      'Pairs Trading',
      'Global Macro Trading',
      'Portfolio Hedging',
      'Risk Parity Strategies'
    ]
  },
  {
    slug: 'internet-research-agent',
    title: 'Internet Research Agent',
    shortDescription: 'Web-wide intelligence gathering',
    fullDescription: `The Internet Research Agent is an autonomous investigator. When a specific topic, company, or token triggers your interest, this agent scours the entire open web to compile a comprehensive dossier. It goes deep into forums, developer documentation, legal filings, and archived web pages.

    It is particularly powerful for due diligence on new crypto projects or small-cap stocks. It checks team backgrounds, verifies partnership claims, audits code repositories (GitHub activity), and flags potential red flags like previous scams or plagiarized whitepapers.`,
    features: [
      'Deep Web Search & Synthesis',
      'Background Check Automation',
      'Code Repository Audit (GitHub)',
      'Whitepaper Analysis',
      'Competitor Landscape Mapping'
    ],
    capabilities: [
      'Summarizes thousands of pages of text',
      'Fact-checks management claims',
      'Tracks developer activity metrics',
      'Identifies hidden risks'
    ],
    technicalDetails: 'Combines large-scale web crawling with generative AI summarization. Uses knowledge graph technology to connect disparate pieces of information into a coherent picture.',
    useCases: [
      'Due Diligence',
      'Project Vetting',
      'Competitive Intelligence',
      'Scam Detection'
    ]
  }
];

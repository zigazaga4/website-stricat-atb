
import { IconType } from 'react-icons';
import { CpuChipIcon, ChartBarIcon, ChatBubbleLeftRightIcon, BellAlertIcon, ClockIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';

export interface Advantage {
  slug: string;
  title: string;
  description: string;
  headline: string;
  intro: string;
  covers: string[];
  howItWorks: string;
  typicalOutputs: string[];
  ctaText: string;
  icon: IconType;
  image: string;
}

export const advantages: Advantage[] = [
  {
    slug: "multi-agent-ai-analysis",
    title: "Multi-Agent AI Analysis",
    description: "Harness the power of specialized AI agents working in concert to analyze market conditions from every angle.",
    headline: "Collaborative AI for superior market intelligence.",
    intro: "Why rely on one model when you can have a team? Our multi-agent system synthesizes data from technical, fundamental, and sentiment sources.",
    covers: [
      "Technical Analysis Agents",
      "Sentiment Analysis Agents",
      "Macro-Economic Agents",
      "Risk Assessment Agents"
    ],
    howItWorks: "Agents analyze data independently and then collaborate to form a consensus view on market conditions.",
    typicalOutputs: [
      "Consensus Signals",
      "Divergence Alerts",
      "Confidence Scores",
      "Agent Reasoning Logs"
    ],
    ctaText: "See the agents in action.",
    icon: CpuChipIcon,
    image: "/images/1.png"
  },
  {
    slug: "technical-indicators-analysis",
    title: "Technical Indicators Analysis",
    description: "Advanced pattern recognition and indicator analysis across multiple timeframes and assets.",
    headline: "Professional-grade technical analysis, automated.",
    intro: "Identify complex chart patterns and indicator confluences instantly across thousands of assets.",
    covers: [
      "Multi-timeframe Analysis",
      "Pattern Recognition",
      "Custom Indicator Logic",
      "Volume Profile Analysis"
    ],
    howItWorks: "Our system scans charts 24/7, identifying high-probability setups based on your defined criteria.",
    typicalOutputs: [
      "Pattern Alerts",
      "Support/Resistance Levels",
      "Trend Strength Indicators",
      "Volume Anomalies"
    ],
    ctaText: "Explore technical tools.",
    icon: ChartBarIcon,
    image: "/images/6.png"
  },
  {
    slug: "market-specialist-agents",
    title: "Market Specialist Agents",
    description: "Dedicated agents for specific market sectors and asset classes, providing deep domain expertise.",
    headline: "Specialized intelligence for every market sector.",
    intro: "From crypto to commodities, our specialist agents understand the unique nuances of each market.",
    covers: [
      "Sector-Specific Analysis",
      "Asset Correlation",
      "Market Regime Detection",
      "Specialized Data Feeds"
    ],
    howItWorks: "Select your target market, and the specialist agent provides deep-dive analysis and context.",
    typicalOutputs: [
      "Sector Reports",
      "Relative Strength Analysis",
      "Market Regime Classification",
      "Asset Rotation Signals"
    ],
    ctaText: "Meet the specialists.",
    icon: ChatBubbleLeftRightIcon,
    image: "/images/2.png"
  },
  {
    slug: "sentinel-monitoring-system",
    title: "Sentinel Monitoring System",
    description: "Continuous 24/7 market vigilance. The Sentinel system never sleeps, ensuring you never miss a critical event.",
    headline: "Unblinking vigilance for your portfolio.",
    intro: "While you sleep, Sentinel watches. Get instant notifications for price movements, news events, and risk factors.",
    covers: [
      "Price Threshold Alerts",
      "News Sentiment Triggers",
      "Volatility Spikes",
      "Whale Movement Tracking"
    ],
    howItWorks: "Configure your watchdogs. Sentinel monitors data streams and alerts you the moment criteria are met.",
    typicalOutputs: [
      "Instant Alerts",
      "Risk Warnings",
      "Opportunity Notifications",
      "Daily Briefings"
    ],
    ctaText: "Activate Sentinel.",
    icon: BellAlertIcon,
    image: "/images/3.png"
  },
  {
    slug: "economic-calendar",
    title: "Economic Calendar",
    description: "Stay ahead of market-moving global events with our AI-enhanced economic calendar.",
    headline: "Navigate global macro events with confidence.",
    intro: "Don't get caught offside by economic releases. Know what's coming and how it impacts your positions.",
    covers: [
      "Global Economic Events",
      "Impact Ratings",
      "Consensus vs. Actual",
      "Historical Impact Analysis"
    ],
    howItWorks: "The calendar filters noise and highlights the events that matter most to your specific portfolio.",
    typicalOutputs: [
      "Event Schedules",
      "Impact Forecasts",
      "Volatility Warnings",
      "Post-Event Analysis"
    ],
    ctaText: "View the calendar.",
    icon: ClockIcon,
    image: "/images/4.png"
  },
  {
    slug: "secure-trading",
    title: "Secure Trading Environment",
    description: "Your security is our priority. We protect your data and strategies with institutional-grade encryption.",
    headline: "Institutional-grade security for your peace of mind.",
    intro: "We employ the highest standards of cybersecurity to ensure your data and strategies remain private and secure.",
    covers: [
      "End-to-End Encryption",
      "Non-Custodial Architecture",
      "API Key Protection",
      "Data Privacy Compliance"
    ],
    howItWorks: "All sensitive data is encrypted. We never hold your funds, ensuring you maintain complete control.",
    typicalOutputs: [
      "Security Audits",
      "Access Logs",
      "Encryption Standards",
      "Compliance Reports"
    ],
    ctaText: "Learn about security.",
    icon: ShieldCheckIcon,
    image: "/images/5.png"
  }
];

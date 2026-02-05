'use client';

import React from 'react';
import { useParams, notFound } from 'next/navigation';
import dynamic from 'next/dynamic';
import Footer from '@/components/Footer';
import StructuredData from '@/components/StructuredData';
import { generateWebPageSchema, generateTradingServiceSchema } from '@/lib/seo';
import { 
  TrendingUp, 
  Activity,
  FileText,
  GraduationCap,
  Shield,
  BarChart2,
  Book,
  BookOpen,
  LineChart,
  Hammer,
  BrainCircuit,
  List,
  Layers,
  Code,
  LayoutDashboard,
  Zap,
  Server,
  EyeOff,
  ShieldAlert,
  Droplet,
  Database,
  History,
  Sigma,
  Rocket,
  CheckCircle,
  Users,
  PieChart,
  AlertTriangle,
  ClipboardList,
  MessageCircle,
  BarChart3,
  Bell
} from 'lucide-react';
import { experienceDetails } from '@/data/experiences';

// Level-specific feature icon mappings
const beginnerFeatureIconMap: Record<string, any> = {
  'Market Data Analysis': BarChart2,
  'Sentiment Tracking': Activity,
  'Performance Analytics': LineChart,
  'Real-time Insights': Zap,
  'Pattern Recognition': BrainCircuit,
  'Risk Assessment Tools': ShieldAlert,
  'Portfolio Monitoring': LayoutDashboard,
  'Market Alerts': AlertTriangle
};

const intermediateFeatureIconMap: Record<string, any> = {
  'Strategy Performance Analysis': BarChart3,
  'Risk Management Optimization': Shield,
  'Pattern Recognition Analytics': BrainCircuit,
  'Portfolio Correlation Insights': PieChart,
  'Advanced Charting Tools': BarChart2,
  'Trade Journal Integration': ClipboardList,
  'Market Condition Comparison': Layers,
  'Custom Alert Systems': Bell
};

const advancedFeatureIconMap: Record<string, any> = {
  'Cross-Market Data Synthesis': Layers,
  'Automated Research Workflows': Database,
  'Advanced Risk Modeling': ShieldAlert,
  'Multi-Timeframe Analysis': History,
  'Volatility Regime Detection': Sigma,
  'Correlation Matrix Analysis': LineChart,
  'Custom Algorithm Integration': Code,
  'Real-time Confluence Alerts': AlertTriangle
};

const professionalFeatureIconMap: Record<string, any> = {
  'High-Frequency Data Aggregation': Zap,
  'Multi-Account Portfolio Monitoring': Users,
  'Institutional Research Automation': Database,
  'Dark Pool Data Integration': EyeOff,
  'Advanced Risk Analytics': ShieldAlert,
  'Liquidity Analysis Tools': Droplet,
  'API Integration Capabilities': Server,
  'Custom Algorithm Deployment': Code
};

const getFeatureIcon = (slug: string, feature: string) => {
  if (slug === 'beginner-traders') return beginnerFeatureIconMap[feature] || BarChart2;
  if (slug === 'intermediate-traders') return intermediateFeatureIconMap[feature] || LineChart;
  if (slug === 'advanced-traders') return advancedFeatureIconMap[feature] || Layers;
  if (slug === 'professional-traders') return professionalFeatureIconMap[feature] || Shield;
  return BarChart2;
};

const iconMap: Record<string, any> = {
  'beginner-traders': GraduationCap,
  'intermediate-traders': LineChart,
  'advanced-traders': Layers,
  'professional-traders': Shield
};

const gradientMap: Record<string, string> = {
  'beginner-traders': 'from-green-400 via-emerald-500 to-teal-500',
  'intermediate-traders': 'from-blue-400 via-indigo-500 to-violet-500',
  'advanced-traders': 'from-purple-400 via-fuchsia-500 to-pink-500',
  'professional-traders': 'from-amber-400 via-yellow-500 to-orange-500'
};

const iconColorMap: Record<string, string> = {
  'beginner-traders': 'text-emerald-400',
  'intermediate-traders': 'text-indigo-400',
  'advanced-traders': 'text-fuchsia-400',
  'professional-traders': 'text-amber-400'
};

export default function ExperiencePage() {
  const params = useParams();
  const slug = params.slug as string;
  const data = experienceDetails[slug];

  if (!data) {
    return notFound();
  }

  const MainIcon = iconMap[slug] || Activity;
  const gradientClass = gradientMap[slug] || 'from-indigo-400 via-[#ff4d00] to-indigo-400';
  const iconColorClass = iconColorMap[slug] || 'text-indigo-400';
  const iconBgClass = iconColorClass.replace('text-', 'bg-').replace('400', '500').replace('500', '500') + '/10';
  const borderHoverClass = iconColorClass.replace('text-', 'hover:border-').replace('400', '500').replace('500', '500') + '/50';

  const webPageSchema = generateWebPageSchema(
    `${data.title} AI Solutions | AllTradeBot Trading Intelligence`,
    data.description,
    `https://alltradebot.com/solutions/experience/${slug}`,
    [
      { name: 'Home', url: 'https://alltradebot.com' },
      { name: 'Solutions', url: 'https://alltradebot.com' },
      { name: data.title, url: `https://alltradebot.com/solutions/experience/${slug}` }
    ]
  );

  const serviceSchema = generateTradingServiceSchema(data.title, data.description, data.typicalMatters);

  return (
    <div className="min-h-screen flex flex-col text-white bg-black/10">
      <StructuredData data={webPageSchema} />
      <StructuredData data={serviceSchema} />
      
      <div className="relative flex-1 overflow-hidden pointer-events-none">
        <main className="relative z-10 pb-32 space-y-24 pt-32 pointer-events-none">
          
          {/* Hero Section */}
          <section className="relative px-4 overflow-hidden pointer-events-auto">
            <div className="container mx-auto relative z-10 max-w-7xl">
              <div className="flex flex-col items-center gap-12 lg:gap-20">
                
                {/* Text Content */}
                <div className="w-full max-w-4xl text-center">
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300 text-sm font-medium mb-8`}>
                    <MainIcon className="w-4 h-4" />
                    <span>Experience Solutions</span>
                  </div>
                  
                  <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-8 tracking-tight leading-tight">
                    <span className={`text-transparent bg-clip-text bg-gradient-to-r ${gradientClass}`}>
                      {data.title}
                    </span>
                  </h1>
                  
                  <p className="text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
                    {data.description}
                  </p>
                </div>

              </div>
            </div>
          </section>










          {/* How It Works Section */}
          <section className="px-4 pointer-events-auto py-24 bg-gradient-to-b from-slate-900/20 to-black/30">
            <div className="container mx-auto max-w-6xl">
              <div className="text-center mb-16">
                <h2 className="text-3xl font-bold text-white mb-4">How Our AI Helps {data.title}</h2>
                <p className="text-slate-400 max-w-2xl mx-auto">
                  {slug === 'beginner-traders' ? 'Access powerful market analysis tools that provide the information you need to make better trading decisions' :
                   slug === 'intermediate-traders' ? 'Refine your trading strategies with advanced analytics and performance optimization tools' :
                   slug === 'advanced-traders' ? 'Optimize complex trading workflows with sophisticated analysis and automation tools' :
                   'Maximize trading efficiency with institutional-grade data acceleration and multi-account monitoring'}
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-8 backdrop-blur-sm">
                  <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center mb-6">
                    <Database className="w-6 h-6 text-blue-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-4">
                    {slug === 'beginner-traders' ? 'Market Data Analysis' :
                     slug === 'intermediate-traders' ? 'Strategy Performance Analysis' :
                     slug === 'advanced-traders' ? 'Cross-Market Data Synthesis' :
                     'High-Frequency Data Aggregation'}
                  </h3>
                  <p className="text-slate-400">
                    {slug === 'beginner-traders' ? 'Our AI analyzes real-time market data across multiple sources, giving you comprehensive insights into price movements, volume trends, and market sentiment.' :
                     slug === 'intermediate-traders' ? 'Analyze your trading patterns, identify successful strategies, and optimize your risk-reward ratios with AI-powered performance insights.' :
                     slug === 'advanced-traders' ? 'Our AI processes vast amounts of market data to surface correlations and patterns across multiple markets and timeframes.' :
                     'Our AI automates data collection across 150+ market functions, providing real-time market intelligence for high-volume trading environments.'}
                  </p>
                </div>
                
                <div className="bg-white/5 border border-white/10 rounded-2xl p-8 backdrop-blur-sm">
                  <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center mb-6">
                    <MessageCircle className="w-6 h-6 text-green-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-4">
                    {slug === 'beginner-traders' ? 'Ask Questions' :
                     slug === 'intermediate-traders' ? 'Strategy Optimization' :
                     slug === 'advanced-traders' ? 'Research Automation' :
                     'Multi-Account Monitoring'}
                  </h3>
                  <p className="text-slate-400">
                    {slug === 'beginner-traders' ? 'Get explanations about trading concepts, indicators, and market mechanics. Our AI provides clear answers to help you understand how markets work.' :
                     slug === 'intermediate-traders' ? 'Refine your entry/exit strategies, optimize position sizing, and develop more sophisticated risk management approaches.' :
                     slug === 'advanced-traders' ? 'Automate complex research workflows, validate trading assumptions, and identify high-probability setups across multiple markets.' :
                     'Monitor multiple trading accounts simultaneously, track portfolio exposure in real-time, and manage risk across your entire trading operation.'}
                  </p>
                </div>
                
                <div className="bg-white/5 border border-white/10 rounded-2xl p-8 backdrop-blur-sm">
                  <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center mb-6">
                    <BarChart3 className="w-6 h-6 text-purple-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-4">
                    {slug === 'beginner-traders' ? 'Performance Insights' :
                     slug === 'intermediate-traders' ? 'Risk Management Optimization' :
                     slug === 'advanced-traders' ? 'Advanced Risk Modeling' :
                     'Institutional Research Automation'}
                  </h3>
                  <p className="text-slate-400">
                    {slug === 'beginner-traders' ? 'Connect your trading account to get personalized analysis of your trading activity, helping you identify patterns and areas for improvement.' :
                     slug === 'intermediate-traders' ? 'Optimize your risk management strategies, set appropriate stop-loss levels, and manage portfolio exposure more effectively.' :
                     slug === 'advanced-traders' ? 'Implement sophisticated risk models, analyze volatility regimes, and manage complex multi-asset portfolio risk with precision.' :
                     'Access institutional-grade research automation tools that accelerate your decision-making process and provide actionable market intelligence.'}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Practical Examples Section */}
          <section className="px-4 pointer-events-auto py-24">
            <div className="container mx-auto max-w-6xl">
              <div className="text-center mb-16">
                <h2 className="text-3xl font-bold text-white mb-4">
                  {slug === 'beginner-traders' ? 'Practical Applications' :
                   slug === 'intermediate-traders' ? 'Strategy Development Applications' :
                   slug === 'advanced-traders' ? 'Workflow Optimization Applications' :
                   'Operational Efficiency Applications'}
                </h2>
                <p className="text-slate-400 max-w-2xl mx-auto">
                  {slug === 'beginner-traders' ? 'Real ways beginners use our AI tools to enhance their trading understanding' :
                   slug === 'intermediate-traders' ? 'Practical applications for refining trading strategies and improving consistency' :
                   slug === 'advanced-traders' ? 'Advanced applications for optimizing complex trading workflows and analysis' :
                   'Professional applications for maximizing trading efficiency and data acceleration'}
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-12">
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0 mt-1">
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-2">
                        {slug === 'beginner-traders' ? 'Market Research' :
                         slug === 'intermediate-traders' ? 'Strategy Backtesting' :
                         slug === 'advanced-traders' ? 'Cross-Market Analysis' :
                         'Multi-Account Monitoring'}
                      </h3>
                      <p className="text-slate-400">
                        {slug === 'beginner-traders' ? 'Ask our AI to explain specific stocks, sectors, or market conditions before making trading decisions.' :
                         slug === 'intermediate-traders' ? 'Test and refine your trading strategies using historical data and performance analytics.' :
                         slug === 'advanced-traders' ? 'Analyze correlations and relationships between different markets and asset classes.' :
                         'Monitor multiple trading accounts and portfolios simultaneously with real-time oversight.'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0 mt-1">
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-2">
                        {slug === 'beginner-traders' ? 'Indicator Explanations' :
                         slug === 'intermediate-traders' ? 'Risk Management Optimization' :
                         slug === 'advanced-traders' ? 'Volatility Analysis' :
                         'Dark Pool Data Integration'}
                      </h3>
                      <p className="text-slate-400">
                        {slug === 'beginner-traders' ? 'Get clear explanations of technical indicators like RSI, MACD, and moving averages to understand what they mean.' :
                         slug === 'intermediate-traders' ? 'Optimize your risk management strategies and set appropriate position sizing based on market conditions.' :
                         slug === 'advanced-traders' ? 'Analyze volatility regimes and market conditions to optimize trading timing and strategy selection.' :
                         'Access and analyze dark pool data to gain insights into institutional trading activity and market liquidity.'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0 mt-1">
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-2">
                        {slug === 'beginner-traders' ? 'Risk Assessment' :
                         slug === 'intermediate-traders' ? 'Performance Analytics' :
                         slug === 'advanced-traders' ? 'Correlation Analysis' :
                         'Liquidity Analysis'}
                      </h3>
                      <p className="text-slate-400">
                        {slug === 'beginner-traders' ? 'Use our analysis tools to better understand potential risks associated with different trading strategies.' :
                         slug === 'intermediate-traders' ? 'Analyze your trading performance metrics to identify strengths, weaknesses, and areas for improvement.' :
                         slug === 'advanced-traders' ? 'Identify and analyze correlations between different assets and market factors to optimize portfolio construction.' :
                         'Analyze market liquidity conditions and execution quality to optimize trade execution and minimize slippage.'}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0 mt-1">
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-2">
                        {slug === 'beginner-traders' ? 'Strategy Analysis' :
                         slug === 'intermediate-traders' ? 'Portfolio Optimization' :
                         slug === 'advanced-traders' ? 'Multi-Timeframe Analysis' :
                         'API Integration'}
                      </h3>
                      <p className="text-slate-400">
                        {slug === 'beginner-traders' ? 'Get insights into different trading approaches and understand their potential strengths and weaknesses.' :
                         slug === 'intermediate-traders' ? 'Optimize your portfolio allocation and diversification based on market conditions and risk tolerance.' :
                         slug === 'advanced-traders' ? 'Conduct analysis across multiple timeframes to identify high-probability trading setups and confirm trends.' :
                         'Integrate our AI tools with your existing trading infrastructure through API access and custom workflows.'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0 mt-1">
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-2">
                        {slug === 'beginner-traders' ? 'Market Sentiment' :
                         slug === 'intermediate-traders' ? 'Technical Analysis' :
                         slug === 'advanced-traders' ? 'Regime Detection' :
                         'Research Automation'}
                      </h3>
                      <p className="text-slate-400">
                        {slug === 'beginner-traders' ? 'Access real-time sentiment analysis to understand overall market mood and potential trends.' :
                         slug === 'intermediate-traders' ? 'Use advanced technical analysis tools to identify patterns, trends, and potential reversal points.' :
                         slug === 'advanced-traders' ? 'Detect and analyze market regime changes to adapt your strategies to current market conditions.' :
                         'Automate research processes and data collection to accelerate your decision-making and reduce manual workload.'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0 mt-1">
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-2">
                        {slug === 'beginner-traders' ? 'Educational Support' :
                         slug === 'intermediate-traders' ? 'Trade Journal Analysis' :
                         slug === 'advanced-traders' ? 'Custom Algorithm Development' :
                         'Execution Optimization'}
                      </h3>
                      <p className="text-slate-400">
                        {slug === 'beginner-traders' ? 'Ask questions about trading concepts, terminology, and market mechanics to build your knowledge base.' :
                         slug === 'intermediate-traders' ? 'Analyze your trade journal data to identify patterns, improve consistency, and refine your decision-making process.' :
                         slug === 'advanced-traders' ? 'Develop and test custom trading algorithms and automated strategies using our AI analysis tools.' :
                         'Optimize trade execution parameters, minimize market impact, and improve fill quality for high-volume trading.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Value Proposition Section */}
          <section className="px-4 pointer-events-auto py-16 bg-gradient-to-b from-slate-900/50 to-slate-950/50">
            <div className="container mx-auto max-w-4xl">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-white mb-6">
                  {slug === 'beginner-traders' ? 'Learn by Doing with AI Guidance' :
                   slug === 'intermediate-traders' ? 'Refine Your Strategies with AI Analysis' :
                   slug === 'advanced-traders' ? 'Optimize Complex Workflows with AI Automation' :
                   'Accelerate Your Trading with AI-Powered Data'}
                </h2>
                <p className="text-slate-300 text-lg leading-relaxed max-w-3xl mx-auto">
                  {slug === 'beginner-traders' ? 'The best way to learn trading is through hands-on experience combined with real-time information and analysis. Our AI doesn\'t trade for you or guarantee results - instead, it provides the data and insights you need to make more informed decisions as you develop your trading skills.' :
                   slug === 'intermediate-traders' ? 'Intermediate traders use our AI to refine their strategies and improve consistency. Our platform provides advanced analytics and performance insights to help you evolve from basic trading to more strategic decision-making with better risk management.' :
                   slug === 'advanced-traders' ? 'Advanced traders leverage our AI to streamline complex analysis and automate research workflows. We accelerate your validation process, provide sophisticated risk modeling, and help you manage multi-asset portfolios with greater efficiency.' :
                   'Professional traders use our AI as a pure data acceleration tool. We automate data collection across 150+ market functions, provide real-time multi-account monitoring, and deliver institutional-grade research automation to support high-volume trading operations.'}
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8 text-slate-300">
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-white mb-4">
                    {slug === 'beginner-traders' ? 'Ask Questions as You Trade' :
                     slug === 'intermediate-traders' ? 'Strategy Performance Analysis' :
                     slug === 'advanced-traders' ? 'Automated Research Workflows' :
                     'Real-Time Market Monitoring'}
                  </h3>
                  <p className="leading-relaxed">
                    {slug === 'beginner-traders' ? 'When you encounter unfamiliar terms, market conditions, or trading concepts, simply ask our AI for explanations. Get immediate answers about technical indicators, market trends, or specific assets you\'re considering.' :
                     slug === 'intermediate-traders' ? 'Analyze your trading patterns, identify successful strategies, and optimize your risk-reward ratios. Our AI helps you refine entry/exit strategies and improve your overall trading consistency.' :
                     slug === 'advanced-traders' ? 'Automate complex research processes and data collection across multiple markets. Our AI identifies high-probability setups and provides real-time confluence analysis to validate your trading assumptions.' :
                     'Monitor multiple trading accounts and portfolio exposure in real-time. Our AI surfaces market movement drivers and sentiment shifts instantly, giving you the speed needed for high-volume trading environments.'}
                  </p>
                  <p className="leading-relaxed">
                    {slug === 'beginner-traders' ? 'This real-time learning approach helps you understand the "why" behind market movements while you\'re actively engaged in the trading process, making the lessons more memorable and practical.' :
                     slug === 'intermediate-traders' ? 'This analytical approach helps you move beyond basic trading patterns and develop more sophisticated strategies with better risk management and improved performance consistency.' :
                     slug === 'advanced-traders' ? 'This automation approach streamlines your research process, reduces manual workload, and accelerates your decision-making with comprehensive market intelligence.' :
                     'This acceleration approach provides the data infrastructure and real-time insights needed to support professional trading operations at scale with maximum efficiency.'}
                  </p>
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-white mb-4">
                    {slug === 'beginner-traders' ? 'Learn from Your Decisions' :
                     slug === 'intermediate-traders' ? 'Risk Management Optimization' :
                     slug === 'advanced-traders' ? 'Sophisticated Risk Modeling' :
                     'Institutional Research Automation'}
                  </h3>
                  <p className="leading-relaxed">
                    {slug === 'beginner-traders' ? 'Connect your trading account to analyze your actual trading activity. Our AI helps you review your decisions, identify patterns in your trading behavior, and understand the outcomes of different strategies.' :
                     slug === 'intermediate-traders' ? 'Optimize your risk management strategies, set appropriate stop-loss levels, and manage portfolio exposure more effectively. Our AI provides insights to help you balance risk and reward.' :
                     slug === 'advanced-traders' ? 'Implement sophisticated risk models, analyze volatility regimes, and manage complex multi-asset portfolio risk with precision. Our AI helps you navigate changing market conditions.' :
                     'Access institutional-grade research automation tools that accelerate your decision-making process. Our AI provides actionable market intelligence and reduces research overhead for high-volume trading.'}
                  </p>
                  <p className="leading-relaxed">
                    {slug === 'beginner-traders' ? 'This feedback loop turns every trade into a learning opportunity, helping you develop better risk awareness and decision-making skills through practical experience rather than theoretical simulations.' :
                     slug === 'intermediate-traders' ? 'This optimization process helps you develop more disciplined trading habits, improve your risk-adjusted returns, and build consistency in your trading performance over time.' :
                     slug === 'advanced-traders' ? 'This modeling approach helps you manage complex portfolio risk, optimize position sizing across multiple assets, and maintain precision in your trading execution under various market conditions.' :
                     'This automation approach enhances your existing expertise, providing the data infrastructure and research capabilities needed to maintain competitive advantage in fast-moving markets.'}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Key Features Grid */}
          <section id="features" className="px-4 pointer-events-auto bg-slate-900/30 border-y border-white/5 py-24 backdrop-blur-sm">
            <div className="container mx-auto max-w-6xl">
              <div className="text-center mb-16">
                <h2 className="text-3xl font-bold text-white mb-4">Key Capabilities</h2>
                <p className="text-slate-400">Specialized tools designed for {data.title}</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.keyFeatures.map((feature: string, idx: number) => {
                  const FeatureIcon = getFeatureIcon(slug, feature) || MainIcon;
                  return (
                    <div key={idx} className={`bg-black/40 border border-white/10 p-6 rounded-2xl hover:bg-black/60 transition-all duration-300 group ${borderHoverClass}`}>
                      <div className="flex items-center justify-between mb-4">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${iconBgClass}`}>
                          <FeatureIcon className={`w-5 h-5 ${iconColorClass}`} />
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold text-white mb-2">{feature}</h3>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>


        </main>
      </div>
      
      <Footer />
    </div>
  );
}

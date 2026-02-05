'use client';

import React from 'react';
import { useParams, notFound } from 'next/navigation';
import Footer from '@/components/Footer';
import StructuredData from '@/components/StructuredData';
import { generateWebPageSchema, generateTradingServiceSchema } from '@/lib/seo';
import { 
  TrendingUp,
  PieChart,
  Layers,
  Activity,
  BarChart2,
  Target,
  ClipboardCheck,
  Percent,
  History,
  BrainCircuit,
  Smile,
  Calendar,
  Landmark,
  Users,
  Crosshair,
  Droplet,
  CheckSquare,
  ArrowDownUp,
  Zap,
  Waves,
  Shield,
  AlertTriangle
} from 'lucide-react';
import { useCaseDetails } from '@/data/use-cases';

const featureIconMap: Record<string, any> = {
  // Market Analysis & Research
  'AI-Powered Technical Analysis': BrainCircuit,
  'Fundamental Data Processing': ClipboardCheck,
  'Multi-Timeframe Pattern Recognition': Layers,
  'Sector & Industry Analysis': PieChart,
  'Economic Indicator Tracking': Calendar,
  'Chart Pattern Detection': Target,
  'Volume Analysis Tools': BarChart2,
  'Market Regime Classification': Activity,

  // Trade Decision Support
  'Trade Setup Validation': CheckSquare,
  'Probability Scoring System': Percent,
  'Entry/Exit Point Identification': Crosshair,
  'Risk-Reward Optimization': TrendingUp,
  'Multi-Timeframe Confirmation': Layers,
  'Bias Detection Algorithms': BrainCircuit,
  'Historical Pattern Analysis': History,
  'Real-time Opportunity Scoring': Target,

  // Risk Management
  'Automated Position Sizing': Shield,
  'Dynamic Stop-Loss Optimization': Shield,
  'Real-time Volatility Monitoring': Waves,
  'Portfolio Risk Scoring': Percent,
  'Drawdown Protection Systems': AlertTriangle,
  'Liquidity Risk Assessment': Droplet,
  'Event Risk Calendar Integration': Calendar,
  'Correlation Analysis Tools': PieChart,

  // Portfolio Management
  'Asset Allocation Optimization': PieChart,
  'Diversification Analysis': Layers,
  'Performance Attribution': TrendingUp,
  'Automated Rebalancing': Activity,
  'Correlation Matrix Analysis': BrainCircuit,
  'Sector Exposure Monitoring': Target,
  'Tax Optimization Strategies': Percent,
  'Goal-Based Portfolio Planning': ClipboardCheck,

  // News & Sentiment Analysis
  'Real-time News Processing': Calendar,
  'Social Media Sentiment Tracking': Users,
  'AI News Summarization': ClipboardCheck,
  'Economic Calendar Integration': Calendar,
  'Central Bank Policy Analysis': Landmark,
  'Earnings Report Automation': TrendingUp,
  'Market Sentiment Indicators': Smile,
  'Event Impact Assessment': Target,

  // Trading Opportunities
  'Real-time Market Scanning': Crosshair,
  'Pattern Recognition Algorithms': BrainCircuit,
  'Setup Probability Scoring': Percent,
  'Multi-Market Opportunity Detection': Layers,
  'Time-Sensitive Alert Systems': AlertTriangle,
  'Liquidity Zone Identification': Droplet,
  'Breakout Detection': Activity,
  'Momentum Signal Generation': Zap
};

const iconMap: Record<string, any> = {
  'market-analysis-research': BrainCircuit,
  'trade-decision-support': Target,
  'risk-management': Shield,
  'portfolio-management': PieChart,
  'news-sentiment-analysis': Users,
  'trading-opportunities': Crosshair
};

const gradientMap: Record<string, string> = {
  'market-analysis-research': 'from-blue-400 via-sky-500 to-cyan-500',
  'trade-decision-support': 'from-indigo-400 via-violet-500 to-purple-500',
  'risk-management': 'from-red-400 via-rose-500 to-pink-500',
  'portfolio-management': 'from-emerald-400 via-green-500 to-teal-500',
  'news-sentiment-analysis': 'from-amber-400 via-orange-500 to-red-500',
  'trading-opportunities': 'from-violet-400 via-fuchsia-500 to-purple-500'
};

const iconColorMap: Record<string, string> = {
  'market-analysis-research': 'text-blue-400',
  'trade-decision-support': 'text-indigo-400',
  'risk-management': 'text-rose-400',
  'portfolio-management': 'text-emerald-400',
  'news-sentiment-analysis': 'text-amber-400',
  'trading-opportunities': 'text-violet-400'
};

export default function UseCasePage() {
  const params = useParams();
  const slug = params.slug as string;
  const data = useCaseDetails[slug];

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
    `https://alltradebot.com/solutions/use-case/${slug}`,
    [
      { name: 'Home', url: 'https://alltradebot.com' },
      { name: 'Solutions', url: 'https://alltradebot.com' },
      { name: data.title, url: `https://alltradebot.com/solutions/use-case/${slug}` }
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
                    <span>Use Case Solutions</span>
                  </div>
                  
                  <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-8 tracking-tight leading-tight">
                    <span className={`text-transparent bg-clip-text bg-gradient-to-r ${gradientClass}`}>
                      {data.title}
                    </span>
                  </h1>
                  
                  <p className="text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
                    {data.description}
                  </p>

                  <div className="mt-10 flex flex-wrap gap-4 justify-center">
                    <a href="#features" className="px-8 py-4 bg-white text-black font-bold rounded-xl hover:bg-slate-200 transition-colors">
                      Explore Features
                    </a>
                  </div>
                </div>



              </div>
            </div>
          </section>

          {/* Comprehensive Use Case Overview */}
          <section className="px-4 pointer-events-auto py-24">
            <div className="container mx-auto max-w-6xl">
              <div className="text-center mb-16">
                <h2 className="text-3xl font-bold text-white mb-4">Comprehensive {data.title} Solutions</h2>
                <p className="text-slate-400 max-w-3xl mx-auto">
                  Advanced AI-powered tools designed specifically for modern traders who need comprehensive {data.title.toLowerCase()} capabilities
                </p>
              </div>

              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-6">What is {data.title}?</h3>
                  <p className="text-slate-300 mb-6 leading-relaxed">
                    {data.title} represents the cutting edge of trading technology, combining artificial intelligence with deep market expertise to provide traders with unparalleled analytical capabilities. Our AI systems process thousands of data points in real-time, identifying patterns, trends, and opportunities that human analysis might miss.
                  </p>
                  <p className="text-slate-300 leading-relaxed">
                    Whether you're analyzing technical patterns, managing portfolio risk, or scanning for real-time opportunities, our {data.title.toLowerCase()} tools provide the comprehensive analysis and actionable insights needed to make informed trading decisions with confidence.
                  </p>
                </div>
                
                <div className="bg-black/40 border border-white/10 rounded-2xl p-8">
                  <h4 className="text-xl font-semibold text-white mb-6 flex items-center gap-3">
                    <Shield className="w-6 h-6 text-green-400" />
                    Why {data.title} Matters
                  </h4>
                  <ul className="space-y-4">
                    <li className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-green-400/10 flex items-center justify-center mt-0.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-400"></div>
                      </div>
                      <span className="text-slate-300">Eliminates emotional decision-making and trading biases</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-green-400/10 flex items-center justify-center mt-0.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-400"></div>
                      </div>
                      <span className="text-slate-300">Processes market data thousands of times faster than manual analysis</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-green-400/10 flex items-center justify-center mt-0.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-400"></div>
                      </div>
                      <span className="text-slate-300">Provides consistent, objective analysis 24/7 without fatigue</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-green-400/10 flex items-center justify-center mt-0.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-400"></div>
                      </div>
                      <span className="text-slate-300">Identifies complex patterns and correlations across multiple timeframes</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Key Features Grid */}
          <section id="features" className="px-4 pointer-events-auto bg-slate-900/30 border-y border-white/5 py-24 backdrop-blur-sm">
            <div className="container mx-auto max-w-6xl">
              <div className="text-center mb-16">
                <h2 className="text-3xl font-bold text-white mb-4">Advanced Capabilities</h2>
                <p className="text-slate-400">Specialized AI-powered tools designed for comprehensive {data.title.toLowerCase()}</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.keyFeatures.map((feature: string, idx: number) => {
                  const FeatureIcon = featureIconMap[feature] || MainIcon;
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

          {/* Why You Need AllTradeBot */}
          <section className="px-4 pointer-events-auto py-24">
            <div className="container mx-auto max-w-6xl">
              <div className="text-center mb-16">
                <h2 className="text-3xl font-bold text-white mb-4">Why {data.title} Needs AllTradeBot</h2>
                <p className="text-slate-400">Transform your trading with AI-powered precision and comprehensive analysis</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="bg-black/40 border border-white/10 p-6 rounded-2xl text-center">
                  <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-4">
                    <BrainCircuit className="w-6 h-6 text-blue-400" />
                  </div>
                  <h4 className="text-lg font-semibold text-white mb-3">AI-Powered Analysis</h4>
                  <p className="text-slate-300 text-sm">
                    Our advanced AI algorithms process thousands of data points to identify patterns, trends, and opportunities that manual analysis would miss
                  </p>
                </div>

                <div className="bg-black/40 border border-white/10 p-6 rounded-2xl text-center">
                  <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                    <Shield className="w-6 h-6 text-green-400" />
                  </div>
                  <h4 className="text-lg font-semibold text-white mb-3">Risk Management</h4>
                  <p className="text-slate-300 text-sm">
                    Built-in risk management systems protect your capital with automated position sizing, stop-loss optimization, and real-time monitoring
                  </p>
                </div>

                <div className="bg-black/40 border border-white/10 p-6 rounded-2xl text-center">
                  <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center mx-auto mb-4">
                    <Zap className="w-6 h-6 text-purple-400" />
                  </div>
                  <h4 className="text-lg font-semibold text-white mb-3">Real-time Processing</h4>
                  <p className="text-slate-300 text-sm">
                    Process market data in real-time with lightning-fast analysis that keeps you ahead of market movements and opportunities
                  </p>
                </div>

                <div className="bg-black/40 border border-white/10 p-6 rounded-2xl text-center">
                  <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto mb-4">
                    <TrendingUp className="w-6 h-6 text-amber-400" />
                  </div>
                  <h4 className="text-lg font-semibold text-white mb-3">Multi-Timeframe Analysis</h4>
                  <p className="text-slate-300 text-sm">
                    Analyze markets across multiple timeframes simultaneously to identify high-probability setups with optimal risk-reward ratios
                  </p>
                </div>

                <div className="bg-black/40 border border-white/10 p-6 rounded-2xl text-center">
                  <div className="w-12 h-12 rounded-full bg-rose-500/10 flex items-center justify-center mx-auto mb-4">
                    <AlertTriangle className="w-6 h-6 text-rose-400" />
                  </div>
                  <h4 className="text-lg font-semibold text-white mb-3">Bias Detection</h4>
                  <p className="text-slate-300 text-sm">
                    Advanced algorithms detect and alert you to cognitive biases and emotional decision-making patterns in your trading
                  </p>
                </div>

                <div className="bg-black/40 border border-white/10 p-6 rounded-2xl text-center">
                  <div className="w-12 h-12 rounded-full bg-indigo-500/10 flex items-center justify-center mx-auto mb-4">
                    <Layers className="w-6 h-6 text-indigo-400" />
                  </div>
                  <h4 className="text-lg font-semibold text-white mb-3">Portfolio Optimization</h4>
                  <p className="text-slate-300 text-sm">
                    Optimize your portfolio allocation, diversification, and performance with AI-driven analysis and automated rebalancing
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="py-24 px-4 relative pointer-events-auto">
            <div className="container mx-auto max-w-4xl">
              <div className="bg-gradient-to-b from-slate-900 to-black border border-white/10 rounded-3xl p-12 text-center relative overflow-hidden shadow-2xl">
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20" />
                <div className={`absolute inset-0 bg-gradient-to-r ${gradientClass} opacity-10 blur-3xl`} />
                
                <div className="relative z-10">
                  <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                    Ready to elevate your trading?
                  </h2>
                  <p className="text-slate-300 text-lg mb-8 max-w-2xl mx-auto">
                    Get started with our advanced AI tools today.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <a href="/pricing/20" className="px-8 py-4 bg-white text-black font-bold rounded-xl hover:bg-slate-200 transition-colors shadow-lg">
                      View Pricing
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
      
      <Footer />
    </div>
  );
}

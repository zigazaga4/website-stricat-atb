'use client';

import React from 'react';
import { useParams, notFound } from 'next/navigation';
import Footer from '@/components/Footer';
import StructuredData from '@/components/StructuredData';
import { generateWebPageSchema, generateTradingServiceSchema } from '@/lib/seo';
import { 
  Activity,
  ArrowLeftRight,
  ArrowUpRight,
  BarChart,
  BarChart3,
  BookOpen,
  Calculator,
  Clock,
  DollarSign,
  Droplet,
  FileText,
  Globe,
  Layers,
  LineChart,
  Minimize2,
  Moon,
  PieChart,
  Radar,
  Search,
  Shield,
  Sun,
  Target,
  TrendingUp,
  Zap
} from 'lucide-react';
import { styleDetails } from '@/data/styles';

const featureIconMap: Record<string, any> = {
  // Position Trading
  'Fundamental Analysis': BookOpen,
  'Macroeconomic Trends': Globe,
  'Sector Rotation Analysis': PieChart,
  'Long-term Chart Patterns': LineChart,
  'Economic Cycle Tracking': Clock,
  'Dividend Yield Analysis': DollarSign,
  'Valuation Metrics': BarChart,
  'Corporate Earnings Analysis': FileText,

  // Swing Trading
  'Trend Following Indicators': TrendingUp,
  'Momentum Oscillators': Activity,
  'Support/Resistance Levels': Layers,
  'Volume Analysis': BarChart3,
  'Gap Trading Strategies': Minimize2,
  'Swing High/Low Identification': Target,
  'Risk Management Tools': Shield,
  'Position Sizing Calculators': Calculator,

  // Day Trading
  'Real-time Market Scanner': Radar,
  'Level 2 Market Data': Layers,
  'Time & Sales Analysis': Clock,
  'Order Flow Tracking': ArrowUpRight,
  'Volatility Indicators': Zap,
  'Intraday Pattern Recognition': Search,
  'Pre-market Analysis': Sun,
  'After-hours Monitoring': Moon,

  // Scalp Trading
  'Tick Chart Analysis': Activity,
  'Micro-order Flow': ArrowLeftRight,
  'Bid/Ask Spread Monitoring': DollarSign,
  'Liquidity Tracking': Droplet,
  'High-speed Execution Tools': Zap,
  'Commission Cost Analysis': Calculator,
  'Slippage Prevention': Shield,
  'Volume Profile Analysis': BarChart3
};

const iconMap: Record<string, any> = {
  'position-trading': Globe,
  'swing-trading': TrendingUp,
  'day-trading': Zap,
  'scalp-trading': Activity
};

const gradientMap: Record<string, string> = {
  'position-trading': 'from-emerald-400 via-green-500 to-teal-500',
  'swing-trading': 'from-amber-400 via-orange-500 to-red-500',
  'day-trading': 'from-blue-400 via-cyan-500 to-teal-500',
  'scalp-trading': 'from-violet-400 via-fuchsia-500 to-purple-500'
};

const iconColorMap: Record<string, string> = {
  'position-trading': 'text-emerald-400',
  'swing-trading': 'text-amber-500',
  'day-trading': 'text-blue-400',
  'scalp-trading': 'text-violet-400'
};

export default function StylePage() {
  const params = useParams();
  const slug = params.slug as string;
  const data = styleDetails[slug];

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
    `https://alltradebot.com/solutions/style/${slug}`,
    [
      { name: 'Home', url: 'https://alltradebot.com' },
      { name: 'Solutions', url: 'https://alltradebot.com' },
      { name: data.title, url: `https://alltradebot.com/solutions/style/${slug}` }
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
                    <span>Trading Style Solutions</span>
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

          {/* Key Features Grid */}
          <section id="features" className="px-4 pointer-events-auto bg-slate-900/30 border-y border-white/5 py-24 backdrop-blur-sm">
            <div className="container mx-auto max-w-6xl">
              <div className="text-center mb-16">
                <h2 className="text-3xl font-bold text-white mb-4">Key Capabilities</h2>
                <p className="text-slate-400">Specialized tools designed for {data.title}</p>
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

          {/* Comprehensive Trading Style Overview */}
          <section className="px-4 pointer-events-auto bg-slate-900/20 py-24">
            <div className="container mx-auto max-w-6xl">
              
              {/* What is [Trading Style]? */}
              <div className="bg-black/30 border border-white/10 rounded-2xl p-8 mb-12">
                <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconBgClass}`}>
                    <BookOpen className={`w-4 h-4 ${iconColorClass}`} />
                  </span>
                  What is {data.title}?
                </h3>
                <div className="text-slate-300 space-y-4">
                  {slug === 'position-trading' && (
                    <>
                      <p><strong>Position trading</strong> is a long-term investment strategy focused on capturing major market trends that can last from several weeks to several years. Unlike day traders who focus on short-term price movements, position traders analyze macroeconomic trends, fundamental factors, and long-term chart patterns to identify assets with strong growth potential.</p>
                      <p>This approach requires patience and discipline, as positions are held through normal market fluctuations to capture the bulk of major trend movements. Position traders typically use fundamental analysis, economic indicators, and sector rotation patterns to make informed decisions about when to enter and exit trades.</p>
                      <p>Successful position trading involves thorough research, risk management, and the ability to ignore short-term market noise while focusing on long-term value creation.</p>
                    </>
                  )}
                  {slug === 'swing-trading' && (
                    <>
                      <p><strong>Swing trading</strong> is a medium-term trading strategy that aims to capture price "swings" in the market over several days to several weeks. Swing traders capitalize on the natural ebb and flow of market prices, entering trades at potential reversal points and exiting when the momentum begins to fade.</p>
                      <p>This style sits between day trading and position trading, offering a balance between frequent trading opportunities and manageable time commitment. Swing traders primarily use technical analysis, chart patterns, and momentum indicators to identify high-probability entry and exit points.</p>
                      <p>The goal is to capture the majority of a price move while avoiding the noise of intraday fluctuations and the extended commitment of long-term position holding.</p>
                    </>
                  )}
                  {slug === 'day-trading' && (
                    <>
                      <p><strong>Day trading</strong> involves opening and closing all positions within the same trading day, avoiding overnight market risk. Day traders capitalize on short-term price movements, using technical analysis, chart patterns, and real-time market data to make quick trading decisions.</p>
                      <p>This high-intensity trading style requires constant market monitoring, quick decision-making, and strict risk management. Day traders focus on liquidity, volatility, and momentum to identify opportunities that can provide profits within minutes to hours.</p>
                      <p>Successful day trading requires discipline, emotional control, and a well-tested strategy that can adapt to rapidly changing market conditions throughout the trading session.</p>
                    </>
                  )}
                  {slug === 'scalp-trading' && (
                    <>
                      <p><strong>Scalp trading</strong> is an ultra-short-term trading strategy focused on capturing very small price movements multiple times throughout the trading day. Scalpers aim to profit from the bid-ask spread and tiny price fluctuations, often holding positions for just seconds to minutes.</p>
                      <p>This high-frequency approach requires lightning-fast execution, low latency connections, and sophisticated order flow analysis. Scalpers focus on liquidity provision, market microstructure, and micro-patterns that most traders don't even notice.</p>
                      <p>Success in scalp trading depends on execution quality, commission management, and the ability to maintain intense focus during trading hours while managing psychological pressure.</p>
                    </>
                  )}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-12">
                
                {/* Advantages */}
                <div className="bg-black/30 border border-white/10 rounded-2xl p-8">
                  <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconBgClass}`}>
                      <TrendingUp className={`w-4 h-4 ${iconColorClass}`} />
                    </span>
                    Why Choose {data.title}?
                  </h3>
                  <ul className="space-y-3 text-slate-300">
                    {slug === 'position-trading' && (
                      <>
                        <li className="flex items-start gap-2"><strong>Lower Costs:</strong> Significantly reduced transaction costs compared to frequent trading styles</li>
                        <li className="flex items-start gap-2"><strong>Time Efficiency:</strong> Requires less daily monitoring than active trading styles</li>
                        <li className="flex items-start gap-2"><strong>Trend Capitalization:</strong> Captures major market movements that short-term traders miss</li>
                        <li className="flex items-start gap-2"><strong>Emotional Control:</strong> Reduced stress from daily market fluctuations</li>
                        <li className="flex items-start gap-2"><strong>Wealth Building:</strong> Excellent for long-term capital appreciation and compounding</li>
                        <li className="flex items-start gap-2"><strong>Tax Efficiency:</strong> Lower tax rates on long-term capital gains in many jurisdictions</li>
                        <li className="flex items-start gap-2"><strong>Fundamental Focus:</strong> Based on solid business fundamentals rather than market sentiment</li>
                      </>
                    )}
                    {slug === 'swing-trading' && (
                      <>
                        <li className="flex items-start gap-2"><strong>Flexible Schedule:</strong> Perfect for those with full-time jobs or other commitments</li>
                        <li className="flex items-start gap-2"><strong>Reduced Stress:</strong> Less intense than day trading with more breathing room</li>
                        <li className="flex items-start gap-2"><strong>Profit Potential:</strong> Captures meaningful moves without overnight risk concerns</li>
                        <li className="flex items-start gap-2"><strong>Technical Mastery:</strong> Develops strong technical analysis skills</li>
                        <li className="flex items-start gap-2"><strong>Multiple Opportunities:</strong> Several high-quality setups available each week</li>
                        <li className="flex items-start gap-2"><strong>Risk Management:</strong> Clear stop-loss and profit-target levels</li>
                        <li className="flex items-start gap-2"><strong>Market Understanding:</strong> Deepens understanding of market cycles and rhythms</li>
                      </>
                    )}
                    {slug === 'day-trading' && (
                      <>
                        <li className="flex items-start gap-2"><strong>No Overnight Risk:</strong> Sleep peacefully knowing you have no market exposure overnight</li>
                        <li className="flex items-start gap-2"><strong>Quick Results:</strong> Immediate feedback on trading strategies and decisions</li>
                        <li className="flex items-start gap-2"><strong>High Liquidity:</strong> Access to the most liquid trading hours and instruments</li>
                        <li className="flex items-start gap-2"><strong>Leverage Opportunities:</strong> Potential to use margin and leverage effectively</li>
                        <li className="flex items-start gap-2"><strong>Skill Development:</strong> Rapid improvement in technical analysis and execution</li>
                        <li className="flex items-start gap-2"><strong>Market Mastery:</strong> Deep understanding of intraday market dynamics</li>
                        <li className="flex items-start gap-2"><strong>Adaptability:</strong> Ability to profit in both rising and falling markets</li>
                      </>
                    )}
                    {slug === 'scalp-trading' && (
                      <>
                        <li className="flex items-start gap-2"><strong>Frequent Opportunities:</strong> Hundreds of potential trades available daily</li>
                        <li className="flex items-start gap-2"><strong>Small Risk:</strong> Minimal risk per trade with tight stop losses</li>
                        <li className="flex items-start gap-2"><strong>Market Neutral:</strong> Can profit in sideways, trending, or volatile markets</li>
                        <li className="flex items-start gap-2"><strong>High Win Rate:</strong> Potential for very high percentage of winning trades</li>
                        <li className="flex items-start gap-2"><strong>Quick Learning:</strong> Rapid feedback loop accelerates learning curve</li>
                        <li className="flex items-start gap-2"><strong>Execution Excellence:</strong> Develops world-class order execution skills</li>
                        <li className="flex items-start gap-2"><strong>Psychological Training:</strong> Builds incredible mental discipline and focus</li>
                      </>
                    )}
                  </ul>
                </div>

                {/* Challenges & Solutions */}
                <div className="bg-black/30 border border-white/10 rounded-2xl p-8">
                  <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconBgClass}`}>
                      <Shield className={`w-4 h-4 ${iconColorClass}`} />
                    </span>
                    Common Challenges & How We Help
                  </h3>
                  <div className="space-y-4 text-slate-300">
                    {slug === 'position-trading' && (
                      <>
                        <div>
                          <h4 className="font-semibold text-white mb-2">Patience Requirements</h4>
                          <p>Our AI identifies the best entry points and provides ongoing fundamental analysis to ensure your patience is rewarded with optimal returns.</p>
                        </div>
                        <div>
                          <h4 className="font-semibold text-white mb-2">Fundamental Analysis Complexity</h4>
                          <p>We process thousands of data points - earnings reports, economic indicators, and industry trends - delivering clear, actionable insights.</p>
                        </div>
                        <div>
                          <h4 className="font-semibold text-white mb-2">Market Timing</h4>
                          <p>Our algorithms detect optimal entry and exit points based on macroeconomic cycles and valuation metrics.</p>
                        </div>
                      </>
                    )}
                    {slug === 'swing-trading' && (
                      <>
                        <div>
                          <h4 className="font-semibold text-white mb-2">Gap Risk Management</h4>
                          <p>Our gap analysis tools predict and manage overnight risk, providing strategies to protect against adverse price movements.</p>
                        </div>
                        <div>
                          <h4 className="font-semibold text-white mb-2">Technical Analysis Overload</h4>
                          <p>We analyze multiple timeframes and indicators simultaneously, presenting only the highest-probability setups.</p>
                        </div>
                        <div>
                          <h4 className="font-semibold text-white mb-2">Emotional Management</h4>
                          <p>Our risk management systems automate position sizing and stop-loss placement, removing emotion from trading decisions.</p>
                        </div>
                      </>
                    )}
                    {slug === 'day-trading' && (
                      <>
                        <div>
                          <h4 className="font-semibold text-white mb-2">Information Overload</h4>
                          <p>Our real-time market scanner processes thousands of data points, highlighting only the most promising opportunities.</p>
                        </div>
                        <div>
                          <h4 className="font-semibold text-white mb-2">Execution Speed</h4>
                          <p>Advanced order routing and execution algorithms ensure you get the best possible fills on every trade.</p>
                        </div>
                        <div>
                          <h4 className="font-semibold text-white mb-2">Emotional Control</h4>
                          <p>Automated trading rules and risk management systems prevent emotional decision-making during fast markets.</p>
                        </div>
                      </>
                    )}
                    {slug === 'scalp-trading' && (
                      <>
                        <div>
                          <h4 className="font-semibold text-white mb-2">Commission Costs</h4>
                          <p>Our commission analysis tools track costs in real-time and optimize trade size to maintain profitability.</p>
                        </div>
                        <div>
                          <h4 className="font-semibold text-white mb-2">Execution Quality</h4>
                          <p>Advanced order types and smart routing algorithms minimize slippage and improve fill prices.</p>
                        </div>
                        <div>
                          <h4 className="font-semibold text-white mb-2">Focus Maintenance</h4>
                          <p>Our alert systems and pattern recognition tools reduce screen time while increasing opportunity capture.</p>
                        </div>
                      </>
                    )}
                  </div>
                </div>

              </div>

              {/* Why You Need AllTradeBot */}
              <div className="mt-12 bg-gradient-to-r from-black/40 to-slate-900/40 border border-white/10 rounded-2xl p-8">
                <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconBgClass}`}>
                    <Zap className={`w-4 h-4 ${iconColorClass}`} />
                  </span>
                  Why {data.title} Needs AllTradeBot
                </h3>
                <div className="grid md:grid-cols-2 gap-8 text-slate-300">
                  
                  {/* Left Column - Core Benefits */}
                  <div className="space-y-6">
                    <div className="bg-black/20 p-4 rounded-xl">
                      <h4 className="font-semibold text-white mb-2">AI-Powered Market Analysis</h4>
                      <p>Our advanced algorithms process market data 24/7, identifying opportunities you might miss and providing real-time insights tailored to your trading style.</p>
                    </div>
                    
                    <div className="bg-black/20 p-4 rounded-xl">
                      <h4 className="font-semibold text-white mb-2">Automated Risk Management</h4>
                      <p>Intelligent position sizing, stop-loss optimization, and portfolio balancing ensure you never risk more than you should on any single trade.</p>
                    </div>
                    
                    <div className="bg-black/20 p-4 rounded-xl">
                      <h4 className="font-semibold text-white mb-2">Multi-Timeframe Coordination</h4>
                      <p>Seamlessly analyze and coordinate across different timeframes to confirm trade setups and improve timing precision.</p>
                    </div>
                  </div>

                  {/* Right Column - Style-Specific Benefits */}
                  <div className="space-y-6">
                    {slug === 'position-trading' && (
                      <>
                        <div className="bg-black/20 p-4 rounded-xl">
                          <h4 className="font-semibold text-white mb-2">Fundamental Analysis Suite</h4>
                          <p>Comprehensive tools for analyzing earnings quality, economic trends, sector rotations, and valuation metrics to identify long-term value.</p>
                        </div>
                        <div className="bg-black/20 p-4 rounded-xl">
                          <h4 className="font-semibold text-white mb-2">Dividend & Income Optimization</h4>
                          <p>Maximize total returns with our dividend analysis tools that identify sustainable yield opportunities and growth potential.</p>
                        </div>
                        <div className="bg-black/20 p-4 rounded-xl">
                          <h4 className="font-semibold text-white mb-2">Macro Trend Identification</h4>
                          <p>Machine learning algorithms detect emerging economic trends and sector opportunities before they become mainstream.</p>
                        </div>
                      </>
                    )}
                    {slug === 'swing-trading' && (
                      <>
                        <div className="bg-black/20 p-4 rounded-xl">
                          <h4 className="font-semibold text-white mb-2">Swing Pattern Recognition</h4>
                          <p>Advanced pattern detection identifies high-probability swing setups across multiple instruments and timeframes.</p>
                        </div>
                        <div className="bg-black/20 p-4 rounded-xl">
                          <h4 className="font-semibold text-white mb-2">Gap Trading Strategies</h4>
                          <p>Specialized tools for analyzing and capitalizing on price gaps that occur between trading sessions.</p>
                        </div>
                        <div className="bg-black/20 p-4 rounded-xl">
                          <h4 className="font-semibold text-white mb-2">Risk-Reward Optimization</h4>
                          <p>Automated calculation of optimal entry points, stop losses, and profit targets for maximum efficiency.</p>
                        </div>
                      </>
                    )}
                    {slug === 'day-trading' && (
                      <>
                        <div className="bg-black/20 p-4 rounded-xl">
                          <h4 className="font-semibold text-white mb-2">Real-time Market Scanner</h4>
                          <p>Instant detection of breakouts, volume spikes, and unusual activity across thousands of instruments simultaneously.</p>
                        </div>
                        <div className="bg-black/20 p-4 rounded-xl">
                          <h4 className="font-semibold text-white mb-2">Level 2 & Order Flow Analysis</h4>
                          <p>Deep market depth analysis to understand institutional order flow and market maker activity.</p>
                        </div>
                        <div className="bg-black/20 p-4 rounded-xl">
                          <h4 className="font-semibold text-white mb-2">News Sentiment Processing</h4>
                          <p>Real-time analysis of financial news and social media sentiment to gauge immediate market reactions.</p>
                        </div>
                      </>
                    )}
                    {slug === 'scalp-trading' && (
                      <>
                        <div className="bg-black/20 p-4 rounded-xl">
                          <h4 className="font-semibold text-white mb-2">Micro-Order Flow Analysis</h4>
                          <p>Tick-level data processing to detect institutional order flow and liquidity patterns invisible to most traders.</p>
                        </div>
                        <div className="bg-black/20 p-4 rounded-xl">
                          <h4 className="font-semibold text-white mb-2">Spread & Liquidity Monitoring</h4>
                          <p>Continuous analysis of bid-ask spreads and liquidity conditions across multiple trading venues.</p>
                        </div>
                        <div className="bg-black/20 p-4 rounded-xl">
                          <h4 className="font-semibold text-white mb-2">Execution Quality Optimization</h4>
                          <p>Advanced order routing algorithms to minimize slippage and maximize fill quality on every trade.</p>
                        </div>
                      </>
                    )}
                  </div>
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

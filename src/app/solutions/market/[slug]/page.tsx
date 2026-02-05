'use client';

import React from 'react';
import { useParams, notFound } from 'next/navigation';
import Footer from '@/components/Footer';
import StructuredData from '@/components/StructuredData';
import { generateWebPageSchema, generateTradingServiceSchema } from '@/lib/seo';
import { 
  TrendingUp, 
  Activity, 
  BarChart2, 
  Globe2, 
  Zap, 
  Layers, 
  Box, 
  LayoutDashboard,
  BrainCircuit,
  ShieldAlert,
  CheckCircle2,
  FileText,
  RefreshCw,
  EyeOff,
  UserCheck,
  Calculator,
  Link,
  Coins,
  MessageSquare,
  ArrowLeftRight,
  Droplet,
  Scale,
  Package,
  Calendar,
  Landmark,
  Grid,
  GitMerge,
  Shield,
  PieChart,
  Sliders,
  GitCompare,
  Clock,
  Sigma,
  DollarSign,
  Bitcoin,
  BarChart3,
  TrendingDown,
  Cpu,
  Network,
  Database,
  Server,
  CreditCard,
  Settings,
  Target,
  ChartNoAxesCombined,
  CandlestickChart,
  LineChart,
  AreaChart,
  Image,
  Truck,
  Cloud
} from 'lucide-react';
import { marketDetails } from '@/data/markets';

const featureIconMap: Record<string, any> = {
  // Stock
  'Real-Time Market Data': Activity,
  'Fundamental Analysis': FileText,
  'Technical Indicators': TrendingUp,
  'Earnings Calendar': Calendar,
  'Insider Trading Alerts': EyeOff,
  'Sector Rotation Analysis': RefreshCw,
  'Short Interest Data': TrendingDown,
  'Options Flow Monitoring': CandlestickChart,
  
  // Crypto
  'On-Chain Analytics': Link,
  'Exchange Flow Monitoring': ArrowLeftRight,
  'DeFi Yield Opportunities': Coins,
  'NFT Market Data': Image,
  'Staking Rewards': Database,
  'Liquidity Pool Analysis': Droplet,
  'Social Sentiment Tracking': MessageSquare,
  'Arbitrage Detection': GitCompare,
  'Whale Transaction Alerts': UserCheck,
  'Gas Fee Optimization': Zap,
  
  // Forex
  'Real-Time Forex Quotes': DollarSign,
  'Economic Calendar': Calendar,
  'Central Bank Monitoring': Landmark,
  'Carry Trade Analysis': TrendingUp,
  'Volatility Indicators': Activity,
  'Order Book Analysis': BarChart3,
  'Correlation Tools': GitMerge,
  'Risk Management Calculators': Calculator,
  'Pip Value Calculators': Calculator,
  'Position Sizing Tools': Sliders,
  
  // Options
  'Options Chain Analysis': CandlestickChart,
  'Volatility Surface': AreaChart,
  'Greeks Calculators': Sigma,
  'Strategy Backtesting': RefreshCw,
  'Probability Analysis': PieChart,
  'Risk/Reward Profiles': BarChart2,
  'Earnings Impact Analysis': FileText,
  'Dividend Adjustment Tools': Calculator,
  'Position Management': LayoutDashboard,
  'Portfolio Margin Analysis': Shield,
  
  // Commodities
  'Futures Market Data': TrendingUp,
  'Supply/Demand Analysis': Scale,
  'Inventory Reports': Package,
  'Shipping & Logistics': Truck,
  'Weather Impact Analysis': Cloud,
  'Geopolitical Risk Assessment': Globe2,
  'Seasonality Patterns': Calendar,
  'Term Structure Analysis': LineChart,
  'Spread Trading Tools': GitCompare,
  'Physical Delivery Monitoring': Package
};

const iconMap: Record<string, any> = {
  'stock': BarChart2,
  'crypto': Bitcoin,
  'forex': DollarSign,
  'options': CandlestickChart,
  'commodities': Package
};

const gradientMap: Record<string, string> = {
  'stock': 'from-blue-400 via-indigo-500 to-purple-500',
  'crypto': 'from-orange-400 via-amber-500 to-yellow-500',
  'forex': 'from-emerald-400 via-teal-500 to-cyan-500',
  'options': 'from-pink-500 via-rose-500 to-red-500',
  'commodities': 'from-amber-600 via-orange-600 to-red-600'
};

const iconColorMap: Record<string, string> = {
  'stock': 'text-blue-400',
  'crypto': 'text-orange-400',
  'forex': 'text-emerald-400',
  'options': 'text-pink-500',
  'commodities': 'text-amber-500'
};

export default function MarketPage() {
  const params = useParams();
  const slug = params.slug as string;
  const data = marketDetails[slug];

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
    `https://alltradebot.com/solutions/market/${slug}`,
    [
      { name: 'Home', url: 'https://alltradebot.com' },
      { name: 'Solutions', url: 'https://alltradebot.com' },
      { name: data.title, url: `https://alltradebot.com/solutions/market/${slug}` }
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
                    <span>Market Solutions</span>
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
                    <a href="#solutions" className="px-8 py-4 bg-white text-black font-bold rounded-xl hover:bg-slate-200 transition-colors">
                      Explore Solutions
                    </a>
                  </div>
                </div>



              </div>
            </div>
          </section>

          {/* Deep Dive Description */}
          <section className="px-4 pointer-events-auto">
            <div className="container mx-auto max-w-4xl text-center">
              <h2 className="text-3xl font-bold mb-6">Overview</h2>
              <p className="text-lg text-slate-400 leading-relaxed">
                {data.longDescription}
              </p>
            </div>
          </section>

          {/* Challenges & Solutions Grid */}
          <section id="solutions" className="px-4 pointer-events-auto">
            <div className="container mx-auto max-w-7xl">
              <div className="grid md:grid-cols-2 gap-12 items-start">
                
                {/* Challenges Column */}
                <div className="space-y-8">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center border border-red-500/20">
                      <ShieldAlert className="w-6 h-6 text-red-400" />
                    </div>
                    <h2 className="text-3xl font-bold">The Challenge</h2>
                  </div>
                  
                  {data.challenges?.map((item, idx) => (
                    <div key={idx} className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-sm">
                      <h3 className="text-xl font-semibold text-slate-200 mb-2">{item.title}</h3>
                      <p className="text-slate-400">{item.description}</p>
                    </div>
                  ))}
                </div>

                {/* Solutions Column */}
                <div className="space-y-8">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                      <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                    </div>
                    <h2 className="text-3xl font-bold">Our Solution</h2>
                  </div>
                  
                  {data.solutions?.map((item, idx) => (
                    <div key={idx} className="bg-emerald-950/20 border border-emerald-500/20 p-6 rounded-2xl backdrop-blur-sm relative overflow-hidden group hover:bg-emerald-950/30 transition-colors">
                      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Zap className="w-12 h-12 text-emerald-400" />
                      </div>
                      <h3 className="text-xl font-semibold text-emerald-400 mb-2">{item.title}</h3>
                      <p className="text-slate-300 relative z-10">{item.description}</p>
                    </div>
                  ))}
                </div>

              </div>
            </div>
          </section>

          {/* Key Features Grid */}
          <section className="px-4 pointer-events-auto bg-slate-900/30 border-y border-white/5 py-24 backdrop-blur-sm">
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

          {/* CTA Section */}
          <section className="py-24 px-4 relative pointer-events-auto">
            <div className="container mx-auto max-w-4xl">
              <div className="bg-gradient-to-b from-slate-900 to-black border border-white/10 rounded-3xl p-12 text-center relative overflow-hidden shadow-2xl">
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20" />
                <div className={`absolute inset-0 bg-gradient-to-r ${gradientClass} opacity-10 blur-3xl`} />
                
                <div className="relative z-10">
                  <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                    Ready to master the {data.title.split(' ')[0]} market?
                  </h2>
                  <p className="text-slate-300 text-lg mb-8 max-w-2xl mx-auto">
                    Join thousands of traders using AllTradeBot to gain a competitive edge.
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

import React from 'react';
import { Metadata } from 'next';
import Footer from '@/components/Footer';
import StructuredData from '@/components/StructuredData';
import { generateMetadata as genMeta, generatePricingSEO, generateProductSchema, generateWebPageSchema } from '@/lib/seo';
import { CheckCircle, Zap, Shield, Clock, Users, FileText, Briefcase, Activity } from 'lucide-react';

interface PricingPageProps {
  params: Promise<{
    price: string;
  }>;
}

export function generateStaticParams() {
  return [{ price: '20' }, { price: '50' }, { price: '100' }];
}

const packageMeta: Record<string, { title: string; description: string; credits: number }> = {
  '20': { title: 'Starter Package', description: 'Entry-level access for beginning traders and strategy testing.', credits: 2000 },
  '50': { title: 'Professional Package', description: 'Balanced usage for active day trading and analysis.', credits: 5500 },
  '100': { title: 'Institutional Package', description: 'High-volume access for quant funds and algorithmic trading.', credits: 12000 }
};

export async function generateMetadata({ params }: PricingPageProps): Promise<Metadata> {
  const { price } = await params;
  const meta = packageMeta[price] || { title: 'Custom Package', description: 'Flexible credits for your needs.', credits: parseInt(price) * 100 };
  const seo = generatePricingSEO(price, meta.title, meta.description);
  return genMeta({
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    canonical: seo.canonical
  });
}

export default async function PricingPage({ params }: PricingPageProps) {
  const { price } = await params;
  
  // Define package details based on price
  const getPackageDetails = (price: string) => {
    const numericPrice = parseInt(price);
    
    // Base calculation: $1 = 100 credits
    // Bonus calculation:
    // $20 -> 2000 credits (No bonus)
    // $50 -> 5000 + 10% bonus = 5500 credits
    // $100 -> 10000 + 20% bonus = 12000 credits
    
    let credits = 0;
    let bonus = 0;
    let title = '';
    let description = '';
    let headline = '';
    let targetAudience: string[] = [];
    let typicalUsage: string[] = [];
    let typicalOutputs: string[] = [];
    let bestSuitedFor = '';
    
    switch(price) {
      case '20':
        credits = 2000;
        title = 'Starter Package';
        description = 'Entry-level access for beginning traders and strategy testing.';
        headline = 'Entry-level access for beginning traders and strategy testing.';
        targetAudience = [
          'Individual traders with lower volume',
          'Users testing the platform capabilities',
          'Occasional market analysis needs',
          'Traders who prefer minimal upfront cost'
        ];
        typicalUsage = [
          'Targeted market research on specific assets',
          'Testing a small number of strategies',
          'Limited backtesting and simulation',
          'Daily market summaries'
        ];
        typicalOutputs = [
          'Market analysis reports',
          'Basic strategy performance metrics',
          'Trade setup identification',
          'Risk assessment summaries'
        ];
        bestSuitedFor = 'Beginner traders · Hobbyists · Occasional users';
        break;
      case '50':
        credits = 5500;
        bonus = 500;
        title = 'Professional Package';
        description = 'Balanced usage for active day trading and analysis.';
        headline = 'Balanced usage for active day trading and analysis.';
        targetAudience = [
          'Active day traders',
          'Prop firm traders',
          'Full-time independent traders',
          'Users combining manual and automated analysis'
        ];
        typicalUsage = [
          'Ongoing market analysis across multiple assets',
          'Running multiple strategy simulations',
          'Real-time risk monitoring',
          'Regular use of advanced indicators'
        ];
        typicalOutputs = [
          'Comprehensive market scans',
          'Detailed backtesting reports',
          'Real-time trade signals',
          'Portfolio risk heatmaps'
        ];
        bestSuitedFor = 'Day traders · Prop traders · Active investors';
        break;
      case '100':
        credits = 12000;
        bonus = 2000;
        title = 'Enterprise Package';
        description = 'High-volume access for quant funds and algorithmic trading.';
        headline = 'High-volume access for quant funds and algorithmic trading.';
        targetAudience = [
          'Quant funds and hedge funds',
          'High-frequency trading desks',
          'Institutional trading teams',
          'Users running complex multi-agent simulations'
        ];
        typicalUsage = [
          'High-volume algorithmic strategy analysis',
          'Continuous market monitoring across all exchanges',
          'Advanced multi-agent simulations',
          'Deep learning model training'
        ];
        typicalOutputs = [
          'Institutional-grade analytics',
          'Multi-asset strategy portfolios',
          'Advanced risk modeling reports',
          'Custom algo performance audits'
        ];
        bestSuitedFor = 'Quant funds · HFT firms · Institutional desks';
        break;
      default:
        credits = numericPrice * 100;
        title = 'Custom Package';
        description = 'Flexible credits for your needs.';
        headline = 'Flexible credits for your needs.';
    }

    return {
      credits,
      bonus,
      title,
      description,
      headline,
      targetAudience,
      typicalUsage,
      typicalOutputs,
      bestSuitedFor
    };
  };

  const details = getPackageDetails(price);

  const productSchema = generateProductSchema(
    details.title,
    details.description,
    price,
    details.credits
  );

  const webPageSchema = generateWebPageSchema(
    `${details.title} - $${price} | AllTradeBot Trading AI Pricing`,
    details.description,
    `https://alltradebot.com/pricing/${price}`,
    [
      { name: 'Home', url: 'https://alltradebot.com' },
      { name: 'Pricing', url: `https://alltradebot.com/pricing/${price}` }
    ]
  );

  return (
    <div className="min-h-screen bg-black/80 flex flex-col">
      <StructuredData data={productSchema} />
      <StructuredData data={webPageSchema} />
      <main className="flex-grow py-20 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
              {details.title}
            </h1>
            <p className="text-xl text-indigo-500 font-medium mb-4">
              {details.headline}
            </p>
            <div className="max-w-3xl mx-auto space-y-4 text-slate-400">
               <p className="text-lg text-white font-medium">Flexible trading technology, priced by usage.</p>
               <p>AllTradeBot operates on a pay-as-you-go model. You pre-purchase usage credits and consume them only when you actively use the platform—no subscriptions, no long-term commitments.</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 items-start">
            {/* Left Column: Pricing Card */}
            <div className="lg:col-span-1">
                <div className="bg-slate-800 rounded-3xl p-8 border border-slate-700 shadow-2xl sticky top-8">
                    <div className="text-center mb-8">
                        <div className="text-sm font-semibold text-indigo-500 uppercase tracking-wider mb-2">One-time payment</div>
                        <div className="text-5xl font-bold text-white mb-2">${price}</div>
                        <div className="text-slate-500 text-sm">No subscription required</div>
                    </div>

                    <div className="space-y-6 mb-8">
                        <div className="bg-slate-700/50 rounded-xl p-4 text-center">
                            <div className="text-sm text-slate-400 mb-1">Total Credits</div>
                            <div className="text-3xl font-bold text-white">{details.credits.toLocaleString()}</div>
                            {details.bonus > 0 && (
                                <div className="text-green-400 text-sm font-medium mt-1">
                                    + {details.bonus.toLocaleString()} Bonus Credits
                                </div>
                            )}
                        </div>
                        
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 text-slate-300 text-sm">
                                <Zap className="w-4 h-4 text-indigo-500 shrink-0" />
                                <span>Access to all AI features</span>
                            </div>
                            <div className="flex items-center gap-3 text-slate-300 text-sm">
                                <Clock className="w-4 h-4 text-indigo-500 shrink-0" />
                                <span>No expiration date on credits</span>
                            </div>
                            <div className="flex items-center gap-3 text-slate-300 text-sm">
                                <Shield className="w-4 h-4 text-indigo-500 shrink-0" />
                                <span>Enterprise-grade security</span>
                            </div>
                        </div>
                    </div>

                    <button className="w-full bg-indigo-500 hover:bg-indigo-500 text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-indigo-500/20 transition-all transform hover:scale-[1.02] active:scale-[0.98]">
                        Buy Credits
                    </button>
                    
                    <div className="mt-6 pt-6 border-t border-slate-700">
                        <p className="text-center text-slate-400 text-sm font-medium mb-2">Best Suited For</p>
                        <p className="text-center text-[#fae0ff] text-sm">
                            {details.bestSuitedFor}
                        </p>
                    </div>
                </div>
            </div>

            {/* Right Column: Detailed Info */}
            <div className="lg:col-span-2 space-y-8">
                {/* Target Audience */}
                <div className="bg-slate-800/50 rounded-3xl p-8 border border-slate-700">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-500">
                            <Users className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold text-white">Who this package is for</h3>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                        {details.targetAudience.map((item, idx) => (
                            <div key={idx} className="flex items-start gap-3">
                                <CheckCircle className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                                <span className="text-slate-300">{item}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Typical Usage */}
                <div className="bg-slate-800/50 rounded-3xl p-8 border border-slate-700">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-500">
                            <Activity className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold text-white">Typical monthly usage <span className="text-sm font-normal text-slate-500 ml-2">(indicative)</span></h3>
                    </div>
                    <ul className="space-y-4">
                        {details.typicalUsage.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-3">
                                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0" />
                                <span className="text-slate-300">{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Typical Outputs */}
                <div className="bg-slate-800/50 rounded-3xl p-8 border border-slate-700">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-500">
                            <FileText className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold text-white">Typical outputs</h3>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                        {details.typicalOutputs.map((item, idx) => (
                            <div key={idx} className="bg-slate-900/50 rounded-xl p-4 border border-slate-700/50">
                                <span className="text-slate-300 font-medium">{item}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Important Note & CTA */}
                <div className="bg-fuchsia-900/20 rounded-3xl p-8 border border-indigo-500/20">
                    <div className="mb-6">
                        <h4 className="text-lg font-bold text-white mb-2">Important Note</h4>
                        <p className="text-slate-400 text-sm leading-relaxed">
                            Usage varies depending on the complexity of trading analysis. All estimates are indicative and intended to help users select an appropriate starting package.
                        </p>
                    </div>
                    <div className="pt-6 border-t border-indigo-500/20">
                        <p className="text-[#fae0ff] font-medium text-lg text-center">
                            Start with the package that matches your workload. <br/>
                            <span className="text-indigo-500">Upgrade or add credits at any time as your usage grows.</span>
                        </p>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

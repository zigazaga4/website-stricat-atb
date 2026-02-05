import React from 'react';
import { Metadata } from 'next';
import Footer from '@/components/Footer';
import StructuredData from '@/components/StructuredData';
import { generateMetadata as genMeta, generateAdvantageSEO, generateWebPageSchema, generateServiceSchema } from '@/lib/seo';
import { notFound } from 'next/navigation';
import { advantages } from '@/data/advantages';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Zap, FileText } from 'lucide-react';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export function generateStaticParams() {
  return advantages.map((adv) => ({
    slug: adv.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const advantage = advantages.find((adv) => adv.slug === slug);
  if (!advantage) return {};
  const seo = generateAdvantageSEO(slug, advantage.headline, advantage.intro);
  return genMeta({
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    canonical: seo.canonical
  });
}

export default async function AdvantagePage({ params }: PageProps) {
  const { slug } = await params;
  const advantage = advantages.find((adv) => adv.slug === slug);

  if (!advantage) {
    notFound();
  }

  const webPageSchema = generateWebPageSchema(
    `${advantage.headline} | AllTradeBot Trading Advantages`,
    advantage.intro,
    `https://alltradebot.com/advantages/${slug}`,
    [
      { name: 'Home', url: 'https://alltradebot.com' },
      { name: 'Advantages', url: 'https://alltradebot.com' },
      { name: advantage.title, url: `https://alltradebot.com/advantages/${slug}` }
    ]
  );

  const serviceSchema = generateServiceSchema(
    advantage.title,
    advantage.intro
  );

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col text-white">
      <StructuredData data={webPageSchema} />
      <StructuredData data={serviceSchema} />
      <main className="flex-grow py-12 md:py-24 px-4 md:px-6">
        <div className="container mx-auto max-w-5xl">
          
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-3xl border border-slate-700 shadow-2xl overflow-hidden">
            {/* Header Section */}
            <div className="p-8 md:p-12 relative overflow-hidden border-b border-slate-700/50">
               {/* Background Glow */}
               <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
               
               <div className="relative z-10">
                  <div className="inline-block px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 text-sm font-medium mb-6">
                    Advantage
                  </div>
                  <h1 className="text-3xl md:text-5xl font-bold mb-6 text-white leading-tight">
                    {advantage.headline}
                  </h1>
                  <p className="text-xl text-slate-300 leading-relaxed max-w-3xl">
                    {advantage.intro}
                  </p>
               </div>
            </div>

            <div className="p-8 md:p-12 grid md:grid-cols-2 gap-12">
              {/* Left Column: Features & Workflow */}
              <div className="space-y-10">
                
                {/* What this covers */}
                <div>
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                    <CheckCircle2 className="w-6 h-6 text-indigo-500" />
                    What this covers
                  </h3>
                  <ul className="space-y-3">
                    {advantage.covers.map((item, index) => (
                      <li key={index} className="flex items-start gap-3 text-slate-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* How it works */}
                <div>
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                    <Zap className="w-6 h-6 text-yellow-500" />
                    How AllTradeBot works here
                  </h3>
                  <div className="bg-slate-900/50 rounded-xl p-6 border border-slate-700/50">
                    <p className="text-slate-300 leading-relaxed">
                      {advantage.howItWorks}
                    </p>
                  </div>
                </div>

              </div>

              {/* Right Column: Outputs & CTA */}
              <div className="space-y-10 flex flex-col justify-between">
                
                {/* Typical Outputs */}
                <div>
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                    <FileText className="w-6 h-6 text-green-500" />
                    Typical outputs
                  </h3>
                  <div className="grid gap-3">
                    {advantage.typicalOutputs.map((output, index) => (
                      <div key={index} className="bg-slate-700/30 px-4 py-3 rounded-lg border border-slate-600/30 text-slate-300 text-sm font-medium">
                        {output}
                      </div>
                    ))}
                  </div>
                </div>

                {/* CTA Section */}
                <div className="bg-gradient-to-br from-indigo-900/20 to-indigo-500/20 rounded-2xl p-8 border border-indigo-500/20 text-center">
                  <h4 className="text-lg font-bold text-white mb-4">Ready to upgrade your practice?</h4>
                  <Link 
                    href="/pricing/20" 
                    className="inline-flex items-center justify-center w-full bg-indigo-500 hover:bg-indigo-400 text-white font-bold py-4 px-8 rounded-xl transition-all shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 hover:-translate-y-0.5"
                  >
                    {advantage.ctaText}
                  </Link>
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

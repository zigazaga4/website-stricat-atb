'use client';

import React from 'react';
import { useParams, notFound } from 'next/navigation';
import Footer from '@/components/Footer';
import { featureDetails } from '@/data/features';
import { ChevronLeft, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import FeatureAnimations from '@/components/features/FeatureAnimations';
import { agentsData } from '@/data/agents';

export default function FeaturePage() {
  const params = useParams();
  const slug = params.slug as string;
  
  const feature = featureDetails[slug];

  if (!feature) {
    return notFound();
  }

  if (slug === 'market-specialist-agents') {
    const title = 'Market Specialist Agents';
    const content = 'Different markets require different strategies. Our Specialist Agents are fine-tuned for specific sectors—Crypto, Forex, Stocks, and Commodities. The Crypto Agent understands on-chain metrics and meme cycles, while the Forex Agent focuses on interest rate differentials and geopolitical flows. This domain-specific expertise ensures that your analysis is always context-aware and relevant to the asset you\'re trading.';
    const features = [
      'Sector-Specific Analysis',
      'Asset Correlation',
      'Market Regime Detection',
      'Specialized Data Feeds'
    ];

    return (
      <div className="min-h-screen flex flex-col bg-black/10 text-white">
        <main className="flex-grow pt-24 pb-20">
          <div className="container mx-auto px-6">
            <Link
              href="/"
              className="inline-flex items-center text-indigo-400 hover:text-indigo-300 font-medium mb-12 transition-colors"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Back to Home
            </Link>

            <div className="max-w-6xl mx-auto space-y-20">
              <div className="text-center space-y-8">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight drop-shadow-[0_0_26px_rgba(15,23,42,1)]">
                  {title}
                </h1>
                <p className="text-slate-300 text-lg md:text-xl leading-relaxed max-w-3xl mx-auto">
                  {content}
                </p>
                <div className="flex flex-wrap gap-4 justify-center">
                  {features.map((item, index) => (
                    <div key={index} className="inline-flex items-center px-4 py-2 rounded-full bg-slate-900/50 border border-slate-700 backdrop-blur-sm">
                      <span className="w-2 h-2 rounded-full bg-indigo-500 mr-3 animate-pulse"></span>
                      <span className="text-sm font-medium text-slate-200">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-16">
                {agentsData.map((agent) => (
                  <section key={agent.slug} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-8 md:p-10 shadow-[0_0_60px_rgba(15,23,42,0.4)]">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                      <div className="space-y-4">
                        <h2 className="text-3xl md:text-4xl font-bold text-white">{agent.title}</h2>
                        <p className="text-slate-300 text-lg">{agent.shortDescription}</p>
                      </div>
                      <Link
                        href={`/agents/${agent.slug}`}
                        className="inline-flex items-center gap-2 text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
                      >
                        View agent page
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>

                    <div className="mt-8 space-y-10">
                      <div className="prose prose-invert max-w-none text-slate-300">
                        {agent.fullDescription.split('\n\n').map((paragraph, idx) => (
                          <p key={idx} className="leading-relaxed">
                            {paragraph.trim()}
                          </p>
                        ))}
                      </div>

                      <div className="grid lg:grid-cols-3 gap-8">
                        <div className="space-y-4">
                          <h3 className="text-sm uppercase tracking-widest text-slate-400">Key Features</h3>
                          <ul className="space-y-2 text-slate-200">
                            {agent.features.map((featureItem, idx) => (
                              <li key={idx} className="flex items-start gap-3">
                                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-indigo-500" />
                                <span>{featureItem}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-4">
                          <h3 className="text-sm uppercase tracking-widest text-slate-400">Capabilities</h3>
                          <ul className="space-y-2 text-slate-200">
                            {agent.capabilities.map((capability, idx) => (
                              <li key={idx} className="flex items-start gap-3">
                                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-indigo-500" />
                                <span>{capability}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-4">
                          <h3 className="text-sm uppercase tracking-widest text-slate-400">Ideal For</h3>
                          <div className="flex flex-wrap gap-2">
                            {agent.useCases.map((useCase, idx) => (
                              <span key={idx} className="rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-3 py-1.5 text-sm text-indigo-300">
                                {useCase}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-slate-200">
                        <div className="text-sm uppercase tracking-widest text-slate-400 mb-3">Technical Architecture</div>
                        <p className="leading-relaxed">{agent.technicalDetails}</p>
                      </div>
                    </div>
                  </section>
                ))}
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-black/10 text-white">
      <main className="flex-grow pt-24 pb-20">
        <div className="container mx-auto px-6">
          <Link 
            href="/" 
            className="inline-flex items-center text-indigo-400 hover:text-indigo-300 font-medium mb-12 transition-colors"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Home
          </Link>

          <div className="max-w-7xl mx-auto space-y-16">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-8 leading-tight drop-shadow-[0_0_26px_rgba(15,23,42,1)]">
                {feature.title}
              </h1>

              <div className="prose prose-xl text-slate-300 mb-12 max-w-3xl mx-auto leading-relaxed">
                <p>
                  {feature.content}
                </p>
              </div>

              {slug === '130-financial-tools' ? (
                <div className="max-w-3xl mx-auto text-left">
                  <ul className="space-y-3">
                    {feature.features.map((item, index) => (
                      <li key={index} className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-slate-200 shadow-[0_0_30px_rgba(15,23,42,0.45)]">
                        <span className="mt-2 h-2.5 w-2.5 rounded-full bg-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.9)]" />
                        <span className="text-sm md:text-base leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="flex flex-wrap gap-4 justify-center">
                  {feature.features.map((item, index) => (
                    <div key={index} className="inline-flex items-center px-4 py-2 rounded-full bg-slate-900/50 border border-slate-700 backdrop-blur-sm">
                      <span className="w-2 h-2 rounded-full bg-indigo-500 mr-3 animate-pulse"></span>
                      <span className="text-sm font-medium text-slate-200">{item}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="w-full">
              <FeatureAnimations slug={slug} />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

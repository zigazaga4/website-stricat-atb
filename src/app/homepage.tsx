'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import MainHeader from '@/components/MainHeader';
import Footer from '@/components/Footer';
import SpaceScene from '@/components/BlackHole/SpaceScene';
import AgentsKeenCarousel from '@/components/AgentsKeenCarousel';
import AwardsCarousel from '@/components/AwardsCarousel';
import Globe from '@/components/Globe';
import AllTradeBotLogo from '@/components/AllTradeBotLogo';
import { advantages } from '@/data/advantages';

export default function HomePage() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY || 0);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const farLayerOffset = scrollY * 0.16;
  const midLayerOffset = scrollY * 0.09;
  const nearLayerOffset = scrollY * 0.04;

  return (
    <div className="min-h-screen flex flex-col text-white bg-slate-950 space-gradient">
      <MainHeader />

      <div className="relative flex-1 overflow-hidden">
        <SpaceScene />
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 -z-20">
            <Image
              src="/images/background-monitor-v3.png"
              alt="Space Background"
              fill
              className="object-cover object-center"
              priority
              quality={90}
            />
            {/* Optional overlay to ensure text contrast if the image is bright */}
            <div className="absolute inset-0 bg-slate-950/20" />
          </div>
          <div
            className="space-parallax-deep"
            style={{ transform: `translate3d(0, ${farLayerOffset * -1}px, 0)` }}
          />
          <div
            className="space-parallax-mid"
            style={{ transform: `translate3d(0, ${midLayerOffset * -1}px, 0)` }}
          />
          <div
            className="space-parallax-near"
            style={{ transform: `translate3d(0, ${nearLayerOffset * -1}px, 0)` }}
          />
        </div>

        <main className="relative z-10 pb-32 space-y-32">
          <section className="pt-32 md:pt-36 lg:pt-40">
            <div className="container mx-auto px-6 grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-14 lg:gap-20 items-center">
              <div className="space-y-8">
                <div className="inline-flex items-center gap-3 rounded-full border border-blue-500/50 bg-blue-900/40 px-4 py-1.5 backdrop-blur-xl shadow-[0_0_40px_rgba(37,99,235,0.85)] animate-pulse">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.9)]" />
                  <span className="text-xs uppercase tracking-[0.24em] text-slate-100">
                    Institutional-Grade AI
                  </span>
                </div>

                <div className="space-y-5">
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight tracking-tight drop-shadow-[0_0_40px_rgba(15,23,42,0.9)]">
                    Master the Markets with{' '}
                    <span className="text-blue-400 drop-shadow-[0_0_30px_rgba(56,189,248,0.9)]">
                      Institutional-Grade AI
                    </span>
                  </h1>
                  <p className="text-lg md:text-xl lg:text-2xl text-slate-200 max-w-2xl leading-relaxed">
                    Experience the next evolution in algorithmic trading. AllTradeBot delivers a powerful suite of autonomous agents working 24/7 to analyze, execute, and manage your portfolio with precision speed and zero emotional bias.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <Link href="/signup" className="btn-space-primary">
                    Start Trading Now
                  </Link>
                  <Link href="/try-it-free" className="btn-space-secondary">
                    Start Free Trial
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-4 max-w-lg pt-4">
                  <div className="rounded-2xl border border-blue-500/30 bg-slate-900/70 px-4 py-3 shadow-[0_0_40px_rgba(15,23,42,0.9)] space-card-floating">
                    <div className="text-xs uppercase tracking-[0.24em] text-slate-400 mb-1">
                      Market Analysis
                    </div>
                    <div className="text-sm text-slate-100">
                      Detailed analysis of current market conditions, identifying potential opportunities and risks for traders.
                    </div>
                  </div>
                  <div className="rounded-2xl border border-emerald-400/30 bg-slate-900/70 px-4 py-3 shadow-[0_0_40px_rgba(6,95,70,0.9)] space-card-floating">
                    <div className="text-xs uppercase tracking-[0.24em] text-slate-400 mb-1">
                      Global Market Access
                    </div>
                    <div className="text-sm text-slate-100">
                      AllTradeBot provides access to key financial markets worldwide.
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative flex items-center justify-center min-h-[400px]">
                {/* Orbital elements removed to reveal the black hole background */}
              </div>
            </div>
          </section>

          <section className="relative">
            <div className="container mx-auto px-6 space-y-12 lg:space-y-16">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h2 className="text-3xl md:text-4xl font-bold text-white drop-shadow-[0_0_26px_rgba(15,23,42,1)]">
                    Advantages of using AllTradeBot
                  </h2>
                  <p className="mt-3 text-slate-300 max-w-2xl">
                    Building algorithms, testing strategies, monitoring risk, and securing your trading environment in one institutional-grade AI platform.
                  </p>
                </div>
                <div className="text-sm text-slate-400 flex flex-wrap gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-slate-900/80 px-3 py-1 border border-slate-700/80">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    24/7 intelligent trading companion
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-slate-900/80 px-3 py-1 border border-slate-700/80">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                    Backtesting and risk monitoring in one orbit
                  </span>
                </div>
              </div>

              <div className="rounded-3xl border border-blue-500/40 bg-slate-900/80 shadow-[0_0_80px_rgba(37,99,235,0.7)] overflow-hidden backdrop-blur-2xl space-card-floating">
                <div className="px-2 sm:px-4 md:px-8 py-6 md:py-10">
                  <AwardsCarousel />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {advantages.map((advantage, index) => (
                  <Link
                    href={`/features/${advantage.slug}`}
                    key={index}
                    className="space-card space-card-floating"
                  >
                    <div className="h-40 flex items-center justify-center text-slate-100 bg-gradient-to-b from-slate-900/90 via-slate-900 to-slate-950">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <div className="flex items-center justify-center rounded-full bg-blue-500/10 border border-blue-400/40 w-20 h-20 shadow-[0_0_40px_rgba(56,189,248,0.9)]">
                          <advantage.icon className="w-10 h-10 text-blue-400" />
                        </div>
                        <span className="text-xs uppercase tracking-[0.24em] text-slate-400">
                          {advantage.headline}
                        </span>
                      </div>
                    </div>
                    <div className="p-6 flex flex-col gap-3">
                      <h3 className="text-xl font-semibold text-white">
                        {advantage.title}
                      </h3>
                      <p className="text-slate-300">
                        {advantage.description}
                      </p>
                      <span className="mt-2 inline-flex items-center gap-2 text-sm text-blue-300">
                        {advantage.ctaText}
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-500/20 text-[0.6rem]">
                          ↗
                        </span>
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          <section className="relative">
            <div className="container mx-auto px-6 grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] gap-14 lg:gap-20 items-center">
              <div className="space-y-6">
                <h2 className="text-3xl md:text-4xl font-bold text-white drop-shadow-[0_0_26px_rgba(15,23,42,1)]">
                  Trading Agents
                </h2>
                <p className="text-slate-300 max-w-xl">
                  Your 24/7 intelligent trading companion: from risk monitoring to execution and news sentiment, specialized agents collaborate to keep your strategies aligned with live market conditions.
                </p>
                <div className="rounded-3xl border border-slate-700/80 bg-slate-900/80 p-4 shadow-[0_0_60px_rgba(15,23,42,1)]">
                  <AgentsKeenCarousel
                    items={[
                      { title: 'Risk Agent', description: 'Real-time risk monitoring' },
                      { title: 'News Agent', description: 'Sentiment analysis' },
                      { title: 'Execution Agent', description: 'Smart order routing' },
                      { title: 'Strategy Agent', description: 'Pattern recognition' },
                      { title: 'Portfolio Agent', description: 'Asset allocation' },
                      { title: 'Compliance Agent', description: 'Regulatory checks' },
                    ]}
                  />
                </div>
              </div>

              <div className="relative">
                <div className="absolute -inset-10 bg-gradient-to-br from-blue-500/10 via-slate-900/40 to-emerald-400/10 blur-3xl" />
                <div className="relative rounded-3xl border border-slate-700/90 bg-slate-950/80 shadow-[0_0_80px_rgba(15,23,42,1)] overflow-hidden">
                  <div className="aspect-square w-full max-w-md mx-auto">
                    <Globe />
                  </div>
                  <div className="px-6 pb-6 space-y-1">
                    <h3 className="text-lg font-semibold text-white">
                      Global Market Access
                    </h3>
                    <p className="text-sm text-slate-300">
                      AllTradeBot provides access to key financial markets worldwide.
                    </p>
                    <p className="text-xs text-slate-500">
                      We are constantly expanding our market coverage to new exchanges.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="relative">
            <div className="container mx-auto px-6 space-y-10">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                  <h2 className="text-3xl md:text-4xl font-bold text-white">
                    Latest Market Insights
                  </h2>
                  <p className="mt-3 text-slate-300 max-w-2xl">
                    Detailed analysis of current market conditions, identifying potential opportunities and risks for traders.
                  </p>
                </div>
                <div className="text-sm text-slate-400">
                  Market Analysis
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {Array.from({ length: 12 }, (_, i) => i + 1).map((item) => (
                  <article
                    key={item}
                    className="space-card space-card-floating"
                  >
                    <div className="h-40 w-full bg-gradient-to-br from-slate-900 via-slate-900/80 to-blue-600/40 flex items-center justify-center text-slate-200 text-sm tracking-wide">
                      <span>
                        Chart Placeholder {item}
                      </span>
                    </div>
                    <div className="p-6">
                      <div className="text-sm text-blue-400 font-medium mb-2">
                        Market Analysis
                      </div>
                      <h3 className="text-lg font-semibold mb-3 text-white">
                        Market Trend Analysis #{item}
                      </h3>
                      <p className="text-slate-300 mb-4 text-sm">
                        Detailed analysis of current market conditions, identifying potential opportunities and risks for traders.
                      </p>
                      <a
                        href="#"
                        className="inline-flex items-center gap-1 text-blue-300 font-semibold text-sm hover:text-blue-200 transition-colors"
                      >
                        <span>Read more</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="relative">
            <div className="container mx-auto px-6 space-y-12">
              <div className="text-center space-y-4">
                <h2 className="text-3xl md:text-4xl font-bold text-white">
                  Global Market Access
                </h2>
                <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto">
                  AllTradeBot provides access to key financial markets worldwide.
                </p>
                <p className="text-sm text-slate-500 max-w-xl mx-auto">
                  We are constantly expanding our market coverage to new exchanges.
                </p>
              </div>

              <div className="rounded-3xl border border-slate-700/90 bg-slate-950/90 shadow-[0_0_80px_rgba(15,23,42,1)] overflow-hidden">
                <div className="w-full overflow-hidden">  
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

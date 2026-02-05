'use client';

import React from 'react';
import dynamic from 'next/dynamic';

// Dynamic imports for performance
const EconomicCalendarAnim = dynamic(() => import('./animations/EconomicCalendarAnim'));
const MultiAgentAnim = dynamic(() => import('./animations/MultiAgentAnim'));
const TechnicalIndicatorsAnim = dynamic(() => import('./animations/TechnicalIndicatorsAnim'));
const NewsSentimentAnim = dynamic(() => import('./animations/NewsSentimentAnim'));
const SentinelAnim = dynamic(() => import('./animations/SentinelAnim'));
const PortfolioAnim = dynamic(() => import('./animations/PortfolioAnim'));
const MultiAccountAnim = dynamic(() => import('./animations/MultiAccountAnim'));

interface FeatureAnimationsProps {
  slug: string;
}

export default function FeatureAnimations({ slug }: FeatureAnimationsProps) {
  // Don't render animation container for financial tools page or market specialist agents
  if (slug === '130-financial-tools' || slug === 'market-specialist-agents') {
    return null;
  }

  const renderAnimation = () => {
    switch (slug) {
      case 'economic-calendar':
        return <EconomicCalendarAnim />;
      case 'multi-agent-ai-analysis':
        return <MultiAgentAnim />;
      case 'technical-indicators-analysis':
        return <TechnicalIndicatorsAnim />;
      case 'news-sentiment-analysis':
        return <NewsSentimentAnim />;
      case 'sentinel-monitoring-system':
        return <SentinelAnim />;
      case 'portfolio-monitoring':
        return <PortfolioAnim />;
      case 'multiple-trading-accounts-connection':
        return <MultiAccountAnim />;
      default:
        return null;
    }
  };

  return (
    <div className="w-full mt-12 mb-8">
      <div className="relative w-full overflow-hidden rounded-2xl bg-slate-900/50 border border-slate-700/50 shadow-2xl">
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[length:32px_32px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-900/20 to-slate-900/80" />
        
        {/* Animation Container */}
        <div className="relative w-full h-[800px] flex items-center justify-center">
          {renderAnimation()}
        </div>
      </div>
    </div>
  );
}

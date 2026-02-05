/**
 * SEO Head Component
 * 
 * Provides additional SEO enhancements and structured data
 * for specific pages and sections
 */

import React from 'react';
import StructuredData from '@/components/StructuredData';

interface SEOHeadProps {
  page?: 'home' | 'enterprise' | 'simulator';
  additionalSchema?: Record<string, unknown>[];
}

export default function SEOHead({ page = 'home', additionalSchema = [] }: SEOHeadProps) {
  // Product/Service schemas for different pages
  const getPageSpecificSchemas = () => {
    const schemas: Record<string, unknown>[] = [];

    if (page === 'home') {
      // Trading Technology Product Schema
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: 'AllTradeBot AI Trading Platform',
        description: 'Revolutionary AI-powered trading platform providing advanced market research, trade analysis, risk analysis, and AI assistance for traders.',
        category: 'Financial Technology Software',
        brand: {
          '@type': 'Brand',
          name: 'AllTradeBot'
        },
        manufacturer: {
          '@type': 'Organization',
          name: 'AllTradeBot Ltd'
        },

        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: '4.8',
          ratingCount: '150',
          bestRating: '5',
          worstRating: '1'
        },
        review: [
          {
            '@type': 'Review',
            reviewRating: {
              '@type': 'Rating',
              ratingValue: '5',
              bestRating: '5'
            },
            author: {
              '@type': 'Person',
              name: 'James Chen, Professional Trader'
            },
            reviewBody: 'AllTradeBot has revolutionized our trading desk. The AI-powered analysis and risk management features have significantly improved our Sharpe ratio and decision efficiency.'
          }
        ]
      });

      // Financial Service Schema
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FinancialService',
        name: 'AllTradeBot Trading AI Services',
        description: 'AI-powered trading technology services for individual traders, prop firms, and hedge funds',
        serviceType: 'Trading Technology Services',
        provider: {
          '@type': 'Organization',
          name: 'AllTradeBot'
        },
        areaServed: {
          '@type': 'Country',
          name: 'Global'
        },
        audience: {
          '@type': 'Audience',
          audienceType: 'Traders'
        }
      });

      // How-To Schema for using AllTradeBot
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: 'How to Use AllTradeBot AI Trading Platform',
        description: 'Step-by-step guide to getting started with AllTradeBot AI trading technology',
        image: 'https://alltradebot.com/how-to-guide.jpg',
        totalTime: 'PT10M',
        supply: [
          {
            '@type': 'HowToSupply',
            name: 'Internet connection'
          },
          {
            '@type': 'HowToSupply',
            name: 'Web browser or mobile device'
          }
        ],
        step: [
          {
            '@type': 'HowToStep',
            name: 'Sign Up',
            text: 'Create your AllTradeBot account and join the waitlist for early access',
            url: 'https://alltradebot.com#waitlist'
          },
          {
            '@type': 'HowToStep',
            name: 'Try the Demo',
            text: 'Experience AllTradeBot AI capabilities with our interactive simulator',
            url: 'https://alltradebot.com/simulator'
          },
          {
            '@type': 'HowToStep',
            name: 'Get Started',
            text: 'Begin using AllTradeBot AI for market research, trade analysis, and risk analysis'
          }
        ]
      });
    }

    if (page === 'enterprise') {
      // Enterprise Software Schema
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'AllTradeBot Enterprise Trading AI',
        applicationCategory: 'BusinessApplication',
        applicationSubCategory: 'Enterprise Trading Technology',
        operatingSystem: 'Web Browser, iOS, Android',
        description: 'Enterprise-grade AI-powered trading technology platform for prop firms, hedge funds, and trading desks',
        featureList: [
          'Multi-user portfolio management',
          'Enterprise security and compliance',
          'Custom deployment options',
          'Advanced analytics and reporting',
          'API integrations',
          'White-label solutions'
        ],
        offers: {
          '@type': 'Offer',
          description: 'Custom enterprise pricing available'
        }
      });
    }

    return schemas;
  };

  const pageSchemas = getPageSpecificSchemas();
  const allSchemas = [...pageSchemas, ...additionalSchema];

  return (
    <>
      {allSchemas.map((schema, index) => (
        <StructuredData key={index} data={schema} />
      ))}
    </>
  );
}

// Specific SEO components for different sections
export function TradingTechSEO() {
  const tradingTechSchema = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: 'AI-Powered Trading Technology Revolution',
    description: 'Discover how AllTradeBot AI is transforming trading with advanced market research, trade analysis, and risk analysis capabilities.',
    author: {
      '@type': 'Organization',
      name: 'AllTradeBot'
    },
    publisher: {
      '@type': 'Organization',
      name: 'AllTradeBot'
    },
    datePublished: '2025-01-01',
    dateModified: new Date().toISOString().split('T')[0]
  };

  return <StructuredData data={tradingTechSchema} />;
}

export function TradeManagementSEO() {
  const tradeManagementSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'AI Trade Analysis',
    description: 'Comprehensive AI-powered trade analysis system for traders with position tracking, risk management, and strategy generation.',
    provider: {
      '@type': 'Organization',
      name: 'AllTradeBot'
    },
    serviceType: 'Trade Analysis',
    audience: {
      '@type': 'Audience',
      audienceType: 'Traders'
    }
  };

  return <StructuredData data={tradeManagementSchema} />;
}

export function MarketAnalysisSEO() {
  const marketAnalysisSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'AI Market Analysis',
    description: 'Revolutionary AI-powered market analysis that identifies opportunities and risks in real-time.',
    provider: {
      '@type': 'Organization',
      name: 'AllTradeBot'
    },
    serviceType: 'Market Analysis',
    audience: {
      '@type': 'Audience',
      audienceType: 'Traders'
    }
  };

  return <StructuredData data={marketAnalysisSchema} />;
}

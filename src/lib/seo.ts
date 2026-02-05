/**
 * SEO Configuration and Schema.org Utilities for AllTradeBot
 *
 * Comprehensive SEO implementation following Schema.org standards
 * for financial technology and AI-powered trading services
 */

import { Metadata } from 'next';

// Base configuration
export const SEO_CONFIG = {
  siteName: 'AllTradeBot',
  siteUrl: 'https://alltradebot.com',
  defaultTitle: 'AllTradeBot - Advanced Trading Intelligence for Modern Markets',
  defaultDescription: 'Experience the future of finance with AllTradeBot. Our network of 8 specialized AI agents monitors 38 global markets 24/7, processing millions of data points to deliver institutional-grade trading intelligence, real-time signals, and automated risk management directly to your dashboard.',
  defaultKeywords: [
    'AI trading analysis',
    'trading assistant',
    'market analysis',
    'crypto analysis AI',
    'stock market AI',
    'trading intelligence',
    'expert agents',
    'automated analysis',
    'financial analysis',
    'risk management',
    'technical analysis',
    'fundamental analysis',
    'algorithmic trading',
    'machine learning finance',
    'predictive market analytics',
    'automated portfolio management',
    'real-time trading signals',
    'forex trading bot',
    'crypto trading bot',
    'stock trading algorithms'
  ],
  author: 'AllTradeBot Team',
  publisher: 'AllTradeBot Inc.',
  language: 'en-US',
  region: 'US',
  industry: 'Financial Technology',
  businessType: 'Software as a Service (SaaS)',
};

// Schema.org structured data generators
export const generateOrganizationSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'AllTradeBot',
  legalName: 'AllTradeBot Technologies Inc.',
  url: 'https://alltradebot.com',
  logo: 'https://alltradebot.com/logo.png',
  description: 'AllTradeBot is a pioneering financial technology company democratizing access to institutional-grade trading intelligence. Our proprietary multi-agent AI architecture analyzes market structure, sentiment, and technicals in real-time to empower traders worldwide.',
  slogan: 'Intelligence That Pays.',
  foundingDate: '2025-01-15',
  knowsAbout: [
    'Artificial Intelligence',
    'Financial Markets',
    'Algorithmic Trading',
    'Machine Learning',
    'Risk Management'
  ],
  industry: 'Financial Technology',
  numberOfEmployees: '10-50',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '123 Tech Plaza, Suite 400',
    addressLocality: 'New York',
    addressRegion: 'NY',
    postalCode: '10001',
    addressCountry: 'US'
  },
  contactPoint: {
    '@type': 'ContactPoint',
    email: 'support@alltradebot.com',
    telephone: '+1-555-0123-456',
    contactType: 'customer service',
    availableLanguage: ['English', 'Spanish', 'French']
  },
  sameAs: [
    'https://twitter.com/alltradebot',
    'https://www.linkedin.com/company/alltradebot',
    'https://github.com/alltradebot',
    'https://www.facebook.com/alltradebot'
  ],
  serviceArea: {
    '@type': 'Country',
    name: 'Worldwide'
  }
});

export const generateSoftwareApplicationSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'AllTradeBot Platform',
  applicationCategory: 'FinanceApplication',
  applicationSubCategory: 'Trading Tool',
  operatingSystem: 'Web Browser',
  description: 'AI-powered trading platform with 8 specialized agents analyzing markets 24/7.',

  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '4.8',
    ratingCount: '150',
    bestRating: '5',
    worstRating: '1'
  },
  featureList: [
    'AI Market Analysis',
    '8 Expert Agents',
    'Risk Management',
    'Real-time Intelligence',
    'Multi-platform Support'
  ]
});

export const generateServiceSchema = (serviceName: string, description: string) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: serviceName,
  description: description,
  provider: {
    '@type': 'Organization',
    name: 'AllTradeBot'
  },
  serviceType: 'Financial Technology Service',
  audience: {
    '@type': 'Audience',
    audienceType: 'Traders and Investors'
  },
  availableChannel: {
    '@type': 'ServiceChannel',
    serviceUrl: 'https://alltradebot.com',
    serviceSmsNumber: '+1-555-0123'
  }
});

export const generateWebPageSchema = (
  title: string,
  description: string,
  url: string,
  breadcrumbs?: Array<{ name: string; url: string }>
) => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: title,
  description: description,
  url: url,
  inLanguage: 'en-US',
  isPartOf: {
    '@type': 'WebSite',
    name: 'AllTradeBot',
    url: 'https://alltradebot.com'
  },
  breadcrumb: breadcrumbs ? {
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url
    }))
  } : undefined
});

export const generateFAQSchema = (faqs: Array<{ question: string; answer: string }>) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(faq => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.answer
    }
  }))
});

// SEO metadata generators
export const generateMetadata = (config: {
  title?: string;
  description?: string;
  keywords?: string[];
  canonical?: string;
  ogImage?: string;
  noIndex?: boolean;
  structuredData?: Record<string, unknown>[];
}): Metadata => {
  const title = config.title || SEO_CONFIG.defaultTitle;
  const description = config.description || SEO_CONFIG.defaultDescription;
  const keywords = [...SEO_CONFIG.defaultKeywords, ...(config.keywords || [])];
  const canonical = config.canonical || SEO_CONFIG.siteUrl;

  return {
    title,
    description,
    keywords: keywords.join(', '),
    authors: [{ name: SEO_CONFIG.author }],
    publisher: SEO_CONFIG.publisher,
    robots: config.noIndex ? 'noindex, nofollow' : 'index, follow',
    alternates: {
      canonical
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: SEO_CONFIG.siteName,
      locale: 'en_US',
      type: 'website',
      images: [
        {
          url: config.ogImage || `${SEO_CONFIG.siteUrl}/og-image.png`,
          width: 1200,
          height: 630,
          alt: title
        }
      ]
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [config.ogImage || `${SEO_CONFIG.siteUrl}/og-image.png`],
      creator: '@alltradebot'
    },
    other: {
      'application-name': SEO_CONFIG.siteName,
      'apple-mobile-web-app-title': SEO_CONFIG.siteName,
      'msapplication-TileColor': '#1a73e8',
      'theme-color': '#1a73e8'
    }
  };
};

// Structured data utility function
export const generateStructuredDataScript = (data: Record<string, unknown>): string => {
  return JSON.stringify(data);
};

// Page-specific SEO configurations
export const PAGE_SEO = {
  home: {
    title: 'AllTradeBot - Advanced Trading Intelligence for Modern Markets',
    description: 'Maximize your trading potential with AllTradeBot. 8 specialized AI agents working 24/7 to analyze markets, manage risk, and execute strategies across 38 platforms.',
    keywords: ['AI trading platform', 'crypto trading bot', 'automated trading', 'market analysis AI'],
    canonical: 'https://alltradebot.com'
  },
  enterprise: {
    title: 'Enterprise Trading Solutions | AllTradeBot for Institutions',
    description: 'Scalable AI-powered trading infrastructure for hedge funds and prop firms. Custom deployment, advanced risk management, and institutional-grade execution tools.',
    keywords: ['enterprise trading AI', 'hedge fund technology', 'institutional trading bot', 'algo trading infrastructure'],
    canonical: 'https://alltradebot.com/enterprise-solutions'
  },
  simulator: {
    title: 'AllTradeBot Trading Simulator | Interactive Demo',
    description: 'Experience AllTradeBot\'s AI trading capabilities with our interactive demo. Test market analysis, strategy execution, and risk management in a risk-free environment.',
    keywords: ['trading simulator', 'AI trading demo', 'paper trading platform'],
    canonical: 'https://alltradebot.com/simulator'
  },
  privacy: {
    title: 'Privacy Policy - AllTradeBot Trading Platform',
    description: 'AllTradeBot Privacy Policy - Learn how we protect your trading data and API keys with our zero-knowledge architecture for traders.',
    keywords: ['privacy policy', 'data protection', 'API key security', 'trading confidentiality'],
    canonical: 'https://alltradebot.com/privacy-policy'
  },
  terms: {
    title: 'Terms and Conditions - AllTradeBot Trading Platform',
    description: 'AllTradeBot Terms and Conditions - Legal terms and conditions for using our AI-powered trading platform.',
    keywords: ['terms and conditions', 'trading terms', 'legal terms'],
    canonical: 'https://alltradebot.com/terms-and-conditions'
  },
  contact: {
    title: 'Contact Us - AllTradeBot | Get in Touch',
    description: 'Contact the AllTradeBot team for enquiries about our AI-powered trading platform. Speak with our experts about automated trading solutions.',
    keywords: ['contact AllTradeBot', 'trading support', 'platform enquiries'],
    canonical: 'https://alltradebot.com/contact-us'
  },
  about: {
    title: 'About AllTradeBot - Revolutionizing Financial Markets with AI',
    description: 'Founded by a team of veteran traders and AI researchers, AllTradeBot is on a mission to level the playing field. Learn about our multi-agent architecture, our commitment to transparency, and the future of autonomous trading.',
    keywords: ['about AllTradeBot', 'company mission', 'AI trading team', 'fintech startup story'],
    canonical: 'https://alltradebot.com/about-us'
  },
  blog: {
    title: 'AllTradeBot Insights | Market Analysis & Trading Education',
    description: 'Stay ahead of the curve with deep dives into market trends, algorithmic trading strategies, and AI developments. Expert analysis from the AllTradeBot research team.',
    keywords: ['trading blog', 'market insights', 'crypto news', 'algorithmic trading education'],
    canonical: 'https://alltradebot.com/blog'
  },
  careers: {
    title: 'Careers at AllTradeBot | Join the AI Revolution',
    description: 'We are looking for brilliant minds to help build the future of finance. Open positions in Machine Learning, Quantitative Analysis, and Full Stack Engineering.',
    keywords: ['fintech careers', 'AI jobs', 'developer jobs', 'quant researcher careers'],
    canonical: 'https://alltradebot.com/careers'
  },
  tryItFree: {
    title: 'Download AllTradeBot Free | AI Trading Assistant for Desktop & Mobile',
    description: 'Download AllTradeBot for Windows, Mac, Linux, iOS, and Android. Get started with the revolutionary trading platform today.',
    keywords: ['download trading bot', 'trading software', 'trading app download', 'AllTradeBot download'],
    canonical: 'https://alltradebot.com/try-it-free'
  },
  creditsPurchase: {
    title: 'Purchase Credits - AllTradeBot Trading Platform',
    description: 'Add credits to your AllTradeBot account. Pay-as-you-go trading AI usage with no subscriptions. Purchase credits for strategy execution and market analysis.',
    keywords: ['trading credits', 'pay-as-you-go trading', 'AllTradeBot pricing'],
    canonical: 'https://alltradebot.com/credits-purchase',
    noIndex: true
  }
};

// Dynamic page SEO generators
export const generateFeatureSEO = (slug: string, title: string, description: string) => ({
  title: `${title} | AllTradeBot Trading Features`,
  description: `${description} Discover how AllTradeBot transforms ${title.toLowerCase()} for traders with advanced automation and intelligence.`,
  keywords: [slug.replace(/-/g, ' '), 'trading feature', 'fintech', 'AI trading tools', title.toLowerCase()],
  canonical: `https://alltradebot.com/features/${slug}`
});

export const generateAdvantageSEO = (slug: string, headline: string, intro: string) => ({
  title: `${headline} | AllTradeBot Trading Advantages`,
  description: intro.length > 155 ? intro.substring(0, 152) + '...' : intro,
  keywords: [slug.replace(/-/g, ' '), 'trading benefits', 'algo trading advantages', 'market efficiency'],
  canonical: `https://alltradebot.com/advantages/${slug}`
});

export const generatePricingSEO = (price: string, title: string, description: string) => ({
  title: `${title} - $${price} | AllTradeBot Pricing`,
  description: `${description} Get ${price === '20' ? '2,000' : price === '50' ? '5,500' : '12,000'} AI credits for market analysis, strategy generation, and risk management. No subscription required.`,
  keywords: ['trading bot pricing', 'algo trading cost', 'pay-as-you-go trading', `$${price} trading software`, 'AllTradeBot credits'],
  canonical: `https://alltradebot.com/pricing/${price}`
});

export const generateDomainSEO = (slug: string, title: string, description: string) => ({
  title: `${title} Trading Solutions | AllTradeBot Technology`,
  description: `AI-powered trading tools for ${title.toLowerCase()}. ${description.substring(0, 100)}... Maximize returns with AllTradeBot.`,
  keywords: [title.toLowerCase(), `${title.toLowerCase()} AI`, 'market sector AI', slug.replace(/-/g, ' '), 'trading technology'],
  canonical: `https://alltradebot.com/solutions/domain/${slug}`
});

export const generateAudienceSEO = (slug: string, title: string, description: string) => ({
  title: `AllTradeBot for ${title} | AI Trading Solutions`,
  description: description.length > 155 ? description.substring(0, 152) + '...' : description,
  keywords: [`AI for ${title.toLowerCase()}`, 'trader AI', 'trading solutions', slug.replace(/-/g, ' ')],
  canonical: `https://alltradebot.com/solutions/audience/${slug}`
});

// Product schema for software
export const generateProductSchema = (name: string, description: string, price: string, credits: number) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: `AllTradeBot ${name}`,
  description,
  brand: {
    '@type': 'Brand',
    name: 'AllTradeBot'
  },
  offers: {
    '@type': 'Offer',
    price,
    priceCurrency: 'USD',
    availability: 'https://schema.org/InStock',
    priceValidUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    seller: {
      '@type': 'Organization',
      name: 'AllTradeBot Inc'
    }
  },
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '4.8',
    reviewCount: '150',
    bestRating: '5',
    worstRating: '1'
  }
});

// Contact page schema
export const generateContactPageSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'ContactPage',
  name: 'Contact AllTradeBot',
  description: 'Get in touch with the AllTradeBot team for trading AI solutions',
  url: 'https://alltradebot.com/contact-us',
  mainEntity: {
    '@type': 'Organization',
    name: 'AllTradeBot Inc',
    email: 'contact@alltradebot.com',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      email: 'support@alltradebot.com',
      availableLanguage: 'English'
    }
  }
});

// Download/Software schema
export const generateDownloadPageSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'AllTradeBot AI Trading Platform',
  applicationCategory: 'FinanceApplication',
  applicationSubCategory: 'Trading Technology',
  operatingSystem: 'Windows, macOS, Linux, iOS, Android',
  downloadUrl: 'https://alltradebot.com/try-it-free',
  softwareVersion: '1.0.0',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
    description: 'Free download with pay-as-you-go credits'
  },
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '4.8',
    ratingCount: '150',
    bestRating: '5',
    worstRating: '1'
  },
  featureList: [
    'AI-Powered Market Analysis',
    'Risk Management',
    'Strategy Execution',
    'Portfolio Management',
    'Real-time Alerts',
    'Multi-Platform Support'
  ]
});

// Trading service schema
export const generateTradingServiceSchema = (areaName: string, description: string, services: string[]) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  serviceType: `${areaName} Trading AI Services`,
  name: `AllTradeBot for ${areaName}`,
  description,
  provider: {
    '@type': 'Organization',
    name: 'AllTradeBot Inc'
  },
  areaServed: {
    '@type': 'Country',
    name: 'Worldwide'
  },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: `${areaName} AI Features`,
    itemListElement: services.map((service, index) => ({
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: service
      },
      position: index + 1
    }))
  }
});

export default SEO_CONFIG;

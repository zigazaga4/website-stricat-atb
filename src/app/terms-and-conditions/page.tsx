import React from 'react';
import { Metadata } from 'next';
import TermsOfUsePage from '@/components/TermsOfUsePage';
import Footer from '@/components/Footer';
import { generateMetadata, generateWebPageSchema, PAGE_SEO } from '@/lib/seo';
import StructuredData from '@/components/StructuredData';

export const metadata: Metadata = generateMetadata({
  title: 'Terms and Conditions - AllTradeBot Trading Platform',
  description: 'AllTradeBot Terms and Conditions - Legal terms and conditions for using our AI-powered trading platform designed for traders and investors.',
  keywords: ['terms and conditions', 'trading terms', 'legal terms', 'traders', 'AI trading platform'],
  canonical: 'https://alltradebot.com/terms-and-conditions'
});

export default function TermsAndConditionsRoute() {
  // Schema.org structured data for terms and conditions page
  const webPageSchema = generateWebPageSchema(
    'Terms and Conditions - AllTradeBot Trading Platform',
    'Comprehensive terms and conditions for using the AllTradeBot AI-powered trading platform.',
    'https://alltradebot.com/terms-and-conditions',
    [
      { name: 'Home', url: 'https://alltradebot.com' },
      { name: 'Terms and Conditions', url: 'https://alltradebot.com/terms-and-conditions' }
    ]
  );

  return (
    <div className="min-h-screen bg-black/10 text-white" itemScope itemType="https://schema.org/WebPage">
      <StructuredData data={webPageSchema} />
      <TermsOfUsePage />
      <Footer />
    </div>
  );
}

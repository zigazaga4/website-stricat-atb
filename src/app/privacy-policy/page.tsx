import React from 'react';
import { Metadata } from 'next';
import PrivacyPolicyPage from '@/components/PrivacyPolicyPage';
import Footer from '@/components/Footer';
import { generateMetadata, generateWebPageSchema, PAGE_SEO } from '@/lib/seo';
import StructuredData from '@/components/StructuredData';

export const metadata: Metadata = generateMetadata({
  title: 'Privacy Policy - AllTradeBot Trading AI Platform',
  description: 'AllTradeBot Privacy Policy - Learn how we protect your data and maintain strategy confidentiality with our zero-knowledge architecture for professional traders.',
  keywords: ['privacy policy', 'data protection', 'strategy confidentiality', 'trading secrecy', 'GDPR compliance'],
  canonical: 'https://alltradebot.com/privacy-policy'
});

export default function PrivacyPolicyRoute() {
  // Schema.org structured data for privacy policy page
  const webPageSchema = generateWebPageSchema(
    'Privacy Policy - AllTradeBot Trading AI Platform',
    'Comprehensive privacy policy detailing how AllTradeBot protects professional trader data and maintains strategy confidentiality.',
    'https://alltradebot.com/privacy-policy',
    [
      { name: 'Home', url: 'https://alltradebot.com' },
      { name: 'Privacy Policy', url: 'https://alltradebot.com/privacy-policy' }
    ]
  );

  return (
    <div className="min-h-screen bg-black/10 text-white" itemScope itemType="https://schema.org/WebPage">
      <StructuredData data={webPageSchema} />
      <PrivacyPolicyPage />
      <Footer />
    </div>
  );
}

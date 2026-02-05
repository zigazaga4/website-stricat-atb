import React from 'react';
import { Metadata } from 'next';
import SimulatorPage from '@/components/SimulatorPage';
import Footer from '@/components/Footer';
import { generateMetadata, generateWebPageSchema, generateServiceSchema, PAGE_SEO } from '@/lib/seo';
import StructuredData from '@/components/StructuredData';

export const metadata: Metadata = generateMetadata({
  title: PAGE_SEO.simulator.title,
  description: PAGE_SEO.simulator.description,
  keywords: PAGE_SEO.simulator.keywords,
  canonical: PAGE_SEO.simulator.canonical
});

export default function SimulatorRoute() {
  const webPageSchema = generateWebPageSchema(
    PAGE_SEO.simulator.title,
    PAGE_SEO.simulator.description,
    PAGE_SEO.simulator.canonical,
    [
      { name: 'Home', url: 'https://justhemis.com' },
      { name: 'AI Legal Assistant Demo', url: 'https://justhemis.com/simulator' }
    ]
  );

  const simulatorServiceSchema = generateServiceSchema(
    'AI Legal Assistant Demo',
    'AllTradeBot AI trading technology featuring market research, trend analysis, and AI-powered trading assistance capabilities.'
  );

  return (
    <div className="min-h-screen bg-white" itemScope itemType="https://schema.org/WebPage">
      <StructuredData data={webPageSchema} />
      <StructuredData data={simulatorServiceSchema} />
      <SimulatorPage />
      <Footer />
    </div>
  );
}

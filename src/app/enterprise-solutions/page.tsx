import React from 'react';
import { Metadata } from 'next';
import EnterpriseSolutionsPage from '@/components/EnterpriseSolutionsPage';
import Footer from '@/components/Footer';
import { generateMetadata, generateWebPageSchema, generateServiceSchema, PAGE_SEO } from '@/lib/seo';
import StructuredData from '@/components/StructuredData';

export const metadata: Metadata = generateMetadata({
  title: PAGE_SEO.enterprise.title,
  description: PAGE_SEO.enterprise.description,
  keywords: PAGE_SEO.enterprise.keywords,
  canonical: PAGE_SEO.enterprise.canonical
});

export default function EnterpriseRoute() {
  const webPageSchema = generateWebPageSchema(
    PAGE_SEO.enterprise.title,
    PAGE_SEO.enterprise.description,
    PAGE_SEO.enterprise.canonical,
    [
      { name: 'Home', url: 'https://justhemis.com' },
      { name: 'Enterprise Solutions', url: 'https://justhemis.com/enterprise-solutions' }
    ]
  );

  const enterpriseServiceSchema = generateServiceSchema(
    'Enterprise Legal AI Solutions',
    'Comprehensive AI-powered legal technology solutions for law firms, chambers, and legal departments with enterprise-grade security, compliance, and scalability.'
  );

  return (
    <div className="min-h-screen bg-transparent" itemScope itemType="https://schema.org/WebPage">
      <StructuredData data={webPageSchema} />
      <StructuredData data={enterpriseServiceSchema} />
      <EnterpriseSolutionsPage />
      <Footer />
    </div>
  );
}

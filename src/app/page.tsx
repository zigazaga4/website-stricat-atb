import React from 'react';
import { Metadata } from 'next';
import { generateMetadata, generateWebPageSchema, generateFAQSchema, PAGE_SEO } from '@/lib/seo';
import StructuredData from '@/components/StructuredData';
import HomePage from './homepage';

export const metadata: Metadata = generateMetadata({
  title: PAGE_SEO.home.title,
  description: PAGE_SEO.home.description,
  keywords: PAGE_SEO.home.keywords,
  canonical: PAGE_SEO.home.canonical
});

export default async function Home() {
  // Schema.org structured data for home page
  const webPageSchema = generateWebPageSchema(
    PAGE_SEO.home.title,
    PAGE_SEO.home.description,
    PAGE_SEO.home.canonical
  );

  const faqSchema = generateFAQSchema([
    {
      question: "What is AllTradeBot?",
      answer: "AllTradeBot is a revolutionary AI-powered trading decision-support platform that provides advanced market analysis, strategy building, and automated insights. It assists users with structured analysis and disciplined decision-making but does not execute trades or manage accounts."
    },
    {
      question: "How does AllTradeBot ensure security?",
      answer: "AllTradeBot uses institutional-grade encryption and secure API management to protect your strategies and funds."
    }
  ]);

  return (
    <>
      <StructuredData data={webPageSchema} />
      <StructuredData data={faqSchema} />
      <HomePage />
    </>
  );
}

import React from 'react';
import { Metadata } from 'next';
import TermsOfServicePage from '@/components/TermsOfServicePage';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Terms of Service - AllTradeBot',
  description: 'Terms of Service for using the AllTradeBot platform.',
};

export default function TermsOfServiceRoute() {
  return (
    <div className="min-h-screen bg-black/80 text-white">
      <TermsOfServicePage />
      <Footer />
    </div>
  );
}

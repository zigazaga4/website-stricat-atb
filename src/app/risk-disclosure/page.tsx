import React from 'react';
import { Metadata } from 'next';
import RiskDisclosurePage from '@/components/RiskDisclosurePage';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Risk Disclosure - AllTradeBot',
  description: 'Important risk disclosure information for AllTradeBot users.',
};

export default function RiskDisclosureRoute() {
  return (
    <div className="min-h-screen bg-black/10 text-white">
      <RiskDisclosurePage />
      <Footer />
    </div>
  );
}

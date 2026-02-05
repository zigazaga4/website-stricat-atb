import React from 'react';
import { Metadata } from 'next';
import CookiePolicyPage from '@/components/CookiePolicyPage';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Cookie Policy - AllTradeBot',
  description: 'Information about how AllTradeBot uses cookies.',
};

export default function CookiePolicyRoute() {
  return (
    <div className="min-h-screen bg-black/10 text-white">
      <CookiePolicyPage />
      <Footer />
    </div>
  );
}

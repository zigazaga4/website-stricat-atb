import React from 'react';
import { Metadata } from 'next';
import DataEncryptionPage from '@/components/DataEncryptionPage';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Data Encryption - AllTradeBot',
  description: 'Learn about our data encryption standards and security protocols.',
};

export default function DataEncryptionRoute() {
  return (
    <div className="min-h-screen bg-black/10 text-white">
      <DataEncryptionPage />
      <Footer />
    </div>
  );
}

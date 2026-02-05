'use client';

import { useEffect, useState } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';

interface CreditPackage {
  id: string;
  name: string;
  base_amount: number;
  total_amount: number;
  price: number;
  description: string;
  currency: string;
  currency_symbol: string;
}

export default function PricingSection() {
  const [packages, setPackages] = useState<CreditPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch('/api/credit-packages');

        if (!response.ok) {
          throw new Error('Failed to fetch pricing packages');
        }

        const data = await response.json();
        setPackages(data);
      } catch (err) {
        console.error('Error fetching packages:', err);
        setError('Unable to load pricing information. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, []);



  if (loading) {
    return (
      <section id="pricing" className="bg-gradient-to-br from-slate-50 to-indigo-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-indigo-600 mx-auto" />
            <p className="mt-4 text-gray-600">Loading pricing information...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="pricing" className="bg-gradient-to-br from-slate-50 to-indigo-600/5 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
            <p className="mt-4 text-red-600">{error}</p>
          </div>
        </div>
      </section>
    );
  }

  // Calculate bonus percentage for display
  const getBonusPercent = (pkg: CreditPackage): number => {
    if (pkg.base_amount === pkg.total_amount) return 0;
    return Math.round(((pkg.total_amount - pkg.base_amount) / pkg.base_amount) * 100);
  };

  return (
    <section id="pricing" className="bg-gradient-to-br from-gray-50 via-slate-50 to-gray-100 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Header */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Credit Packages
          </h2>
          <p className="text-sm text-gray-600">
            Pay-as-you-go • No subscriptions • No hidden fees
          </p>
        </div>

        {/* Compact Package Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mb-4">
          {packages.map((pkg) => {
            const bonusPercent = getBonusPercent(pkg);
            return (
              <div
                key={pkg.id}
                className="relative bg-white rounded-xl border border-gray-200 p-4 hover:border-indigo-500 hover:shadow-md transition-all duration-200 text-center"
              >
                {/* Bonus Badge */}
                {bonusPercent > 0 && (
                  <div className="absolute -top-2 -right-2 bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    +{bonusPercent}%
                  </div>
                )}

                {/* Package Name */}
                <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                  {pkg.name}
                </div>

                {/* Price */}
                <div className="text-2xl font-black text-gray-900">
                  {pkg.currency_symbol}{pkg.price.toFixed(0)}
                </div>
              </div>
            );
          })}
        </div>

        {/* Token Pricing - Compact inline */}
        <div className="text-center text-xs text-gray-500">
          <span className="font-medium">Token rates:</span>{' '}
          <span className="text-indigo-600">Input $1</span> •{' '}
          <span className="text-indigo-600">Output $3</span> •{' '}
          <span className="text-green-600">Cached $0.50</span>{' '}
          <span className="text-gray-400">(per 1M tokens)</span>
        </div>
      </div>
    </section>
  );
}


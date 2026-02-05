'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CreditCard, Star, Loader2, AlertCircle, CheckCircle } from 'lucide-react';

interface CreditPackage {
  id: string;
  name: string;
  base_amount: number;
  bonus_amount: number;
  total_amount: number;
  price: number;
  description: string;
  currency?: string;  // Currency code (USD or GBP)
  currency_symbol?: string;  // Currency symbol ($ or £)
}

interface UserCreditInfo {
  user_id: number;
  email: string;
  full_name: string;
  current_balance: number;
  packages: CreditPackage[];
}

function CreditsPurchaseContent() {
  const searchParams = useSearchParams();
  const [userInfo, setUserInfo] = useState<UserCreditInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [purchasingPackageId, setPurchasingPackageId] = useState<string | null>(null);

  // Get parameters from URL
  const userId = searchParams.get('user_id');
  const token = searchParams.get('token');
  const source = searchParams.get('source');

  useEffect(() => {
    console.log('🔥 CREDITS PAGE: Component mounted with params:', { userId, token: token ? 'present' : 'missing' });

    if (!userId || !token) {
      console.log('❌ CREDITS PAGE: Missing authentication parameters');
      setError('Missing authentication parameters. Please access this page from the Flutter app.');
      setLoading(false);
      return;
    }

    console.log('🔥 CREDITS PAGE: Calling fetchUserCreditInfo');
    fetchUserCreditInfo();
  }, [userId, token]);

  const fetchUserCreditInfo = async () => {
    try {
      console.log('🔥 CREDITS PAGE: Starting fetchUserCreditInfo', { userId, token: token ? 'present' : 'missing' });
      setLoading(true);
      setError(null);

      // Call our NextJS API route which proxies to the Python server
      console.log('🔥 CREDITS PAGE: Making API call to /api/user-credit-info');
      const response = await fetch(`/api/user-credit-info?user_id=${userId}&token=${token}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('🔥 CREDITS PAGE: API response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.log('🔥 CREDITS PAGE: API error response:', errorText);
        throw new Error(`API Error ${response.status}: ${errorText}`);
      }

      const data: UserCreditInfo = await response.json();
      console.log('🔥 CREDITS PAGE: Successfully got user info:', data);
      setUserInfo(data);
    } catch (err) {
      console.error('❌ CREDITS PAGE: Error fetching user credit info:', err);
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(`Failed to load credit information: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchasePackage = async (packageId: string) => {
    if (!token || !userInfo) return;

    try {
      setPurchasingPackageId(packageId);
      setError(null);

      // Create Stripe checkout session via our NextJS API route
      const response = await fetch('/api/create-checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          package_id: packageId,
          token: token,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to create checkout session: ${response.status}`);
      }

      const data = await response.json();
      
      // Redirect to Stripe checkout
      if (data.checkout_url) {
        window.location.href = data.checkout_url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (err) {
      console.error('Error creating checkout session:', err);
      setError('Failed to start checkout process. Please try again.');
    } finally {
      setPurchasingPackageId(null);
    }
  };

  const formatCurrency = (amount: number, currencyCode?: string, currencySymbol?: string) => {
    // If currency symbol is provided, use it directly for consistent display
    if (currencySymbol) {
      return `${currencySymbol}${amount.toFixed(2)}`;
    }

    // Otherwise use Intl.NumberFormat with the currency code
    const currency = currencyCode || 'GBP';
    const locale = currency === 'USD' ? 'en-US' : 'en-GB';

    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const getPackagePopularity = (packageId: string) => {
    if (packageId === 'premium') return 'MOST POPULAR';
    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-500/5 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-indigo-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading credit packages...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-500/5 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Error</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchUserCreditInfo}
            className="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-[#d055ef] transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!userInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-500/5 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No user information available.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-500/5">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Add Credits to Your Account
          </h1>
          <p className="text-gray-600 mb-4">
            Welcome back, {userInfo.full_name}
          </p>
          <div className="inline-flex items-center px-4 py-2 bg-white rounded-lg shadow-sm border border-indigo-500/20">
            <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
            <span className="text-sm text-gray-700">
              Current Balance: <span className="font-semibold text-green-600">
                {formatCurrency(userInfo.current_balance)}
              </span>
            </span>
          </div>
        </div>

        {/* Credit Packages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {userInfo.packages.map((pkg) => {
            const popularity = getPackagePopularity(pkg.id);
            const isPurchasing = purchasingPackageId === pkg.id;
            
            return (
              <div
                key={pkg.id}
                className={`relative bg-white rounded-xl shadow-lg p-6 transition-all duration-200 hover:shadow-xl ${
                  popularity ? 'ring-2 ring-indigo-500 scale-105' : 'hover:border-indigo-500 border border-transparent'
                }`}
              >
                {popularity && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-indigo-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                      {popularity}
                    </span>
                  </div>
                )}

                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {pkg.name}
                  </h3>
                  <div className="text-3xl font-bold text-indigo-500 mb-1">
                    {formatCurrency(pkg.price, pkg.currency, pkg.currency_symbol)}
                  </div>
                  <div className="text-sm text-gray-500 mb-2">
                    Base Credits: {pkg.base_amount.toFixed(2)}
                  </div>
                  {pkg.bonus_amount > 0 && (
                    <div className="text-sm text-green-600 font-semibold mb-2">
                      Bonus Credits: +{pkg.bonus_amount.toFixed(2)}
                    </div>
                  )}
                  <div className="text-lg font-semibold text-gray-900">
                    Total: {pkg.total_amount.toFixed(2)} credits
                  </div>
                </div>

                <p className="text-gray-600 text-sm mb-6 text-center">
                  {pkg.description}
                </p>

                <button
                  onClick={() => handlePurchasePackage(pkg.id)}
                  disabled={isPurchasing}
                  className={`w-full py-3 px-4 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center ${
                    isPurchasing
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : popularity
                      ? 'bg-indigo-500 text-white hover:bg-[#d055ef] shadow-lg'
                      : 'bg-gray-900 text-white hover:bg-gray-800 hover:shadow-indigo-500/20 hover:shadow-lg'
                  }`}
                >
                  {isPurchasing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4 mr-2" />
                      Buy Now
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-gray-500">
          <p>Secure payment processing powered by Stripe</p>
          <p className="mt-1">
            After purchase, credits will be automatically added to your account
          </p>
        </div>
      </div>
    </div>
  );
}

export default function CreditsPurchasePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-indigo-500/5 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-indigo-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading credit packages...</p>
        </div>
      </div>
    }>
      <CreditsPurchaseContent />
    </Suspense>
  );
}

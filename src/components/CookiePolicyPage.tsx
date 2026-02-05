'use client';

import React from 'react';
import { CookieIcon } from 'lucide-react';

export default function CookiePolicyPage() {
  return (
    <div className="text-white">
      {/* Hero Section */}
      <div className="bg-slate-900/30 backdrop-blur-sm border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <CookieIcon className="w-16 h-16 text-indigo-500" />
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Cookie Policy
            </h1>
            <p className="text-xl md:text-2xl text-slate-300 mb-4 max-w-4xl mx-auto">
              How we use cookies to improve your experience and protect your security
            </p>
            <p className="text-sm text-slate-400">Effective Date: January 2025</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-900/50 rounded-2xl shadow-2xl border border-slate-700 p-8 md:p-12 lg:p-16 backdrop-blur-md space-y-12">

            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                1. What Are Cookies?
              </h2>
              <p className="text-slate-300 mb-4">
                Cookies are small text files stored on your device (computer, smartphone, tablet) when you visit a website.
              </p>
              <p className="text-slate-300 mb-4">
                Cookies help websites function properly, improve user experience, provide security, remember preferences, and understand how visitors interact with the Platform.
              </p>
              <p className="text-slate-300 mb-3">Cookies may be:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300">
                <li><span className="text-white font-medium">Session cookies</span>, which expire when you close your browser</li>
                <li><span className="text-white font-medium">Persistent cookies</span>, which remain on your device until deleted or expired</li>
                <li><span className="text-white font-medium">First-party cookies</span>, set by AllTradeBot</li>
                <li><span className="text-white font-medium">Third-party cookies</span>, set by external service providers</li>
              </ul>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                2. Why We Use Cookies
              </h2>
              <p className="text-slate-300 mb-4">
                AllTradeBot uses cookies and similar technologies for the following purposes:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300">
                <li>to ensure the Platform works correctly</li>
                <li>to maintain security and prevent fraud</li>
                <li>to enable core features such as login sessions</li>
                <li>to remember user preferences</li>
                <li>to analyze traffic and improve performance</li>
                <li>to support compliance, diagnostics, and service reliability</li>
                <li>where applicable, to deliver marketing or communications (only with consent where required)</li>
              </ul>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                3. Types of Cookies We Use
              </h2>

              <h3 className="text-xl font-semibold text-white mb-4 mt-6">3.1 Strictly Necessary Cookies</h3>
              <p className="text-slate-300 mb-4">
                These cookies are essential for the Platform to function and cannot be switched off in our systems.
              </p>
              <p className="text-slate-300 mb-3">They are used for purposes such as:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>user authentication and account login</li>
                <li>session management</li>
                <li>security and fraud prevention</li>
                <li>load balancing and basic site functionality</li>
              </ul>
              <p className="text-slate-200 font-medium">
                Without these cookies, the Platform may not operate properly.
              </p>

              <h3 className="text-xl font-semibold text-white mb-4 mt-8">3.2 Functional Cookies</h3>
              <p className="text-slate-300 mb-4">
                These cookies allow the Platform to remember choices you make and provide enhanced features, such as:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300">
                <li>language preferences</li>
                <li>saved settings</li>
                <li>personalized interface options</li>
              </ul>

              <h3 className="text-xl font-semibold text-white mb-4 mt-8">3.3 Analytics and Performance Cookies</h3>
              <p className="text-slate-300 mb-4">
                These cookies help us understand how users interact with the Platform, including:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>pages visited</li>
                <li>time spent on the Platform</li>
                <li>traffic sources</li>
                <li>error reports and performance metrics</li>
              </ul>
              <p className="text-slate-300 mb-4">
                This information is used to improve user experience and system reliability.
              </p>
              <p className="text-slate-300 mb-4">
                Examples may include services such as Google Analytics or similar providers.
              </p>
              <p className="text-slate-400 italic">
                Analytics cookies are used only where legally permitted and, where required, only with your consent.
              </p>

              <h3 className="text-xl font-semibold text-white mb-4 mt-8">3.4 Marketing and Advertising Cookies (If Applicable)</h3>
              <p className="text-slate-300 mb-4">
                Marketing cookies may be used to:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>measure advertising effectiveness</li>
                <li>deliver relevant communications</li>
                <li>prevent repeated ads</li>
                <li>support outreach campaigns</li>
              </ul>
              <p className="text-slate-300 mb-4">
                AllTradeBot does not use marketing cookies without consent where required by law.
              </p>
              <p className="text-slate-400 italic">
                If marketing cookies are introduced in the future, this Policy will be updated accordingly.
              </p>

              <h3 className="text-xl font-semibold text-white mb-4 mt-8">3.5 Third-Party Cookies</h3>
              <p className="text-slate-300 mb-4">
                Some cookies may be placed by trusted third-party providers that support our Platform, such as:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>payment processors</li>
                <li>analytics services</li>
                <li>customer support tools</li>
                <li>hosting or infrastructure providers</li>
                <li>embedded content providers</li>
              </ul>
              <p className="text-slate-300">
                All third-party cookies are subject to the policies of those providers.
              </p>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                4. Cookie Consent (Worldwide Notice)
              </h2>
              <p className="text-slate-300 mb-4">
                Depending on your location, especially if you are in the European Union, United Kingdom, or other jurisdictions with cookie consent laws, we may request your consent before placing non-essential cookies (such as analytics or marketing cookies).
              </p>
              <p className="text-slate-300 mb-3">You may have the option to:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>accept all cookies</li>
                <li>reject non-essential cookies</li>
                <li>customize cookie preferences</li>
              </ul>
              <p className="text-slate-200 font-medium">
                Strictly necessary cookies do not require consent, as they are essential for operation.
              </p>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                5. How to Manage or Disable Cookies
              </h2>
              <p className="text-slate-300 mb-4">
                You can control cookies through:
              </p>

              <h3 className="text-xl font-semibold text-white mb-4">Browser Settings</h3>
              <p className="text-slate-300 mb-3">Most browsers allow you to:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>delete cookies</li>
                <li>block cookies</li>
                <li>receive alerts before cookies are stored</li>
              </ul>
              <p className="text-slate-400 italic mb-6">
                Please note that disabling cookies may affect Platform functionality.
              </p>

              <h3 className="text-xl font-semibold text-white mb-4">Cookie Preference Tools</h3>
              <p className="text-slate-300">
                Where available, you may adjust cookie settings through our cookie banner or preference center.
              </p>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                6. Data Collected Through Cookies
              </h2>
              <p className="text-slate-300 mb-4">
                Cookies may collect information such as:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>IP address (in limited form)</li>
                <li>device type and browser information</li>
                <li>usage patterns and interaction data</li>
                <li>session identifiers</li>
                <li>preferences and settings</li>
              </ul>
              <p className="text-slate-300">
                Personal data collected through cookies is processed in accordance with our <span className="text-white font-medium">Privacy Policy</span>.
              </p>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                7. International Users
              </h2>
              <p className="text-slate-300 mb-4">
                AllTradeBot operates from Estonia (European Union) but provides services worldwide.
              </p>
              <p className="text-slate-300 mb-4">
                Users are responsible for understanding and complying with cookie laws applicable in their jurisdiction.
              </p>
              <p className="text-slate-300">
                Where required, AllTradeBot will apply consent mechanisms consistent with EU ePrivacy and GDPR standards.
              </p>
            </section>

            {/* Section 8 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                8. Updates to This Cookie Policy
              </h2>
              <p className="text-slate-300 mb-4">
                We may update this Cookie Policy from time to time.
              </p>
              <p className="text-slate-300 mb-4">
                Any changes will become effective upon posting the updated version on the Platform.
              </p>
              <p className="text-slate-200 font-medium">
                Your continued use of the Platform constitutes acceptance of the updated Cookie Policy.
              </p>
            </section>

            {/* Section 9 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                9. Contact
              </h2>
              <p className="text-slate-300 mb-6">
                If you have questions about this Cookie Policy or our use of cookies, you may contact us at:
              </p>
              <div className="bg-slate-800/50 p-6 rounded-lg">
                <p className="text-slate-300 mb-2">
                  <span className="text-white font-medium">Email:</span> contact@alltradebot.com
                </p>
                <p className="text-slate-300">
                  <span className="text-white font-medium">Website:</span> https://alltradebot.com
                </p>
              </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}

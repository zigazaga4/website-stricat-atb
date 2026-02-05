'use client';

import React, { useState } from 'react';
import { ShieldCheck, Lock, FileText, Users } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function PrivacyPolicyPage() {
  const [content] = useState<string>(`
## 1. Introduction

At AllTradeBot ("we", "us", "our"), we respect your privacy and are committed to protecting your personal data and trading strategies. This Privacy Policy explains how we collect, use, and safeguard your information when you use our trading platform.

## 2. Data Collection & Retention

We believe in full transparency regarding the data we collect. To provide our comprehensive trading analysis and AI services, **we do retain specific user data**.

**Data We Store:**
*   **Trading Activity:** We maintain records of all trades executed through the platform to provide history, performance analysis, and statistics.
*   **AI Interactions:** We store your conversations with our AI agents to improve response quality, maintain context, and enhance the service.
*   **Usage Logs:** We keep detailed logs of user actions within the app.

**Storage & Security:**
*   Your data is stored in a **secure third-party database**.
*   We use industry-standard encryption (AES-256) to protect this data.
*   **We strictly DO NOT sell your data.** Your data is used solely for:
    *   App functionality and feature delivery.
    *   Statistical analysis to improve our tools.
    *   Personalized support and services.
*   We do not use your data for any other purpose.

## 3. Information We Collect

We collect:
*   **Account Information:** Email address, username, and encrypted password.
*   **Usage Data:** Performance metrics, error logs, and feature usage patterns to improve the Platform.
*   **Payment Information:** Processed securely by third-party payment providers (e.g., Stripe). We do not store full credit card details.

## 4. How We Use Your Information

We use your data to:
*   Provide and maintain the Platform.
*   Process transactions and manage your credits.
*   Send administrative notifications and security alerts.
*   Detect and prevent fraud or abuse.

## 5. Data Security

We implement industry-standard security measures, including:
*   AES-256 encryption for data at rest and in transit.
*   Regular security audits and penetration testing.
*   Strict access controls for our employees.

## 6. Your Rights

Depending on your jurisdiction, you may have the right to:
*   Access the personal data we hold about you.
*   Request correction or deletion of your data.
*   Object to processing of your data.
*   Data portability.

## 7. Contact Us

If you have any questions about this Privacy Policy, please contact our Data Protection Officer at privacy@alltradebot.com.
  `);

  const metadata = {
    version: '2.0.0',
    effective_date: '2025-01-01'
  };

  return (
    <div className="text-white">
      {/* Hero Section */}
      <div className="bg-slate-900/30 backdrop-blur-sm border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <ShieldCheck className="w-16 h-16 text-blue-400" />
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Privacy Policy
            </h1>
            <p className="text-xl md:text-2xl text-slate-300 mb-8 max-w-4xl mx-auto">
              Your privacy and data security are our highest priorities. Learn how we collect, store, and protect your trading data with industry-leading security standards.
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm text-blue-400">
              {metadata && (
                <>
                  <span className="bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">
                    Effective: {new Date(metadata.effective_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </span>
                  <span className="bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">Version: {metadata.version}</span>
                </>
              )}
              <span className="bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">GDPR & CCPA Compliant</span>
              <span className="bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">Financial Data Protected</span>
            </div>
          </div>
        </div>
      </div>

      {/* Key Principles Section */}
      <div className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Our Privacy Principles
            </h2>
            <p className="text-xl text-slate-400 max-w-3xl mx-auto">
              Built specifically for professional traders with the highest standards of confidentiality and data protection.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center p-6 bg-slate-900/50 backdrop-blur-sm rounded-xl border border-slate-700 hover:border-blue-500/50 transition-colors">
              <div className="bg-blue-500/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-500/20">
                <Lock className="w-8 h-8 text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Secure Data Storage</h3>
              <p className="text-slate-400">Your data is stored securely and never sold to third parties</p>
            </div>

            <div className="text-center p-6 bg-slate-900/50 backdrop-blur-sm rounded-xl border border-slate-700 hover:border-teal-500/50 transition-colors">
              <div className="bg-teal-500/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-teal-500/20">
                <ShieldCheck className="w-8 h-8 text-teal-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Strategy Protection</h3>
              <p className="text-slate-400">Designed to protect your proprietary trading edge and signals</p>
            </div>

            <div className="text-center p-6 bg-slate-900/50 backdrop-blur-sm rounded-xl border border-slate-700 hover:border-indigo-500/50 transition-colors">
              <div className="bg-indigo-500/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-indigo-500/20">
                <FileText className="w-8 h-8 text-indigo-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Global Compliance</h3>
              <p className="text-slate-400">Full compliance with international financial data regulations</p>
            </div>

            <div className="text-center p-6 bg-slate-900/50 backdrop-blur-sm rounded-xl border border-slate-700 hover:border-cyan-500/50 transition-colors">
              <div className="bg-cyan-500/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-cyan-500/20">
                <Users className="w-8 h-8 text-cyan-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Your Rights</h3>
              <p className="text-slate-400">Complete control over your personal data and privacy settings</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl shadow-xl border border-slate-700 p-8 md:p-12 lg:p-16">
            <div className="prose prose-lg max-w-none 
              prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-white
              prose-h1:text-5xl prose-h1:mb-8 prose-h1:border-b prose-h1:border-slate-700 prose-h1:pb-6
              prose-h2:text-3xl prose-h2:mt-16 prose-h2:mb-6 prose-h2:text-blue-400 prose-h2:border-l-4 prose-h2:border-blue-500 prose-h2:pl-4 prose-h2:bg-slate-800/50 prose-h2:py-3 prose-h2:rounded-r-lg
              prose-h3:text-2xl prose-h3:mt-10 prose-h3:mb-4 prose-h3:text-slate-200
              prose-h4:text-xl prose-h4:mt-8 prose-h4:mb-3 prose-h4:text-slate-300
              prose-p:text-slate-300 prose-p:leading-relaxed prose-p:mb-4
              prose-a:text-blue-400 prose-a:font-medium prose-a:no-underline hover:prose-a:text-blue-300 hover:prose-a:underline prose-a:transition-colors
              prose-strong:text-white prose-strong:font-bold prose-strong:bg-yellow-500/10 prose-strong:px-1 prose-strong:rounded
              prose-em:text-slate-400 prose-em:italic
              prose-ul:my-4 prose-ul:space-y-2 prose-ul:list-disc prose-ul:pl-6
              prose-ol:my-4 prose-ol:space-y-2 prose-ol:list-decimal prose-ol:pl-6
              prose-li:text-slate-300 prose-li:leading-relaxed
              prose-li:marker:text-blue-400
              prose-blockquote:border-l-4 prose-blockquote:border-blue-500 prose-blockquote:bg-slate-800/50 prose-blockquote:pl-6 prose-blockquote:pr-4 prose-blockquote:py-4 prose-blockquote:italic prose-blockquote:text-slate-300 prose-blockquote:rounded-r-lg prose-blockquote:my-6 prose-blockquote:shadow-sm
              prose-code:bg-slate-800/50 prose-code:text-blue-400 prose-code:px-2 prose-code:py-1 prose-code:rounded prose-code:text-sm prose-code:font-mono prose-code:font-semibold prose-code:border prose-code:border-slate-700
              prose-pre:bg-slate-950 prose-pre:text-slate-200 prose-pre:p-6 prose-pre:rounded-xl prose-pre:shadow-lg prose-pre:overflow-x-auto prose-pre:my-6
              prose-table:border-collapse prose-table:w-full prose-table:my-8 prose-table:shadow-md prose-table:rounded-lg prose-table:overflow-hidden
              prose-thead:bg-gradient-to-r prose-thead:from-slate-800 prose-thead:to-slate-900
              prose-th:border prose-th:border-slate-700 prose-th:bg-slate-800 prose-th:text-white prose-th:font-bold prose-th:p-4 prose-th:text-left
              prose-td:border prose-td:border-slate-700 prose-td:p-4 prose-td:text-slate-300 prose-td:bg-slate-800/30
              prose-tr:even:bg-slate-800/50
              prose-hr:border-slate-700 prose-hr:my-12
            ">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

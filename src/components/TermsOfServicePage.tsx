'use client';

import React, { useState } from 'react';
import { DocumentTextIcon, ScaleIcon, ShieldCheckIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function TermsOfServicePage() {
  const [content] = useState<string>(`
## 1. Introduction

Welcome to AllTradeBot ("Platform"), an AI-powered trading intelligence tool. By accessing or using our Platform, you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, please do not use the Platform.

## 2. Professional Use Only

AllTradeBot is designed for use by professional traders, financial institutions, and qualified investors. By using the Platform, you represent and warrant that you have sufficient knowledge and experience in financial markets to evaluate the risks and merits of using AI-assisted trading tools.

## 3. No Financial Advice

The Platform provides market analysis, data visualization, and automated analysis tools based on user-defined parameters. **AllTradeBot does not provide financial, investment, legal, or tax advice.** All decisions made using the Platform are your sole responsibility.

## 4. Risk Disclosure

Trading in financial markets (cryptocurrency, stocks, forex, derivatives) involves a high degree of risk and can result in the loss of your entire capital. You acknowledge that:
*   Algorithmic trading systems may malfunction or behave unexpectedly.
*   Market conditions can change rapidly, affecting the performance of automated strategies.
*   Past performance is not indicative of future results.

## 5. User Responsibilities

You are responsible for:
*   maintaining the security of your account credentials and API keys.
*   ensuring your trading activities comply with all applicable laws and regulations in your jurisdiction.
*   monitoring your automated strategies and risk parameters.

## 6. Intellectual Property

All content, software, and technology on the Platform are the property of AllTradeBot or its licensors and are protected by intellectual property laws. You are granted a limited, non-exclusive, non-transferable license to use the Platform for your internal business or personal trading purposes.

## 7. Limitation of Liability

To the maximum extent permitted by law, AllTradeBot shall not be liable for any direct, indirect, incidental, special, consequential, or exemplary damages, including but not limited to damages for loss of profits, goodwill, use, data, or other intangible losses resulting from the use of or inability to use the Platform.

## 8. Modifications

We reserve the right to modify these Terms at any time. We will provide notice of significant changes. Your continued use of the Platform after such changes constitutes your acceptance of the new Terms.

## 9. Governing Law

These Terms shall be governed by and construed in accordance with the laws of the State of New York, without regard to its conflict of law provisions.
  `);
  
  const metadata = {
    version: '2.1.0',
    effective_date: '2025-01-01'
  };

  return (
    <div className="bg-slate-800 text-white">
      {/* Hero Section */}
      <div className="bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <DocumentTextIcon className="w-16 h-16 text-indigo-500" />
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Terms of Service
            </h1>
            <p className="text-xl md:text-2xl text-slate-300 mb-8 max-w-4xl mx-auto">
              Legal terms and conditions for using our AI-powered trading platform.
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm text-indigo-400">
              {metadata && (
                <>
                  <span className="bg-slate-700/50 px-3 py-1 rounded-full border border-slate-600">
                    Effective: {new Date(metadata.effective_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </span>
                  <span className="bg-slate-700/50 px-3 py-1 rounded-full border border-slate-600">Version: {metadata.version}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="py-20 bg-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-900/70 rounded-2xl shadow-2xl border border-slate-700 p-8 md:p-12 lg:p-16">
            <div className="prose prose-lg max-w-none 
              prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-white
              prose-h1:text-5xl prose-h1:mb-8 prose-h1:border-b prose-h1:border-slate-700 prose-h1:pb-6
              prose-h2:text-3xl prose-h2:mt-16 prose-h2:mb-6 prose-h2:text-[#e066ff] prose-h2:border-l-4 prose-h2:border-[#e066ff] prose-h2:pl-4 prose-h2:bg-slate-800/50 prose-h2:py-3 prose-h2:rounded-r-lg
              prose-h3:text-2xl prose-h3:mt-10 prose-h3:mb-4 prose-h3:text-slate-200
              prose-p:text-slate-300 prose-p:leading-relaxed prose-p:mb-4
              prose-a:text-[#e066ff] prose-a:font-medium prose-a:no-underline hover:prose-a:text-[#f099ff] hover:prose-a:underline prose-a:transition-colors
              prose-strong:text-white prose-strong:font-bold prose-strong:bg-yellow-500/10 prose-strong:px-1 prose-strong:rounded
              prose-ul:my-4 prose-ul:space-y-2 prose-ul:list-disc prose-ul:pl-6
              prose-li:text-slate-300 prose-li:leading-relaxed
              prose-li:marker:text-[#e066ff]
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

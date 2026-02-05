'use client';

import React from 'react';
import { DocumentTextIcon } from '@heroicons/react/24/outline';

export default function TermsOfUsePage() {
  return (
    <div className="text-white">
      {/* Hero Section */}
      <div className="bg-slate-900/30 backdrop-blur-sm border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <DocumentTextIcon className="w-16 h-16 text-indigo-500" />
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Terms and Conditions
            </h1>
            <p className="text-xl md:text-2xl text-slate-300 mb-4 max-w-4xl mx-auto">
              Legal agreement governing your access to and use of AllTradeBot
            </p>
            <p className="text-sm text-slate-400">Effective Date: January 2025</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-900/50 rounded-2xl shadow-2xl border border-slate-700 p-8 md:p-12 lg:p-16 backdrop-blur-md space-y-12">

            {/* Introduction */}
            <div className="text-slate-300 leading-relaxed border-b border-slate-700 pb-8">
              <p className="mb-4">
                These Terms and Conditions constitute a legally binding agreement between you and AllTradeBot governing your access to and use of the website located at https://alltradebot.com, including any associated applications, AI agents, dashboards, APIs, and services (collectively, the "Services").
              </p>

              <h3 className="text-xl font-semibold text-white mt-6 mb-4">Acceptance of Terms by Use of the Platform</h3>
              <p className="mb-4">
                By accessing, browsing, registering for, downloading, or using the Platform in any manner, you acknowledge and agree that such access and use constitutes your full and legally binding acceptance of these Terms.
              </p>
              <p className="mb-4">
                Your use of the Platform shall be deemed equivalent to an electronic signature and a valid agreement under applicable contract and electronic commerce laws worldwide.
              </p>
              <p className="text-slate-200 font-medium mb-4">
                If you do not agree to these Terms in their entirety, you are not permitted to access or use the Platform, and you must immediately discontinue use.
              </p>
              <p className="text-slate-300">
                Continued access to or use of the Platform confirms your ongoing agreement to be bound by these Terms.
              </p>
            </div>

            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                1. Definitions
              </h2>
              <p className="text-slate-300 mb-3">For purposes of these Terms:</p>
              <ul className="space-y-3 text-slate-300">
                <li><span className="text-white font-medium">Platform</span> means the AllTradeBot website, application, AI agents, tools, dashboards, APIs, and related services.</li>
                <li><span className="text-white font-medium">User</span> means any individual or entity accessing or using the Platform.</li>
                <li><span className="text-white font-medium">Services</span> means market analytics, AI-generated trade ideas, alerts, backtesting, research tools, strategy support, broker connectivity features (if available), and related functionality.</li>
                <li><span className="text-white font-medium">Content</span> means all text, data, charts, signals, outputs, AI responses, trade ideas, trading scenarios, and information provided through the Platform.</li>
                <li><span className="text-white font-medium">AI Agents</span> means software systems utilizing artificial intelligence or machine learning models to generate analytical outputs and conversational trade ideas.</li>
                <li><span className="text-white font-medium">Execution / Algo Execution</span> means any future automated or semi-automated trade execution functionality, currently designated as "Coming Soon."</li>
                <li><span className="text-white font-medium">Broker Integrations</span> means any connectivity, APIs, or technical integrations with third-party brokers, exchanges, execution venues, or liquidity providers.</li>
                <li><span className="text-white font-medium">Third-Party Broker</span> means any external brokerage, exchange, or execution venue not operated or controlled by AllTradeBot.</li>
              </ul>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                2. Eligibility
              </h2>
              <p className="text-slate-300 mb-3">You represent and warrant that:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>you are at least eighteen (18) years old;</li>
                <li>you have full legal capacity to enter into this agreement;</li>
                <li>you are not prohibited from using the Platform under applicable laws;</li>
                <li>you will comply with all laws and regulations applicable in your jurisdiction.</li>
              </ul>
              <p className="text-slate-300">
                We reserve the right to deny, restrict, or terminate access at our sole discretion.
              </p>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                3. Worldwide Availability and Local Compliance
              </h2>
              <p className="text-slate-300 mb-4">
                The Platform is intended to be accessible worldwide. However, access to or use of the Services may not be lawful in certain jurisdictions.
              </p>
              <p className="text-slate-300 mb-4">
                Users are solely responsible for ensuring that their access to and use of the Platform complies with all applicable local laws, regulations, and restrictions, including those relating to financial markets, trading, and digital services.
              </p>
              <p className="text-slate-300 mb-4">
                AllTradeBot does not represent that the Platform is appropriate, permitted, or available for use in every jurisdiction.
              </p>
              <p className="text-slate-200 font-medium">
                Where use of the Platform is prohibited by law, you must not access or use the Services.
              </p>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                4. Nature of the Platform
              </h2>
              <p className="text-slate-300 mb-4">
                AllTradeBot is a software-based analytical, educational, and decision-support platform designed to assist users in understanding financial markets.
              </p>
              <p className="text-slate-300 mb-3">The Platform:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>is not a broker, dealer, exchange, or financial intermediary;</li>
                <li>does not provide regulated investment services;</li>
                <li>does not manage or hold client funds or assets;</li>
                <li>does not guarantee accuracy, profitability, or performance of any trade idea, strategy, or output.</li>
              </ul>
              <p className="text-slate-200 font-medium">
                All trading decisions remain solely your responsibility.
              </p>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                5. AI Conversational Trade Ideas and Trading Style Suggestions
              </h2>
              <p className="text-slate-300 mb-3">The Platform utilizes AI-powered conversational agents to generate:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>market analysis and research outputs;</li>
                <li>trade direction ideas (e.g., long or short);</li>
                <li>suggested trading styles (e.g., day trading, swing trading, position trading);</li>
                <li>strategy-based scenarios, educational explanations, and analytical commentary.</li>
              </ul>
              <p className="text-slate-300 mb-3">You expressly acknowledge and agree that:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300">
                <li>AI outputs are generated algorithmically and probabilistically;</li>
                <li>AI-generated trade ideas may be inaccurate, incomplete, delayed, or misleading;</li>
                <li>AI Agents do not account for your personal financial situation, objectives, or risk tolerance;</li>
                <li>AI interaction does not constitute personalized investment advice;</li>
                <li>no advisor-client, fiduciary, brokerage, or agency relationship is created.</li>
              </ul>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                6. User Approval Requirement and Decision Responsibility
              </h2>
              <p className="text-slate-300 mb-3">AllTradeBot is designed such that:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>any trade idea presented by AI Agents must be reviewed by the User;</li>
                <li>the User may explicitly approve or reject any suggested trade;</li>
                <li>no trade action is taken without the User's confirmation.</li>
              </ul>
              <p className="text-slate-300 mb-3">You acknowledge and agree that:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>you maintain full control over all trading decisions;</li>
                <li>you are solely responsible for approving, rejecting, or executing trades;</li>
                <li>you assume all risks associated with any User-approved trade.</li>
              </ul>
              <p className="text-slate-300">
                AllTradeBot is not responsible for outcomes resulting from User decisions.
              </p>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                7. Human-in-the-Loop Oversight Requirement
              </h2>
              <p className="text-slate-300 mb-4">
                AllTradeBot is designed as a human-in-the-loop decision-support platform.
              </p>
              <p className="text-slate-300 mb-4">
                This means that any market analysis, trade idea, trading scenario, directional recommendation (including long or short perspectives), or trading style suggestion generated through the Platform's AI Agents is provided solely for informational purposes and must always be reviewed, evaluated, and confirmed by the User before any trading action is taken.
              </p>
              <p className="text-slate-200 font-medium mb-4">
                The User remains the final decision-maker at all times. No trade is executed, transmitted, or acted upon automatically without explicit human approval.
              </p>
              <p className="text-slate-300 mb-3">The Platform is not intended to operate as a fully autonomous trading system, and Users acknowledge that they retain full responsibility for:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>approving or rejecting any suggested trade;</li>
                <li>determining position sizing, leverage, and risk parameters;</li>
                <li>selecting execution venues, brokers, or third-party services;</li>
                <li>monitoring, managing, and closing all trading positions;</li>
                <li>ensuring compliance with applicable laws and regulations.</li>
              </ul>
              <p className="text-slate-400 italic">
                Any future execution-related functionality, if introduced, will remain subject to this human-in-the-loop requirement and will only operate with explicit User authorization and confirmation.
              </p>
            </section>

            {/* Section 8 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                8. Execution Module — Coming Soon
              </h2>
              <p className="text-slate-300 mb-4">
                The Platform may introduce an optional execution feature in the future (Algo Execution), currently designated as "Coming Soon."
              </p>
              <p className="text-slate-300 mb-3">At this time:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>automated execution functionality is not active;</li>
                <li>AllTradeBot does not place orders;</li>
                <li>AllTradeBot does not transmit orders to brokers or exchanges;</li>
                <li>AllTradeBot does not execute transactions on behalf of Users;</li>
                <li>all trading activity must be performed manually by the User through third-party brokerage services.</li>
              </ul>
              <p className="text-slate-300 mb-3">If execution functionality becomes available in the future, it will be subject to:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>explicit opt-in activation by the User;</li>
                <li>individual User approval of each trade prior to execution;</li>
                <li>additional safeguards, disclosures, technical controls, and separate execution-related terms.</li>
              </ul>
              <p className="text-slate-400 italic">
                AllTradeBot makes no guarantee regarding the timeline, availability, regulatory status, or implementation of any future execution services.
              </p>
            </section>

            {/* Section 9 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                9. Broker Integration Disclaimer
              </h2>
              <p className="text-slate-300 mb-4">
                AllTradeBot may support, now or in the future, integrations with third-party brokers, exchanges, APIs, or execution venues (Broker Integrations).
              </p>
              <p className="text-slate-300 mb-3">Users expressly acknowledge and agree that:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-6">
                <li>AllTradeBot is not a broker, dealer, exchange, or execution venue;</li>
                <li>AllTradeBot does not control, operate, manage, or guarantee the services of any Third-Party Broker;</li>
                <li>any broker integration is provided solely as a technical convenience and does not constitute endorsement, partnership, recommendation, or solicitation.</li>
              </ul>

              <h3 className="text-xl font-semibold text-white mb-4">Broker Integration (Read-Only Access)</h3>
              <p className="text-slate-300 mb-4">
                AllTradeBot may allow Users to connect third-party brokerage accounts solely for read-only informational purposes, such as viewing portfolio data, balances, positions, and market-related account analytics.
              </p>
              <p className="text-slate-300 mb-3">Users expressly acknowledge and agree that:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-6">
                <li>AllTradeBot does not have trading authority over any User brokerage account;</li>
                <li>AllTradeBot does not place, transmit, route, or execute orders;</li>
                <li>Broker Integrations are strictly limited to data access, monitoring, and analytical functionality;</li>
                <li>Any execution or order placement functionality remains unavailable and is designated as "Coming Soon."</li>
              </ul>

              <h3 className="text-xl font-semibold text-white mb-4">No Responsibility for Broker Actions</h3>
              <p className="text-slate-300 mb-3">AllTradeBot shall not be responsible or liable for:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-6">
                <li>execution quality, pricing, routing, or order handling;</li>
                <li>rejected, delayed, canceled, or partially filled orders;</li>
                <li>slippage, spreads, liquidity shortages, or market gaps;</li>
                <li>broker outages, downtime, insolvency, or API failures;</li>
                <li>broker account restrictions, margin calls, forced liquidations, or position closures;</li>
                <li>commissions, financing costs, swap fees, or broker-imposed charges;</li>
                <li>errors or losses arising from broker systems, third-party infrastructure, or connectivity issues.</li>
              </ul>

              <h3 className="text-xl font-semibold text-white mb-4">User Responsibility</h3>
              <p className="text-slate-300 mb-3">The User remains solely responsible for:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-6">
                <li>selecting and maintaining a brokerage relationship;</li>
                <li>reviewing and accepting broker-specific terms and disclosures;</li>
                <li>ensuring compliance with broker requirements and local regulations;</li>
                <li>monitoring all executed trades, positions, balances, and account activity.</li>
              </ul>

              <h3 className="text-xl font-semibold text-white mb-4">API and Authorization Risk</h3>
              <p className="text-slate-300 mb-3">If broker connectivity becomes available, the User acknowledges that:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>execution will occur only with explicit User authorization;</li>
                <li>broker APIs may involve cybersecurity, latency, and technical risks;</li>
                <li>AllTradeBot does not guarantee secure or uninterrupted connectivity with any broker.</li>
              </ul>
              <p className="text-slate-200 font-medium">
                All use of Broker Integrations is at the User's sole risk.
              </p>
            </section>

            {/* Section 10 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                10. Risk Disclosure
              </h2>
              <p className="text-red-400 font-medium mb-4">
                Trading and investing in financial markets involves substantial risk and may result in partial or total loss of capital.
              </p>
              <p className="text-slate-300 mb-3">You acknowledge that:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>trading is speculative and not suitable for all individuals;</li>
                <li>market conditions can change rapidly and unpredictably;</li>
                <li>leverage and margin can magnify both gains and losses;</li>
                <li>past performance is not indicative of future results;</li>
                <li>backtesting, simulations, or AI-generated projections do not guarantee outcomes;</li>
                <li>AI-generated outputs do not guarantee profitability or risk avoidance.</li>
              </ul>
              <p className="text-slate-300 mb-4">
                You should never trade with funds you cannot afford to lose and should seek independent professional advice where appropriate.
              </p>
              <p className="text-slate-200 font-medium">
                AllTradeBot bears no responsibility for trading outcomes.
              </p>
            </section>

            {/* Section 11 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                11. No Guarantee of Profit or Performance
              </h2>
              <p className="text-slate-300 mb-3">AllTradeBot does not guarantee:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>profits or returns of any kind;</li>
                <li>the success of any trade idea, strategy, or analytical output;</li>
                <li>the accuracy, completeness, or timeliness of forecasts or signals;</li>
                <li>uninterrupted availability of the Services.</li>
              </ul>
              <p className="text-slate-300">
                Markets are inherently unpredictable, and actual outcomes may differ materially from any analysis provided through the Platform.
              </p>
            </section>

            {/* Section 12 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                12. No Regulatory Authorization
              </h2>
              <p className="text-slate-300 mb-3">AllTradeBot is not licensed, registered, or authorized as:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>an investment advisor;</li>
                <li>a broker-dealer;</li>
                <li>a portfolio manager;</li>
                <li>a regulated financial services provider.</li>
              </ul>
              <p className="text-slate-300 mb-4">
                No regulatory authority has approved, endorsed, reviewed, or supervised the Platform or its Content.
              </p>
              <p className="text-slate-300">
                Nothing on the Platform constitutes regulated investment services.
              </p>
            </section>

            {/* Section 13 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                13. Technology, Systems, and Data Risk
              </h2>
              <p className="text-slate-300 mb-4">
                The Platform relies on technology, software infrastructure, AI models, internet connectivity, and third-party data providers.
              </p>
              <p className="text-slate-300 mb-3">You acknowledge that the Platform may be subject to:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>outages, downtime, or service interruptions;</li>
                <li>latency, execution delays, or system failures;</li>
                <li>software bugs, errors, or unintended behavior;</li>
                <li>incomplete, delayed, or inaccurate market data;</li>
                <li>cybersecurity incidents, hacking, or unauthorized access;</li>
                <li>limitations or failures of third-party services.</li>
              </ul>
              <p className="text-slate-300">
                AllTradeBot does not guarantee that the Platform will operate uninterrupted, error-free, or securely at all times, and AllTradeBot shall not be liable for losses arising from technological or systems-related failures.
              </p>
            </section>

            {/* Section 14 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                14. User Accounts, Security, and Access
              </h2>
              <p className="text-slate-300 mb-4">
                Where registration or account creation is required, you agree to provide accurate, current, and complete information.
              </p>
              <p className="text-slate-300 mb-3">You are solely responsible for:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>maintaining the confidentiality of your login credentials;</li>
                <li>restricting access to your account and devices;</li>
                <li>all activity conducted under your account, whether authorized by you or not.</li>
              </ul>
              <p className="text-slate-300 mb-4">
                You agree to notify AllTradeBot immediately of any suspected unauthorized access, security breach, or misuse of your account.
              </p>
              <p className="text-slate-300 mb-3">AllTradeBot reserves the right to suspend, restrict, or terminate accounts at its sole discretion, including where we reasonably believe that:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>account activity violates these Terms;</li>
                <li>fraudulent, abusive, or unlawful conduct has occurred;</li>
                <li>the security or integrity of the Platform is at risk.</li>
              </ul>
              <p className="text-slate-300">
                AllTradeBot shall not be liable for losses arising from unauthorized account access resulting from your failure to safeguard credentials.
              </p>
            </section>

            {/* Section 15 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                15. Acceptable Use and Prohibited Conduct
              </h2>
              <p className="text-slate-300 mb-4">
                You agree to use the Platform only for lawful purposes and in compliance with these Terms.
              </p>
              <p className="text-slate-300 mb-3">You may not, directly or indirectly:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>use the Platform for any unlawful, fraudulent, or deceptive purpose;</li>
                <li>attempt to gain unauthorized access to the Platform, servers, APIs, or systems;</li>
                <li>reverse engineer, decompile, disassemble, or otherwise attempt to extract source code;</li>
                <li>copy, scrape, reproduce, distribute, or commercially exploit Platform Content without authorization;</li>
                <li>interfere with or disrupt the integrity, performance, or security of the Platform;</li>
                <li>introduce malware, automated attacks, or harmful code;</li>
                <li>use the Platform for market manipulation, abusive trading practices, or regulatory violations.</li>
              </ul>
              <p className="text-red-400 font-medium">
                Violation of this section may result in immediate suspension or termination, and may subject you to civil or criminal liability.
              </p>
            </section>

            {/* Section 16 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                16. Sanctions and Restricted Jurisdictions
              </h2>
              <p className="text-slate-300 mb-4">
                The Platform may not be used by individuals or entities that are subject to international sanctions or located in jurisdictions subject to embargoes or comprehensive restrictions.
              </p>
              <p className="text-slate-300 mb-3">You represent and warrant that:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>you are not located in a sanctioned or restricted jurisdiction;</li>
                <li>you are not listed on any restricted parties list maintained by the United Nations, European Union, United States, or other applicable authorities;</li>
                <li>you do not access the Platform for the purpose of evading sanctions or violating applicable restrictions.</li>
              </ul>
              <p className="text-slate-300">
                AllTradeBot reserves the right to restrict or terminate access where sanctions compliance concerns arise.
              </p>
            </section>

            {/* Section 17 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                17. Export Control Compliance
              </h2>
              <p className="text-slate-300 mb-4">
                The Platform and its underlying technology may be subject to export control laws and regulations.
              </p>
              <p className="text-slate-300 mb-3">You agree that you will not:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>export, re-export, transmit, or otherwise make available the Platform in violation of applicable export restrictions;</li>
                <li>use the Platform for prohibited military, surveillance, or governmental end uses where restricted by law.</li>
              </ul>
              <p className="text-slate-300">
                Compliance with export control laws is solely your responsibility.
              </p>
            </section>

            {/* Section 18 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                18. Intellectual Property Rights
              </h2>
              <p className="text-slate-300 mb-4">
                All rights, title, and interest in and to the Platform, including all software, AI systems, algorithms, models, databases, design elements, trademarks, branding, Content, and proprietary materials, are owned exclusively by AllTradeBot or its licensors.
              </p>
              <p className="text-slate-200 font-medium mb-4">
                Nothing in these Terms grants you any ownership rights.
              </p>
              <p className="text-slate-300 mb-4">
                You are granted only a limited, non-exclusive, non-transferable, revocable license to access and use the Platform solely for your personal or internal purposes, subject to these Terms.
              </p>
              <p className="text-slate-300 mb-4">
                You may not reproduce, distribute, modify, create derivative works from, publicly display, commercially exploit, or otherwise use any part of the Platform or Content without prior written consent.
              </p>
              <p className="text-slate-300">
                Unauthorized use may result in legal action and termination of access.
              </p>
            </section>

            {/* Section 19 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                19. Disclaimer of Warranties
              </h2>
              <p className="text-slate-200 font-medium mb-4">
                The Platform, Services, AI outputs, Content, and all related functionality are provided strictly on an "AS IS" and "AS AVAILABLE" basis.
              </p>
              <p className="text-slate-300 mb-3">To the maximum extent permitted by law, AllTradeBot expressly disclaims all warranties of any kind, whether express, implied, statutory, or otherwise, including but not limited to:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>warranties of merchantability;</li>
                <li>fitness for a particular purpose;</li>
                <li>non-infringement;</li>
                <li>accuracy, completeness, or reliability of Content;</li>
                <li>uninterrupted or error-free operation;</li>
                <li>absence of bugs, defects, malware, or security vulnerabilities.</li>
              </ul>
              <p className="text-slate-300 mb-3">AllTradeBot does not warrant that:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>AI-generated outputs will be correct or suitable for trading decisions;</li>
                <li>market data will be timely or accurate;</li>
                <li>the Platform will meet your expectations or requirements;</li>
                <li>any identified errors will be corrected.</li>
              </ul>
              <p className="text-slate-200 font-medium">
                Your use of the Platform is entirely at your own risk.
              </p>
            </section>

            {/* Section 20 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                20. Limitation of Liability
              </h2>
              <p className="text-slate-300 mb-4">
                To the maximum extent permitted by applicable law, you acknowledge and agree that AllTradeBot shall not be liable for any losses, damages, or harm arising out of or related to your access to or use of the Platform.
              </p>
              <p className="text-slate-300 mb-3">In particular, AllTradeBot shall not be liable for:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>any trading losses, loss of capital, or loss of investment opportunity;</li>
                <li>reliance on AI-generated trade ideas, analytics, forecasts, or scenarios;</li>
                <li>market volatility, slippage, liquidity events, or unexpected price movements;</li>
                <li>broker failures, rejected orders, margin calls, forced liquidations, or third-party execution issues;</li>
                <li>technical failures, outages, latency, bugs, data feed interruptions, or cybersecurity incidents;</li>
                <li>indirect, incidental, special, consequential, punitive, or exemplary damages;</li>
                <li>loss of profits, revenue, business, goodwill, or data.</li>
              </ul>
              <p className="text-slate-200 font-medium mb-4">
                You expressly agree that all use of the Platform is at your sole risk.
              </p>
              <p className="text-slate-300 mb-4">
                To the extent that liability cannot be excluded under applicable law, AllTradeBot's total aggregate liability shall be limited to the amount paid by the User (if any) to AllTradeBot for access to the Services during the twelve (12) months immediately preceding the event giving rise to the claim.
              </p>
              <p className="text-slate-400 italic">
                Some jurisdictions do not allow the exclusion or limitation of certain damages, so certain limitations may not apply to you to the extent prohibited by law.
              </p>
            </section>

            {/* Section 21 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                21. Modifications to Terms
              </h2>
              <p className="text-slate-300 mb-4">
                AllTradeBot reserves the right, at its sole discretion, to modify, update, amend, or replace these Terms at any time.
              </p>
              <p className="text-slate-300 mb-4">
                Any revisions will become effective immediately upon being posted on the Platform, unless otherwise stated.
              </p>
              <p className="text-slate-300 mb-4">
                It is your responsibility to review these Terms periodically to remain informed of any changes.
              </p>
              <p className="text-slate-200 font-medium mb-4">
                Your continued access to or use of the Platform after any modification constitutes your automatic, ongoing, and legally binding acceptance of the revised Terms.
              </p>
              <p className="text-slate-300">
                If you do not agree to any updated Terms, you must immediately stop using the Platform.
              </p>
            </section>

            {/* Section 22 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                22. Suspension and Termination
              </h2>
              <p className="text-slate-300 mb-3">AllTradeBot may, at any time and without prior notice, suspend, restrict, or terminate your access to the Platform if we determine, in our sole discretion, that:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>you have violated these Terms;</li>
                <li>you have engaged in unlawful, abusive, fraudulent, or harmful conduct;</li>
                <li>your use creates risk for AllTradeBot, other Users, or third parties;</li>
                <li>continued operation is required to comply with legal or regulatory obligations.</li>
              </ul>
              <p className="text-slate-300 mb-4">
                Termination may occur without liability, and AllTradeBot shall not be responsible for any losses resulting from suspension or termination of access.
              </p>
              <p className="text-slate-200 font-medium">
                Upon termination, your right to use the Platform ceases immediately.
              </p>
            </section>

            {/* Section 23 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                23. Privacy
              </h2>
              <p className="text-slate-300 mb-4">
                AllTradeBot processes personal data in accordance with its Privacy Policy, which forms an integral part of these Terms.
              </p>
              <p className="text-slate-300">
                By using the Platform, you acknowledge that you have reviewed and understood the Privacy Policy and consent to the collection, use, and processing of data as described therein.
              </p>
            </section>

            {/* Section 24 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                24. Language
              </h2>
              <p className="text-slate-300 mb-4">
                These Terms may be translated into other languages for convenience.
              </p>
              <p className="text-slate-300">
                In the event of any conflict, inconsistency, or discrepancy between translations, the English version shall prevail and control.
              </p>
            </section>

            {/* Section 25 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                25. Entire Agreement, Severability, and Waiver
              </h2>
              <p className="text-slate-300 mb-4">
                These Terms, together with the Privacy Policy and any referenced disclosures, constitute the entire agreement between you and AllTradeBot regarding your access to and use of the Platform, superseding any prior agreements or understandings.
              </p>
              <p className="text-slate-300 mb-4">
                If any provision of these Terms is found to be invalid, unlawful, or unenforceable, the remaining provisions shall remain in full force and effect.
              </p>
              <p className="text-slate-300">
                Failure by AllTradeBot to enforce any right or provision shall not constitute a waiver of such right or provision. Any waiver must be in writing and signed by an authorized representative of AllTradeBot.
              </p>
            </section>

            {/* Section 26 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                26. Governing Law (Estonia)
              </h2>
              <p className="text-slate-300 mb-4">
                These Terms shall be governed by and construed in accordance with the laws of the Republic of Estonia, without regard to conflict of law principles.
              </p>
              <p className="text-slate-300 mb-4">
                If you access or use the Platform from outside Estonia, you remain solely responsible for compliance with any applicable local laws, rules, and regulations.
              </p>
              <p className="text-slate-300">
                Nothing in these Terms shall be interpreted as granting you rights or protections beyond those mandatorily required under the laws of your jurisdiction.
              </p>
            </section>

            {/* Section 27 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                27. Dispute Resolution and Jurisdiction
              </h2>
              <p className="text-slate-300 mb-4">
                In the event of any dispute, claim, or controversy arising out of or relating to these Terms or your use of the Platform, the parties agree to first attempt to resolve the matter amicably through good-faith negotiations.
              </p>
              <p className="text-slate-300 mb-4">
                If the dispute cannot be resolved informally within a reasonable period, the dispute shall be submitted to the exclusive jurisdiction of the competent courts of Estonia.
              </p>
              <p className="text-slate-300">
                Nothing in this section limits any rights you may have under mandatory consumer protection laws in your country of residence, where such rights cannot be waived by contract.
              </p>
            </section>

            {/* Section 28 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                28. Consumer Rights Notice (EU/EEA Users)
              </h2>
              <p className="text-slate-300 mb-4">
                If you are a consumer located in the European Union or European Economic Area, you may benefit from mandatory consumer protection laws that cannot be waived or limited by contract.
              </p>
              <p className="text-slate-300">
                In such cases, certain provisions of these Terms, including limitations of liability or jurisdiction clauses, shall apply only to the extent permitted by applicable law.
              </p>
            </section>

            {/* Section 29 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                29. Indemnification
              </h2>
              <p className="text-slate-300 mb-4">
                You agree to indemnify, defend, and hold harmless AllTradeBot, its affiliates, directors, officers, employees, contractors, agents, licensors, and representatives from and against any and all claims, liabilities, damages, losses, costs, and expenses (including reasonable attorneys' fees) arising out of or related to:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>your access to, use of, or misuse of the Platform;</li>
                <li>any trades, investment decisions, or actions you take based on Platform Content or AI outputs;</li>
                <li>your violation of these Terms;</li>
                <li>your violation of any applicable law, regulation, or rule;</li>
                <li>your infringement of any third-party rights;</li>
                <li>any dispute between you and any broker, exchange, or third party.</li>
              </ul>
              <p className="text-slate-200 font-medium">
                This indemnification obligation shall survive termination of these Terms.
              </p>
            </section>

            {/* Section 30 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                30. Force Majeure
              </h2>
              <p className="text-slate-300 mb-4">
                AllTradeBot shall not be liable for any failure or delay in performance resulting from causes beyond its reasonable control, including but not limited to:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300">
                <li>acts of God, natural disasters, earthquakes, floods, or fires;</li>
                <li>war, terrorism, civil unrest, riots, or armed conflict;</li>
                <li>labor disputes, strikes, or shortages of personnel;</li>
                <li>governmental actions, regulatory changes, or court orders;</li>
                <li>internet outages, telecommunications failures, or infrastructure disruptions;</li>
                <li>failures of third-party hosting, cloud providers, brokers, or data vendors;</li>
                <li>cybersecurity incidents, hacking, denial-of-service attacks, or malicious interference.</li>
              </ul>
            </section>

            {/* Section 31 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                31. Notices and Electronic Communications
              </h2>
              <p className="text-slate-300 mb-4">
                You agree that AllTradeBot may provide notices, disclosures, updates, and communications to you electronically, including through:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>the Platform interface;</li>
                <li>email notifications;</li>
                <li>account dashboards;</li>
                <li>posting updated Terms or policies on the website.</li>
              </ul>
              <p className="text-slate-200 font-medium">
                Electronic communications shall be deemed legally effective upon transmission or posting.
              </p>
            </section>

            {/* Section 32 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                32. Assignment
              </h2>
              <p className="text-slate-300 mb-4">
                You may not assign, transfer, or delegate any of your rights or obligations under these Terms without the prior written consent of AllTradeBot.
              </p>
              <p className="text-slate-300">
                AllTradeBot may freely assign these Terms, in whole or in part, in connection with a merger, acquisition, corporate restructuring, sale of assets, or other business transaction.
              </p>
            </section>

            {/* Section 33 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                33. Survival
              </h2>
              <p className="text-slate-300 mb-4">
                The provisions of these Terms which by their nature should survive termination shall survive, including but not limited to:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300">
                <li>Risk Disclosure</li>
                <li>Broker Integration Disclaimer</li>
                <li>Intellectual Property Rights</li>
                <li>Disclaimer of Warranties</li>
                <li>Limitation of Liability</li>
                <li>Indemnification</li>
                <li>Governing Law and Jurisdiction</li>
                <li>Dispute Resolution</li>
              </ul>
            </section>

            {/* Section 34 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                34. No Waiver
              </h2>
              <p className="text-slate-300 mb-4">
                Failure by AllTradeBot to enforce any provision of these Terms shall not constitute a waiver of that provision or any other provision.
              </p>
              <p className="text-slate-300">
                Any waiver must be in writing and signed by an authorized representative of AllTradeBot.
              </p>
            </section>

            {/* Section 35 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                35. Entire Agreement (Final Confirmation)
              </h2>
              <p className="text-slate-300 mb-4">
                These Terms, together with the Privacy Policy and any referenced disclosures, constitute the entire agreement between you and AllTradeBot regarding the use of the Platform.
              </p>
              <p className="text-slate-300">
                They supersede all prior agreements, understandings, negotiations, or communications, whether written or oral, relating to the subject matter herein.
              </p>
            </section>

            {/* Section 36 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                36. Company Legal Information (Estonia)
              </h2>
              <p className="text-slate-300 mb-4">
                The Platform is operated by a company incorporated in the Republic of Estonia.
              </p>
              <p className="text-slate-300 mb-4">
                For legal, regulatory, and contractual purposes, the Services are provided by:
              </p>
              <div className="bg-slate-800/50 p-6 rounded-lg mb-6">
                <p className="text-white font-semibold text-lg mb-2">AllTradeBot OÜ</p>
                <p className="text-slate-300 mb-1">(Company registered in Estonia)</p>
                <p className="text-slate-300 mb-1">Registry Code: [Insert Registry Number]</p>
                <p className="text-slate-300 mb-1">Registered Office Address: [Insert Official Address, Estonia]</p>
                <p className="text-slate-300 mb-1">Email: contact@alltradebot.com</p>
                <p className="text-slate-300">Website: https://alltradebot.com</p>
              </div>
              <p className="text-slate-300 mb-4">
                Users acknowledge that AllTradeBot OÜ is the contracting entity responsible for providing access to the Platform under these Terms.
              </p>
              <p className="text-slate-300">
                If you have any legal notices, compliance inquiries, or formal communications relating to these Terms, you may contact the Company using the details above.
              </p>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}

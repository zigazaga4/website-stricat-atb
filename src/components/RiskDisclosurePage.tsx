'use client';

import React from 'react';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';

export default function RiskDisclosurePage() {
  return (
    <div className="text-white">
      {/* Hero Section */}
      <div className="bg-slate-900/30 backdrop-blur-sm border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <ExclamationTriangleIcon className="w-16 h-16 text-red-500" />
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Risk Disclosure
            </h1>
            <p className="text-xl md:text-2xl text-slate-300 mb-4 max-w-4xl mx-auto">
              Full Legal Version Including Execution Module and Broker Integration Disclaimer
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
                This Risk Disclosure is provided by AllTradeBot and applies to all users accessing or using the Platform, including all AI-generated analytics, conversational trade ideas, alerts, research tools, strategy features, and any future execution-related functionality.
              </p>
              <p className="text-slate-200 font-medium">
                By accessing or using AllTradeBot, you acknowledge that you have read, understood, and accepted the risks described below.
              </p>
            </div>

            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                1. General Risk Warning
              </h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                Trading and investing in financial markets involves substantial risk and may not be suitable for all individuals.
              </p>
              <p className="text-slate-300 mb-3">Financial instruments may include, but are not limited to:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>Equities (stocks)</li>
                <li>Commodities (including gold and precious metals)</li>
                <li>Foreign exchange (FX)</li>
                <li>Derivatives</li>
                <li>Options</li>
                <li>Futures</li>
                <li>Contracts for difference (CFDs)</li>
                <li>Leveraged products</li>
              </ul>
              <p className="text-red-400 font-medium mb-4">
                You may lose some or all of your invested capital. In certain circumstances, losses may exceed your initial investment, particularly when leverage, margin, or derivatives are involved.
              </p>
              <p className="text-slate-300">
                You should never trade with funds you cannot afford to lose.
              </p>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                2. No Guarantee of Profit or Performance
              </h2>
              <p className="text-slate-300 mb-3">AllTradeBot does not guarantee:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>Profits or returns</li>
                <li>Performance of any strategy</li>
                <li>Success of any trade idea</li>
                <li>Accuracy of forecasts, signals, or AI outputs</li>
              </ul>
              <p className="text-slate-300 leading-relaxed">
                Past performance, historical simulations, backtesting results, or AI-generated projections do not guarantee future outcomes. Markets are unpredictable, and actual results may differ materially from any analysis, forecast, or expectation.
              </p>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                3. Informational and Educational Purposes Only
              </h2>
              <p className="text-slate-300 mb-3">All content provided through the Platform is for:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>Informational purposes</li>
                <li>Educational purposes</li>
                <li>Analytical and research support</li>
              </ul>
              <p className="text-slate-300 mb-3">Nothing on the Platform constitutes:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>Financial advice</li>
                <li>Investment advice</li>
                <li>Legal advice</li>
                <li>Tax advice</li>
                <li>A solicitation or offer to buy or sell securities</li>
              </ul>
              <p className="text-slate-300">
                You remain solely responsible for evaluating any trade or investment decision.
              </p>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                4. AI Conversational Trade Recommendations and Limitations
              </h2>
              <p className="text-slate-300 mb-3">AllTradeBot utilizes AI-powered conversational agents to generate:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>Market analysis</li>
                <li>Trade direction ideas (e.g., long or short)</li>
                <li>Suggested trading styles (day trading, swing trading, position trading, etc.)</li>
                <li>Strategy-based scenarios and explanations</li>
              </ul>
              <p className="text-slate-300 mb-3">Users acknowledge that AI-generated outputs:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>Are produced algorithmically and probabilistically</li>
                <li>May be inaccurate, incomplete, delayed, or misleading</li>
                <li>Are based on models that cannot predict markets with certainty</li>
                <li>Do not account for your personal financial situation, objectives, or risk tolerance</li>
                <li>Must not be interpreted as personalized investment advice</li>
              </ul>
              <p className="text-slate-200 font-medium">
                AI systems may generate responses that appear authoritative but are not guaranteed to be correct.
              </p>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                5. User Approval Requirement and Decision Responsibility
              </h2>
              <p className="text-slate-300 mb-3">AllTradeBot is designed such that:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>Any trade idea presented by the AI must be reviewed by the User</li>
                <li>The User may explicitly approve or reject any suggested trade</li>
                <li>No trade action is taken without the User's confirmation</li>
              </ul>
              <p className="text-slate-300 mb-3">You acknowledge and agree that:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>You maintain full control over all trading decisions</li>
                <li>You are solely responsible for approving, rejecting, or executing trades</li>
                <li>You assume all risks associated with any User-approved trade</li>
              </ul>
              <p className="text-slate-300">
                AllTradeBot is not responsible for outcomes resulting from User decisions.
              </p>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                6. Execution Module – Coming Soon
              </h2>
              <p className="text-slate-300 mb-4">
                AllTradeBot may introduce an optional execution feature in the future (Algo Execution), currently designated as "Coming Soon."
              </p>
              <p className="text-slate-300 mb-3">At this time:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>Automated execution is not active</li>
                <li>AllTradeBot does not place orders</li>
                <li>AllTradeBot does not transmit trades to brokers or exchanges</li>
                <li>AllTradeBot does not execute transactions on behalf of Users</li>
              </ul>
              <p className="text-slate-300 mb-3">If execution functionality becomes available in the future, it will be subject to:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>Explicit opt-in activation by the User</li>
                <li>User approval of each trade prior to execution</li>
                <li>Additional terms, disclosures, safeguards, and technical controls</li>
              </ul>
              <p className="text-slate-400 italic">
                AllTradeBot makes no guarantee regarding the timeline or availability of execution services.
              </p>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                7. Broker Integration and Third-Party Execution Disclaimer
              </h2>
              <p className="text-slate-300 mb-4">
                AllTradeBot may support, now or in the future, integrations with third-party brokers, exchanges, APIs, or execution venues (Broker Integrations).
              </p>
              <p className="text-slate-300 mb-3">Users expressly acknowledge and agree that:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-6">
                <li>AllTradeBot is not a broker, dealer, exchange, or execution venue</li>
                <li>AllTradeBot does not control, operate, or guarantee the services of any Third-Party Broker</li>
                <li>Any broker integration is provided solely as a technical convenience and does not constitute endorsement, partnership, or recommendation of any broker or execution provider</li>
              </ul>

              <h3 className="text-xl font-semibold text-white mb-4">No Responsibility for Broker Actions</h3>
              <p className="text-slate-300 mb-3">AllTradeBot shall not be responsible or liable for:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-6">
                <li>Execution quality, order routing, or pricing</li>
                <li>Rejected, delayed, canceled, or partially filled orders</li>
                <li>Slippage, spreads, or liquidity conditions</li>
                <li>Broker outages, downtime, or API failures</li>
                <li>Broker account restrictions, margin calls, or forced liquidations</li>
                <li>Fees, commissions, financing charges, or broker-imposed costs</li>
                <li>Errors or losses arising from broker systems or third-party infrastructure</li>
              </ul>

              <h3 className="text-xl font-semibold text-white mb-4">User Responsibility</h3>
              <p className="text-slate-300 mb-3">The User remains solely responsible for:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-6">
                <li>Selecting and maintaining a brokerage relationship</li>
                <li>Reviewing and accepting broker-specific terms and conditions</li>
                <li>Ensuring compliance with broker requirements and local regulations</li>
                <li>Monitoring all executed trades and account activity</li>
              </ul>

              <h3 className="text-xl font-semibold text-white mb-4">API and Authorization Risk</h3>
              <p className="text-slate-300 mb-3">If broker connectivity or execution functionality becomes available in the future, the User acknowledges that:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>Execution will occur only with explicit User authorization</li>
                <li>Broker APIs and third-party connections may involve cybersecurity and technical risks</li>
                <li>AllTradeBot does not guarantee secure or uninterrupted connectivity with external brokers</li>
              </ul>
              <p className="text-slate-200 font-medium">
                All use of Broker Integrations is at the User's sole risk.
              </p>
            </section>

            {/* Section 8 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                8. Market Volatility and Liquidity Risk
              </h2>
              <p className="text-slate-300 mb-3">Financial markets may experience:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>Rapid price movements</li>
                <li>Extreme volatility</li>
                <li>Liquidity shortages</li>
                <li>Widening spreads</li>
                <li>Sudden gaps in pricing</li>
              </ul>
              <p className="text-slate-300">
                These conditions may prevent entry or exit at desired prices, resulting in unexpected losses.
              </p>
            </section>

            {/* Section 9 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                9. Leverage and Margin Risk
              </h2>
              <p className="text-slate-300 mb-4">
                Leveraged products (including CFDs, futures, margin trading) carry heightened risk. Leverage can magnify both gains and losses.
              </p>
              <p className="text-red-400 font-medium">
                Small market movements may result in significant losses, margin calls, or forced liquidation of positions.
              </p>
            </section>

            {/* Section 10 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                10. Technology and Systems Risk
              </h2>
              <p className="text-slate-300 mb-3">The Platform depends on technology, including:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>AI models</li>
                <li>Market data feeds</li>
                <li>Internet connectivity</li>
                <li>Cloud infrastructure</li>
              </ul>
              <p className="text-slate-300 mb-3">Risks include:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>Outages</li>
                <li>Latency</li>
                <li>Software bugs</li>
                <li>Delayed or inaccurate data</li>
                <li>Interruptions beyond our control</li>
              </ul>
              <p className="text-slate-300">
                AllTradeBot does not guarantee uninterrupted or error-free operation.
              </p>
            </section>

            {/* Section 11 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                11. Third-Party Risk
              </h2>
              <p className="text-slate-300 mb-3">The Platform may rely on third-party services, including:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>Brokers</li>
                <li>Exchanges</li>
                <li>Data vendors</li>
                <li>Infrastructure providers</li>
              </ul>
              <p className="text-slate-300">
                AllTradeBot is not responsible for failures, losses, or errors caused by third parties.
              </p>
            </section>

            {/* Section 12 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                12. Regulatory and Legal Risk
              </h2>
              <p className="text-slate-300 mb-4">
                Trading laws and regulations vary globally.
              </p>
              <p className="text-slate-300 mb-3">Users are responsible for:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>Understanding applicable laws</li>
                <li>Ensuring compliance with local regulations</li>
                <li>Determining whether use of the Platform is lawful in their jurisdiction</li>
              </ul>
              <p className="text-slate-300">
                AllTradeBot does not represent that the Platform is authorized or regulated in every jurisdiction.
              </p>
            </section>

            {/* Section 13 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                13. No Fiduciary Relationship
              </h2>
              <p className="text-slate-300 mb-3">Use of the Platform does not create:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>An advisor-client relationship</li>
                <li>A fiduciary duty</li>
                <li>A brokerage relationship</li>
                <li>An agency relationship</li>
              </ul>
              <p className="text-slate-300">
                AllTradeBot owes no fiduciary obligations to Users.
              </p>
            </section>

            {/* Section 14 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                14. Limitation of Liability
              </h2>
              <p className="text-slate-300 mb-3">To the maximum extent permitted by law, AllTradeBot shall not be liable for:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-4">
                <li>Trading losses</li>
                <li>Lost profits</li>
                <li>Indirect or consequential damages</li>
                <li>Reliance on AI-generated outputs</li>
                <li>User-approved execution decisions</li>
                <li>Broker integration failures</li>
                <li>Technical errors or interruptions</li>
              </ul>
              <p className="text-slate-200 font-medium">
                All use of the Platform is at your sole risk.
              </p>
            </section>

            {/* Section 15 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-white/30 pl-4 py-2 bg-slate-800/50 rounded-r-lg">
                15. User Acknowledgment
              </h2>
              <p className="text-slate-300 mb-3">By using AllTradeBot, you confirm that:</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300 mb-6">
                <li>Trading involves substantial risk</li>
                <li>AI-generated trade ideas are informational only</li>
                <li>Execution is currently "Coming Soon" and not active</li>
                <li>Any future execution will require explicit User approval</li>
                <li>Broker integrations involve third-party risks</li>
                <li>You accept full responsibility for your decisions</li>
              </ul>
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-6">
                <p className="text-red-400 font-semibold text-center">
                  If you do not accept these risks, you must not use the Platform.
                </p>
              </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}

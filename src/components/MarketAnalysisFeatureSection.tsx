import ChatMockup from './ThreeJSStub';

export default function MarketAnalysisFeatureSection() {
  return (
    <section id="features" className="bg-gradient-to-br from-indigo-500/5 to-purple-900/10 py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content - Always first on mobile */}
          <div className="order-1 lg:order-1">
            <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-6">
              The Market Analysis
              <span className="text-indigo-500 block">Engine</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              The Market Analysis Engine is the core technology in AllTradeBot that enables AI to provide accurate and real-time trading insights. It analyzes price action, volume, sentiment, and economic data, using advanced algorithms to verify signals. The result is fast, precise analysis that is always based on real market data, not random noise.
            </p>

            {/* How it Works for Traders */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">How It Works for You:</h3>
              <div className="space-y-3">
                <div className="flex items-start">
                  <div className="w-6 h-6 bg-indigo-500/10 rounded-full flex items-center justify-center mr-3 mt-0.5">
                    <span className="text-indigo-500 text-sm font-bold">1</span>
                  </div>
                  <p className="text-gray-700 text-sm">
                    <strong>Smart Search:</strong> Scan the market for setups matching your criteria in seconds - no need for manual chart flipping.
                  </p>
                </div>
                <div className="flex items-start">
                  <div className="w-6 h-6 bg-indigo-500/10 rounded-full flex items-center justify-center mr-3 mt-0.5">
                    <span className="text-indigo-500 text-sm font-bold">2</span>
                  </div>
                  <p className="text-gray-700 text-sm">
                    <strong>Intelligent Analysis:</strong> AI evaluates the setup against historical probabilities and current market conditions.
                  </p>
                </div>
                <div className="flex items-start">
                  <div className="w-6 h-6 bg-indigo-500/10 rounded-full flex items-center justify-center mr-3 mt-0.5">
                    <span className="text-indigo-500 text-sm font-bold">3</span>
                  </div>
                  <p className="text-gray-700 text-sm">
                    <strong>Actionable Signals:</strong> Get clear entry, stop-loss, and take-profit levels with calculated risk-reward ratios.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Chat Demo - Always second on mobile */}
          <div className="order-2 lg:order-2">
            <ChatMockup sectionId="Hero Section" sectionIndex={0} />
          </div>
        </div>
      </div>
    </section>
  );
}

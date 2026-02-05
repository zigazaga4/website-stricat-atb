'use client';

import { useState } from 'react';
import { 
  ChartBarIcon, 
  CpuChipIcon, 
  BoltIcon, 
  GlobeAltIcon,
  ShieldCheckIcon,
  CurrencyDollarIcon,
  PresentationChartLineIcon,
  ServerIcon
} from '@heroicons/react/24/outline';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';

export default function SimulatorPage() {
  const [activePhase, setActivePhase] = useState(0);

  const tradingPhases = [
    {
      title: "Market Data Acquisition",
      description: "AI agents ingest real-time and historical data from multiple exchanges and news sources",
      details: [
        "Data Aggregation - Collecting price, volume, and order book data from 38+ exchanges",
        "Sentiment Analysis - Scanning news, social media, and global economic indicators"
      ]
    },
    {
      title: "Technical Analysis",
      description: "Analysis agents process data using advanced technical indicators and pattern recognition",
      details: [
        "Pattern Recognition - Identifying chart patterns (Head & Shoulders, Flags, Wedges) across multiple timeframes",
        "Indicator Calculation - Computing RSI, MACD, Bollinger Bands, and custom proprietary metrics",
        "Trend Confirmation - Verifying market direction using multi-timeframe analysis",
        "Volatility Assessment - Measuring market stability to adjust risk parameters"
      ]
    },
    {
      title: "Strategy Generation",
      description: "Strategy agents formulate potential trade setups based on analysis data",
      details: [
        "Setup Identification - Locating high-probability entry points aligned with market trend",
        "Risk/Reward Calculation - Determining optimal stop-loss and take-profit levels",
        "Position Sizing - Suggesting capital allocation based on volatility",
        "Exit Strategy - Defining clear take-profit and stop-loss targets"
      ]
    },
    {
      title: "Performance Simulation",
      description: "Simulating strategy performance against historical and real-time conditions",
      details: [
        "Hypothetical Outcome - Estimating potential entry prices and slippage",
        "PnL Projection - projecting potential outcomes based on market volatility",
        "Strategy Validation - confirming strategy alignment with risk parameters"
      ]
    },
    {
      title: "Learning & Adaptation",
      description: "Updating AI models with simulation results to improve future suggestions",
      details: [
        "Outcome Analysis - Reviewing simulated trade results",
        "Model Training - Feeding simulation data back into the neural network to improve accuracy"
      ]
    }
  ];

  const aiAgents = [
    {
      icon: ChartBarIcon,
      title: "Market Analysis Agent",
      role: "Data Analyst & Pattern Recognizer",
      description: "Scans markets 24/7 using advanced technical analysis and pattern recognition algorithms to identify opportunities.",
      capabilities: [
        "Multi-timeframe chart analysis",
        "Technical indicator computation",
        "Volume profile analysis",
        "Price action pattern recognition",
        "Market trend identification"
      ]
    },
    {
      icon: ShieldCheckIcon,
      title: "Risk Manager Agent",
      role: "Capital Guardian",
      description: "Enforces strict risk management rules to protect capital and ensure long-term profitability.",
      capabilities: [
        "Position sizing calculation",
        "Portfolio exposure monitoring",
        "Stop-loss validation",
        "Correlation risk assessment",
        "Drawdown control"
      ]
    },
    {
      icon: BoltIcon,
      title: "Actionable Insights Agent",
      role: "Opportunity Identifier",
      description: "Identifies high-probability opportunities and generates clear, actionable signals for the user.",
      capabilities: [
        "Signal generation",
        "Entry/Exit point identification",
        "Risk/Reward ratio analysis",
        "Opportunity filtering",
        "Market timing suggestions"
      ]
    },
    {
      icon: GlobeAltIcon,
      title: "Sentiment Agent",
      role: "News & Sentiment Analyst",
      description: "Analyzes global news, social media, and economic events to gauge market sentiment and predict volatility.",
      capabilities: [
        "Natural Language Processing (NLP)",
        "Social media sentiment scoring",
        "News impact analysis",
        "Economic calendar monitoring",
        "FUD/Hype detection"
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="bg-indigo-500 text-white px-4 py-2 rounded-full text-sm font-semibold">
                Live Demo
              </div>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Trading Strategy Simulator
            </h1>
            <p className="text-xl md:text-2xl text-indigo-200 mb-8 max-w-4xl mx-auto">
              Experience our advanced AI trading engine in action. Simulate market conditions, test strategies, and visualize the complete algorithmic analysis process in real-time.
            </p>

          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            How the Simulator Works
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Our AI system simulates a complete analysis lifecycle, from data ingestion to strategy generation and review. It generates optimized trading strategies based on real historical data and advanced predictive modeling.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-16">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 sticky top-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Simulation Features</h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <CpuChipIcon className="w-5 h-5 text-indigo-500" />
                  <span className="text-gray-700">Multi-Agent AI System</span>
                </div>
                <div className="flex items-center space-x-3">
                  <ServerIcon className="w-5 h-5 text-indigo-500" />
                  <span className="text-gray-700">Real-time Data Processing</span>
                </div>
                <div className="flex items-center space-x-3">
                  <PresentationChartLineIcon className="w-5 h-5 text-indigo-500" />
                  <span className="text-gray-700">Strategy Backtesting</span>
                </div>
                <div className="flex items-center space-x-3">
                  <BoltIcon className="w-5 h-5 text-indigo-500" />
                  <span className="text-gray-700">Instant Strategy Simulation</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-200">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Simulation Process & Output</h3>
              <p className="text-gray-600 mb-6">
                The simulator runs a comprehensive analysis cycle. Market agents scan for opportunities, Strategy agents formulate plans, and Risk agents validate them before generating actionable insights.
              </p>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Agent Data Access</h4>
                  <ul className="space-y-2 text-gray-600">
                    <li>• Market Agents: Real-time exchange feeds</li>
                    <li>• Sentiment Agents: Global news APIs</li>
                    <li>• Risk Agents: Portfolio & account data</li>
                    <li>• Insight Agents: Opportunity validation</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Simulation Output</h4>
                  <ul className="space-y-2 text-gray-600">
                    <li>• Optimized trade setups</li>
                    <li>• Risk/Reward analysis</li>
                    <li>• Backtest performance metrics</li>
                    <li>• Trade Setup details</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Agents Section */}
      <div className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Specialized AI Agents
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Each AI agent is a specialist in its field, working together to create a powerful, unified trading system.
            </p>
          </div>
          
          <Swiper
            modules={[Autoplay, Pagination]}
            spaceBetween={32}
            slidesPerView={1}
            slidesPerGroup={1}
            breakpoints={{
              768: {
                slidesPerView: 2,
              },
            }}
            autoplay={{
              delay: 3000,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            speed={1500}
            loop={true}
            pagination={{ clickable: true }}
            className="pb-12"
          >
            {aiAgents.map((agent, index) => (
              <SwiperSlide key={index} className="h-auto">
                <div className="bg-gray-50 rounded-xl p-8 border border-gray-200 hover:shadow-lg transition-shadow h-full">
                  <div className="flex items-start space-x-4 mb-6">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-indigo-500/20 rounded-lg flex items-center justify-center">
                        <agent.icon className="w-6 h-6 text-indigo-500" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">{agent.title}</h3>
                      <p className="text-indigo-500 font-medium text-sm">{agent.role}</p>
                    </div>
                  </div>
                  
                  <p className="text-gray-600 mb-6">{agent.description}</p>
                  
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Key Capabilities</h4>
                    <ul className="space-y-2">
                      {agent.capabilities.map((capability, capIndex) => (
                        <li key={capIndex} className="flex items-start space-x-2">
                          <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-2 flex-shrink-0"></div>
                          <span className="text-gray-600 text-sm">{capability}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>

      {/* Trading Process Timeline */}
      <div className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Complete Analysis Lifecycle
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Follow the journey of a trade from initial market scan to final insight generation and learning.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {tradingPhases.map((phase, index) => (
              <div
                key={index}
                className={`bg-white rounded-xl p-6 border-2 cursor-pointer transition-all duration-300 ease-in-out ${
                  activePhase === index
                    ? 'border-indigo-500 shadow-lg'
                    : 'border-gray-200 hover:border-indigo-500/40'
                }`}
                onClick={() => setActivePhase(index)}
              >
                <div className="flex items-center space-x-3 mb-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors duration-300 ${
                    activePhase === index
                      ? 'bg-indigo-500 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {index + 1}
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">{phase.title}</h3>
                </div>

                <p className="text-gray-600 mb-4">{phase.description}</p>

                <div className={`overflow-hidden transition-all duration-500 ease-in-out ${
                  activePhase === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                }`}>
                  <div className="space-y-2 pt-2">
                    {phase.details.map((detail, detailIndex) => (
                      <div key={detailIndex} className="flex items-start space-x-2">
                        <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-gray-600 text-sm">{detail}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>


    </div>
  );
}

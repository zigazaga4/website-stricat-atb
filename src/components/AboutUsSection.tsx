'use client';

import { useState } from 'react';
import Image from 'next/image';
import LogoAtb from '../images/logo-official.png';

export default function AboutUsSection() {
  const [activeTab, setActiveTab] = useState(0);

  const tabs = [
    {
      title: "AllTradeBot",
      content: {
        heading: "Founded by Trading and Technology Experts",
        description: "AllTradeBot is a leading fintech company founded by a partnership between professional traders and AI researchers. This combination ensures that our platform is built by people who understand both the market's complexity and the technical requirements to master it. Our founders bring combined experience in quantitative trading, risk management, and machine learning, creating solutions that are both financially sound and technically robust.",
        highlights: [
          "Founded by professional traders",
          "Co-founded by AI specialists",
          "Global fintech company",
          "Blend of market expertise and technical innovation",
          "Committed to serving the trading community exclusively"
        ]
      }
    },
    {
      title: "Our Mission",
      content: {
        heading: "Revolutionizing Trading Performance",
        description: "We built the most advanced AI platform specifically designed for traders. Our mission is to empower retail and institutional traders with cutting-edge artificial intelligence that enhances their decision-making while maintaining strict risk management protocols. Through our revolutionary analysis engine, we eliminate emotional bias and provide data-driven insights, ensuring every trade is grounded in statistical probability.",
        highlights: [
          "Eliminates emotional trading bias",
          "Real-time market analysis and signal generation",
          "AI-powered risk management and sizing",
          "Secure strategy protection architecture",
          "Exclusive tools for serious traders"
        ]
      }
    },
    {
      title: "Our Vision",
      content: {
        heading: "The Future of Algorithmic Trading",
        description: "We envision a future where every trader has access to institutional-grade AI tools that amplify their edge. Our platform serves as an intelligent trading assistant that monitors the markets 24/7, from opportunity detection to execution management.",
        highlights: [
          "Seamless integration with major brokers",
          "Advanced AI that understands market context",
          "Comprehensive technical and fundamental analysis"
        ]
      }
    },
    {
      title: "Our Values",
      content: {
        heading: "Built on Performance and Trust",
        description: "Every aspect of AllTradeBot is designed with the trader's success in mind. We prioritize strategy privacy, execution speed, and transparent analytics through innovative technology that serves the global trading community.",
        highlights: [
          "Absolute strategy privacy protection",
          "Transparent performance metrics",
          "Commitment to continuous improvement",
          "Community-driven feature development"
        ]
      }
    }
  ];

  return (
    <section id="about" className="py-20 bg-gradient-to-br from-slate-50 to-indigo-50 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}></div>
      </div>

      {/* Floating Emblems */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 opacity-5 animate-float">
          <div className="relative w-16 h-16">
            <Image src={LogoAtb} alt="" fill className="object-contain" />
          </div>
        </div>
        <div className="absolute top-40 right-20 opacity-5 animate-float-delayed">
          <div className="relative w-12 h-12">
            <Image src={LogoAtb} alt="" fill className="object-contain" />
          </div>
        </div>
        <div className="absolute bottom-32 left-20 opacity-5 animate-float">
          <div className="relative w-12 h-12">
            <Image src={LogoAtb} alt="" fill className="object-contain" />
          </div>
        </div>
        <div className="absolute bottom-20 right-10 opacity-5 animate-float-delayed">
          <div className="relative w-16 h-16">
            <Image src={LogoAtb} alt="" fill className="object-contain" />
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-indigo-50 border border-indigo-200 mb-6">
            <div className="relative w-8 h-8 mr-2">
              <Image src={LogoAtb} alt="" fill className="object-contain" />
            </div>
            <span className="text-indigo-600 text-sm font-medium">About AllTradeBot</span>
          </div>
          
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Built for Trading Excellence
          </h2>
          
          <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
            AllTradeBot represents the next evolution in trading technology, designed exclusively
            for professional traders who demand the highest standards of innovation, security, and professional integrity.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-12">
          <div className="bg-white rounded-2xl p-2 shadow-lg border border-gray-200">
            <div className="flex space-x-2">
              {tabs.map((tab, index) => (
                <button
                  key={index}
                  onClick={() => setActiveTab(index)}
                  className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                    activeTab === index
                      ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  {tab.title}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div className="max-w-5xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden">
            <div className="p-8 md:p-12">
              <div className="text-center max-w-3xl mx-auto">
                {/* Content */}
                <div>
                  <h3 className="text-3xl font-bold text-gray-900 mb-6">
                    {tabs[activeTab].content.heading}
                  </h3>

                  <p className="text-lg text-gray-600 leading-relaxed mb-8">
                    {tabs[activeTab].content.description}
                  </p>

                  <div className="space-y-4">
                    {tabs[activeTab].content.highlights.map((highlight, index) => (
                      <div key={index} className="flex items-start space-x-3 justify-center">
                        <div className="w-2 h-2 bg-gradient-to-r from-indigo-600 to-indigo-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-gray-700 font-medium">{highlight}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>


      </div>

      <style jsx global>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          25% {
            transform: translateY(-20px) rotate(5deg);
          }
          50% {
            transform: translateY(-10px) rotate(-3deg);
          }
          75% {
            transform: translateY(-15px) rotate(2deg);
          }
        }

        @keyframes float-delayed {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          25% {
            transform: translateY(-15px) rotate(-3deg);
          }
          50% {
            transform: translateY(-25px) rotate(2deg);
          }
          75% {
            transform: translateY(-10px) rotate(-5deg);
          }
        }

        .animate-float {
          animation: float 6s ease-in-out infinite;
        }

        .animate-float-delayed {
          animation: float-delayed 8s ease-in-out infinite;
          animation-delay: 2s;
        }
      `}</style>


    </section>
  );
}

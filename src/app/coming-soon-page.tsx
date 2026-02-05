'use client';

import React from 'react';
import AllTradeBotLogo from '@/components/AllTradeBotLogo';
import Footer from '@/components/Footer';
import '@/styles/animations.css';

export default function ComingSoonPage() {

  return (
    <div className="min-h-screen w-full bg-black relative flex flex-col">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}></div>
      </div>

      {/* Floating Emblems */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 opacity-10 animate-float">
          <AllTradeBotLogo size="lg" showText={false} />
        </div>
        <div className="absolute top-40 right-20 opacity-10 animate-float-delayed">
          <AllTradeBotLogo size="md" showText={false} />
        </div>
        <div className="absolute bottom-32 left-20 opacity-10 animate-float">
          <AllTradeBotLogo size="md" showText={false} />
        </div>
        <div className="absolute bottom-20 right-10 opacity-10 animate-float-delayed">
          <AllTradeBotLogo size="lg" showText={false} />
        </div>
      </div>

      <div className="relative z-10 flex-grow flex flex-col items-center justify-center py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl w-full space-y-12 text-center">
          {/* Logo Section */}
          <div className="space-y-6">
            <div className="flex justify-center">
              <AllTradeBotLogo size="xl" />
            </div>
            <div>
              <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
                AllTradeBot
              </h1>
              <p className="text-xl md:text-2xl text-indigo-400 font-light">
                The Future of Algorithmic Trading
              </p>
            </div>
          </div>

          {/* Main Content Card */}
          <div className="backdrop-blur-sm bg-white/10 border border-white/20 rounded-3xl p-8 md:p-12 shadow-2xl w-full">
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                  Coming Soon
                </h2>
                <p className="text-lg md:text-xl text-indigo-200 leading-relaxed">
                  We're building the most advanced AI platform designed exclusively for traders.
                  Revolutionary technology that will transform how you analyze and execute trades.
                </p>
              </div>

              {/* Features Preview */}
              <div className="grid md:grid-cols-2 gap-6 text-left">
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                    <span className="text-indigo-200">Advanced Market AI</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                    <span className="text-indigo-200">Pattern Recognition</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-indigo-200">Risk Analysis</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                    <span className="text-indigo-200">Strategy Generation</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-pink-400 rounded-full"></div>
                    <span className="text-indigo-200">Auto-Execution</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                    <span className="text-indigo-200">Real-time Signals</span>
                  </div>
                </div>
              </div>

              {/* Status Indicator */}
              <div className="flex items-center justify-center pt-4">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-green-300 font-medium">System Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 w-full">
        <Footer />
      </div>
    </div>
  );
}

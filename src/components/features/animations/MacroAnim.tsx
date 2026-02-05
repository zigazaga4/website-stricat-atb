'use client';

import { motion } from 'framer-motion';
import { 
  Globe2, 
  TrendingUp, 
  Percent, 
  Building2,
  Newspaper,
  ArrowRight
} from 'lucide-react';

export default function MacroAnim() {
  return (
    <div className="w-full max-w-5xl mx-auto h-[600px] bg-[#0f172a] rounded-xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden font-sans relative">
      {/* Background World Map (Subtle) */}
      <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
        <Globe2 className="w-[500px] h-[500px] text-white" />
      </div>
      
      {/* Header */}
      <div className="h-16 border-b border-slate-700 flex items-center justify-between px-8 bg-[#1e293b]/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <Globe2 className="w-6 h-6 text-purple-400" />
          <h2 className="text-slate-200 font-semibold text-lg">Global Macro Overview</h2>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Economic Indicators Column */}
        <div className="space-y-4">
          <h3 className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Key Indicators</h3>
          
          {[
            { label: 'US CPI (YoY)', value: '3.2%', prev: '3.4%', impact: 'Bullish' },
            { label: 'Fed Funds Rate', value: '5.50%', prev: '5.50%', impact: 'Neutral' },
            { label: 'Non-Farm Payrolls', value: '216k', prev: '173k', impact: 'Hawkish' }
          ].map((item, idx) => (
            <motion.div
              key={idx}
              className="bg-slate-800/50 border border-slate-700 p-4 rounded-lg hover:bg-slate-800 transition-colors"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.2 }}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-slate-300 text-sm font-medium">{item.label}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  item.impact === 'Bullish' ? 'bg-emerald-500/10 text-emerald-400' :
                  item.impact === 'Hawkish' ? 'bg-red-500/10 text-red-400' :
                  'bg-blue-500/10 text-blue-400'
                }`}>{item.impact}</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-bold text-white">{item.value}</span>
                <span className="text-xs text-slate-500">vs {item.prev}</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Central Correlation Matrix (Visual) */}
        <div className="md:col-span-2 bg-slate-900/50 border border-slate-700 rounded-xl p-6 relative overflow-hidden flex flex-col">
          <h3 className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-4">Cross-Asset Correlations</h3>
          
          <div className="flex-1 flex items-center justify-center">
            <div className="grid grid-cols-3 gap-8 relative">
              {/* Connector Lines */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-20">
                <line x1="16.6%" y1="50%" x2="50%" y2="50%" stroke="#475569" strokeWidth="2" strokeDasharray="4 4" />
                <line x1="83.3%" y1="50%" x2="50%" y2="50%" stroke="#475569" strokeWidth="2" strokeDasharray="4 4" />
                {/* Vertical line removed to prevent visual clutter over center node */}
              </svg>

              {/* Assets */}
              <div className="flex flex-col items-center gap-2 z-10 relative">
                <div className="w-16 h-16 rounded-full bg-blue-500/10 border border-blue-500 flex items-center justify-center">
                  <span className="text-blue-400 font-bold">USD</span>
                </div>
                <span className="text-xs text-slate-400">DXY Index</span>
              </div>
              
              <div className="flex flex-col items-center gap-2 z-10 relative">
                <div className="w-16 h-16 rounded-full bg-yellow-500/10 border border-yellow-500 flex items-center justify-center">
                  <span className="text-yellow-400 font-bold">GOLD</span>
                </div>
                <span className="text-xs text-slate-400">XAU/USD</span>
              </div>

              <div className="flex flex-col items-center gap-2 z-10 relative">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500 flex items-center justify-center">
                  <span className="text-emerald-400 font-bold">SPX</span>
                </div>
                <span className="text-xs text-slate-400">S&P 500</span>
              </div>
            </div>

            {/* Dynamic Correlation Badge */}
            <motion.div 
              className="absolute top-4 right-4 bg-slate-800 border border-slate-600 px-3 py-1 rounded-full text-xs text-white shadow-lg z-20"
              animate={{ opacity: [0.8, 1, 0.8] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              High Inverse Correlation
            </motion.div>
          </div>

          <div className="mt-4 p-3 bg-blue-900/20 border border-blue-800 rounded-lg flex items-center gap-3">
            <Newspaper className="w-5 h-5 text-blue-400" />
            <div className="text-sm text-blue-200">
              <span className="font-bold">Breaking:</span> Fed signals potential rate cuts in Q3, USD weakening.
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

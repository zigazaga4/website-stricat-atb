'use client';

import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  BarChart2, 
  DollarSign, 
  PieChart, 
  Briefcase,
  Activity,
  ArrowUpRight
} from 'lucide-react';
import { useEffect, useState } from 'react';

export default function EquityMarketAnim() {
  const [activeSector, setActiveSector] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSector((prev) => (prev + 1) % 4); 
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const sectors = [
    { name: 'Technology', change: '+2.4%', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { name: 'Healthcare', change: '-0.8%', color: 'text-red-400', bg: 'bg-red-500/10' },
    { name: 'Finance', change: '+1.2%', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { name: 'Energy', change: '+0.5%', color: 'text-emerald-400', bg: 'bg-emerald-500/10' }
  ];

  return (
    <div className="w-full max-w-5xl mx-auto h-[600px] bg-[#0f172a] rounded-xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden font-sans relative">
      <div className="absolute inset-0 bg-grid-white/[0.05] bg-[length:32px_32px]" />
      
      {/* Header */}
      <div className="h-16 border-b border-slate-700 flex items-center justify-between px-8 bg-[#1e293b]/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <Briefcase className="w-6 h-6 text-blue-400" />
          <h2 className="text-slate-200 font-semibold text-lg">Equity Market Analysis</h2>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-medium text-emerald-400">MARKET OPEN</span>
        </div>
      </div>

      {/* Main Dashboard */}
      <div className="flex-1 p-8 relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Column: Sector Heatmap */}
        <div className="md:col-span-1 flex flex-col gap-4">
          <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-2">Sector Performance</div>
          {sectors.map((sector, idx) => (
            <motion.div
              key={idx}
              className={`p-4 rounded-lg border border-slate-700 flex justify-between items-center cursor-pointer ${activeSector === idx ? 'bg-slate-800 ring-1 ring-blue-500' : 'bg-slate-900/50'}`}
              animate={{ scale: activeSector === idx ? 1.02 : 1 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <PieChart className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="text-slate-200 font-medium truncate">{sector.name}</span>
              </div>
              <span className={`font-mono text-sm ${sector.color} ml-2 shrink-0`}>{sector.change}</span>
            </motion.div>
          ))}
        </div>

        {/* Right Column: Chart & Details */}
        <div className="md:col-span-2 flex flex-col gap-6">
          
          {/* Main Chart Area */}
          <div className="flex-1 bg-slate-900/50 rounded-xl border border-slate-700 p-6 relative overflow-hidden">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-2xl font-bold text-white mb-1">AAPL</h3>
                <p className="text-slate-400 text-sm">Apple Inc.</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-mono text-emerald-400">$182.45</div>
                <div className="text-xs text-emerald-500 flex items-center justify-end gap-1">
                  <ArrowUpRight className="w-3 h-3" />
                  +1.24%
                </div>
              </div>
            </div>
            
            {/* Simulated Chart Line */}
            <div className="relative h-48 w-full">
              <svg className="w-full h-full overflow-visible">
                <motion.path
                  d="M0,100 C50,80 100,120 150,90 C200,60 250,80 300,50 C350,20 400,60 450,40 C500,20 550,10 600,30"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="3"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 3, ease: "easeInOut", repeat: Infinity, repeatDelay: 1 }}
                />
                <motion.path
                  d="M0,100 C50,80 100,120 150,90 C200,60 250,80 300,50 C350,20 400,60 450,40 C500,20 550,10 600,30 V200 H0 Z"
                  fill="url(#gradient)"
                  stroke="none"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.2 }}
                  transition={{ duration: 1, delay: 0.5 }}
                />
                <defs>
                  <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="transparent" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
              <div className="text-xs text-slate-400 mb-1">P/E Ratio</div>
              <div className="text-lg font-mono text-white">28.4x</div>
            </div>
            <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
              <div className="text-xs text-slate-400 mb-1">Volume</div>
              <div className="text-lg font-mono text-white">45.2M</div>
            </div>
            <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
              <div className="text-xs text-slate-400 mb-1">RSI (14)</div>
              <div className="text-lg font-mono text-indigo-400">62.5</div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

'use client';

import { motion } from 'framer-motion';
import { 
  Network, 
  ArrowLeftRight, 
  GitMerge, 
  BarChart,
  BrainCircuit
} from 'lucide-react';

export default function CrossMarketAnim() {
  return (
    <div className="w-full max-w-5xl mx-auto h-[600px] bg-[#0f172a] rounded-xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden font-sans relative">
      {/* Header */}
      <div className="h-16 border-b border-slate-700 flex items-center justify-between px-8 bg-[#1e293b]/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <BrainCircuit className="w-6 h-6 text-cyan-400" />
          <h2 className="text-slate-200 font-semibold text-lg">Cross-Market Analysis Engine</h2>
        </div>
      </div>

      {/* Main Analysis Area */}
      <div className="flex-1 p-8 flex items-center justify-center relative">
        
        {/* Central Correlation Hub */}
        <div className="relative w-[400px] h-[400px]">
          
          {/* Center Node */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-slate-800 border-2 border-cyan-500 rounded-full flex items-center justify-center z-20 shadow-[0_0_30px_rgba(34,211,238,0.2)]">
            <div className="text-center">
              <div className="text-xs text-slate-400">Analysis</div>
              <div className="text-cyan-400 font-bold">CORE</div>
            </div>
          </div>

          {/* Satellite Nodes */}
          {[
            { label: 'Yields', color: 'bg-yellow-500', pos: 'top-0 left-1/2 -translate-x-1/2' },
            { label: 'Stocks', color: 'bg-blue-500', pos: 'bottom-0 left-1/2 -translate-x-1/2' },
            { label: 'Forex', color: 'bg-green-500', pos: 'top-1/2 left-0 -translate-y-1/2' },
            { label: 'Crypto', color: 'bg-purple-500', pos: 'top-1/2 right-0 -translate-y-1/2' }
          ].map((node, i) => (
            <motion.div
              key={i}
              className={`absolute ${node.pos} w-16 h-16 bg-slate-800 border border-slate-600 rounded-xl flex flex-col items-center justify-center z-10`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.2 }}
            >
              <div className={`w-2 h-2 rounded-full ${node.color} mb-1`} />
              <span className="text-xs font-medium text-slate-300">{node.label}</span>
            </motion.div>
          ))}

          {/* Connecting Data Beams */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
            <motion.path
              d="M200,40 L200,160" // Top to Center
              stroke="#eab308"
              strokeWidth="2"
              strokeDasharray="4 4"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1, repeat: Infinity }}
            />
            <motion.path
              d="M200,360 L200,240" // Bottom to Center
              stroke="#3b82f6"
              strokeWidth="2"
              strokeDasharray="4 4"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1, repeat: Infinity, delay: 0.5 }}
            />
            <motion.path
              d="M40,200 L160,200" // Left to Center
              stroke="#22c55e"
              strokeWidth="2"
              strokeDasharray="4 4"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
            />
            <motion.path
              d="M360,200 L240,200" // Right to Center
              stroke="#a855f7"
              strokeWidth="2"
              strokeDasharray="4 4"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1, repeat: Infinity, delay: 0.7 }}
            />
          </svg>

        </div>

        {/* Floating Insights */}
        <motion.div 
          className="absolute top-4 left-4 bg-slate-800/90 backdrop-blur border border-cyan-500/30 p-4 rounded-lg max-w-[240px] z-30 shadow-xl"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1 }}
        >
          <div className="flex items-center gap-2 text-cyan-400 mb-1">
            <GitMerge className="w-4 h-4" />
            <span className="font-bold text-sm">Signal Detected</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Bond yield divergence suggests incoming volatility in Tech Equities. Crypto likely to follow with 24h lag.
          </p>
        </motion.div>

      </div>
    </div>
  );
}

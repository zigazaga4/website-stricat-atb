'use client';

import { motion } from 'framer-motion';
import { 
  BarChart2, 
  TrendingUp, 
  AlertTriangle, 
  Droplet, 
  Layers,
  Zap
} from 'lucide-react';

export default function CommoditiesAnim() {
  return (
    <div className="w-full max-w-5xl mx-auto h-[600px] bg-[#1c1917] rounded-xl border border-orange-900/30 shadow-2xl flex flex-col overflow-hidden font-sans relative">
      
      {/* Header */}
      <div className="h-16 border-b border-orange-900/30 flex items-center justify-between px-8 bg-[#292524]/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <Layers className="w-6 h-6 text-orange-500" />
          <h2 className="text-orange-50 font-semibold text-lg">Commodity Term Structure Scanner</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
          </span>
          <span className="text-xs text-orange-400 font-mono">LIVE FEED</span>
        </div>
      </div>

      <div className="flex-1 flex relative">
        
        {/* Left Panel: Asset List */}
        <div className="w-1/3 border-r border-orange-900/30 bg-[#292524]/50 flex flex-col">
          <div className="p-4 space-y-3">
            {[
              { name: 'WTI Crude', price: '78.42', change: '+1.2%', active: true },
              { name: 'Gold (Spot)', price: '2,041.10', change: '+0.4%', active: false },
              { name: 'Nat Gas', price: '2.85', change: '-2.1%', active: false },
              { name: 'Copper', price: '3.82', change: '+0.8%', active: false },
            ].map((asset, idx) => (
              <div 
                key={idx}
                className={`p-4 rounded-lg border transition-all cursor-pointer ${
                  asset.active 
                    ? 'bg-orange-500/10 border-orange-500/50' 
                    : 'bg-transparent border-transparent hover:bg-white/5'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className={`font-semibold ${asset.active ? 'text-white' : 'text-slate-400'}`}>
                    {asset.name}
                  </span>
                  {asset.active && <Zap className="w-3 h-3 text-orange-400" />}
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-lg font-mono text-slate-200">{asset.price}</span>
                  <span className={`text-xs ${asset.change.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
                    {asset.change}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Panel: Term Structure Visualization */}
        <div className="flex-1 p-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-white/[0.02] bg-[length:20px_20px]" />
          
          <div className="relative z-10 h-full flex flex-col">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-slate-400 text-sm uppercase tracking-widest">Forward Curve Analysis</h3>
              <div className="px-3 py-1 bg-red-500/10 border border-red-500/30 rounded text-red-400 text-xs flex items-center gap-2">
                <AlertTriangle className="w-3 h-3" />
                BACKWARDATION DETECTED
              </div>
            </div>

            {/* Chart Area */}
            <div className="flex-1 relative border-l border-b border-slate-700">
              
              {/* Grid Lines */}
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="absolute left-0 w-full border-t border-slate-800" style={{ bottom: `${i * 25}%` }} />
              ))}

              {/* Curve 1: Normal (Reference) - Dashed */}
              <svg className="absolute inset-0 w-full h-full overflow-visible opacity-30">
                <path 
                  d="M0,300 C100,280 200,260 300,240 S500,200 600,180" 
                  fill="none" 
                  stroke="#94a3b8" 
                  strokeWidth="2" 
                  strokeDasharray="4 4"
                />
              </svg>

              {/* Curve 2: Current (Active) - Animated */}
              <svg className="absolute inset-0 w-full h-full overflow-visible">
                <motion.path 
                  d="M0,150 C100,180 200,220 300,260 S500,290 600,300" 
                  fill="none" 
                  stroke="#f97316" 
                  strokeWidth="3"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 2, ease: "easeOut" }}
                />
                
                {/* Data Points */}
                {[
                  { x: 0, y: 150, label: 'Spot' },
                  { x: 150, y: 195, label: '1M' },
                  { x: 300, y: 260, label: '3M' },
                  { x: 450, y: 290, label: '6M' },
                  { x: 600, y: 300, label: '12M' },
                ].map((point, i) => (
                  <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 + i * 0.2 }}>
                    <circle cx={point.x} cy={point.y} r="6" fill="#1c1917" stroke="#f97316" strokeWidth="2" />
                    <text x={point.x} y={point.y - 15} textAnchor="middle" fill="#fdba74" fontSize="10" className="font-mono">
                      {point.label}
                    </text>
                  </motion.g>
                ))}
              </svg>

              {/* Scanning Beam */}
              <motion.div 
                className="absolute top-0 bottom-0 w-[1px] bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)] z-20"
                animate={{ left: ['0%', '100%'] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear", repeatDelay: 1 }}
              >
                <div className="absolute bottom-0 translate-y-1/2 -translate-x-1/2 w-24 h-8 bg-gradient-to-t from-orange-500/20 to-transparent" />
              </motion.div>

            </div>

            {/* X-Axis Labels */}
            <div className="flex justify-between mt-2 text-xs text-slate-500 font-mono">
              <span>T+0</span>
              <span>T+30</span>
              <span>T+90</span>
              <span>T+180</span>
              <span>T+365</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

'use client';

import { motion } from 'framer-motion';
import { 
  Bitcoin, 
  Layers, 
  Zap, 
  Activity, 
  Network
} from 'lucide-react';
import { useEffect, useState } from 'react';

export default function CryptoMarketAnim() {
  const [blockHeight, setBlockHeight] = useState(1849201);

  useEffect(() => {
    const timer = setInterval(() => {
      setBlockHeight((prev) => prev + 1); 
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full max-w-5xl mx-auto h-[600px] bg-[#0b1120] rounded-xl border border-indigo-900/50 shadow-2xl flex flex-col overflow-hidden font-sans relative">
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10" />
      
      {/* Header */}
      <div className="h-16 border-b border-indigo-900/50 flex items-center justify-between px-8 bg-[#0f172a]/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <Bitcoin className="w-6 h-6 text-orange-500" />
          <h2 className="text-indigo-100 font-semibold text-lg">Crypto Market Intelligence</h2>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-2 text-slate-400">
            <Layers className="w-4 h-4 text-indigo-400" />
            Block: <span className="text-white">{blockHeight}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <Zap className="w-4 h-4 text-yellow-400" />
            Gas: <span className="text-white">12 gwei</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        
        {/* Left: On-Chain Data Stream */}
        <div className="space-y-4 relative z-20">
          <div className="flex items-center justify-between text-xs text-indigo-300 uppercase tracking-wider font-semibold mb-2">
            <span>Whale Alerts</span>
            <span className="flex items-center gap-1"><Activity className="w-3 h-3" /> Live</span>
          </div>
          
          {[1, 2, 3].map((i) => (
            <motion.div
              key={blockHeight + i} // key change triggers animation
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.2 }}
              className="bg-indigo-950/30 border border-indigo-500/20 p-4 rounded-xl flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center">
                  <Bitcoin className="w-4 h-4 text-orange-500" />
                </div>
                <div>
                  <div className="text-white font-mono text-sm">{(Math.random() * 100 + 50).toFixed(2)} BTC</div>
                  <div className="text-indigo-400 text-xs">Binance ➔ Unknown Wallet</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-400">Just now</div>
                <div className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full mt-1">Accumulation</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Right: DeFi/Network Visualization */}
        <div className="relative h-full flex items-center justify-center z-10 overflow-hidden">
          {/* Central Node */}
          <motion.div 
            className="w-32 h-32 rounded-full bg-indigo-600/20 border-2 border-indigo-500 flex items-center justify-center relative z-20 shadow-[0_0_50px_rgba(99,102,241,0.4)]"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Network className="w-16 h-16 text-indigo-400" />
          </motion.div>
        </div>

      </div>
    </div>
  );
}

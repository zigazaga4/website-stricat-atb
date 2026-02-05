'use client';

import { motion } from 'framer-motion';
import { 
  Wallet, 
  ShieldCheck, 
  RefreshCw, 
  Link2,
  Bot,
  LayoutDashboard,
  Activity,
  Settings,
  Globe,
  Plus
} from 'lucide-react';
import { useEffect, useState } from 'react';

const CONNECTIONS = [
  { name: 'Binance', type: 'Exchange', status: 'Connected', assets: 'BTC, ETH, USDT', icon: '🔶' },
  { name: 'Coinbase', type: 'Exchange', status: 'Syncing...', assets: 'SOL, ADA', icon: 'cB' },
  { name: 'Metamask', type: 'Wallet', status: 'Connected', assets: 'ETH, USDC', icon: '🦊' },
];

export default function MultiAccountAnim() {
  const [syncStep, setSyncStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setSyncStep((prev) => (prev + 1) % 4);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full max-w-7xl mx-auto h-[700px] bg-[#1e293b] rounded-xl border border-slate-700 shadow-2xl flex overflow-hidden font-sans">
      {/* Sidebar */}
      <div className="w-16 md:w-20 bg-[#0f172a] border-r border-slate-700 flex flex-col items-center py-6 gap-8">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Bot className="w-6 h-6 text-white" />
        </div>
        <div className="flex flex-col gap-6 w-full items-center">
          <div className="p-3 text-slate-500 hover:text-slate-300 transition-colors"><LayoutDashboard className="w-5 h-5" /></div>
          <div className="p-3 bg-slate-800 rounded-lg text-orange-400 border border-slate-700"><Link2 className="w-5 h-5" /></div>
          <div className="p-3 text-slate-500 hover:text-slate-300 transition-colors"><Activity className="w-5 h-5" /></div>
          <div className="p-3 text-slate-500 hover:text-slate-300 transition-colors"><Settings className="w-5 h-5" /></div>
        </div>
      </div>

      {/* Main Area */}
      <div className="flex-1 flex flex-col relative">
        {/* Top Bar */}
        <div className="h-16 border-b border-slate-700 flex items-center justify-between px-6 bg-[#0f172a] z-10">
          <div className="flex items-center gap-3">
            <h2 className="text-slate-200 font-semibold text-lg">Account Connections</h2>
            <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-orange-500/10 text-orange-400 border border-orange-500/20">3 ACTIVE</span>
          </div>
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" /> Connect New
          </motion.button>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-8 overflow-hidden grid grid-cols-1 md:grid-cols-2 gap-12 bg-[#1e293b]">
          
          {/* Connection List */}
          <div className="space-y-4">
            <div className="text-sm text-slate-400 font-medium mb-2">Linked Accounts</div>
            {CONNECTIONS.map((conn, i) => (
              <motion.div
                key={i}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: i * 0.2 }}
                className="p-5 rounded-xl border border-slate-700 bg-[#0f172a] flex items-center justify-between group hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl bg-[#0f172a] border border-slate-700 group-hover:border-slate-700 transition-colors`}>
                    {conn.icon}
                  </div>
                  <div>
                    <div className="font-bold text-slate-200 text-lg">{conn.name}</div>
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span className="bg-slate-800 px-1.5 py-0.5 rounded">{conn.type}</span>
                      <span>{conn.assets}</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                   <div className={`text-xs font-bold px-2 py-1 rounded-full ${
                     conn.status === 'Connected' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20 animate-pulse'
                   }`}>
                     {conn.status}
                   </div>
                   {conn.status === 'Connected' && (
                     <span className="text-[10px] text-slate-500">Last sync: 2m ago</span>
                   )}
                </div>
              </motion.div>
            ))}
            
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="p-4 border border-dashed border-slate-700 rounded-xl flex items-center justify-center text-slate-500 gap-2 cursor-pointer hover:bg-slate-900/50 hover:border-slate-700 transition-all"
            >
              <Plus className="w-4 h-4" /> Add Exchange or Wallet
            </motion.div>
          </div>

          {/* Sync Process Visualization */}
          <div className="bg-slate-900/30 rounded-2xl border border-slate-700 p-8 flex flex-col items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.05)_0%,transparent_70%)]" />
            
            {/* Central Hub Animation */}
            <div className="relative w-48 h-48 mb-8 flex items-center justify-center">
               <motion.div 
                 animate={{ rotate: 360 }}
                 transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                 className="absolute inset-0 rounded-full border border-dashed border-slate-700"
               />
               <motion.div 
                 animate={{ rotate: -360 }}
                 transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                 className="absolute inset-4 rounded-full border border-dashed border-slate-700"
               />
               <div className="w-24 h-24 bg-[#0f172a] rounded-full border border-slate-700 flex items-center justify-center z-10 shadow-2xl shadow-indigo-500/20">
                 <ShieldCheck className="w-10 h-10 text-indigo-500" />
               </div>
               
               {/* Orbiting Dots */}
               <motion.div 
                 className="absolute w-3 h-3 bg-orange-500 rounded-full shadow-[0_0_10px_orange]"
                 animate={{ rotate: 360 }}
                 style={{ offsetPath: "path('M 96, 0 a 96,96 0 1,1 0,192 a 96,96 0 1,1 0,-192')", offsetDistance: "0%" }}
                 transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
               />
            </div>

            <div className="relative z-10 w-full max-w-xs space-y-6">
              <div className="flex justify-between items-center text-slate-400 text-sm">
                <span>MiCA Compliance Check</span>
                {syncStep >= 1 ? <ShieldCheck className="w-4 h-4 text-emerald-400" /> : <div className="w-4 h-4 rounded-full border-2 border-slate-700" />}
              </div>
              <div className="flex justify-between items-center text-slate-400 text-sm">
                <span>Aggregating Balances</span>
                {syncStep >= 2 ? <RefreshCw className="w-4 h-4 text-blue-400 animate-spin" /> : <div className="w-4 h-4 rounded-full border-2 border-slate-700" />}
              </div>
              <div className="flex justify-between items-center text-slate-400 text-sm">
                <span>Updating Portfolio</span>
                {syncStep >= 3 ? <div className="w-4 h-4 bg-emerald-500 rounded-full shadow-[0_0_10px_#10b981]" /> : <div className="w-4 h-4 rounded-full border-2 border-slate-700" />}
              </div>

              {/* Progress Bar */}
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-6">
                <motion.div 
                  className="h-full bg-indigo-500 shadow-[0_0_10px_#6366f1]"
                  initial={{ width: "0%" }}
                  animate={{ width: `${(syncStep + 1) * 25}%` }}
                />
              </div>
              <div className="text-center text-xs text-slate-500 mt-2">
                Syncing with 3 nodes...
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

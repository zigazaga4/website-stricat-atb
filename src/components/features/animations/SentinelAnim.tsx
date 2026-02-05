'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  ArrowLeft, RefreshCw, AlertTriangle, AlertCircle, Info, Shield, Clock, Filter, Zap, FileText, X 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- Interfaces ---

type AlertSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
type AlertCategory = 'GREY_ZONE_ACTIVITY' | 'WHALE_MOVEMENT' | 'OPTIONS_SWEEP' | 'INSTITUTIONAL_FLOW' | 'SENTIMENT_SHIFT' | 'PATTERN_WARNING' | 'NEWS_EVENT';

interface RiskSentinelAlert {
  id: string;
  timestamp: string;
  category: AlertCategory;
  severity: AlertSeverity;
  symbol: string | null;
  title: string;
  description: string;
  data: Record<string, any>;
  isNew?: boolean;
}

type TimeRangeFilter = 'ALL' | '24H' | '48H' | '7D' | '30D';
type SeverityFilter = 'ALL' | AlertSeverity;

// --- Mock Data ---

const MOCK_ALERTS: RiskSentinelAlert[] = [
  {
    id: '1',
    timestamp: new Date().toISOString(),
    category: 'WHALE_MOVEMENT',
    severity: 'CRITICAL',
    symbol: 'BTC',
    title: 'Large Whale Movement Detected',
    description: 'A wallet dormant for 5 years moved 10,000 BTC to Coinbase Prime.',
    data: { relatedSymbols: ['ETH', 'COIN'] },
    isNew: true
  },
  {
    id: '2',
    timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
    category: 'OPTIONS_SWEEP',
    severity: 'HIGH',
    symbol: 'NVDA',
    title: 'Unusual Call Buying Activity',
    description: 'Aggressive OTM call buying detected expiring in 2 days. Volume > 5x average.',
    data: { relatedSymbols: ['AMD', 'SMH'] }
  },
  {
    id: '3',
    timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
    category: 'GREY_ZONE_ACTIVITY',
    severity: 'MEDIUM',
    symbol: 'XRP',
    title: 'Anomalous Transaction Pattern',
    description: 'Series of rapid high-frequency transactions detected across multiple DEXs.',
    data: {}
  },
  {
    id: '4',
    timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
    category: 'SENTIMENT_SHIFT',
    severity: 'LOW',
    symbol: 'AAPL',
    title: 'Social Sentiment Divergence',
    description: 'Retail sentiment turning bearish while institutional flow remains net positive.',
    data: { relatedSymbols: ['QQQ'] }
  }
];

// --- Component ---

export default function SentinelAnim() {
  const [alerts, setAlerts] = useState<RiskSentinelAlert[]>(MOCK_ALERTS);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('ALL');
  const [symbolFilter, setSymbolFilter] = useState<string>('');
  const [timeRangeFilter, setTimeRangeFilter] = useState<TimeRangeFilter>('24H');
  const [isLiveUpdating, setIsLiveUpdating] = useState(true);
  const [newAlertCount, setNewAlertCount] = useState(0);
  const [selectedAlert, setSelectedAlert] = useState<RiskSentinelAlert | null>(null);

  // Simulate live alerts
  useEffect(() => {
    if (!isLiveUpdating) return;

    const interval = setInterval(() => {
      const random = Math.random();
      if (random > 0.7) { // 30% chance every 5s
        const newAlert: RiskSentinelAlert = {
          id: Math.random().toString(36).substr(2, 9),
          timestamp: new Date().toISOString(),
          category: ['GREY_ZONE_ACTIVITY', 'WHALE_MOVEMENT', 'OPTIONS_SWEEP', 'INSTITUTIONAL_FLOW'][Math.floor(Math.random() * 4)] as AlertCategory,
          severity: ['HIGH', 'MEDIUM', 'LOW'][Math.floor(Math.random() * 3)] as AlertSeverity,
          symbol: ['BTC', 'ETH', 'SOL', 'NVDA', 'TSLA'][Math.floor(Math.random() * 5)],
          title: 'New Suspicious Activity Detected',
          description: 'AI algorithms have identified a potential anomaly in recent transaction patterns.',
          data: {},
          isNew: true
        };
        
        setAlerts(prev => [newAlert, ...prev].slice(0, 50));
        setNewAlertCount(prev => prev + 1);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [isLiveUpdating]);

  // Filter logic
  const filteredAlerts = alerts.filter(alert => {
    if (severityFilter !== 'ALL' && alert.severity !== severityFilter) return false;
    if (symbolFilter && alert.symbol && !alert.symbol.includes(symbolFilter)) return false;
    return true;
  });

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const getSeverityInfo = (severity: AlertSeverity) => {
    switch (severity) {
      case 'CRITICAL': return { icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500' };
      case 'HIGH': return { icon: AlertCircle, color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500' };
      case 'MEDIUM': return { icon: Info, color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500' };
      case 'LOW': return { icon: Shield, color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500' };
      default: return { icon: Info, color: 'text-slate-500', bg: 'bg-slate-500/10', border: 'border-slate-500' };
    }
  };

  const getCategoryDisplay = (category: AlertCategory) => {
    return category.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="w-full max-w-7xl mx-auto h-[800px] bg-[#0f0f0f] rounded-xl border border-slate-700 shadow-2xl flex overflow-hidden font-sans text-slate-200 relative">
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Header */}
        <header className="flex items-center gap-4 p-4 border-b border-[#333333] bg-[#1a1a1a]">
          <button className="p-2 rounded-lg hover:bg-white/10 text-slate-300 transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-slate-100">AI Insider Risk Sentinel</h1>
              {isLiveUpdating && (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-bold text-emerald-500 tracking-wider">LIVE</span>
                </div>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Autonomous fraud detection alerts</p>
          </div>
          <button 
            onClick={handleRefresh}
            className={`p-2 rounded-lg hover:bg-white/10 text-slate-300 transition-colors ${isRefreshing ? 'animate-spin' : ''}`}
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </header>

        {/* Filter Bar */}
        <div className="flex items-center gap-2 p-3 border-b border-[#333333] bg-[#1a1a1a] overflow-x-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as SeverityFilter[]).map((f) => (
            <button
              key={f}
              onClick={() => setSeverityFilter(f)}
              className={`px-3 py-1.5 rounded-full text-[13px] font-medium border transition-colors whitespace-nowrap ${
                severityFilter === f 
                  ? 'bg-[#6366f1] border-[#6366f1] text-white' 
                  : 'border-[#444444] text-slate-400 hover:border-[#6366f1] hover:text-[#6366f1]'
              }`}
            >
              {f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
          
          <div className="w-px h-6 bg-[#444444] mx-2" />
          
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Symbol:</span>
          <div className="relative">
            <input 
              type="text" 
              placeholder="e.g. AAPL"
              value={symbolFilter}
              onChange={(e) => setSymbolFilter(e.target.value.toUpperCase())}
              className="w-24 px-2 py-1 bg-[#1a1a1a] border border-[#444444] rounded text-xs text-slate-200 focus:border-[#6366f1] outline-none transition-colors placeholder:text-slate-600"
            />
            {symbolFilter && (
              <button onClick={() => setSymbolFilter('')} className="absolute right-1 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-slate-700 text-slate-400">
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="w-px h-6 bg-[#444444] mx-2" />

          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Time:</span>
          {(['24H', '48H', '7D', '30D'] as TimeRangeFilter[]).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRangeFilter(range)}
              className={`px-2 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                timeRangeFilter === range 
                  ? 'bg-[#6366f1] border-[#6366f1] text-white' 
                  : 'border-[#444444] text-slate-400 hover:border-[#6366f1] hover:text-[#6366f1]'
              }`}
            >
              {range}
            </button>
          ))}

          {newAlertCount > 0 && (
            <div className="ml-auto flex items-center gap-1 px-2.5 py-1 bg-[#6366f1] rounded-full animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]">
              <Zap className="w-3 h-3 text-white" />
              <span className="text-[11px] font-bold text-white">{newAlertCount} new</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#0f0f0f]" onClick={() => setNewAlertCount(0)}>
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-500">
              <div className="w-10 h-10 border-4 border-slate-700 border-t-[#6366f1] rounded-full animate-spin" />
              <p>Loading alerts...</p>
            </div>
          ) : filteredAlerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-slate-500">
              <Shield className="w-16 h-16 text-emerald-500/50" />
              <h3 className="text-xl font-semibold text-slate-200">All Clear</h3>
              <p>No risk alerts detected. The AI sentinel is monitoring.</p>
            </div>
          ) : (
            filteredAlerts.map((alert) => {
              const info = getSeverityInfo(alert.severity);
              const Icon = info.icon;
              return (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`relative bg-[#1f1f1f] rounded-xl p-4 shadow-sm border-l-4 ${info.border} hover:translate-y-[-2px] hover:shadow-lg transition-all overflow-hidden group`}
                >
                  {alert.isNew && (
                    <div className="absolute top-0 left-0 right-0 h-[3px] bg-current opacity-80 animate-pulse shadow-[0_0_10px_currentColor]" style={{ color: info.color.replace('text-', '') }} />
                  )}
                  
                  <div className="flex justify-between items-center mb-3">
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${info.bg}`}>
                      <Icon className={`w-4 h-4 ${info.color}`} />
                      <span className={`text-[11px] font-bold ${info.color}`}>{alert.severity}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      {alert.isNew && (
                        <span className="flex items-center px-1.5 py-0.5 rounded bg-gradient-to-r from-[#6366f1] to-purple-600 text-white text-[9px] font-bold uppercase tracking-wider mr-2 shadow-[0_0_8px_rgba(99,102,241,0.5)]">
                          NEW
                        </span>
                      )}
                      <Clock className="w-3 h-3" />
                      {formatTimestamp(alert.timestamp)}
                    </div>
                  </div>

                  <h4 className="text-base font-semibold text-slate-100 mb-2">{alert.title}</h4>
                  <p className="text-sm text-slate-400 mb-4 leading-relaxed">{alert.description}</p>

                  <div className="flex justify-between items-center">
                    <div className="flex gap-2 flex-wrap">
                      {alert.symbol && (
                        <span className="px-2 py-1 rounded bg-[#6366f1]/10 text-[#6366f1] text-[11px] font-medium">
                          {alert.symbol}
                        </span>
                      )}
                      {alert.data.relatedSymbols?.map((sym: string) => (
                        <span key={sym} className="px-2 py-1 rounded bg-[#6366f1]/5 text-[#818cf8] border border-[#6366f1]/20 text-[11px] font-medium">
                          {sym}
                        </span>
                      ))}
                      <span className="px-2 py-1 rounded bg-slate-500/10 text-slate-400 text-[11px] font-medium">
                        {getCategoryDisplay(alert.category)}
                      </span>
                    </div>

                    <button 
                      onClick={(e) => { e.stopPropagation(); setSelectedAlert(alert); }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] text-white text-xs font-semibold hover:shadow-[0_4px_12px_rgba(99,102,241,0.4)] hover:-translate-y-px transition-all"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Show Article
                    </button>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      {/* Article Modal */}
      <AnimatePresence>
        {selectedAlert && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 flex items-center justify-center z-50 p-6"
            onClick={() => setSelectedAlert(null)}
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#1a1a1a] rounded-2xl w-full max-w-2xl max-h-full flex flex-col shadow-2xl border border-[#333333]"
            >
              <div className="flex justify-between items-start p-6 border-b border-[#333333]">
                <div>
                  <h3 className="text-xl font-bold text-slate-100 mb-1">{selectedAlert.title}</h3>
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <span>{formatTimestamp(selectedAlert.timestamp)}</span>
                    <span>•</span>
                    <span className="text-[#6366f1]">{selectedAlert.category.replace(/_/g, ' ')}</span>
                  </div>
                </div>
                <button onClick={() => setSelectedAlert(null)} className="p-2 hover:bg-white/10 rounded-lg text-slate-400 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto">
                <div className="prose prose-invert prose-sm max-w-none">
                  <p className="text-slate-300 leading-relaxed mb-4">{selectedAlert.description}</p>
                  <div className="bg-[#1f1f1f] p-4 rounded-xl border border-[#333333]">
                    <h4 className="text-sm font-semibold text-slate-200 mb-2">Analysis Details</h4>
                    <ul className="space-y-2 text-sm text-slate-400">
                      <li className="flex justify-between">
                        <span>Risk Score:</span>
                        <span className="text-orange-500 font-bold">85/100</span>
                      </li>
                      <li className="flex justify-between">
                        <span>Confidence:</span>
                        <span className="text-emerald-500 font-bold">92%</span>
                      </li>
                      <li className="flex justify-between">
                        <span>Source:</span>
                        <span>On-chain Analysis</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

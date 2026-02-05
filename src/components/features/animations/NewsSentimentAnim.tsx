'use client';

import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, Search, TrendingUp, TrendingDown, Users, FileText, Rss, Zap, AlertCircle, Loader 
} from 'lucide-react';
import { motion } from 'framer-motion';

// --- Interfaces ---

interface SynthesizedInsights {
  fearGreedIndex: { value: number; label: string; };
  riskAssessment: { score: number; level: string; factors: string[]; };
  sentimentDivergence: { hasDivergence: boolean; publicSentiment: string; insiderSentiment: string; warning: string | null; };
  mediaAttention: { level: string; totalMentions: number; articleCount: number; buzzMultiplier: number; };
  institutionalConfidence: { score: number; level: string; insiderActivity: string; managementTone: string; };
  sectorComparison: { vsAverage: string; bullishDiff: number; newsScoreDiff: number; } | null;
  emotionalBreakdown: { optimism: number; fear: number; uncertainty: number; confidence: number; };
}

interface SentimentAnalysisResult {
  symbol: string;
  companyName: string;
  analyzedAt: string;
  social: any;
  news: any;
  insider: any;
  filings: any;
  alphaVantageNews: any;
  synthesized: SynthesizedInsights;
  overallSummary: {
    overallSentiment: 'very_positive' | 'positive' | 'neutral' | 'negative' | 'very_negative';
    confidenceScore: number;
    keyInsights: string[];
  };
}

// --- Mock Data ---

const MOCK_RESULT: SentimentAnalysisResult = {
  symbol: 'AAPL',
  companyName: 'Apple Inc.',
  analyzedAt: new Date().toISOString(),
  social: {
    summary: { totalMentions: 15420, avgScore: 0.65, avgPositiveScore: 0.82, avgNegativeScore: 0.15, sentiment: 'positive' }
  },
  news: {
    buzz: { articlesInLastWeek: 142, buzz: 2.4 },
    sentiment: { bullishPercent: 68, bearishPercent: 12 },
    overallSentiment: 'bullish'
  },
  insider: {
    summary: { avgMspr: 1.2, totalChange: -45000, sentiment: 'neutral', insiderActivity: 'small_selling' }
  },
  filings: {
    sentiment: { positive: 0.75, negative: 0.1, polarity: 0.65 },
    interpretation: { riskLevel: 'Low', confidenceLevel: 'High', overallTone: 'positive' }
  },
  alphaVantageNews: {
    summary: { totalArticles: 85, avgSentimentScore: 0.45, sentimentDistribution: { positive: 50, neutral: 30, negative: 5 } },
    articles: [
      { title: 'Apple Vision Pro demand exceeds expectations', url: '#', overallSentimentScore: 0.8, overallSentimentLabel: 'Bullish' },
      { title: 'Analyst upgrades AAPL price target to $250', url: '#', overallSentimentScore: 0.9, overallSentimentLabel: 'Bullish' },
      { title: 'Regulatory challenges in EU continue', url: '#', overallSentimentScore: -0.4, overallSentimentLabel: 'Bearish' }
    ]
  },
  synthesized: {
    fearGreedIndex: { value: 65, label: 'Greed' },
    riskAssessment: { score: 25, level: 'Low', factors: ['Stable Earnings', 'Strong Cash Flow'] },
    sentimentDivergence: { hasDivergence: false, publicSentiment: 'Bullish', insiderSentiment: 'Neutral', warning: null },
    mediaAttention: { level: 'High', totalMentions: 45000, articleCount: 320, buzzMultiplier: 2.5 },
    institutionalConfidence: { score: 85, level: 'High', insiderActivity: 'Neutral', managementTone: 'Confident' },
    sectorComparison: { vsAverage: 'Above', bullishDiff: 15, newsScoreDiff: 0.2 },
    emotionalBreakdown: { optimism: 60, fear: 10, uncertainty: 15, confidence: 15 }
  },
  overallSummary: {
    overallSentiment: 'positive',
    confidenceScore: 88,
    keyInsights: [
      'Strong retail sentiment driven by Vision Pro launch',
      'Institutional accumulation detected in dark pools',
      'Regulatory headwinds in EU remain a minor risk factor'
    ]
  }
};

// --- Component ---

export default function NewsSentimentAnim() {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SentimentAnalysisResult | null>(null);

  useEffect(() => {
    // Auto-simulate search on mount
    const simulateSearch = async () => {
      await new Promise(r => setTimeout(r, 1000));
      const text = "AAPL";
      for (let i = 0; i <= text.length; i++) {
        setQuery(text.slice(0, i));
        await new Promise(r => setTimeout(r, 150));
      }
      setIsLoading(true);
      await new Promise(r => setTimeout(r, 1500));
      setResult(MOCK_RESULT);
      setIsLoading(false);
    };
    simulateSearch();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsLoading(true);
    setTimeout(() => {
      setResult(MOCK_RESULT); // Always show mock result for demo
      setIsLoading(false);
    }, 1500);
  };

  const formatSentiment = (sentiment: string) => {
    return sentiment.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div className="w-full max-w-7xl mx-auto h-[800px] bg-[#0f0f0f] rounded-xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden font-sans text-slate-200 relative">
      
      {/* Header */}
      <header className="flex items-center gap-4 p-4 border-b border-[#333333] bg-[#1a1a1a]">
        <button className="p-2 rounded-lg hover:bg-white/10 text-slate-400 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-slate-100">AI Sentiment Detailed</h1>
          <p className="text-xs text-slate-400">Comprehensive sentiment analysis from multiple sources</p>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5">
        
        {/* Search Section */}
        <div className={`flex flex-col items-center justify-center transition-all duration-500 ${result ? 'py-4 min-h-0' : 'min-h-[400px] py-10'}`}>
          {!result && !isLoading && (
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-slate-100 mb-2">Analyze Market Sentiment</h2>
              <p className="text-slate-400">Enter a stock symbol or company name to get detailed sentiment analysis</p>
            </div>
          )}
          <form onSubmit={handleSubmit} className="flex gap-3 w-full max-w-lg">
            <input 
              type="text" 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter symbol or company (e.g., AAPL, Tesla)"
              className="flex-1 px-4 py-3 rounded-xl border border-[#444444] bg-[#1a1a1a] text-slate-100 outline-none focus:border-[#8b5cf6] focus:ring-1 focus:ring-[#8b5cf6]/20 transition-all placeholder:text-slate-500"
            />
            <button 
              type="submit" 
              disabled={isLoading || !query.trim()}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#8b5cf6] to-[#7c3aed] text-white font-semibold hover:shadow-lg hover:shadow-purple-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <Search className="w-4.5 h-4.5" />
              {isLoading ? 'Analyzing...' : 'Analyze'}
            </button>
          </form>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-10 h-10 border-4 border-[#333333] border-t-[#8b5cf6] rounded-full animate-spin" />
            <p className="text-slate-400 text-sm">Analyzing sentiment from multiple sources...</p>
          </div>
        )}

        {/* Results */}
        {result && !isLoading && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-5"
          >
            {/* Company Header */}
            <div className="flex items-center gap-4 p-5 bg-[#1a1a1a] rounded-2xl border border-[#333333] shadow-sm">
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-slate-100">{result.companyName}</h2>
                <p className="text-sm text-slate-400 mt-1">{result.symbol}</p>
              </div>
              <div className="flex flex-col items-center px-6 py-4 rounded-xl bg-gradient-to-br from-[#10b981] to-[#059669]">
                <span className="text-[10px] font-bold text-white/90 uppercase tracking-wider mb-1">Overall Sentiment</span>
                <span className="text-xl font-bold text-white capitalize">{formatSentiment(result.overallSummary.overallSentiment)}</span>
                <div className="flex items-center gap-2 mt-2">
                  <div className="w-16 h-1.5 bg-white/30 rounded-full overflow-hidden">
                    <div className="h-full bg-white rounded-full" style={{ width: `${result.overallSummary.confidenceScore}%` }} />
                  </div>
                  <span className="text-[10px] text-white/90">{result.overallSummary.confidenceScore}% confidence</span>
                </div>
              </div>
            </div>

            {/* Key Insights */}
            <div className="p-5 bg-[#1a1a1a] rounded-2xl border border-[#333333] shadow-sm">
              <h3 className="text-base font-bold text-slate-100 mb-3 flex items-center gap-2">
                <Zap className="w-4.5 h-4.5 text-amber-500" /> Key Insights
              </h3>
              <ul className="space-y-2">
                {result.overallSummary.keyInsights.map((insight, i) => (
                  <li key={i} className="flex items-start gap-2.5 p-2.5 bg-[#252525] rounded-lg text-sm text-slate-300">
                    <span className="mt-0.5">
                      {insight.includes('positive') || insight.includes('bullish') ? <TrendingUp className="w-3.5 h-3.5 text-emerald-500" /> : 
                       insight.includes('negative') || insight.includes('bearish') ? <TrendingDown className="w-3.5 h-3.5 text-red-500" /> : 
                       <AlertCircle className="w-3.5 h-3.5 text-slate-400" />}
                    </span>
                    {insight}
                  </li>
                ))}
              </ul>
            </div>

            {/* Advanced Insights Grid */}
            <div className="p-5 bg-gradient-to-br from-[#1e1e1e] to-[#252525] rounded-2xl border border-[#333333]">
              <h3 className="text-lg font-bold text-slate-100 mb-5 flex items-center gap-2">
                <Zap className="w-4.5 h-4.5 text-purple-500" /> Advanced Insights
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Fear & Greed */}
                <div className="p-4 bg-[#1a1a1a] rounded-xl border border-[#333333] relative overflow-hidden">
                  <div className="text-xs font-semibold text-slate-400 mb-3">Fear & Greed Index</div>
                  <div className="text-center">
                    <div className="text-4xl font-extrabold text-emerald-500">{result.synthesized.fearGreedIndex.value}</div>
                    <div className="h-2.5 w-full bg-[#333333] rounded-full mt-3 mb-1 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-red-500 via-amber-500 to-emerald-500" style={{ width: `${result.synthesized.fearGreedIndex.value}%` }} />
                    </div>
                    <div className="text-sm font-semibold text-slate-300">{result.synthesized.fearGreedIndex.label}</div>
                  </div>
                </div>

                {/* Risk Assessment */}
                <div className="p-4 bg-[#1a1a1a] rounded-xl border border-[#333333]">
                  <div className="text-xs font-semibold text-slate-400 mb-3">Risk Assessment</div>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-3xl font-extrabold text-emerald-500">{result.synthesized.riskAssessment.score}</span>
                    <span className="text-sm font-semibold text-slate-300">{result.synthesized.riskAssessment.level} Risk</span>
                  </div>
                  <ul className="text-xs text-slate-500 space-y-1 pl-4 list-disc">
                    {result.synthesized.riskAssessment.factors.map((f, i) => <li key={i}>{f}</li>)}
                  </ul>
                </div>

                {/* Emotional Breakdown */}
                <div className="p-4 bg-[#1a1a1a] rounded-xl border border-[#333333] col-span-1 md:col-span-2 lg:col-span-1">
                  <div className="text-xs font-semibold text-slate-400 mb-3">Emotional Breakdown</div>
                  <div className="space-y-2.5">
                    {[
                      { l: 'Optimism', v: result.synthesized.emotionalBreakdown.optimism, c: 'bg-emerald-500' },
                      { l: 'Fear', v: result.synthesized.emotionalBreakdown.fear, c: 'bg-red-500' },
                      { l: 'Uncertainty', v: result.synthesized.emotionalBreakdown.uncertainty, c: 'bg-amber-500' }
                    ].map((e, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <span className="w-20 text-xs font-medium text-slate-400">{e.l}</span>
                        <div className="flex-1 h-2 bg-[#333333] rounded-full overflow-hidden">
                          <div className={`h-full ${e.c}`} style={{ width: `${e.v}%` }} />
                        </div>
                        <span className="w-8 text-xs font-bold text-slate-300 text-right">{e.v}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Sentiment Cards Grid */}
            <div className="grid gap-4">
              {/* News Sentiment */}
              <div className="p-6 bg-[#1a1a1a] rounded-2xl border border-[#333333]">
                <div className="flex justify-between items-center mb-5 pb-3 border-b border-[#333333]">
                  <h4 className="text-[17px] font-bold text-slate-100 flex items-center gap-2.5">
                    <Rss className="w-4 h-4" /> News Sentiment
                  </h4>
                  <span className="text-[11px] font-semibold text-slate-400 bg-[#333333] px-2 py-1 rounded">ARTICLES & BUZZ</span>
                </div>
                
                <div className="mb-5">
                  <div className="text-[13px] font-medium text-slate-400 mb-2">Bullish vs Bearish</div>
                  <div className="h-3 bg-[#333333] rounded-full overflow-hidden relative">
                    <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 absolute left-0" style={{ width: `${result.news.sentiment.bullishPercent}%` }} />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-3 bg-[#252525] rounded-xl text-center">
                    <div className="text-lg font-bold text-emerald-500">{result.news.sentiment.bullishPercent}%</div>
                    <div className="text-xs text-slate-400 mt-1">Bullish</div>
                  </div>
                  <div className="p-3 bg-[#252525] rounded-xl text-center">
                    <div className="text-lg font-bold text-red-500">{result.news.sentiment.bearishPercent}%</div>
                    <div className="text-xs text-slate-400 mt-1">Bearish</div>
                  </div>
                  <div className="p-3 bg-[#252525] rounded-xl text-center">
                    <div className="text-lg font-bold text-slate-200">{result.news.buzz.articlesInLastWeek}</div>
                    <div className="text-xs text-slate-400 mt-1">Articles</div>
                  </div>
                  <div className="p-3 bg-[#252525] rounded-xl text-center">
                    <div className="text-lg font-bold text-slate-200">{result.news.buzz.buzz}x</div>
                    <div className="text-xs text-slate-400 mt-1">Buzz</div>
                  </div>
                </div>
              </div>

              {/* Social Sentiment */}
              <div className="p-6 bg-[#1a1a1a] rounded-2xl border border-[#333333]">
                <div className="flex justify-between items-center mb-5 pb-3 border-b border-[#333333]">
                  <h4 className="text-[17px] font-bold text-slate-100 flex items-center gap-2.5">
                    <Users className="w-4 h-4" /> Social Sentiment
                  </h4>
                  <span className="text-[11px] font-semibold text-slate-400 bg-[#333333] px-2 py-1 rounded">REDDIT & TWITTER</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-3 bg-[#252525] rounded-xl text-center">
                    <div className="text-lg font-bold text-slate-200">15.4K</div>
                    <div className="text-xs text-slate-400 mt-1">Mentions</div>
                  </div>
                  <div className="p-3 bg-[#252525] rounded-xl text-center">
                    <div className="text-lg font-bold text-emerald-500">0.65</div>
                    <div className="text-xs text-slate-400 mt-1">Avg Score</div>
                  </div>
                  <div className="p-3 bg-[#252525] rounded-xl text-center">
                    <div className="text-lg font-bold text-emerald-500">+0.82</div>
                    <div className="text-xs text-slate-400 mt-1">Positive</div>
                  </div>
                  <div className="p-3 bg-[#252525] rounded-xl text-center">
                    <div className="text-lg font-bold text-red-500">0.15</div>
                    <div className="text-xs text-slate-400 mt-1">Negative</div>
                  </div>
                </div>
              </div>
            </div>

          </motion.div>
        )}
      </div>
    </div>
  );
}

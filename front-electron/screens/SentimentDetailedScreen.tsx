/**
 * SentimentDetailedScreen - Detailed Sentiment Analysis
 * Displays comprehensive sentiment analysis from multiple data sources
 * Features: Symbol search, social sentiment, news sentiment, insider sentiment, SEC filings sentiment
 */

import React, { useState, useCallback } from 'react';
import { ArrowLeft, Search, TrendingUp, TrendingDown, Users, FileText, Rss, Zap, AlertCircle } from 'react-feather';
import './SentimentDetailedScreen.css';
import { API_ENDPOINTS, buildUrl } from '../config/api';
import { authService } from '../services/authService';

// Utility function to format large numbers with K, M, B suffixes
const formatLargeNumber = (num: number): string => {
  const absNum = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  if (absNum >= 1e9) return sign + (absNum / 1e9).toFixed(2) + 'B';
  if (absNum >= 1e6) return sign + (absNum / 1e6).toFixed(2) + 'M';
  if (absNum >= 1e3) return sign + (absNum / 1e3).toFixed(1) + 'K';
  return num.toFixed(2);
};

// Check if number is large (needs special formatting)
const isLargeNumber = (num: number): boolean => {
  return Math.abs(num) >= 1e4;
};

// Synthesized insights interface
interface SynthesizedInsights {
  fearGreedIndex: { value: number; label: string; };
  riskAssessment: { score: number; level: string; factors: string[]; };
  sentimentDivergence: { hasDivergence: boolean; publicSentiment: string; insiderSentiment: string; warning: string | null; };
  mediaAttention: { level: string; totalMentions: number; articleCount: number; buzzMultiplier: number; };
  institutionalConfidence: { score: number; level: string; insiderActivity: string; managementTone: string; };
  sectorComparison: { vsAverage: string; bullishDiff: number; newsScoreDiff: number; } | null;
  emotionalBreakdown: { optimism: number; fear: number; uncertainty: number; confidence: number; };
}

// Sentiment analysis result interface
interface SentimentAnalysisResult {
  symbol: string;
  companyName: string;
  analyzedAt: string;
  social: SocialSentimentData | null;
  news: NewsSentimentData | null;
  insider: InsiderSentimentData | null;
  filings: FilingsSentimentData | null;
  alphaVantageNews: AlphaVantageNewsSentiment | null;
  synthesized: SynthesizedInsights;
  overallSummary: {
    overallSentiment: 'very_positive' | 'positive' | 'neutral' | 'negative' | 'very_negative';
    confidenceScore: number;
    keyInsights: string[];
  };
  errors: string[];
}

interface SocialSentimentData {
  source: string;
  symbol: string;
  data: Array<{ atTime: string; mention: number; positiveScore: number; negativeScore: number; score: number; }>;
  summary: { totalMentions: number; avgScore: number; avgPositiveScore: number; avgNegativeScore: number; sentiment: string; };
}

interface NewsSentimentData {
  source: string;
  symbol: string;
  buzz: { articlesInLastWeek: number; weeklyAverage: number; buzz: number; };
  companyNewsScore: number;
  sentiment: { bearishPercent: number; bullishPercent: number; };
  overallSentiment: string;
}

interface InsiderSentimentData {
  source: string;
  symbol: string;
  data: Array<{ month: number; year: number; change: number; mspr: number; }>;
  summary: { avgMspr: number; totalChange: number; sentiment: string; insiderActivity: string; };
}

interface FilingsSentimentData {
  source: string;
  accessNumber: string;
  symbol: string;
  filingDate: string;
  sentiment: { negative: number; positive: number; polarity: number; uncertainty: number; };
  interpretation: { overallTone: string; riskLevel: string; confidenceLevel: string; };
}

interface AlphaVantageNewsSentiment {
  source: string;
  articles: Array<{ title: string; url: string; overallSentimentScore: number; overallSentimentLabel: string; }>;
  summary: { totalArticles: number; avgSentimentScore: number; sentiment: string; sentimentDistribution: { positive: number; negative: number; neutral: number; }; };
}

interface SentimentDetailedScreenProps {
  onClose: () => void;
  isDarkMode?: boolean;
}

export const SentimentDetailedScreen: React.FC<SentimentDetailedScreenProps> = ({ onClose, isDarkMode = false }) => {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SentimentAnalysisResult | null>(null);

  // Analyze sentiment for the given query
  const analyzeSentiment = useCallback(async () => {
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const { session } = await authService.getSession();
      if (!session?.access_token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(buildUrl(API_ENDPOINTS.SENTIMENT_ANALYZE), {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${session.access_token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: query.trim() })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to analyze sentiment');
      }

      setResult(data.data);
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [query]);

  // Handle form submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    analyzeSentiment();
  };

  // Format sentiment label for display
  const formatSentiment = (sentiment: string): string => {
    return sentiment.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div className={`sentiment-container ${isDarkMode ? 'dark' : ''}`}>
      {/* Header */}
      <div className={`sentiment-header ${isDarkMode ? 'dark' : ''}`}>
        <button className={`sentiment-back-btn ${isDarkMode ? 'dark' : ''}`} onClick={onClose}>
          <ArrowLeft size={20} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
        </button>
        <div className="sentiment-header-content">
          <h1 className={`sentiment-title ${isDarkMode ? 'dark' : ''}`}>AI Sentiment Detailed</h1>
          <p className={`sentiment-subtitle ${isDarkMode ? 'dark' : ''}`}>Comprehensive sentiment analysis from multiple sources</p>
        </div>
      </div>

      {/* Content */}
      <div className="sentiment-content">
        {/* Search Section */}
        <div className={`sentiment-search-section ${result ? 'has-results' : ''}`}>
          {!result && (
            <>
              <h2 className={`sentiment-search-title ${isDarkMode ? 'dark' : ''}`}>Analyze Market Sentiment</h2>
              <p className={`sentiment-search-description ${isDarkMode ? 'dark' : ''}`}>
                Enter a stock symbol or company name to get detailed sentiment analysis
              </p>
            </>
          )}
          <form className="sentiment-search-form" onSubmit={handleSubmit}>
            <input
              type="text"
              className={`sentiment-search-input ${isDarkMode ? 'dark' : ''}`}
              placeholder="Enter symbol or company (e.g., AAPL, Tesla)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={isLoading}
            />
            <button type="submit" className="sentiment-search-btn" disabled={isLoading || !query.trim()}>
              <Search size={18} />
              {isLoading ? 'Analyzing...' : 'Analyze'}
            </button>
          </form>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="sentiment-loading">
            <div className="loading-spinner"></div>
            <p className={isDarkMode ? 'dark' : ''}>Analyzing sentiment from multiple sources...</p>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="sentiment-error">
            <AlertCircle size={32} color="#ef4444" />
            <p>{error}</p>
          </div>
        )}

        {/* Results */}
        {result && !isLoading && (
          <div className="sentiment-results">
            {/* Company Header with Overall Sentiment */}
            <div className={`sentiment-company-header ${isDarkMode ? 'dark' : ''}`}>
              <div className="sentiment-company-info">
                <h2 className={`sentiment-company-name ${isDarkMode ? 'dark' : ''}`}>{result.companyName}</h2>
                <p className={`sentiment-company-symbol ${isDarkMode ? 'dark' : ''}`}>{result.symbol}</p>
              </div>
              <div className={`sentiment-overall-badge ${result.overallSummary.overallSentiment}`}>
                <span className="sentiment-overall-label">Overall Sentiment</span>
                <span className="sentiment-overall-value">{formatSentiment(result.overallSummary.overallSentiment)}</span>
                <div className="sentiment-confidence">
                  <div className="sentiment-confidence-bar">
                    <div className="sentiment-confidence-fill" style={{ width: `${result.overallSummary.confidenceScore}%` }}></div>
                  </div>
                  <span className="sentiment-confidence-text">{result.overallSummary.confidenceScore.toFixed(0)}% confidence</span>
                </div>
              </div>
            </div>

            {/* Key Insights */}
            {result.overallSummary.keyInsights.length > 0 && (
              <div className={`sentiment-insights ${isDarkMode ? 'dark' : ''}`}>
                <h3 className={`sentiment-insights-title ${isDarkMode ? 'dark' : ''}`}>
                  <Zap size={18} color="#f59e0b" /> Key Insights
                </h3>
                <ul className="sentiment-insights-list">
                  {result.overallSummary.keyInsights.map((insight, i) => (
                    <li key={i} className={`sentiment-insight-item ${isDarkMode ? 'dark' : ''}`}>
                      <span className="sentiment-insight-icon">
                        {insight.includes('positive') || insight.includes('bullish') || insight.includes('buying') ? 
                          <TrendingUp size={14} color="#10b981" /> : 
                          insight.includes('negative') || insight.includes('bearish') || insight.includes('selling') ?
                          <TrendingDown size={14} color="#ef4444" /> :
                          <AlertCircle size={14} color="#6b7280" />
                        }
                      </span>
                      {insight}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Synthesized Insights Section */}
            <SynthesizedInsightsCard data={result.synthesized} isDarkMode={isDarkMode} />

            {/* Sentiment Cards Grid */}
            <div className="sentiment-cards-grid">
              {/* Social Sentiment Card */}
              <SocialSentimentCard data={result.social} isDarkMode={isDarkMode} />

              {/* News Sentiment Card */}
              <NewsSentimentCard data={result.news} isDarkMode={isDarkMode} />

              {/* Insider Sentiment Card */}
              <InsiderSentimentCard data={result.insider} isDarkMode={isDarkMode} />

              {/* SEC Filings Card */}
              <FilingsSentimentCard data={result.filings} isDarkMode={isDarkMode} />

              {/* Alpha Vantage News Card */}
              <AlphaVantageNewsCard data={result.alphaVantageNews} isDarkMode={isDarkMode} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Social Sentiment Card Component
const SocialSentimentCard: React.FC<{ data: SocialSentimentData | null; isDarkMode: boolean }> = ({ data, isDarkMode }) => {
  if (!data) {
    return (
      <div className={`sentiment-card ${isDarkMode ? 'dark' : ''}`}>
        <div className="sentiment-card-header">
          <h4 className={`sentiment-card-title ${isDarkMode ? 'dark' : ''}`}><Users size={16} /> Social Sentiment</h4>
        </div>
        <div className="sentiment-no-data">No social sentiment data available</div>
      </div>
    );
  }

  const sentimentClass = data.summary.sentiment === 'positive' ? 'positive' : data.summary.sentiment === 'negative' ? 'negative' : 'neutral';
  const scorePercent = ((data.summary.avgScore + 1) / 2) * 100;

  return (
    <div className={`sentiment-card ${isDarkMode ? 'dark' : ''}`}>
      <div className="sentiment-card-header">
        <h4 className={`sentiment-card-title ${isDarkMode ? 'dark' : ''}`}><Users size={16} /> Social Sentiment</h4>
        <span className="sentiment-card-source">Reddit & Twitter</span>
      </div>
      <div className="sentiment-meter">
        <div className={`sentiment-meter-label ${isDarkMode ? 'dark' : ''}`}>Sentiment Score</div>
        <div className={`sentiment-meter-bar ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-meter-fill ${sentimentClass}`} style={{ width: `${scorePercent}%` }}></div>
        </div>
      </div>
      <div className="sentiment-stats">
        <div className={`sentiment-stat ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-stat-value ${isDarkMode ? 'dark' : ''} ${isLargeNumber(data.summary.totalMentions) ? 'large-number' : ''}`}>
            {isLargeNumber(data.summary.totalMentions) ? formatLargeNumber(data.summary.totalMentions) : data.summary.totalMentions.toLocaleString()}
          </div>
          <div className={`sentiment-stat-label ${isDarkMode ? 'dark' : ''}`}>Mentions</div>
        </div>
        <div className={`sentiment-stat ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-stat-value ${isDarkMode ? 'dark' : ''} ${sentimentClass}`}>{data.summary.avgScore.toFixed(2)}</div>
          <div className={`sentiment-stat-label ${isDarkMode ? 'dark' : ''}`}>Avg Score</div>
        </div>
        <div className={`sentiment-stat ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-stat-value positive`}>+{data.summary.avgPositiveScore.toFixed(2)}</div>
          <div className={`sentiment-stat-label ${isDarkMode ? 'dark' : ''}`}>Positive</div>
        </div>
        <div className={`sentiment-stat ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-stat-value negative`}>{data.summary.avgNegativeScore.toFixed(2)}</div>
          <div className={`sentiment-stat-label ${isDarkMode ? 'dark' : ''}`}>Negative</div>
        </div>
      </div>
    </div>
  );
};

// News Sentiment Card Component
const NewsSentimentCard: React.FC<{ data: NewsSentimentData | null; isDarkMode: boolean }> = ({ data, isDarkMode }) => {
  if (!data) {
    return (
      <div className={`sentiment-card ${isDarkMode ? 'dark' : ''}`}>
        <div className="sentiment-card-header">
          <h4 className={`sentiment-card-title ${isDarkMode ? 'dark' : ''}`}><Rss size={16} /> News Sentiment</h4>
        </div>
        <div className="sentiment-no-data">No news sentiment data available</div>
      </div>
    );
  }

  const sentimentClass = data.overallSentiment === 'bullish' ? 'positive' : data.overallSentiment === 'bearish' ? 'negative' : 'neutral';

  return (
    <div className={`sentiment-card ${isDarkMode ? 'dark' : ''}`}>
      <div className="sentiment-card-header">
        <h4 className={`sentiment-card-title ${isDarkMode ? 'dark' : ''}`}><Rss size={16} /> News Sentiment</h4>
      </div>
      <div className="sentiment-meter">
        <div className={`sentiment-meter-label ${isDarkMode ? 'dark' : ''}`}>Bullish vs Bearish</div>
        <div className={`sentiment-meter-bar ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-meter-fill ${sentimentClass}`} style={{ width: `${data.sentiment.bullishPercent}%` }}></div>
        </div>
      </div>
      <div className="sentiment-stats">
        <div className={`sentiment-stat ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-stat-value positive`}>{data.sentiment.bullishPercent.toFixed(0)}%</div>
          <div className={`sentiment-stat-label ${isDarkMode ? 'dark' : ''}`}>Bullish</div>
        </div>
        <div className={`sentiment-stat ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-stat-value negative`}>{data.sentiment.bearishPercent.toFixed(0)}%</div>
          <div className={`sentiment-stat-label ${isDarkMode ? 'dark' : ''}`}>Bearish</div>
        </div>
        <div className={`sentiment-stat ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-stat-value ${isDarkMode ? 'dark' : ''}`}>{data.buzz.articlesInLastWeek}</div>
          <div className={`sentiment-stat-label ${isDarkMode ? 'dark' : ''}`}>Articles</div>
        </div>
        <div className={`sentiment-stat ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-stat-value ${isDarkMode ? 'dark' : ''}`}>{data.buzz.buzz.toFixed(1)}x</div>
          <div className={`sentiment-stat-label ${isDarkMode ? 'dark' : ''}`}>Buzz</div>
        </div>
      </div>
    </div>
  );
};

// Insider Sentiment Card Component
const InsiderSentimentCard: React.FC<{ data: InsiderSentimentData | null; isDarkMode: boolean }> = ({ data, isDarkMode }) => {
  if (!data) {
    return (
      <div className={`sentiment-card ${isDarkMode ? 'dark' : ''}`}>
        <div className="sentiment-card-header">
          <h4 className={`sentiment-card-title ${isDarkMode ? 'dark' : ''}`}><TrendingUp size={16} /> Insider Sentiment</h4>
        </div>
        <div className="sentiment-no-data">No insider sentiment data available</div>
      </div>
    );
  }

  const sentimentClass = data.summary.sentiment === 'bullish' ? 'positive' : data.summary.sentiment === 'bearish' ? 'negative' : 'neutral';
  const msprPercent = Math.min(100, Math.max(0, (data.summary.avgMspr + 100) / 2));

  const formatActivity = (activity: string) => activity.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

  return (
    <div className={`sentiment-card ${isDarkMode ? 'dark' : ''}`}>
      <div className="sentiment-card-header">
        <h4 className={`sentiment-card-title ${isDarkMode ? 'dark' : ''}`}><TrendingUp size={16} /> Insider Sentiment</h4>
        <span className="sentiment-card-source">MSPR Score</span>
      </div>
      <div className="sentiment-meter">
        <div className={`sentiment-meter-label ${isDarkMode ? 'dark' : ''}`}>Monthly Share Purchase Ratio</div>
        <div className={`sentiment-meter-bar ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-meter-fill ${sentimentClass}`} style={{ width: `${msprPercent}%` }}></div>
        </div>
      </div>
      <div className="sentiment-stats">
        <div className={`sentiment-stat ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-stat-value ${isDarkMode ? 'dark' : ''} ${sentimentClass}`}>{data.summary.avgMspr.toFixed(1)}</div>
          <div className={`sentiment-stat-label ${isDarkMode ? 'dark' : ''}`}>Avg MSPR</div>
        </div>
        <div className={`sentiment-stat ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-stat-value ${isDarkMode ? 'dark' : ''} ${isLargeNumber(data.summary.totalChange) ? 'large-number' : ''}`}>
            {isLargeNumber(data.summary.totalChange) ? formatLargeNumber(data.summary.totalChange) : data.summary.totalChange.toLocaleString()}
          </div>
          <div className={`sentiment-stat-label ${isDarkMode ? 'dark' : ''}`}>Net Change</div>
        </div>
        <div className={`sentiment-stat ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-stat-value ${isDarkMode ? 'dark' : ''}`} style={{ fontSize: '14px', textTransform: 'capitalize' }}>{formatActivity(data.summary.insiderActivity)}</div>
          <div className={`sentiment-stat-label ${isDarkMode ? 'dark' : ''}`}>Activity</div>
        </div>
      </div>
    </div>
  );
};

// SEC Filings Sentiment Card Component
const FilingsSentimentCard: React.FC<{ data: FilingsSentimentData | null; isDarkMode: boolean }> = ({ data, isDarkMode }) => {
  if (!data) {
    return (
      <div className={`sentiment-card ${isDarkMode ? 'dark' : ''}`}>
        <div className="sentiment-card-header">
          <h4 className={`sentiment-card-title ${isDarkMode ? 'dark' : ''}`}><FileText size={16} /> SEC Filings Sentiment</h4>
        </div>
        <div className="sentiment-no-data">No SEC filings sentiment data available</div>
      </div>
    );
  }

  const toneClass = data.interpretation.overallTone === 'positive' ? 'positive' : data.interpretation.overallTone === 'negative' ? 'negative' : 'neutral';
  const polarityPercent = ((data.sentiment.polarity + 1) / 2) * 100;

  return (
    <div className={`sentiment-card ${isDarkMode ? 'dark' : ''}`}>
      <div className="sentiment-card-header">
        <h4 className={`sentiment-card-title ${isDarkMode ? 'dark' : ''}`}><FileText size={16} /> SEC Filings Sentiment</h4>
        <span className="sentiment-card-source">10-K/10-Q Analysis</span>
      </div>
      <div className="sentiment-meter">
        <div className={`sentiment-meter-label ${isDarkMode ? 'dark' : ''}`}>Filing Polarity</div>
        <div className={`sentiment-meter-bar ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-meter-fill ${toneClass}`} style={{ width: `${polarityPercent}%` }}></div>
        </div>
      </div>
      <div className="sentiment-stats">
        <div className={`sentiment-stat ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-stat-value positive`}>{(data.sentiment.positive * 100).toFixed(1)}%</div>
          <div className={`sentiment-stat-label ${isDarkMode ? 'dark' : ''}`}>Positive</div>
        </div>
        <div className={`sentiment-stat ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-stat-value negative`}>{(data.sentiment.negative * 100).toFixed(1)}%</div>
          <div className={`sentiment-stat-label ${isDarkMode ? 'dark' : ''}`}>Negative</div>
        </div>
        <div className={`sentiment-stat ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-stat-value ${isDarkMode ? 'dark' : ''}`}>{data.interpretation.riskLevel}</div>
          <div className={`sentiment-stat-label ${isDarkMode ? 'dark' : ''}`}>Risk Level</div>
        </div>
        <div className={`sentiment-stat ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-stat-value ${isDarkMode ? 'dark' : ''}`}>{data.interpretation.confidenceLevel}</div>
          <div className={`sentiment-stat-label ${isDarkMode ? 'dark' : ''}`}>Confidence</div>
        </div>
      </div>
    </div>
  );
};

// Alpha Vantage News Card Component
const AlphaVantageNewsCard: React.FC<{ data: AlphaVantageNewsSentiment | null; isDarkMode: boolean }> = ({ data, isDarkMode }) => {
  if (!data) {
    return (
      <div className={`sentiment-card ${isDarkMode ? 'dark' : ''}`}>
        <div className="sentiment-card-header">
          <h4 className={`sentiment-card-title ${isDarkMode ? 'dark' : ''}`}><Rss size={16} /> News Articles</h4>
        </div>
        <div className="sentiment-no-data">No news articles available</div>
      </div>
    );
  }

  const sentimentClass = data.summary.sentiment === 'positive' ? 'positive' : data.summary.sentiment === 'negative' ? 'negative' : 'neutral';
  const scorePercent = ((data.summary.avgSentimentScore + 1) / 2) * 100;

  return (
    <div className={`sentiment-card ${isDarkMode ? 'dark' : ''}`}>
      <div className="sentiment-card-header">
        <h4 className={`sentiment-card-title ${isDarkMode ? 'dark' : ''}`}><Rss size={16} /> News Articles</h4>
      </div>
      <div className="sentiment-meter">
        <div className={`sentiment-meter-label ${isDarkMode ? 'dark' : ''}`}>Average Sentiment Score</div>
        <div className={`sentiment-meter-bar ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-meter-fill ${sentimentClass}`} style={{ width: `${scorePercent}%` }}></div>
        </div>
      </div>
      <div className="sentiment-stats">
        <div className={`sentiment-stat ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-stat-value ${isDarkMode ? 'dark' : ''}`}>{data.summary.totalArticles}</div>
          <div className={`sentiment-stat-label ${isDarkMode ? 'dark' : ''}`}>Articles</div>
        </div>
        <div className={`sentiment-stat ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-stat-value positive`}>{data.summary.sentimentDistribution.positive}</div>
          <div className={`sentiment-stat-label ${isDarkMode ? 'dark' : ''}`}>Positive</div>
        </div>
        <div className={`sentiment-stat ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-stat-value ${isDarkMode ? 'dark' : ''}`}>{data.summary.sentimentDistribution.neutral}</div>
          <div className={`sentiment-stat-label ${isDarkMode ? 'dark' : ''}`}>Neutral</div>
        </div>
        <div className={`sentiment-stat ${isDarkMode ? 'dark' : ''}`}>
          <div className={`sentiment-stat-value negative`}>{data.summary.sentimentDistribution.negative}</div>
          <div className={`sentiment-stat-label ${isDarkMode ? 'dark' : ''}`}>Negative</div>
        </div>
      </div>
      {data.articles.length > 0 && (
        <div className="sentiment-articles-section">
          <div className={`sentiment-articles-header ${isDarkMode ? 'dark' : ''}`}>
            <Rss size={18} color="#8b5cf6" />
            <span>Recent Articles ({data.articles.length})</span>
          </div>
          <div className="sentiment-articles-list">
            {data.articles.slice(0, 8).map((article, i) => {
              const scoreClass = article.overallSentimentScore > 0.15 ? 'positive' : article.overallSentimentScore < -0.15 ? 'negative' : 'neutral';
              return (
                <div key={i} className={`sentiment-article-card ${isDarkMode ? 'dark' : ''}`}>
                  <div className="sentiment-article-content">
                    <h5 className={`sentiment-article-title ${isDarkMode ? 'dark' : ''}`}>{article.title}</h5>
                    <div className="sentiment-article-meta">
                      <span className={`sentiment-article-badge ${scoreClass}`}>{article.overallSentimentLabel}</span>
                      <span className={`sentiment-article-score ${isDarkMode ? 'dark' : ''}`}>Score: {article.overallSentimentScore.toFixed(2)}</span>
                    </div>
                  </div>
                  <button
                    className={`sentiment-article-open-btn ${isDarkMode ? 'dark' : ''}`}
                    onClick={() => window.open(article.url, '_blank')}
                  >
                    <FileText size={14} />
                    <span>Read</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// Synthesized Insights Card Component - Derived metrics from all data sources
const SynthesizedInsightsCard: React.FC<{ data: SynthesizedInsights; isDarkMode: boolean }> = ({ data, isDarkMode }) => {
  // Get color class based on fear/greed value
  const getFearGreedColor = (value: number): string => {
    if (value < 25) return '#ef4444'; // Extreme fear - red
    if (value < 45) return '#f97316'; // Fear - orange
    if (value < 55) return '#6b7280'; // Neutral - gray
    if (value < 75) return '#22c55e'; // Greed - green
    return '#10b981'; // Extreme greed - emerald
  };

  // Get color class for risk level
  const getRiskColor = (level: string): string => {
    switch (level) {
      case 'Very Low': return '#10b981';
      case 'Low': return '#22c55e';
      case 'Moderate': return '#eab308';
      case 'High': return '#f97316';
      case 'Very High': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <div className={`sentiment-synthesized-section ${isDarkMode ? 'dark' : ''}`}>
      <h3 className={`sentiment-synthesized-title ${isDarkMode ? 'dark' : ''}`}>
        <Zap size={18} color="#8b5cf6" /> Advanced Insights
      </h3>

      <div className="synthesized-grid">
        {/* Fear & Greed Index */}
        <div className={`synthesized-card fear-greed ${isDarkMode ? 'dark' : ''}`}>
          <div className="synthesized-card-header">Fear & Greed Index</div>
          <div className="fear-greed-gauge">
            <div className="fear-greed-value" style={{ color: getFearGreedColor(data.fearGreedIndex.value) }}>
              {data.fearGreedIndex.value}
            </div>
            <div className="fear-greed-bar">
              <div
                className="fear-greed-fill"
                style={{ width: `${data.fearGreedIndex.value}%`, background: `linear-gradient(90deg, #ef4444, #eab308, #22c55e)` }}
              />
              <div className="fear-greed-indicator" style={{ left: `${data.fearGreedIndex.value}%` }} />
            </div>
            <div className={`fear-greed-label ${isDarkMode ? 'dark' : ''}`}>{data.fearGreedIndex.label}</div>
          </div>
        </div>

        {/* Risk Assessment */}
        <div className={`synthesized-card ${isDarkMode ? 'dark' : ''}`}>
          <div className="synthesized-card-header">Risk Assessment</div>
          <div className="risk-score">
            <span className="risk-value" style={{ color: getRiskColor(data.riskAssessment.level) }}>
              {data.riskAssessment.score}
            </span>
            <span className={`risk-label ${isDarkMode ? 'dark' : ''}`}>{data.riskAssessment.level} Risk</span>
          </div>
          {data.riskAssessment.factors.length > 0 && (
            <ul className={`risk-factors ${isDarkMode ? 'dark' : ''}`}>
              {data.riskAssessment.factors.slice(0, 3).map((factor, i) => (
                <li key={i}>{factor}</li>
              ))}
            </ul>
          )}
        </div>

        {/* Institutional Confidence */}
        <div className={`synthesized-card ${isDarkMode ? 'dark' : ''}`}>
          <div className="synthesized-card-header">Institutional Confidence</div>
          <div className="institutional-score">
            <div className="inst-meter-bar">
              <div
                className="inst-meter-fill"
                style={{ width: `${data.institutionalConfidence.score}%`, backgroundColor: getRiskColor(data.institutionalConfidence.level === 'Very Low' ? 'Very High' : data.institutionalConfidence.level === 'Low' ? 'High' : data.institutionalConfidence.level === 'High' ? 'Low' : data.institutionalConfidence.level === 'Very High' ? 'Very Low' : 'Moderate') }}
              />
            </div>
            <div className={`inst-stats ${isDarkMode ? 'dark' : ''}`}>
              <span>Insider: {data.institutionalConfidence.insiderActivity}</span>
              <span>Mgmt Tone: {data.institutionalConfidence.managementTone}</span>
            </div>
          </div>
        </div>

        {/* Media Attention */}
        <div className={`synthesized-card ${isDarkMode ? 'dark' : ''}`}>
          <div className="synthesized-card-header">Media Attention</div>
          <div className={`media-level ${isDarkMode ? 'dark' : ''}`}>
            <span className="media-badge" style={{ backgroundColor: data.mediaAttention.level === 'Very High' || data.mediaAttention.level === 'High' ? '#8b5cf6' : '#6b7280' }}>
              {data.mediaAttention.level}
            </span>
          </div>
          <div className={`media-stats ${isDarkMode ? 'dark' : ''}`}>
            <div><strong>{formatLargeNumber(data.mediaAttention.totalMentions)}</strong> social mentions</div>
            <div><strong>{data.mediaAttention.articleCount}</strong> articles</div>
            <div><strong>{data.mediaAttention.buzzMultiplier}x</strong> buzz</div>
          </div>
        </div>

        {/* Sentiment Divergence Warning */}
        {data.sentimentDivergence.hasDivergence && data.sentimentDivergence.warning && (
          <div className={`synthesized-card divergence-warning ${isDarkMode ? 'dark' : ''}`}>
            <div className="synthesized-card-header">
              <AlertCircle size={14} color="#f97316" /> Divergence Alert
            </div>
            <p className={`divergence-text ${isDarkMode ? 'dark' : ''}`}>{data.sentimentDivergence.warning}</p>
            <div className={`divergence-comparison ${isDarkMode ? 'dark' : ''}`}>
              <span>Public: {data.sentimentDivergence.publicSentiment}</span>
              <span>Insiders: {data.sentimentDivergence.insiderSentiment}</span>
            </div>
          </div>
        )}

        {/* Sector Comparison */}
        {data.sectorComparison && (
          <div className={`synthesized-card ${isDarkMode ? 'dark' : ''}`}>
            <div className="synthesized-card-header">Sector Comparison</div>
            <div className={`sector-badge ${data.sectorComparison.vsAverage.toLowerCase()} ${isDarkMode ? 'dark' : ''}`}>
              {data.sectorComparison.vsAverage} Average
            </div>
            <div className={`sector-stats ${isDarkMode ? 'dark' : ''}`}>
              <span>Bullish: {data.sectorComparison.bullishDiff > 0 ? '+' : ''}{data.sectorComparison.bullishDiff}%</span>
              <span>Score: {data.sectorComparison.newsScoreDiff > 0 ? '+' : ''}{data.sectorComparison.newsScoreDiff}</span>
            </div>
          </div>
        )}

        {/* Emotional Breakdown */}
        <div className={`synthesized-card emotional ${isDarkMode ? 'dark' : ''}`}>
          <div className="synthesized-card-header">Emotional Breakdown</div>
          <div className="emotional-bars">
            <div className="emotion-row">
              <span className={`emotion-label ${isDarkMode ? 'dark' : ''}`}>Optimism</span>
              <div className="emotion-bar"><div className="emotion-fill optimism" style={{ width: `${data.emotionalBreakdown.optimism}%` }} /></div>
              <span className={`emotion-value ${isDarkMode ? 'dark' : ''}`}>{data.emotionalBreakdown.optimism}%</span>
            </div>
            <div className="emotion-row">
              <span className={`emotion-label ${isDarkMode ? 'dark' : ''}`}>Fear</span>
              <div className="emotion-bar"><div className="emotion-fill fear" style={{ width: `${data.emotionalBreakdown.fear}%` }} /></div>
              <span className={`emotion-value ${isDarkMode ? 'dark' : ''}`}>{data.emotionalBreakdown.fear}%</span>
            </div>
            <div className="emotion-row">
              <span className={`emotion-label ${isDarkMode ? 'dark' : ''}`}>Uncertainty</span>
              <div className="emotion-bar"><div className="emotion-fill uncertainty" style={{ width: `${data.emotionalBreakdown.uncertainty}%` }} /></div>
              <span className={`emotion-value ${isDarkMode ? 'dark' : ''}`}>{data.emotionalBreakdown.uncertainty}%</span>
            </div>
            <div className="emotion-row">
              <span className={`emotion-label ${isDarkMode ? 'dark' : ''}`}>Confidence</span>
              <div className="emotion-bar"><div className="emotion-fill confidence" style={{ width: `${data.emotionalBreakdown.confidence}%` }} /></div>
              <span className={`emotion-value ${isDarkMode ? 'dark' : ''}`}>{data.emotionalBreakdown.confidence}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


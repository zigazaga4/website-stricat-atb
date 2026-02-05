/**
 * ArticleModal - Display list of article sources from Risk Sentinel alerts
 * Clicking a source opens it in a new Electron window
 */

import React, { useMemo } from 'react';
import { X, ExternalLink, AlertCircle } from 'react-feather';
import './ArticleModal.css';

// Interface for extracted article source
export interface ArticleSource {
  name: string;
  url: string;
  logoUrl: string | null;
  headline?: string;
  datetime?: string;
}

interface ArticleModalProps {
  isOpen: boolean;
  onClose: () => void;
  alertTitle: string;
  alertData: Record<string, any>;
  isDarkMode?: boolean;
}

/**
 * Extract domain name from URL for display
 */
function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace('www.', '');
  } catch {
    return 'Unknown Source';
  }
}

/**
 * Get favicon/logo URL for a domain using Google's favicon service
 */
function getLogoUrl(url: string): string {
  try {
    const urlObj = new URL(url);
    const domain = urlObj.hostname;
    // Use Google's favicon service for reliable logo fetching
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
  } catch {
    return '';
  }
}

/**
 * Context accumulated while traversing nested objects
 */
interface ExtractionContext {
  source?: string;
  headline?: string;
  title?: string;
  description?: string;
  summary?: string;
  datetime?: string;
  form?: string;
  filedDate?: string;
  accessNumber?: string;
  symbol?: string;
}

/**
 * Build a descriptive headline from available context
 */
function buildHeadline(context: ExtractionContext, obj: any): string | undefined {
  // Priority: headline > title > description > summary > form-based
  if (context.headline) return context.headline;
  if (obj.headline) return obj.headline;
  if (context.title) return context.title;
  if (obj.title) return obj.title;
  if (context.description) return context.description;
  if (obj.description) return obj.description;
  if (context.summary) return context.summary;
  if (obj.summary) return obj.summary;

  // Build headline for SEC filings
  const form = context.form || obj.form;
  if (form) {
    const symbol = context.symbol || obj.symbol || '';
    const date = context.filedDate || obj.filedDate || '';
    const formattedDate = date ? ` filed ${new Date(date).toLocaleDateString()}` : '';
    return `SEC Form ${form}${symbol ? ` for ${symbol}` : ''}${formattedDate}`;
  }

  return undefined;
}

/**
 * Extract all article sources from alert data recursively
 * Searches through nested objects to find all URLs and their sources
 */
export function extractArticleSources(data: Record<string, any>): ArticleSource[] {
  const sources: Map<string, ArticleSource> = new Map();

  function searchObject(obj: any, context: ExtractionContext = {}): void {
    if (!obj || typeof obj !== 'object') return;

    if (Array.isArray(obj)) {
      obj.forEach(item => searchObject(item, context));
      return;
    }

    // Update context with all available metadata
    const newContext: ExtractionContext = { ...context };

    // Source name
    if (obj.source && typeof obj.source === 'string') {
      newContext.source = obj.source;
    }

    // Headlines and descriptions
    if (obj.headline && typeof obj.headline === 'string') {
      newContext.headline = obj.headline;
    }
    if (obj.title && typeof obj.title === 'string') {
      newContext.title = obj.title;
    }
    if (obj.description && typeof obj.description === 'string') {
      newContext.description = obj.description;
    }
    if (obj.summary && typeof obj.summary === 'string') {
      newContext.summary = obj.summary;
    }

    // Date/time
    if (obj.datetime) {
      newContext.datetime = typeof obj.datetime === 'number'
        ? new Date(obj.datetime * 1000).toISOString()
        : obj.datetime;
    }
    if (obj.filedDate) {
      newContext.filedDate = obj.filedDate;
    }

    // SEC filing metadata
    if (obj.form) {
      newContext.form = obj.form;
    }
    if (obj.accessNumber) {
      newContext.accessNumber = obj.accessNumber;
    }
    if (obj.symbol) {
      newContext.symbol = obj.symbol;
    }

    // Extract URL if found
    if (obj.url && typeof obj.url === 'string' && obj.url.startsWith('http')) {
      const url = obj.url;
      const domain = extractDomain(url);
      const headline = buildHeadline(newContext, obj);

      // Add or update if new entry has more info
      const existing = sources.get(url);
      if (!existing || (!existing.headline && headline)) {
        sources.set(url, {
          name: newContext.source || domain,
          url: url,
          logoUrl: getLogoUrl(url),
          headline: headline,
          datetime: newContext.datetime || newContext.filedDate,
        });
      }
    }

    // Also check for reportUrl (SEC filings)
    if (obj.reportUrl && typeof obj.reportUrl === 'string' && obj.reportUrl.startsWith('http')) {
      const url = obj.reportUrl;
      const headline = buildHeadline(newContext, obj);

      const existing = sources.get(url);
      if (!existing || (!existing.headline && headline)) {
        sources.set(url, {
          name: 'SEC.gov',
          url: url,
          logoUrl: getLogoUrl('https://sec.gov'),
          headline: headline,
          datetime: newContext.filedDate || newContext.datetime,
        });
      }
    }

    // Recurse into nested objects
    for (const value of Object.values(obj)) {
      if (typeof value === 'object') {
        searchObject(value, newContext);
      }
    }
  }

  searchObject(data);
  return Array.from(sources.values());
}

/**
 * Open article in a new Electron window
 */
function openArticleInWindow(url: string, title: string): void {
  if (window.electronAPI?.openArticleWindow) {
    window.electronAPI.openArticleWindow(url, title);
  } else {
    // Fallback to opening in browser if electronAPI not available
    window.open(url, '_blank');
  }
}

/**
 * Format datetime string for display
 */
function formatDateTime(datetime: string | undefined): string {
  if (!datetime) return '';
  try {
    const date = new Date(datetime);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return datetime;
  }
}

export const ArticleModal: React.FC<ArticleModalProps> = ({
  isOpen,
  onClose,
  alertTitle,
  alertData,
  isDarkMode = false,
}) => {
  // Extract all article sources from alert data
  const sources = useMemo(() => extractArticleSources(alertData), [alertData]);

  if (!isOpen) return null;

  return (
    <div className={`article-modal-overlay ${isDarkMode ? 'dark' : ''}`} onClick={onClose}>
      <div className={`article-modal article-modal-list ${isDarkMode ? 'dark' : ''}`} onClick={e => e.stopPropagation()}>
        {/* Modal Header */}
        <div className={`article-modal-header ${isDarkMode ? 'dark' : ''}`}>
          <div className="article-modal-title-section">
            <h2 className={`article-modal-title ${isDarkMode ? 'dark' : ''}`}>{alertTitle}</h2>
            <span className="article-modal-source-count">{sources.length} source{sources.length !== 1 ? 's' : ''}</span>
          </div>
          <button className={`article-modal-close ${isDarkMode ? 'dark' : ''}`} onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        {/* Sources List */}
        <div className={`article-sources-list ${isDarkMode ? 'dark' : ''}`}>
          {sources.length === 0 ? (
            <div className={`article-modal-empty ${isDarkMode ? 'dark' : ''}`}>
              <AlertCircle size={48} />
              <p>No article sources found for this alert.</p>
            </div>
          ) : (
            sources.map((source) => (
              <button
                key={source.url}
                className={`article-source-item ${isDarkMode ? 'dark' : ''}`}
                onClick={() => openArticleInWindow(source.url, source.headline || source.name)}
              >
                <div className="article-source-logo-container">
                  {source.logoUrl && (
                    <img
                      src={source.logoUrl}
                      alt={source.name}
                      className="article-source-logo"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  )}
                </div>
                <div className="article-source-content">
                  <span className="article-source-name">{source.name}</span>
                  {source.headline && (
                    <p className="article-source-headline">{source.headline}</p>
                  )}
                  {source.datetime && (
                    <span className="article-source-datetime">{formatDateTime(source.datetime)}</span>
                  )}
                  <span className="article-source-url">{extractDomain(source.url)}</span>
                </div>
                <ExternalLink size={18} className="article-source-icon" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

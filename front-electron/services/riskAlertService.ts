/**
 * Risk Alert Service
 * Fetches risk alerts from the Risk Sentinel API for specific symbols
 * Used to show risk indicators on trades/positions
 */

import { API_ENDPOINTS, buildUrl } from '../config/api';
import { authService } from './authService';

// Alert severity levels
export type AlertSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

// Risk alert summary for a symbol
export interface SymbolRiskSummary {
  symbol: string;
  hasHighRisk: boolean;  // Has CRITICAL or HIGH severity alerts
  alertCount: number;
  highestSeverity: AlertSeverity | null;
  alerts: RiskAlertInfo[];
}

// Simplified alert info for display
export interface RiskAlertInfo {
  id: string;
  severity: AlertSeverity;
  title: string;
  timestamp: string;
  category: string;
}

// Cache for risk summaries to avoid repeated API calls
interface RiskSummaryCache {
  data: Map<string, SymbolRiskSummary>;
  timestamp: number;
}

// Cache duration: 5 minutes
const CACHE_DURATION_MS = 5 * 60 * 1000;

// Module-level cache
let riskSummaryCache: RiskSummaryCache | null = null;

/**
 * Severity priority for comparison (higher = more severe)
 */
const SEVERITY_PRIORITY: Record<AlertSeverity, number> = {
  CRITICAL: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

/**
 * Check if cache is valid
 */
function isCacheValid(): boolean {
  if (!riskSummaryCache) return false;
  return Date.now() - riskSummaryCache.timestamp < CACHE_DURATION_MS;
}

/**
 * Get risk summaries for multiple symbols from the last 48 hours
 * Returns a map of symbol -> risk summary
 */
export async function getRiskSummariesForSymbols(symbols: string[]): Promise<Map<string, SymbolRiskSummary>> {
  // Return cached data if valid
  if (isCacheValid() && riskSummaryCache) {
    // Filter to requested symbols
    const result = new Map<string, SymbolRiskSummary>();
    for (const symbol of symbols) {
      const cached = riskSummaryCache.data.get(symbol.toUpperCase());
      if (cached) {
        result.set(symbol.toUpperCase(), cached);
      }
    }
    // If all symbols are in cache, return
    if (result.size === symbols.length) {
      return result;
    }
  }

  // Fetch fresh data from API
  const result = new Map<string, SymbolRiskSummary>();
  
  const { session } = await authService.getSession();
  if (!session?.access_token) {
    console.warn('[RiskAlertService] Not authenticated');
    return result;
  }

  // Fetch alerts for all symbols in one request
  const symbolsParam = symbols.map(s => s.toUpperCase()).join(',');
  const url = buildUrl(API_ENDPOINTS.RISK_SENTINEL_ALERTS) + `?symbols=${symbolsParam}&hoursBack=48&limit=100`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  if (!response.ok) {
    console.error('[RiskAlertService] Failed to fetch alerts:', response.status);
    return result;
  }

  const data = await response.json();
  
  if (!data.success || !data.alerts) {
    console.error('[RiskAlertService] Invalid response:', data);
    return result;
  }

  // Group alerts by symbol
  const alertsBySymbol = new Map<string, RiskAlertInfo[]>();
  
  for (const alert of data.alerts) {
    const alertInfo: RiskAlertInfo = {
      id: alert.id,
      severity: alert.severity,
      title: alert.title,
      timestamp: alert.timestamp,
      category: alert.category,
    };

    // Add to primary symbol
    if (alert.symbol) {
      const sym = alert.symbol.toUpperCase();
      if (!alertsBySymbol.has(sym)) {
        alertsBySymbol.set(sym, []);
      }
      alertsBySymbol.get(sym)!.push(alertInfo);
    }

    // Add to related symbols
    const relatedSymbols = alert.data?.relatedSymbols || [];
    for (const relSym of relatedSymbols) {
      const sym = relSym.toUpperCase();
      if (!alertsBySymbol.has(sym)) {
        alertsBySymbol.set(sym, []);
      }
      // Avoid duplicates
      if (!alertsBySymbol.get(sym)!.some(a => a.id === alertInfo.id)) {
        alertsBySymbol.get(sym)!.push(alertInfo);
      }
    }
  }

  // Build summaries for each requested symbol
  for (const symbol of symbols) {
    const sym = symbol.toUpperCase();
    const alerts = alertsBySymbol.get(sym) || [];
    
    // Find highest severity
    let highestSeverity: AlertSeverity | null = null;
    for (const alert of alerts) {
      if (!highestSeverity || SEVERITY_PRIORITY[alert.severity] > SEVERITY_PRIORITY[highestSeverity]) {
        highestSeverity = alert.severity;
      }
    }

    const summary: SymbolRiskSummary = {
      symbol: sym,
      hasHighRisk: highestSeverity === 'CRITICAL' || highestSeverity === 'HIGH',
      alertCount: alerts.length,
      highestSeverity,
      alerts,
    };

    result.set(sym, summary);
  }

  // Update cache
  riskSummaryCache = {
    data: result,
    timestamp: Date.now(),
  };

  return result;
}

/**
 * Get risk summary for a single symbol
 */
export async function getRiskSummaryForSymbol(symbol: string): Promise<SymbolRiskSummary | null> {
  const summaries = await getRiskSummariesForSymbols([symbol]);
  return summaries.get(symbol.toUpperCase()) || null;
}

/**
 * Clear the risk summary cache
 * Call this when user navigates to Risk Sentinel screen or refreshes
 */
export function clearRiskSummaryCache(): void {
  riskSummaryCache = null;
}

/**
 * Build tooltip text for a risk summary
 */
export function buildRiskTooltipText(summary: SymbolRiskSummary): string {
  if (summary.alertCount === 0) {
    return 'No risk alerts';
  }

  const lines: string[] = [];
  
  if (summary.hasHighRisk) {
    lines.push(`Risk Sentinel Alert: ${summary.highestSeverity} risk detected`);
  } else {
    lines.push(`Risk Sentinel: ${summary.alertCount} alert${summary.alertCount !== 1 ? 's' : ''}`);
  }
  
  lines.push(`Last 48 hours: ${summary.alertCount} alert${summary.alertCount !== 1 ? 's' : ''}`);
  
  // Add most recent alert title
  if (summary.alerts.length > 0) {
    const recent = summary.alerts[0];
    lines.push(`Latest: ${recent.title}`);
  }

  return lines.join('\n');
}


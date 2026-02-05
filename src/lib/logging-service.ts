/**
 * Comprehensive Logging Service for AllTradeBot Website
 * 
 * This service provides detailed logging capabilities for all website activities
 * including API calls, user actions, errors, performance metrics, and security events.
 */

import { prisma } from './prisma';
import { headers } from 'next/headers';

export type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL';

export type LogCategory = 
  | 'API'
  | 'AUTH'
  | 'DATABASE'
  | 'FRONTEND'
  | 'BACKEND'
  | 'SYSTEM'
  | 'SECURITY'
  | 'PERFORMANCE'
  | 'USER_ACTION'
  | 'EMAIL'
  | 'PAYMENT'
  | 'ANALYTICS'
  | 'DEPLOYMENT'
  | 'INTEGRATION';

export interface LogData {
  level: LogLevel;
  category: LogCategory;
  source: string;
  message: string;
  
  // Request/Response context
  method?: string;
  url?: string;
  statusCode?: number;
  responseTime?: number;
  
  // User context
  userId?: string;
  userEmail?: string;
  sessionId?: string;
  
  // Client information
  ipAddress?: string;
  userAgent?: string;
  browser?: string;
  browserVersion?: string;
  os?: string;
  osVersion?: string;
  device?: string;
  
  // Geographic information
  country?: string;
  city?: string;
  region?: string;
  
  // Error details
  errorType?: string;
  errorMessage?: string;
  errorStack?: string;
  errorCode?: string;
  
  // Performance metrics
  memoryUsage?: number;
  cpuUsage?: number;
  loadTime?: number;
  
  // Database query information
  queryType?: string;
  queryTable?: string;
  queryDuration?: number;
  queryRowsAffected?: number;
  
  // API-specific information
  apiEndpoint?: string;
  apiVersion?: string;
  apiKey?: string;
  
  // Security events
  securityEvent?: string;
  securitySeverity?: string;
  blockedReason?: string;
  
  // Business logic events
  eventType?: string;
  eventData?: Record<string, unknown>;

  // Metadata and additional context
  metadata?: Record<string, unknown>;
  tags?: string[];
  
  // Correlation and tracing
  traceId?: string;
  spanId?: string;
  parentSpanId?: string;
  
  // Environment information
  environment?: string;
  serverInstance?: string;
  deploymentVersion?: string;
}

/**
 * Parse user agent string to extract browser, OS, and device information
 */
function parseUserAgent(userAgent: string): {
  browser?: string;
  browserVersion?: string;
  os?: string;
  osVersion?: string;
  device?: string;
} {
  const result: Record<string, string> = {};
  
  // Browser detection
  if (userAgent.includes('Chrome')) {
    result.browser = 'Chrome';
    const match = userAgent.match(/Chrome\/(\d+\.\d+)/);
    if (match) result.browserVersion = match[1];
  } else if (userAgent.includes('Firefox')) {
    result.browser = 'Firefox';
    const match = userAgent.match(/Firefox\/(\d+\.\d+)/);
    if (match) result.browserVersion = match[1];
  } else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) {
    result.browser = 'Safari';
    const match = userAgent.match(/Version\/(\d+\.\d+)/);
    if (match) result.browserVersion = match[1];
  } else if (userAgent.includes('Edge')) {
    result.browser = 'Edge';
    const match = userAgent.match(/Edge\/(\d+\.\d+)/);
    if (match) result.browserVersion = match[1];
  }
  
  // OS detection
  if (userAgent.includes('Windows')) {
    result.os = 'Windows';
    if (userAgent.includes('Windows NT 10.0')) result.osVersion = '10';
    else if (userAgent.includes('Windows NT 6.3')) result.osVersion = '8.1';
    else if (userAgent.includes('Windows NT 6.2')) result.osVersion = '8';
    else if (userAgent.includes('Windows NT 6.1')) result.osVersion = '7';
  } else if (userAgent.includes('Mac OS X')) {
    result.os = 'macOS';
    const match = userAgent.match(/Mac OS X (\d+[._]\d+)/);
    if (match) result.osVersion = match[1].replace('_', '.');
  } else if (userAgent.includes('Linux')) {
    result.os = 'Linux';
  } else if (userAgent.includes('Android')) {
    result.os = 'Android';
    const match = userAgent.match(/Android (\d+\.\d+)/);
    if (match) result.osVersion = match[1];
  } else if (userAgent.includes('iOS') || userAgent.includes('iPhone') || userAgent.includes('iPad')) {
    result.os = 'iOS';
    const match = userAgent.match(/OS (\d+[._]\d+)/);
    if (match) result.osVersion = match[1].replace('_', '.');
  }
  
  // Device detection
  if (userAgent.includes('Mobile') || userAgent.includes('Android')) {
    result.device = 'mobile';
  } else if (userAgent.includes('Tablet') || userAgent.includes('iPad')) {
    result.device = 'tablet';
  } else {
    result.device = 'desktop';
  }
  
  return result;
}

/**
 * Get client IP address from request headers
 */
async function getClientIP(): Promise<string | undefined> {
  const headersList = await headers();
  
  // Check various headers for IP address
  const forwardedFor = headersList.get('x-forwarded-for');
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }
  
  const realIP = headersList.get('x-real-ip');
  if (realIP) {
    return realIP;
  }
  
  const cfConnectingIP = headersList.get('cf-connecting-ip');
  if (cfConnectingIP) {
    return cfConnectingIP;
  }
  
  return undefined;
}

/**
 * Main logging function
 */
export async function log(data: LogData): Promise<void> {
  try {
    const timestamp = new Date();
    
    // Calculate time-based partitioning fields
    const logYear = timestamp.getFullYear();
    const logMonth = timestamp.getMonth() + 1;
    const logDay = timestamp.getDate();
    const logHour = timestamp.getHours();
    const log10Min = Math.floor(timestamp.getMinutes() / 10) * 10;
    
    // Get client information if not provided
    let clientInfo: Record<string, string | undefined> = {};
    if (!data.ipAddress || !data.userAgent) {
      const headersList = await headers();
      const userAgent = headersList.get('user-agent') || undefined;
      const ipAddress = await getClientIP();
      
      clientInfo = {
        ipAddress: data.ipAddress || ipAddress,
        userAgent: data.userAgent || userAgent,
      };
      
      // Parse user agent if available
      if (clientInfo.userAgent) {
        const parsed = parseUserAgent(clientInfo.userAgent);
        clientInfo = { ...clientInfo, ...parsed };
      }
    }
    
    // Get environment
    const environment = data.environment || process.env.NODE_ENV || 'development';
    
    // Create log entry
    await prisma.log.create({
      data: {
        timestamp,
        logYear,
        logMonth,
        logDay,
        logHour,
        log10Min,
        level: data.level,
        category: data.category,
        source: data.source,
        message: data.message,
        method: data.method,
        url: data.url,
        statusCode: data.statusCode,
        responseTime: data.responseTime,
        userId: data.userId,
        userEmail: data.userEmail,
        sessionId: data.sessionId,
        ipAddress: clientInfo.ipAddress || data.ipAddress,
        userAgent: clientInfo.userAgent || data.userAgent,
        browser: clientInfo.browser || data.browser,
        browserVersion: clientInfo.browserVersion || data.browserVersion,
        os: clientInfo.os || data.os,
        osVersion: clientInfo.osVersion || data.osVersion,
        device: clientInfo.device || data.device,
        country: data.country,
        city: data.city,
        region: data.region,
        errorType: data.errorType,
        errorMessage: data.errorMessage,
        errorStack: data.errorStack,
        errorCode: data.errorCode,
        memoryUsage: data.memoryUsage,
        cpuUsage: data.cpuUsage,
        loadTime: data.loadTime,
        queryType: data.queryType,
        queryTable: data.queryTable,
        queryDuration: data.queryDuration,
        queryRowsAffected: data.queryRowsAffected,
        apiEndpoint: data.apiEndpoint,
        apiVersion: data.apiVersion,
        apiKey: data.apiKey,
        securityEvent: data.securityEvent,
        securitySeverity: data.securitySeverity,
        blockedReason: data.blockedReason,
        eventType: data.eventType,
        eventData: data.eventData as never,
        metadata: data.metadata as never,
        tags: data.tags || [],
        traceId: data.traceId,
        spanId: data.spanId,
        parentSpanId: data.parentSpanId,
        environment,
        serverInstance: data.serverInstance,
        deploymentVersion: data.deploymentVersion,
      },
    });
  } catch (error) {
    // Log to console if database logging fails
    console.error('Failed to write log to database:', error);
    console.error('Original log data:', data);
  }
}

/**
 * Convenience functions for different log levels
 */
export async function logDebug(category: LogCategory, source: string, message: string, data?: Partial<LogData>) {
  await log({ level: 'DEBUG', category, source, message, ...data });
}

export async function logInfo(category: LogCategory, source: string, message: string, data?: Partial<LogData>) {
  await log({ level: 'INFO', category, source, message, ...data });
}

export async function logWarn(category: LogCategory, source: string, message: string, data?: Partial<LogData>) {
  await log({ level: 'WARN', category, source, message, ...data });
}

export async function logError(category: LogCategory, source: string, message: string, error?: Error, data?: Partial<LogData>) {
  await log({
    level: 'ERROR',
    category,
    source,
    message,
    errorType: error?.name,
    errorMessage: error?.message,
    errorStack: error?.stack,
    ...data,
  });
}

export async function logFatal(category: LogCategory, source: string, message: string, error?: Error, data?: Partial<LogData>) {
  await log({
    level: 'FATAL',
    category,
    source,
    message,
    errorType: error?.name,
    errorMessage: error?.message,
    errorStack: error?.stack,
    ...data,
  });
}

/**
 * Log API request
 */
export async function logAPIRequest(
  endpoint: string,
  method: string,
  statusCode: number,
  responseTime: number,
  data?: Partial<LogData>
) {
  await log({
    level: statusCode >= 500 ? 'ERROR' : statusCode >= 400 ? 'WARN' : 'INFO',
    category: 'API',
    source: 'api-handler',
    message: `${method} ${endpoint} - ${statusCode}`,
    method,
    url: endpoint,
    apiEndpoint: endpoint,
    statusCode,
    responseTime,
    ...data,
  });
}

/**
 * Log security event
 */
export async function logSecurityEvent(
  event: string,
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
  message: string,
  data?: Partial<LogData>
) {
  await log({
    level: severity === 'CRITICAL' ? 'FATAL' : severity === 'HIGH' ? 'ERROR' : 'WARN',
    category: 'SECURITY',
    source: 'security-monitor',
    message,
    securityEvent: event,
    securitySeverity: severity,
    tags: ['security', event.toLowerCase()],
    ...data,
  });
}

/**
 * Log user action
 */
export async function logUserAction(
  action: string,
  userId?: string,
  userEmail?: string,
  data?: Partial<LogData>
) {
  await log({
    level: 'INFO',
    category: 'USER_ACTION',
    source: 'user-activity',
    message: `User action: ${action}`,
    userId,
    userEmail,
    eventType: action,
    tags: ['user-action', action.toLowerCase()],
    ...data,
  });
}

/**
 * Log database query
 */
export async function logDatabaseQuery(
  queryType: string,
  table: string,
  duration: number,
  rowsAffected?: number,
  data?: Partial<LogData>
) {
  await log({
    level: duration > 1000 ? 'WARN' : 'DEBUG',
    category: 'DATABASE',
    source: 'database-monitor',
    message: `${queryType} on ${table} - ${duration}ms`,
    queryType,
    queryTable: table,
    queryDuration: duration,
    queryRowsAffected: rowsAffected,
    tags: ['database', queryType.toLowerCase()],
    ...data,
  });
}

/**
 * Log performance metric
 */
export async function logPerformance(
  metric: string,
  value: number,
  unit: string,
  data?: Partial<LogData>
) {
  await log({
    level: 'INFO',
    category: 'PERFORMANCE',
    source: 'performance-monitor',
    message: `${metric}: ${value}${unit}`,
    metadata: { metric, value, unit },
    tags: ['performance', metric.toLowerCase()],
    ...data,
  });
}


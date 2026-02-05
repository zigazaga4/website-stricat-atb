/**
 * Sentry Configuration for Web/Electron
 * Centralized error tracking and performance monitoring
 */

import * as Sentry from '@sentry/browser';
import { SENTRY_DSN, SENTRY_ENABLE_DEV, IS_DEV, MODE } from '../config/env';

/**
 * Initialize Sentry for Web/Electron
 */
export function initializeSentry(): void {
  if (!SENTRY_DSN) {
    console.warn('Sentry DSN not configured - error tracking disabled');
    return;
  }

  // Skip initialization in development unless explicitly enabled
  if (IS_DEV && SENTRY_ENABLE_DEV !== 'true') {
    console.log('Sentry disabled in development mode');
    return;
  }

  Sentry.init({
    dsn: SENTRY_DSN,
    environment: MODE,

    // Performance monitoring
    tracesSampleRate: IS_DEV ? 1.0 : 0.1,

    // Attach stack trace to messages
    attachStacktrace: true,

    // Filter events before sending
    beforeSend(event, hint) {
      // Don't send events in development unless explicitly enabled
      if (IS_DEV && SENTRY_ENABLE_DEV !== 'true') {
        return null;
      }

      // Filter out known non-critical errors
      const error = hint.originalException;
      if (error && typeof error === 'object' && 'message' in error) {
        const message = String((error as Error).message);

        // Network errors that are expected
        if (
          message.includes('Network request failed') ||
          message.includes('ECONNRESET') ||
          message.includes('EPIPE') ||
          message.includes('timeout')
        ) {
          return null;
        }
      }

      return event;
    },
  });

  console.log(`Sentry initialized for Web/Electron (${MODE})`);
}

/**
 * Capture an exception with optional context
 */
export function captureException(error: Error, context?: Record<string, any>): void {
  if (context) {
    Sentry.withScope((scope) => {
      Object.entries(context).forEach(([key, value]) => {
        scope.setExtra(key, value);
      });
      Sentry.captureException(error);
    });
  } else {
    Sentry.captureException(error);
  }
}

// Type alias for severity levels
type SeverityLevel = 'fatal' | 'error' | 'warning' | 'log' | 'info' | 'debug';

/**
 * Capture a message with optional level
 */
export function captureMessage(
  message: string,
  level: SeverityLevel = 'info',
  context?: Record<string, any>
): void {
  if (context) {
    Sentry.withScope((scope) => {
      Object.entries(context).forEach(([key, value]) => {
        scope.setExtra(key, value);
      });
      Sentry.captureMessage(message, level);
    });
  } else {
    Sentry.captureMessage(message, level);
  }
}

/**
 * Set user context for error tracking
 */
export function setUser(userId: string, email?: string, username?: string): void {
  Sentry.setUser({ id: userId, email, username });
}

/**
 * Clear user context (on logout)
 */
export function clearUser(): void {
  Sentry.setUser(null);
}

/**
 * Add breadcrumb for debugging
 */
export function addBreadcrumb(
  message: string,
  category: string,
  data?: Record<string, any>,
  level: SeverityLevel = 'info'
): void {
  Sentry.addBreadcrumb({
    message,
    category,
    data,
    level,
  });
}

/**
 * Set custom tag
 */
export function setTag(key: string, value: string): void {
  Sentry.setTag(key, value);
}

/**
 * Set custom context
 */
export function setContext(name: string, context: Record<string, any>): void {
  Sentry.setContext(name, context);
}

export { Sentry };


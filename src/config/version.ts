/**
 * Application version configuration for cache management
 * 
 * This file contains version information used for cache busting
 * and ensuring browsers load the latest version of the application.
 * 
 * Update the VERSION constant when deploying new changes to force
 * browsers to clear their cache and load fresh content.
 */

// Current application version - increment this for cache busting
export const APP_VERSION = '0.1.0';

// Build timestamp for additional cache control
export const BUILD_TIMESTAMP = Date.now();

// Version string for meta tags and cache headers
export const VERSION_STRING = `v${APP_VERSION}-${BUILD_TIMESTAMP}`;

// Cache control headers configuration
export const CACHE_CONFIG = {
  // Static assets cache duration (in seconds)
  STATIC_CACHE_DURATION: 31536000, // 1 year
  
  // HTML cache duration (in seconds)
  HTML_CACHE_DURATION: 3600, // 1 hour
  
  // API cache duration (in seconds)
  API_CACHE_DURATION: 300, // 5 minutes
};

/**
 * Get version query parameter for cache busting
 * @returns Version query string to append to URLs
 */
export function getVersionQuery(): string {
  return `?v=${APP_VERSION}&t=${BUILD_TIMESTAMP}`;
}

/**
 * Get cache control header value
 * @param type - Type of content ('static', 'html', 'api')
 * @returns Cache control header value
 */
export function getCacheControl(type: 'static' | 'html' | 'api'): string {
  const durationMap = {
    static: CACHE_CONFIG.STATIC_CACHE_DURATION,
    html: CACHE_CONFIG.HTML_CACHE_DURATION,
    api: CACHE_CONFIG.API_CACHE_DURATION,
  };

  const duration = durationMap[type];
  return `public, max-age=${duration}, must-revalidate`;
}

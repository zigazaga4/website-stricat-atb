/**
 * Environment Configuration
 * Centralized environment variables for web/Electron using Vite's import.meta.env
 */

// Environment variables with fallback values for development
export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://136.255.110.194:8547';
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
export const SENTRY_DSN = import.meta.env.VITE_SENTRY_DSN || '';
export const SENTRY_ENABLE_DEV = import.meta.env.VITE_SENTRY_ENABLE_DEV || 'false';

// Environment flags
export const IS_DEV = import.meta.env.DEV;
export const IS_PROD = import.meta.env.PROD;
export const MODE = import.meta.env.MODE;


/**
 * Type definitions for environment variables
 * Uses Vite's import.meta.env for environment variables in Electron/web
 */

// Vite environment variable types
interface ImportMetaEnv {
  readonly VITE_BACKEND_URL: string;
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly VITE_SENTRY_DSN?: string;
  readonly VITE_SENTRY_ENABLE_DEV?: string;
  readonly DEV: boolean;
  readonly PROD: boolean;
  readonly MODE: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/**
 * Electron API exposed via contextBridge in preload.ts
 * Used for IPC communication between renderer and main process
 */
interface ElectronAPI {
  // Listen for Google OAuth callback from main process
  onGoogleOAuthCallback: (callback: (url: string) => void) => void;
  // Remove the Google OAuth callback listener
  removeGoogleOAuthCallback: () => void;
  // Listen for SnapTrade callback from main process (brokerage connection completed)
  onSnapTradeCallback: (callback: (data: {
    success: boolean;
    status?: string;
    authorizationId?: string;
    errorCode?: string;
    statusCode?: string;
    detail?: string;
  }) => void) => void;
  // Remove the SnapTrade callback listener
  removeSnapTradeCallback: () => void;
  // Open URL in system browser
  openExternal: (url: string) => void;
  // Get the OAuth callback port from main process
  getOAuthPort: () => Promise<number>;
  // Open article URL in a new Electron window
  openArticleWindow: (url: string, title: string) => void;
}

// Extend the Window interface to include electronAPI
declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}


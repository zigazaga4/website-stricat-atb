// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts

import { contextBridge, ipcRenderer } from 'electron';

/**
 * Expose protected methods that allow the renderer process to use
 * the ipcRenderer without exposing the entire object
 */
contextBridge.exposeInMainWorld('electronAPI', {
  // Listen for Google OAuth callback from main process
  onGoogleOAuthCallback: (callback: (url: string) => void) => {
    ipcRenderer.on('google-oauth-callback', (_event, url: string) => {
      callback(url);
    });
  },

  // Remove the Google OAuth callback listener
  removeGoogleOAuthCallback: () => {
    ipcRenderer.removeAllListeners('google-oauth-callback');
  },

  // Listen for SnapTrade callback from main process (brokerage connection completed)
  onSnapTradeCallback: (callback: (data: {
    success: boolean;
    status?: string;
    authorizationId?: string;
    errorCode?: string;
    statusCode?: string;
    detail?: string;
  }) => void) => {
    ipcRenderer.on('snaptrade-callback', (_event, data) => {
      callback(data || { success: true });
    });
  },

  // Remove the SnapTrade callback listener
  removeSnapTradeCallback: () => {
    ipcRenderer.removeAllListeners('snaptrade-callback');
  },

  // Open URL in system browser - sends to main process via IPC
  openExternal: (url: string) => {
    ipcRenderer.invoke('open-external', url);
  },

  // Get the OAuth callback port from main process
  getOAuthPort: (): Promise<number> => {
    return ipcRenderer.invoke('get-oauth-port');
  },

  // Open article URL in a new Electron window
  openArticleWindow: (url: string, title: string) => {
    ipcRenderer.invoke('open-article-window', url, title);
  },
});

/**
 * TypeScript declarations for Electron-specific elements
 */

// Electron Forge Vite plugin globals (optional - only available in Forge dev mode)
declare const MAIN_WINDOW_VITE_DEV_SERVER_URL: string | undefined;
declare const MAIN_WINDOW_VITE_NAME: string | undefined;

// Extend JSX IntrinsicElements to include webview
declare namespace JSX {
  interface IntrinsicElements {
    webview: React.DetailedHTMLProps<
      React.HTMLAttributes<HTMLWebViewElement> & {
        src?: string;
        allowpopups?: string;
        preload?: string;
        partition?: string;
        nodeintegration?: string;
        webpreferences?: string;
      },
      HTMLWebViewElement
    >;
  }
}

// Webview element interface for Electron
interface HTMLWebViewElement extends HTMLElement {
  src: string;
  allowpopups: boolean;
  // Webview methods
  loadURL(url: string, options?: { httpReferrer?: string; userAgent?: string; extraHeaders?: string }): Promise<void>;
  getURL(): string;
  getTitle(): string;
  isLoading(): boolean;
  isWaitingForResponse(): boolean;
  stop(): void;
  reload(): void;
  reloadIgnoringCache(): void;
  canGoBack(): boolean;
  canGoForward(): boolean;
  canGoToOffset(offset: number): boolean;
  clearHistory(): void;
  goBack(): void;
  goForward(): void;
  goToIndex(index: number): void;
  goToOffset(offset: number): void;
  isCrashed(): boolean;
  setUserAgent(userAgent: string): void;
  getUserAgent(): string;
  insertCSS(css: string): Promise<string>;
  executeJavaScript(code: string, userGesture?: boolean): Promise<any>;
  openDevTools(): void;
  closeDevTools(): void;
  isDevToolsOpened(): boolean;
  isDevToolsFocused(): boolean;
  inspectElement(x: number, y: number): void;
  print(): void;
  // Webview events
  addEventListener(type: 'did-start-loading', listener: () => void): void;
  addEventListener(type: 'did-stop-loading', listener: () => void): void;
  addEventListener(type: 'did-finish-load', listener: () => void): void;
  addEventListener(type: 'did-fail-load', listener: (event: { errorCode: number; errorDescription: string; validatedURL: string; isMainFrame: boolean }) => void): void;
  addEventListener(type: 'dom-ready', listener: () => void): void;
  addEventListener(type: 'page-title-updated', listener: (event: { title: string; explicitSet: boolean }) => void): void;
  addEventListener(type: 'console-message', listener: (event: { level: number; message: string; line: number; sourceId: string }) => void): void;
  removeEventListener(type: string, listener: EventListener): void;
}


/**
 * Renderer process entry point for the Electron React application.
 * This file initializes React and mounts the root App component to the DOM.
 *
 * The renderer process runs in the Chromium browser context and handles
 * all UI rendering and user interactions.
 */

import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { NotificationProvider, NotificationContainer } from './components/notifications';
import './index.css';

console.log('Renderer starting...');

// Error boundary component for catching React errors
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('React Error Boundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 20, color: 'white', backgroundColor: '#1a1a1a', minHeight: '100vh' }}>
          <h1>Something went wrong</h1>
          <pre style={{ color: '#ff6b6b', whiteSpace: 'pre-wrap' }}>
            {this.state.error?.message}
          </pre>
          <pre style={{ color: '#888', fontSize: 12, whiteSpace: 'pre-wrap' }}>
            {this.state.error?.stack}
          </pre>
        </div>
      );
    }

    return this.props.children;
  }
}

// Get the root DOM element where React will mount the application
const rootElement = document.getElementById('root');
console.log('Root element:', rootElement);

// Throw an error if the root element is not found in the DOM
if (!rootElement) {
  throw new Error('Failed to find the root element with id "root" in the DOM');
}

// Create a React root and render the App component
const root = createRoot(rootElement);
console.log('Rendering App...');

root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <NotificationProvider>
        <App />
        <NotificationContainer />
      </NotificationProvider>
    </ErrorBoundary>
  </React.StrictMode>
);

console.log('App rendered');

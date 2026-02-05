/**
 * Hook for tracking download analytics
 * Provides methods to track download events and user interactions
 */

import { useCallback } from 'react';

interface DownloadEvent {
  os: string;
  userAgent: string;
  timestamp: string;
  source: 'header' | 'mobile-menu' | 'direct';
}

export function useDownloadAnalytics() {
  /**
   * Track a download event
   * @param os - The operating system being downloaded
   * @param source - Where the download was initiated from
   */
  const trackDownload = useCallback((os: 'windows' | 'linux' | 'macos-arm64' | 'macos' | string, source: 'header' | 'mobile-menu' | 'direct' = 'direct') => {
    try {
      const event: DownloadEvent = {
        os,
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString(),
        source
      };

      // Log to console for debugging
      console.log('📥 DOWNLOAD_ANALYTICS: Download initiated', event);

      // Store in localStorage for potential future analysis
      const storageKey = 'justhemis_download_events';
      const existingEvents = JSON.parse(localStorage.getItem(storageKey) || '[]');
      existingEvents.push(event);
      
      // Keep only last 50 events to prevent storage bloat
      if (existingEvents.length > 50) {
        existingEvents.splice(0, existingEvents.length - 50);
      }
      
      localStorage.setItem(storageKey, JSON.stringify(existingEvents));
    } catch (error) {
      console.error('📥 DOWNLOAD_ANALYTICS: Failed to track download', error);
    }
  }, []);

  /**
   * Track when user opens the download dropdown
   */
  const trackDropdownOpen = useCallback(() => {
    try {
      console.log('📥 DOWNLOAD_ANALYTICS: Download dropdown opened');
    } catch (error) {
      console.error('📥 DOWNLOAD_ANALYTICS: Failed to track dropdown open', error);
    }
  }, []);

  /**
   * Get download statistics from localStorage
   * @returns Array of download events
   */
  const getDownloadStats = useCallback((): DownloadEvent[] => {
    try {
      const storageKey = 'justhemis_download_events';
      return JSON.parse(localStorage.getItem(storageKey) || '[]');
    } catch (error) {
      console.error('📥 DOWNLOAD_ANALYTICS: Failed to get download stats', error);
      return [];
    }
  }, []);

  return {
    trackDownload,
    trackDropdownOpen,
    getDownloadStats
  };
}

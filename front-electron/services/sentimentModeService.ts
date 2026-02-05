/**
 * Sentiment Mode Service
 * Manages the sentiment analysis mode setting for AI trading agents
 * When disabled, AI agents skip sentiment analysis tools for faster execution
 */

import { buildUrl, API_ENDPOINTS } from '../config/api';
import { supabase } from './authService';

export interface SentimentModeResponse {
  success: boolean;
  sentimentModeEnabled?: boolean;
  error?: string;
}

/**
 * Fetch the current sentiment mode setting
 */
export const getSentimentMode = async (): Promise<SentimentModeResponse> => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      return { success: false, error: 'Not authenticated' };
    }

    const response = await fetch(buildUrl(API_ENDPOINTS.SENTIMENT_MODE), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.error || 'Failed to fetch sentiment mode' };
    }

    return {
      success: true,
      sentimentModeEnabled: data.sentimentModeEnabled,
    };
  } catch (error: any) {
    console.error('Error fetching sentiment mode:', error);
    return { success: false, error: error.message || 'Network error' };
  }
};

/**
 * Update the sentiment mode setting
 */
export const setSentimentMode = async (enabled: boolean): Promise<SentimentModeResponse> => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      return { success: false, error: 'Not authenticated' };
    }

    const response = await fetch(buildUrl(API_ENDPOINTS.SENTIMENT_MODE), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ enabled }),
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.error || 'Failed to update sentiment mode' };
    }

    return {
      success: true,
      sentimentModeEnabled: data.sentimentModeEnabled,
    };
  } catch (error: any) {
    console.error('Error setting sentiment mode:', error);
    return { success: false, error: error.message || 'Network error' };
  }
};

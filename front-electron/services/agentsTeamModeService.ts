/**
 * AI Agents Team Mode Service
 * Manages the user's AI Agents Team mode setting (enabled/disabled)
 * When enabled, AI can start the multi-agent research team for comprehensive analysis
 * When disabled, AI responds faster but without the agents team capability
 */

import { buildUrl, API_ENDPOINTS } from '../config/api';
import { supabase } from './authService';

export interface AgentsTeamModeResponse {
  success: boolean;
  agentsTeamModeEnabled?: boolean;
  error?: string;
}

/**
 * Fetch the user's current AI Agents Team mode setting
 */
export const getAgentsTeamMode = async (): Promise<AgentsTeamModeResponse> => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      return { success: false, error: 'Not authenticated' };
    }

    const response = await fetch(buildUrl(API_ENDPOINTS.AGENTS_TEAM_MODE), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.error || 'Failed to fetch agents team mode' };
    }

    return {
      success: true,
      agentsTeamModeEnabled: data.agentsTeamModeEnabled,
    };
  } catch (error: any) {
    console.error('Error fetching agents team mode:', error);
    return { success: false, error: error.message || 'Network error' };
  }
};

/**
 * Update the user's AI Agents Team mode setting
 */
export const setAgentsTeamMode = async (enabled: boolean): Promise<AgentsTeamModeResponse> => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      return { success: false, error: 'Not authenticated' };
    }

    const response = await fetch(buildUrl(API_ENDPOINTS.AGENTS_TEAM_MODE), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ enabled }),
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.error || 'Failed to update agents team mode' };
    }

    return {
      success: true,
      agentsTeamModeEnabled: data.agentsTeamModeEnabled,
    };
  } catch (error: any) {
    console.error('Error setting agents team mode:', error);
    return { success: false, error: error.message || 'Network error' };
  }
};

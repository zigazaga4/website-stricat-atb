import { supabase } from './authService';

/**
 * App Configuration Service
 * Fetches public configuration from Supabase
 */
export class AppConfigService {
  private cache: Map<string, string> = new Map();

  /**
   * Get a configuration value by key
   */
  async getConfig(key: string): Promise<string | null> {
    // Check cache first
    if (this.cache.has(key)) {
      return this.cache.get(key)!;
    }

    try {
      const { data, error } = await supabase
        .from('app_config')
        .select('config_value')
        .eq('config_key', key)
        .single();

      if (error) {
        console.error('Error fetching app config:', error);
        return null;
      }

      if (data) {
        this.cache.set(key, data.config_value);
        return data.config_value;
      }

      return null;
    } catch (error) {
      console.error('Error in getConfig:', error);
      return null;
    }
  }

  /**
   * Get the server URL
   */
  async getServerUrl(): Promise<string> {
    const url = await this.getConfig('SERVER_URL');
    return url || 'http://136.255.110.194:8547'; // Fallback to new server
  }

  /**
   * Get the server unavailable message
   * Fetched from Supabase when server connection fails
   */
  async getServerUnavailableMessage(): Promise<string> {
    const message = await this.getConfig('SERVER_UNAVAILABLE_MESSAGE');
    if (!message) {
      throw new Error('SERVER_UNAVAILABLE_MESSAGE not configured in app_config');
    }
    return message;
  }

  /**
   * Clear the cache
   */
  clearCache(): void {
    this.cache.clear();
  }
}

export const appConfigService = new AppConfigService();


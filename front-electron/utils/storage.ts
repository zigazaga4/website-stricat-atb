/**
 * Web Storage Adapter
 * Provides localStorage wrapper with AsyncStorage-compatible API
 * for seamless migration from React Native
 */

/**
 * Storage interface compatible with Supabase's storage requirement
 */
export interface StorageAdapter {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
}

/**
 * Web localStorage adapter with async API
 * Compatible with Supabase auth storage requirements
 */
export const webStorage: StorageAdapter = {
  getItem: async (key: string): Promise<string | null> => {
    return localStorage.getItem(key);
  },
  setItem: async (key: string, value: string): Promise<void> => {
    localStorage.setItem(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    localStorage.removeItem(key);
  },
};

/**
 * Direct localStorage access for synchronous operations
 */
export const syncStorage = {
  getItem: (key: string): string | null => {
    return localStorage.getItem(key);
  },
  setItem: (key: string, value: string): void => {
    localStorage.setItem(key, value);
  },
  removeItem: (key: string): void => {
    localStorage.removeItem(key);
  },
  clear: (): void => {
    localStorage.clear();
  },
  getAllKeys: (): string[] => {
    return Object.keys(localStorage);
  },
};


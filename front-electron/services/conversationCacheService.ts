/**
 * Conversation Cache Service
 * In-memory LRU (Least Recently Used) cache for conversation messages
 * Provides instant access to recently viewed conversations without network requests
 */

import { syncStorage } from '../utils/storage';
import type { Message, ApiMessage } from '../types';

// Cache entry structure containing both UI messages and API format
interface CachedConversation {
  messages: Message[];
  apiMessages: ApiMessage[];
  totalCount: number; // Total messages in database (for pagination)
  timestamp: number; // Unix timestamp for LRU tracking
}

// Constants for cache configuration
const MAX_MEMORY_CACHE_SIZE = 10; // Maximum conversations to keep in memory
const MAX_STORAGE_CACHE_SIZE = 20; // Maximum conversations to persist in AsyncStorage
const STORAGE_KEY_PREFIX = 'conv_cache_v2_'; // v2: Added totalCount for pagination
const STORAGE_INDEX_KEY = 'conv_cache_index_v2'; // v2: New index for cache version
const CACHE_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours cache expiry

/**
 * LRU Cache implementation for conversation data
 * Maintains both in-memory cache for instant access and AsyncStorage for persistence
 */
class ConversationCacheService {
  // In-memory LRU cache using Map (maintains insertion order)
  private memoryCache: Map<string, CachedConversation> = new Map();

  /**
   * Get conversation from cache (memory first, then storage)
   * Returns null if not found or expired
   */
  async get(conversationId: string): Promise<CachedConversation | null> {
    // Check memory cache first (fastest)
    const memoryEntry = this.memoryCache.get(conversationId);
    if (memoryEntry) {
      // Check if expired
      if (Date.now() - memoryEntry.timestamp > CACHE_EXPIRY_MS) {
        this.memoryCache.delete(conversationId);
        return null;
      }
      // Move to end of Map to mark as recently used (LRU behavior)
      this.memoryCache.delete(conversationId);
      this.memoryCache.set(conversationId, { ...memoryEntry, timestamp: Date.now() });
      return memoryEntry;
    }

    // Check localStorage as fallback
    try {
      const storageKey = `${STORAGE_KEY_PREFIX}${conversationId}`;
      const storedData = syncStorage.getItem(storageKey);
      if (storedData) {
        const parsed: CachedConversation = JSON.parse(storedData);
        // Check expiry
        if (Date.now() - parsed.timestamp > CACHE_EXPIRY_MS) {
          syncStorage.removeItem(storageKey);
          return null;
        }
        // Promote to memory cache for faster subsequent access
        this.setMemory(conversationId, parsed.messages, parsed.apiMessages, parsed.totalCount || parsed.messages.length);
        return parsed;
      }
    } catch (error) {
      console.error('Error reading from localStorage cache:', error);
    }

    return null;
  }

  /**
   * Set conversation in both memory and storage cache
   * @param totalCount - Total messages in database for pagination (defaults to messages.length if unknown)
   */
  async set(conversationId: string, messages: Message[], apiMessages: ApiMessage[], totalCount?: number): Promise<void> {
    const count = totalCount ?? messages.length;
    // Set in memory cache
    this.setMemory(conversationId, messages, apiMessages, count);
    // Persist to localStorage asynchronously (non-blocking)
    this.persistToStorage(conversationId, messages, apiMessages, count).catch(error => {
      console.error('Error persisting to localStorage:', error);
    });
  }

  /**
   * Set only in memory cache (for quick updates during conversation)
   * @param totalCount - Total messages in database for pagination
   */
  setMemory(conversationId: string, messages: Message[], apiMessages: ApiMessage[], totalCount: number): void {
    // Evict oldest entry if cache is full (LRU eviction)
    if (this.memoryCache.size >= MAX_MEMORY_CACHE_SIZE && !this.memoryCache.has(conversationId)) {
      const oldestKey = this.memoryCache.keys().next().value;
      if (oldestKey) {
        this.memoryCache.delete(oldestKey);
      }
    }
    // Add or update entry
    this.memoryCache.set(conversationId, {
      messages,
      apiMessages,
      totalCount,
      timestamp: Date.now(),
    });
  }

  /**
   * Persist conversation to localStorage for cross-session caching
   */
  private async persistToStorage(conversationId: string, messages: Message[], apiMessages: ApiMessage[], totalCount: number): Promise<void> {
    const storageKey = `${STORAGE_KEY_PREFIX}${conversationId}`;
    const entry: CachedConversation = {
      messages,
      apiMessages,
      totalCount,
      timestamp: Date.now(),
    };
    syncStorage.setItem(storageKey, JSON.stringify(entry));
    // Update index and enforce storage limit
    this.updateStorageIndex(conversationId);
  }

  /**
   * Maintain storage index and enforce size limit
   */
  private updateStorageIndex(conversationId: string): void {
    try {
      const indexData = syncStorage.getItem(STORAGE_INDEX_KEY);
      let index: string[] = indexData ? JSON.parse(indexData) : [];
      // Remove if exists (to move to end)
      index = index.filter(id => id !== conversationId);
      index.push(conversationId);
      // Evict oldest if over limit
      while (index.length > MAX_STORAGE_CACHE_SIZE) {
        const oldestId = index.shift();
        if (oldestId) {
          syncStorage.removeItem(`${STORAGE_KEY_PREFIX}${oldestId}`);
        }
      }
      syncStorage.setItem(STORAGE_INDEX_KEY, JSON.stringify(index));
    } catch (error) {
      console.error('Error updating storage index:', error);
    }
  }

  /**
   * Remove a specific conversation from cache (when deleted)
   */
  async remove(conversationId: string): Promise<void> {
    this.memoryCache.delete(conversationId);
    try {
      syncStorage.removeItem(`${STORAGE_KEY_PREFIX}${conversationId}`);
    } catch (error) {
      console.error('Error removing from localStorage:', error);
    }
  }

  /**
   * Clear all cache data (on logout)
   */
  async clear(): Promise<void> {
    this.memoryCache.clear();
    try {
      const indexData = syncStorage.getItem(STORAGE_INDEX_KEY);
      if (indexData) {
        const index: string[] = JSON.parse(indexData);
        index.forEach(id => syncStorage.removeItem(`${STORAGE_KEY_PREFIX}${id}`));
        syncStorage.removeItem(STORAGE_INDEX_KEY);
      }
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  }

  /**
   * Prefetch multiple conversations into cache (for background loading)
   */
  prefetch(conversationIds: string[], fetchFunction: (id: string) => Promise<{messages: Message[], apiMessages: ApiMessage[]} | null>): void {
    // Limit concurrent prefetch requests
    const idsToFetch = conversationIds.slice(0, 3);
    idsToFetch.forEach(async (id) => {
      // Skip if already cached
      if (this.memoryCache.has(id)) return;
      try {
        const result = await fetchFunction(id);
        if (result) {
          await this.set(id, result.messages, result.apiMessages);
        }
      } catch (error) {
        // Silently fail prefetch - non-critical operation
      }
    });
  }
}

// Export singleton instance
export const conversationCacheService = new ConversationCacheService();


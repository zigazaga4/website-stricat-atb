/**
 * Streaming Service
 * Handles Server-Sent Events (SSE) streaming from the backend
 * Supports aborting streams mid-generation via abort() method
 * Supports guest mode with guest chat endpoint
 */

import { buildUrl, API_ENDPOINTS } from '../config/api';
import { supabase, getGuestSessionToken, isGuestMode } from './authService';
import { captureException, addBreadcrumb } from '../utils/sentry';

export interface StreamChunk {
  type: 'text' | 'thinking' | 'tool_call_start' | 'tool_call_delta' | 'tool_call_end' | 'tool_result' | 'tool_approval_required' | 'narrator_message' | 'done' | 'error' | 'aborted';
  content?: string;
  toolCallId?: string;
  toolName?: string;
  toolArguments?: string;
  toolResult?: any;
  index?: number;
  error?: string;
  requiresApproval?: boolean;
  narratorMessage?: string;
  isComplete?: boolean; // For thinking blocks
}

export class StreamingService {
  // Store the current XHR request for abort capability
  private currentXhr: XMLHttpRequest | null = null;
  // Flag to track if stream was aborted by user
  private isAborted: boolean = false;

  /**
   * Abort the current streaming request
   * This will close the connection and signal the backend to stop generation
   */
  abort(): void {
    if (this.currentXhr) {
      this.isAborted = true;
      this.currentXhr.abort();
      this.currentXhr = null;
      addBreadcrumb('Stream aborted by user', 'streaming', { action: 'abort' });
    }
  }

  /**
   * Check if there is an active stream that can be aborted
   */
  isStreaming(): boolean {
    return this.currentXhr !== null;
  }

  /**
   * Stream chat messages from the backend
   * Supports both authenticated users and guest mode
   * @param message User message
   * @param conversationHistory Previous messages
   * @param conversationId Conversation ID
   * @param onChunk Callback for each chunk received
   * @param enabledAssetClasses Optional array of enabled asset classes for tool filtering
   * @param sentimentEnabled Optional boolean to enable/disable sentiment analysis tools
   */
  async streamChat(
    message: string,
    conversationHistory: any[],
    conversationId: string,
    onChunk: (chunk: StreamChunk) => void,
    enabledAssetClasses?: string[],
    sentimentEnabled?: boolean
  ): Promise<void> {
    return new Promise(async (resolve, reject) => {
      // Reset abort flag for new stream
      this.isAborted = false;

      // Check if in guest mode
      const guestMode = isGuestMode();
      const guestToken = getGuestSessionToken();

      // If in guest mode, use guest chat endpoint
      if (guestMode && guestToken) {
        console.log('[StreamingService] Using guest chat endpoint');
        return this.streamGuestChat(message, conversationHistory, guestToken, onChunk, resolve, reject);
      }

      // Get the current session token for authenticated users
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      if (sessionError || !session) {
        reject(new Error('Not authenticated. Please sign in.'));
        return;
      }

      const xhr = new XMLHttpRequest();
      // Store XHR reference for abort capability
      this.currentXhr = xhr;
      let buffer = '';

      xhr.open('POST', buildUrl(API_ENDPOINTS.CHAT_STREAM), true);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.setRequestHeader('Authorization', `Bearer ${session.access_token}`);

      // Send enabled asset classes for tool filtering (empty = all classes)
      if (enabledAssetClasses && enabledAssetClasses.length > 0) {
        xhr.setRequestHeader('X-Enabled-Asset-Classes', enabledAssetClasses.join(','));
      }

      // Send sentiment enabled setting (only send if explicitly set to false)
      if (sentimentEnabled !== undefined) {
        xhr.setRequestHeader('X-Sentiment-Enabled', sentimentEnabled.toString());
      }

      // Handle progress events (streaming data)
      let incompleteChunk = '';

      xhr.onprogress = () => {
        // Get the new data since last progress event
        const newData = xhr.responseText.substring(buffer.length);
        buffer = xhr.responseText;

        // Combine with any incomplete chunk from previous iteration
        const fullData = incompleteChunk + newData;
        const lines = fullData.split('\n');

        // Keep the last line if it doesn't end with newline (might be incomplete)
        if (!fullData.endsWith('\n')) {
          incompleteChunk = lines.pop() || '';
        } else {
          incompleteChunk = '';
        }

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6).trim();

            if (!data) continue;

            try {
              const chunk: StreamChunk = JSON.parse(data);

              // Chunk logging removed for cleaner console
              onChunk(chunk);

              // Stop if done
              if (chunk.type === 'done') {
                resolve();
                return;
              } else if (chunk.type === 'error') {
                reject(new Error(chunk.error || 'Stream error'));
                return;
              }
            } catch (e) {
              // Only log error if it's not an incomplete JSON (which is expected)
              if (!data.includes('{') || data.trim().endsWith('}')) {
                console.error('Error parsing SSE chunk:', e, 'Data:', data.substring(0, 100));
              }
            }
          }
        }
      };

      // Handle completion
      xhr.onload = () => {
        // Clear XHR reference on completion
        this.currentXhr = null;

        if (xhr.status >= 200 && xhr.status < 300) {
          addBreadcrumb('Chat stream completed', 'streaming', {
            conversationId,
            messageLength: message.length,
          });
          resolve();
        } else {
          const error = new Error(`HTTP error! status: ${xhr.status}`);
          captureException(error, {
            conversationId,
            status: xhr.status,
            responseText: xhr.responseText?.substring(0, 200),
          });
          reject(error);
        }
      };

      // Handle abort event - triggered when abort() is called
      xhr.onabort = () => {
        this.currentXhr = null;
        addBreadcrumb('Chat stream aborted by user', 'streaming', {
          conversationId,
          messageLength: message.length,
        });
        // Notify the UI that stream was aborted
        onChunk({
          type: 'aborted',
          content: 'Generation stopped by user',
        });
        // Resolve instead of reject - abort is a user action, not an error
        resolve();
      };

      // Handle errors
      xhr.onerror = () => {
        // Clear XHR reference on error
        this.currentXhr = null;

        // If aborted by user, don't treat as error
        if (this.isAborted) {
          onChunk({
            type: 'aborted',
            content: 'Generation stopped by user',
          });
          resolve();
          return;
        }

        const error = new Error('Network error');
        console.error('Streaming error:', error);

        captureException(error, {
          conversationId,
          messageLength: message.length,
          context: 'streamChat',
        });

        onChunk({
          type: 'error',
          error: error.message,
        });
        reject(error);
      };

      // Send request
      xhr.send(JSON.stringify({
        message,
        conversationHistory,
        conversationId,
      }));
    });
  }

  /**
   * Stream chat messages for guest users using the guest AI agent
   * This agent has NO function calls - only explains the app
   * @param message User message
   * @param conversationHistory Previous messages
   * @param guestToken Guest session token
   * @param onChunk Callback for each chunk received
   * @param resolve Promise resolve function
   * @param reject Promise reject function
   */
  private streamGuestChat(
    message: string,
    conversationHistory: any[],
    guestToken: string,
    onChunk: (chunk: StreamChunk) => void,
    resolve: () => void,
    reject: (error: Error) => void
  ): void {
    const xhr = new XMLHttpRequest();
    this.currentXhr = xhr;
    let buffer = '';

    xhr.open('POST', buildUrl(API_ENDPOINTS.GUEST_CHAT), true);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.setRequestHeader('x-guest-token', guestToken);

    let incompleteChunk = '';

    xhr.onprogress = () => {
      const newData = xhr.responseText.substring(buffer.length);
      buffer = xhr.responseText;

      const fullData = incompleteChunk + newData;
      const lines = fullData.split('\n');

      if (!fullData.endsWith('\n')) {
        incompleteChunk = lines.pop() || '';
      } else {
        incompleteChunk = '';
      }

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6).trim();

          if (!data) continue;

          try {
            const chunk: StreamChunk = JSON.parse(data);
            onChunk(chunk);

            if (chunk.type === 'done') {
              resolve();
              return;
            } else if (chunk.type === 'error') {
              reject(new Error(chunk.error || 'Stream error'));
              return;
            }
          } catch (e) {
            // Ignore incomplete JSON chunks
            if (!data.includes('{') || data.trim().endsWith('}')) {
              console.error('Error parsing SSE chunk:', e, 'Data:', data.substring(0, 100));
            }
          }
        }
      }
    };

    xhr.onload = () => {
      this.currentXhr = null;

      if (xhr.status >= 200 && xhr.status < 300) {
        addBreadcrumb('Guest chat stream completed', 'streaming', {
          messageLength: message.length,
        });
        resolve();
      } else {
        const error = new Error(`HTTP error! status: ${xhr.status}`);
        captureException(error, {
          status: xhr.status,
          responseText: xhr.responseText?.substring(0, 200),
        });
        reject(error);
      }
    };

    xhr.onabort = () => {
      this.currentXhr = null;
      addBreadcrumb('Guest chat stream aborted by user', 'streaming', {
        messageLength: message.length,
      });
      onChunk({
        type: 'aborted',
        content: 'Generation stopped by user',
      });
      resolve();
    };

    xhr.onerror = () => {
      this.currentXhr = null;

      if (this.isAborted) {
        onChunk({
          type: 'aborted',
          content: 'Generation stopped by user',
        });
        resolve();
        return;
      }

      const error = new Error('Network error');
      console.error('Guest streaming error:', error);

      captureException(error, {
        messageLength: message.length,
        context: 'streamGuestChat',
      });

      onChunk({
        type: 'error',
        error: error.message,
      });
      reject(error);
    };

    // Send request with guest message format
    xhr.send(JSON.stringify({
      message,
      conversationHistory,
    }));
  }
}

export const streamingService = new StreamingService();


import { appConfigService } from './appConfigService';

/**
 * Server Status Service
 * Checks server connectivity and fetches configurable message from Supabase when unavailable
 */

export interface ServerStatus {
  isAvailable: boolean;
  message: string | null;
}

// Interval ID for periodic checks
let checkIntervalId: number | null = null;

// Listeners for status changes
type StatusListener = (status: ServerStatus) => void;
const listeners: Set<StatusListener> = new Set();

// Current status cache
let currentStatus: ServerStatus = {
  isAvailable: true,
  message: null,
};

// Flag to track if API config has been initialized
let apiConfigInitialized = false;

/**
 * Mark API config as initialized - called after initializeApiConfig completes
 */
export function markApiConfigInitialized(): void {
  apiConfigInitialized = true;
}

/**
 * Check if the server is available by calling the health endpoint
 */
async function checkServerHealth(): Promise<boolean> {
  // Get the server URL directly from Supabase to ensure we have the correct URL
  // This works independently of whether initializeApiConfig has been called
  let serverUrl: string;
  try {
    serverUrl = await appConfigService.getServerUrl();
    if (!serverUrl) {
      console.log('[ServerStatusService] No server URL configured in Supabase');
      return false;
    }
  } catch (error) {
    console.log('[ServerStatusService] Failed to get server URL from Supabase:', error);
    return false;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

  try {
    console.log('[ServerStatusService] Checking health at:', `${serverUrl}/api/health`);
    const response = await fetch(`${serverUrl}/api/health`, {
      method: 'GET',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    console.log('[ServerStatusService] Health check result:', response.ok);
    return response.ok;
  } catch (error) {
    clearTimeout(timeoutId);
    console.log('[ServerStatusService] Health check failed:', error);
    return false;
  }
}

/**
 * Check server status and notify listeners if changed
 */
async function checkAndNotify(): Promise<void> {
  const isAvailable = await checkServerHealth();

  console.log('[ServerStatusService] checkAndNotify - isAvailable:', isAvailable, 'currentStatus.isAvailable:', currentStatus.isAvailable);

  // Only update if status changed
  if (isAvailable !== currentStatus.isAvailable) {
    if (!isAvailable) {
      // Server became unavailable - fetch message from Supabase
      let message: string;
      try {
        message = await appConfigService.getServerUnavailableMessage();
        console.log('[ServerStatusService] Got unavailable message from Supabase:', message);
      } catch (error) {
        console.error('[ServerStatusService] Failed to get unavailable message:', error);
        message = 'Server is currently unavailable. Please try again later.';
      }
      currentStatus = { isAvailable: false, message };
    } else {
      // Server became available again
      currentStatus = { isAvailable: true, message: null };
    }

    console.log('[ServerStatusService] Status changed, notifying', listeners.size, 'listeners:', currentStatus);

    // Notify all listeners
    listeners.forEach(listener => listener(currentStatus));
  }
}

/**
 * Subscribe to server status changes
 */
export function subscribeToServerStatus(listener: StatusListener): () => void {
  listeners.add(listener);
  console.log('[ServerStatusService] New subscriber added, total listeners:', listeners.size);
  console.log('[ServerStatusService] Immediately notifying new subscriber with current status:', currentStatus);

  // Immediately notify with current status
  listener(currentStatus);

  // Return unsubscribe function
  return () => {
    listeners.delete(listener);
    console.log('[ServerStatusService] Subscriber removed, total listeners:', listeners.size);
  };
}

/**
 * Start periodic server status checks
 * @param intervalMs Check interval in milliseconds (default: 30 seconds)
 * @returns Promise that resolves after the first health check completes
 */
export async function startServerStatusChecks(intervalMs: number = 30000): Promise<ServerStatus> {
  if (checkIntervalId !== null) {
    return currentStatus; // Already running, return current status
  }

  // Perform initial check and wait for it to complete
  await checkAndNotify();

  // Set up periodic checks
  checkIntervalId = window.setInterval(checkAndNotify, intervalMs);

  return currentStatus;
}

/**
 * Stop periodic server status checks
 */
export function stopServerStatusChecks(): void {
  if (checkIntervalId !== null) {
    window.clearInterval(checkIntervalId);
    checkIntervalId = null;
  }
}

/**
 * Get current server status (cached)
 */
export function getCurrentServerStatus(): ServerStatus {
  return currentStatus;
}

/**
 * Force an immediate server status check
 */
export async function forceServerStatusCheck(): Promise<ServerStatus> {
  await checkAndNotify();
  return currentStatus;
}


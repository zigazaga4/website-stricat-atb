/**
 * Client-side OS detection utilities
 * Detects user's operating system for appropriate app download
 */

import { IconType } from 'react-icons';
import { FaWindows, FaLinux, FaApple, FaAndroid } from 'react-icons/fa';
import { Download } from 'lucide-react';

export interface OSInfo {
  os: 'windows' | 'linux' | 'macos-arm64' | 'macos' | 'android' | 'ios' | 'unknown';
  displayName: string;
  downloadUrl: string;
  icon: string;
  IconComponent: IconType;
}

export interface ValidOSInfo {
  os: 'windows' | 'linux' | 'macos-arm64' | 'macos' | 'android' | 'ios';
  displayName: string;
  downloadUrl: string;
  icon: string;
  IconComponent: IconType;
}

/**
 * Get stored macOS architecture preference or default to Apple Silicon
 * @returns macOS architecture type
 */
function getMacOSArchitecturePreference(): 'macos-arm64' {
  // Always return Apple Silicon as Intel support is removed
  return 'macos-arm64';
}

/**
 * Store user's macOS architecture preference
 * @param architecture - The architecture preference to store
 */
export function storeMacOSArchitecturePreference(architecture: 'macos-arm64'): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem('justhemis-macos-architecture', architecture);
  } catch (error) {
    console.warn('Failed to store macOS architecture preference:', error);
  }
}

/**
 * Detect the user's operating system from the browser
 * @returns OS information object
 */
export function detectClientOS(): OSInfo {
  // Default fallback
  let detectedOS: 'windows' | 'linux' | 'macos-arm64' | 'android' | 'ios' | 'unknown' = 'unknown';

  if (typeof window !== 'undefined' && window.navigator) {
    const userAgent = window.navigator.userAgent.toLowerCase();

    // iOS detection (must come before macOS as iOS contains 'mac')
    // Check for iOS devices and exclude Windows Phone (which had MSStream)
    const windowWithMSStream = window as Window & { MSStream?: unknown };
    if ((/iphone|ipad|ipod/.test(userAgent) && !windowWithMSStream.MSStream) ||
        (userAgent.includes('mac') && 'ontouchend' in document)) {
      detectedOS = 'ios';
    }
    // Android detection
    else if (userAgent.includes('android')) {
      detectedOS = 'android';
    }
    // Windows detection
    else if (userAgent.includes('windows') || userAgent.includes('win32') || userAgent.includes('win64')) {
      detectedOS = 'windows';
    }
    // macOS detection with architecture preference
    else if (userAgent.includes('mac') || userAgent.includes('darwin') || userAgent.includes('osx')) {
      detectedOS = getMacOSArchitecturePreference();
    }
    // Linux detection
    else if (userAgent.includes('linux') || userAgent.includes('ubuntu') || userAgent.includes('debian') ||
             userAgent.includes('fedora') || userAgent.includes('centos')) {
      detectedOS = 'linux';
    }
    // Fallback to Linux for unknown systems
    else {
      detectedOS = 'linux';
    }
  }

  return getOSInfo(detectedOS);
}

/**
 * Get OS information for a specific OS
 * @param os - The operating system identifier
 * @returns OS information object
 */
export function getOSInfo(os: 'windows' | 'linux' | 'macos-arm64' | 'macos' | 'android' | 'ios' | 'unknown'): OSInfo {
  const baseUrl = '/api/download';

  switch (os) {
    case 'windows':
      return {
        os: 'windows',
        displayName: 'Download for Windows',
        downloadUrl: `${baseUrl}?os=windows`,
        icon: '🪟',
        IconComponent: FaWindows
      };
    case 'linux':
      return {
        os: 'linux',
        displayName: 'Download for Linux',
        downloadUrl: `${baseUrl}?os=linux`,
        icon: '🐧',
        IconComponent: FaLinux
      };
    case 'macos-arm64':
      return {
        os: 'macos-arm64',
        displayName: 'Download for macOS (Apple Silicon)',
        downloadUrl: `${baseUrl}?os=macos-arm64`,
        icon: '🍎',
        IconComponent: FaApple
      };
    case 'macos':
      return {
        os: 'macos',
        displayName: 'Download for macOS',
        downloadUrl: `${baseUrl}?os=macos`,
        icon: '🍎',
        IconComponent: FaApple
      };
    case 'android':
      return {
        os: 'android',
        displayName: 'Download for Android',
        downloadUrl: 'https://play.google.com/store/apps/details?id=com.justhemis.justhemis&hl=ro',
        icon: '🤖',
        IconComponent: FaAndroid
      };
    case 'ios':
      return {
        os: 'ios',
        displayName: 'Download for iOS',
        downloadUrl: 'https://apps.apple.com/ro/app/justhemis-law-ai-assistant/id6752519398?l=ro',
        icon: '📱',
        IconComponent: FaApple
      };
    default:
      return {
        os: 'unknown',
        displayName: 'Download App',
        downloadUrl: baseUrl,
        icon: '⬇️',
        IconComponent: Download
      };
  }
}

/**
 * Get all available download options including mobile platforms
 * @returns Array of all valid OS information objects
 */
export function getAllDownloadOptions(): ValidOSInfo[] {
  return [
    getOSInfo('windows') as ValidOSInfo,
    getOSInfo('linux') as ValidOSInfo,
    getOSInfo('macos-arm64') as ValidOSInfo,
    getOSInfo('android') as ValidOSInfo,
    getOSInfo('ios') as ValidOSInfo
  ];
}

/**
 * Trigger download for the detected OS
 * @param customOS - Optional: specify a custom OS instead of auto-detection
 */
export function triggerDownload(customOS?: 'windows' | 'linux' | 'macos-arm64' | 'macos' | 'android' | 'ios'): void {
  const osInfo = customOS ? getOSInfo(customOS) : detectClientOS();

  // For mobile platforms, open app store in new tab
  if (osInfo.os === 'android' || osInfo.os === 'ios') {
    window.open(osInfo.downloadUrl, '_blank', 'noopener,noreferrer');
    return;
  }

  // Create a temporary link element and trigger download for desktop platforms
  const link = document.createElement('a');
  link.href = osInfo.downloadUrl;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

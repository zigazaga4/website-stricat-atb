/**
 * IP Detection and Admin Utilities
 * 
 * This module provides utilities for detecting client IP addresses
 * and checking admin access permissions.
 */

import { headers } from 'next/headers';

/**
 * List of admin IP addresses that should see the real website
 * instead of the coming soon screen
 */
const ADMIN_IPS = [
  '86.120.195.32',
  '46.97.148.186', // Server IP (for testing)
  '5.2.229.52',    // Additional admin IP
  '127.0.0.1',     // Localhost
  '::1',           // IPv6 localhost
];

/**
 * Get the client's real IP address from Next.js request headers
 * Handles various proxy scenarios including nginx, cloudflare, etc.
 */
export async function getClientIP(): Promise<string | null> {
  const headersList = await headers();
  
  // Check various headers in order of preference
  const ipHeaders = [
    'x-forwarded-for',
    'x-real-ip',
    'cf-connecting-ip', // Cloudflare
    'x-client-ip',
    'x-forwarded',
    'forwarded-for',
    'forwarded',
  ];

  for (const header of ipHeaders) {
    const value = headersList.get(header);
    if (value) {
      // x-forwarded-for can contain multiple IPs, take the first one
      const ip = value.split(',')[0].trim();
      if (isValidIP(ip)) {
        return ip;
      }
    }
  }

  // Fallback to connection remote address (less reliable behind proxies)
  const remoteAddr = headersList.get('remote-addr');
  if (remoteAddr && isValidIP(remoteAddr)) {
    return remoteAddr;
  }

  return null;
}

/**
 * Check if an IP address is in the admin list
 */
export function isAdminIP(ip: string | null): boolean {
  if (!ip) return false;
  
  // Normalize IP (remove IPv6 wrapper if present)
  const normalizedIP = ip.replace(/^::ffff:/, '');
  
  return ADMIN_IPS.includes(normalizedIP);
}

/**
 * Basic IP address validation
 */
function isValidIP(ip: string): boolean {
  // IPv4 regex
  const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  
  // IPv6 regex (simplified)
  const ipv6Regex = /^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$|^::1$|^::$/;
  
  return ipv4Regex.test(ip) || ipv6Regex.test(ip);
}

/**
 * Get admin configuration from environment variables
 * This allows for dynamic admin IP configuration
 */
export function getAdminIPs(): string[] {
  const envAdminIPs = process.env.ADMIN_IPS;
  if (envAdminIPs) {
    const additionalIPs = envAdminIPs.split(',').map(ip => ip.trim());
    return [...ADMIN_IPS, ...additionalIPs];
  }
  return ADMIN_IPS;
}

/**
 * Log IP access for debugging and security monitoring
 */
export function logIPAccess(ip: string | null, isAdmin: boolean, userAgent?: string) {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    ip: ip || 'unknown',
    isAdmin,
    userAgent: userAgent || 'unknown',
  };
  
  // In production, you might want to send this to a logging service
  console.log('IP Access:', logEntry);
}

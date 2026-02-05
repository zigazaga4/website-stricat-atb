import { z } from 'zod';

/**
 * Waitlist Entry Input Schema
 * Validates data when creating a new waitlist entry
 */
export const WaitlistEntryInputSchema = z.object({
  name: z.string()
    .min(1, 'Name must be at least 1 character')
    .max(100, 'Name must be less than 100 characters')
    .optional(),
  
  surname: z.string()
    .min(1, 'Surname must be at least 1 character')
    .max(100, 'Surname must be less than 100 characters')
    .optional(),
  
  organization: z.string()
    .min(1, 'Organization/Exchange information must be at least 1 character')
    .max(200, 'Organization/Exchange information must be less than 200 characters')
    .optional(),

  tradingExperience: z.string()
    .max(500, 'Trading experience must be less than 500 characters')
    .optional(),
  
  email: z.string()
    .email('Invalid email format')
    .max(255, 'Email must be less than 255 characters')
    .optional(),
  
  phone: z.string()
    .min(1, 'Phone number must be at least 1 character')
    .max(50, 'Phone number must be less than 50 characters')
    .regex(/^[\+]?[0-9\s\-\(\)]+$/, 'Invalid phone number format')
    .optional(),
  
  inquiriesMessage: z.string()
    .max(2000, 'Inquiry message must be less than 2000 characters')
    .optional(),
});

/**
 * Waitlist Entry Update Schema
 * For potential future updates to waitlist entries
 */
export const WaitlistEntryUpdateSchema = WaitlistEntryInputSchema.partial();

/**
 * Waitlist Position Query Schema
 * Validates position lookup requests
 */
export const WaitlistPositionQuerySchema = z.object({
  id: z.number().int().positive('ID must be a positive integer'),
});

/**
 * Waitlist Stats Query Schema
 * Validates admin statistics requests
 */
export const WaitlistStatsQuerySchema = z.object({
  limit: z.number().int().min(1).max(100).optional().default(20),
  offset: z.number().int().min(0).optional().default(0),
  dateFrom: z.string().datetime().optional(),
  dateTo: z.string().datetime().optional(),
});

/**
 * TypeScript Interfaces
 */

// Input types
export type WaitlistEntryInput = z.infer<typeof WaitlistEntryInputSchema>;
export type WaitlistEntryUpdate = z.infer<typeof WaitlistEntryUpdateSchema>;
export type WaitlistPositionQuery = z.infer<typeof WaitlistPositionQuerySchema>;
export type WaitlistStatsQuery = z.infer<typeof WaitlistStatsQuerySchema>;

// Database entity types
export interface WaitlistEntry {
  id: number;
  count: number;
  name: string | null;
  surname: string | null;
  organization: string | null;
  tradingExperience: string | null;
  email: string | null;
  phone: string | null;
  inquiriesMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// API response types
export interface WaitlistEntryResponse {
  success: boolean;
  data: {
    id: number;
    position: number;
    createdAt: Date;
  };
  message: string;
}

export interface WaitlistPositionResponse {
  success: boolean;
  data: {
    id: number;
    position: number;
    totalEntries: number;
    name: string | null;
    surname: string | null;
    email: string | null; // Masked email
    joinedAt: Date;
  };
}

export interface WaitlistStatsResponse {
  success: boolean;
  data: {
    overview: {
      totalEntries: number;
      entriesWithEmail: number;
      entriesWithPhone: number;
      entriesWithInquiries: number;
      entriesWithOrganization: number;
      completionRate: number;
    };
    recentEntries: Array<{
      id: number;
      count: number;
      name: string | null;
      surname: string | null;
      email: string | null;
      phone: string | null;
      organization: string | null;
      tradingExperience: string | null;
      inquiriesMessage: string | null;
      createdAt: Date;
    }>;
    dailyStats: Array<{
      date: string;
      count: number;
    }>;
    lastUpdated: string;
  };
}

// Error response type
export interface WaitlistErrorResponse {
  error: string;
  details?: Array<{
    field: string;
    message: string;
  }>;
}

/**
 * Utility functions for data validation
 */

/**
 * Validates if at least one meaningful field is provided
 */
export function hasValidData(data: WaitlistEntryInput): boolean {
  return Object.values(data).some(value => 
    value !== undefined && 
    value !== null && 
    value.toString().trim() !== ''
  );
}

/**
 * Masks email for privacy in responses
 */
export function maskEmail(email: string): string {
  const [localPart, domain] = email.split('@');
  if (localPart.length <= 3) {
    return `${localPart.charAt(0)}***@${domain}`;
  }
  return `${localPart.substring(0, 3)}***@${domain}`;
}

/**
 * Formats phone number for display
 */
export function formatPhoneForDisplay(phone: string): string {
  // Remove all non-digit characters except +
  const cleaned = phone.replace(/[^\d+]/g, '');
  
  // Mask middle digits for privacy
  if (cleaned.length > 6) {
    const start = cleaned.substring(0, 3);
    const end = cleaned.substring(cleaned.length - 3);
    const middle = '*'.repeat(cleaned.length - 6);
    return `${start}${middle}${end}`;
  }
  
  return cleaned;
}

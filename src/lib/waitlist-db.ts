import { prisma } from './prisma';
import {
  WaitlistEntryInput,
  WaitlistEntry,
  maskEmail
} from './waitlist-schemas';

/**
 * Database utilities for waitlist operations
 * Provides high-level database operations with error handling and data formatting
 */

/**
 * Create a new waitlist entry
 */
export async function createWaitlistEntry(data: WaitlistEntryInput): Promise<{
  id: number;
  position: number;
  createdAt: Date;
}> {
  try {
    // Create the entry first
    const entry = await prisma.waitlist.create({
      data: {
        name: data.name || null,
        surname: data.surname || null,
        organization: data.organization || null,
        tradingExperience: data.tradingExperience || null,
        email: data.email || null,
        phone: data.phone || null,
        inquiriesMessage: data.inquiriesMessage || null,
      },
      select: {
        id: true,
        createdAt: true,
      },
    });

    // Calculate the actual position based on creation order
    const position = await prisma.waitlist.count({
      where: {
        createdAt: {
          lte: entry.createdAt
        }
      }
    });

    return {
      id: entry.id,
      position: position,
      createdAt: entry.createdAt,
    };
  } catch (error) {
    console.error('Database error creating waitlist entry:', error);
    throw new Error('Failed to create waitlist entry');
  }
}

/**
 * Get waitlist entry by ID
 */
export async function getWaitlistEntryById(id: number): Promise<WaitlistEntry | null> {
  try {
    const entry = await prisma.waitlist.findUnique({
      where: { id },
    });

    return entry;
  } catch (error) {
    console.error('Database error fetching waitlist entry:', error);
    throw new Error('Failed to fetch waitlist entry');
  }
}

/**
 * Get waitlist position information for public display
 */
export async function getWaitlistPosition(id: number): Promise<{
  id: number;
  position: number;
  totalEntries: number;
  name: string | null;
  surname: string | null;
  email: string | null;
  joinedAt: Date;
} | null> {
  try {
    const [entry, totalEntries] = await Promise.all([
      prisma.waitlist.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          surname: true,
          email: true,
          createdAt: true,
        },
      }),
      prisma.waitlist.count(),
    ]);

    if (!entry) {
      return null;
    }

    // Calculate the actual position based on creation order
    const position = await prisma.waitlist.count({
      where: {
        createdAt: {
          lte: entry.createdAt
        }
      }
    });

    return {
      id: entry.id,
      position: position,
      totalEntries,
      name: entry.name,
      surname: entry.surname,
      email: entry.email ? maskEmail(entry.email) : null,
      joinedAt: entry.createdAt,
    };
  } catch (error) {
    console.error('Database error fetching waitlist position:', error);
    throw new Error('Failed to fetch waitlist position');
  }
}

/**
 * Get waitlist statistics for admin dashboard
 */
export async function getWaitlistStats(): Promise<{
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
}> {
  try {
    const [
      totalEntries,
      entriesWithEmail,
      entriesWithPhone,
      entriesWithInquiries,
      entriesWithOrganization,
      recentEntries,
      dailyStats
    ] = await Promise.all([
      // Total entries
      prisma.waitlist.count(),
      
      // Entries with email
      prisma.waitlist.count({
        where: { email: { not: null } }
      }),
      
      // Entries with phone
      prisma.waitlist.count({
        where: { phone: { not: null } }
      }),
      
      // Entries with inquiries
      prisma.waitlist.count({
        where: { inquiriesMessage: { not: null } }
      }),
      
      // Entries with trading experience
      prisma.waitlist.count({
        where: { tradingExperience: { not: null } }
      }),
      
      // Recent entries (last 20)
      prisma.waitlist.findMany({
        orderBy: { createdAt: 'desc' },
        take: 20,
        select: {
          id: true,
          name: true,
          surname: true,
          email: true,
          phone: true,
          organization: true,
          tradingExperience: true,
          inquiriesMessage: true,
          createdAt: true,
        },
      }),
      
      // Daily registration stats (last 30 days)
      prisma.$queryRaw<Array<{ date: Date; count: bigint }>>`
        SELECT 
          DATE(created_at) as date,
          COUNT(*) as count
        FROM waitlist 
        WHERE created_at >= NOW() - INTERVAL '30 days'
        GROUP BY DATE(created_at)
        ORDER BY date DESC
      `
    ]);

    // Format daily stats
    const formattedDailyStats = dailyStats.map(stat => ({
      date: stat.date.toISOString().split('T')[0],
      count: Number(stat.count),
    }));

    return {
      overview: {
        totalEntries,
        entriesWithEmail,
        entriesWithPhone,
        entriesWithInquiries,
        entriesWithOrganization,
        completionRate: totalEntries > 0 ? Math.round((entriesWithEmail / totalEntries) * 100) : 0,
      },
      recentEntries,
      dailyStats: formattedDailyStats,
    };
  } catch (error) {
    console.error('Database error fetching waitlist stats:', error);
    throw new Error('Failed to fetch waitlist statistics');
  }
}

/**
 * Check if email already exists in waitlist
 */
export async function isEmailInWaitlist(email: string): Promise<boolean> {
  try {
    const entry = await prisma.waitlist.findFirst({
      where: { email },
      select: { id: true },
    });

    return !!entry;
  } catch (error) {
    console.error('Database error checking email:', error);
    throw new Error('Failed to check email');
  }
}

/**
 * Check if phone already exists in waitlist
 */
export async function isPhoneInWaitlist(phone: string): Promise<boolean> {
  try {
    const entry = await prisma.waitlist.findFirst({
      where: { phone },
      select: { id: true },
    });

    return !!entry;
  } catch (error) {
    console.error('Database error checking phone:', error);
    throw new Error('Failed to check phone');
  }
}

/**
 * Get total waitlist count
 */
export async function getTotalWaitlistCount(): Promise<number> {
  try {
    return await prisma.waitlist.count();
  } catch (error) {
    console.error('Database error getting total count:', error);
    throw new Error('Failed to get total count');
  }
}

/**
 * Get waitlist entries with pagination
 */
export async function getWaitlistEntries(
  limit: number = 20,
  offset: number = 0
): Promise<WaitlistEntry[]> {
  try {
    return await prisma.waitlist.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });
  } catch (error) {
    console.error('Database error fetching waitlist entries:', error);
    throw new Error('Failed to fetch waitlist entries');
  }
}

/**
 * Database health check
 */
export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    console.error('Database connection error:', error);
    return false;
  }
}

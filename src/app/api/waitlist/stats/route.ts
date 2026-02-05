import { NextRequest, NextResponse } from 'next/server';
import { getWaitlistStats } from '@/lib/waitlist-db';

/**
 * GET /api/waitlist/stats
 * Get detailed waitlist statistics (admin only)
 */
export async function GET(request: NextRequest) {
  try {
    // Get client IP for admin check
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0] : request.headers.get('x-real-ip') || 'unknown';

    // Admin IP check
    const adminIPs = process.env.ADMIN_IPS?.split(',') || [];
    const isAdmin = adminIPs.includes(ip) || ip === '127.0.0.1' || ip === '::1';

    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Unauthorized access' },
        { status: 403 }
      );
    }

    // Get comprehensive waitlist statistics using database utility
    const stats = await getWaitlistStats();

    return NextResponse.json({
      success: true,
      data: {
        ...stats,
        lastUpdated: new Date().toISOString(),
      },
    });

  } catch (error) {
    console.error('Waitlist stats error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

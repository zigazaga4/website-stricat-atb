import { NextRequest, NextResponse } from 'next/server';
import {
  WaitlistEntryInputSchema,
  hasValidData,
  type WaitlistEntryInput
} from '@/lib/waitlist-schemas';
import {
  createWaitlistEntry,
  getWaitlistStats,
  isEmailInWaitlist,
  isPhoneInWaitlist
} from '@/lib/waitlist-db';
import { emailService } from '@/lib/email-service';
import { waitlistRateLimiter, getClientIP, createRateLimitResponse } from '@/lib/rate-limiter';

/**
 * POST /api/waitlist
 * Add a new entry to the waitlist
 */
export async function POST(request: NextRequest) {
  try {
    // Rate limiting check
    const clientIP = getClientIP(request);
    if (!waitlistRateLimiter.isAllowed(clientIP)) {
      const timeUntilReset = waitlistRateLimiter.getTimeUntilReset(clientIP);
      return NextResponse.json(
        createRateLimitResponse(timeUntilReset),
        { status: 429 }
      );
    }

    const body = await request.json();

    // Validate input data
    const validatedData = WaitlistEntryInputSchema.parse(body);

    // Ensure at least one field is provided
    if (!hasValidData(validatedData)) {
      return NextResponse.json(
        { error: 'At least one field must be provided' },
        { status: 400 }
      );
    }

    // Check for duplicate email or phone if provided
    if (validatedData.email && await isEmailInWaitlist(validatedData.email)) {
      return NextResponse.json(
        { error: 'Email already registered in waitlist' },
        { status: 409 }
      );
    }

    if (validatedData.phone && await isPhoneInWaitlist(validatedData.phone)) {
      return NextResponse.json(
        { error: 'Phone number already registered in waitlist' },
        { status: 409 }
      );
    }

    // Create waitlist entry
    const waitlistEntry = await createWaitlistEntry(validatedData);

    // Send confirmation email if email is provided
    if (validatedData.email) {
      try {
        const emailSent = await emailService.sendWaitlistConfirmation(
          validatedData.email,
          validatedData.name || '',
          validatedData.surname || '',
          waitlistEntry.position // Using the calculated position, not database ID
        );

        if (emailSent) {
          console.log(`✅ Waitlist confirmation email sent to ${validatedData.email}`);
        } else {
          console.warn(`⚠️ Failed to send waitlist confirmation email to ${validatedData.email}`);
        }
      } catch (emailError) {
        console.error('❌ Error sending waitlist confirmation email:', emailError);
        // Don't fail the request if email fails - the user is still added to waitlist
      }
    }

    return NextResponse.json({
      success: true,
      data: waitlistEntry,
      message: 'Successfully added to waitlist',
    }, { status: 201 });

  } catch (error) {
    console.error('Waitlist registration error:', error);

    // Handle Zod validation errors
    if (error && typeof error === 'object' && 'issues' in error) {
      const zodError = error as { issues: Array<{ path: string[]; message: string }> };
      return NextResponse.json(
        {
          error: 'Invalid input data',
          details: zodError.issues.map(err => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/waitlist
 * Get waitlist statistics (admin only)
 */
export async function GET(request: NextRequest) {
  try {
    // Get client IP for admin check
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0] : request.headers.get('x-real-ip') || 'unknown';

    // Admin IP check (you can expand this with proper authentication)
    const adminIPs = process.env.ADMIN_IPS?.split(',') || [];
    const isAdmin = adminIPs.includes(ip) || ip === '127.0.0.1' || ip === '::1';

    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Unauthorized access' },
        { status: 403 }
      );
    }

    // Get waitlist statistics using database utility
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

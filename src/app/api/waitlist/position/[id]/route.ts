import { NextRequest, NextResponse } from 'next/server';
import { getWaitlistPosition } from '@/lib/waitlist-db';

/**
 * GET /api/waitlist/position/[id]
 * Get waitlist position for a specific entry ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const entryId = parseInt(id);
    
    // Validate ID parameter
    if (isNaN(entryId) || entryId <= 0) {
      return NextResponse.json(
        { error: 'Invalid entry ID' },
        { status: 400 }
      );
    }
    
    // Get waitlist position using database utility
    const positionData = await getWaitlistPosition(entryId);

    if (!positionData) {
      return NextResponse.json(
        { error: 'Waitlist entry not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: positionData,
    });
    
  } catch (error) {
    console.error('Waitlist position lookup error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

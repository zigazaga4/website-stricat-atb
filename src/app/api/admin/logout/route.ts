/**
 * Admin Logout API
 */

import { NextRequest, NextResponse } from 'next/server';
import { logoutAdmin } from '@/lib/admin-auth';
import { logSecurityEvent } from '@/lib/logging-service';

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, error: 'No token provided' },
        { status: 401 }
      );
    }
    
    const token = authHeader.substring(7);
    
    const success = await logoutAdmin(token);
    
    if (success) {
      await logSecurityEvent(
        'ADMIN_LOGOUT',
        'LOW',
        'Admin logged out successfully',
        {}
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Logout failed' },
      { status: 500 }
    );
  }
}


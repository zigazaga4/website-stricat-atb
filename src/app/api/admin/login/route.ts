/**
 * Admin Login API
 */

import { NextRequest, NextResponse } from 'next/server';
import { loginAdmin } from '@/lib/admin-auth';
import { logSecurityEvent } from '@/lib/logging-service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;
    
    if (!username || !password) {
      await logSecurityEvent(
        'ADMIN_LOGIN_FAILED',
        'LOW',
        'Admin login attempt with missing credentials',
        {
          metadata: { username },
        }
      );
      
      return NextResponse.json(
        { success: false, error: 'Username and password required' },
        { status: 400 }
      );
    }
    
    // Get client info
    const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0] || 
                      request.headers.get('x-real-ip') || 
                      undefined;
    const userAgent = request.headers.get('user-agent') || undefined;
    
    // Attempt login
    const result = await loginAdmin(username, password, ipAddress, userAgent);
    
    if (!result) {
      await logSecurityEvent(
        'ADMIN_LOGIN_FAILED',
        'MEDIUM',
        `Failed admin login attempt for username: ${username}`,
        {
          ipAddress,
          userAgent,
          metadata: { username },
        }
      );
      
      return NextResponse.json(
        { success: false, error: 'Invalid credentials' },
        { status: 401 }
      );
    }
    
    await logSecurityEvent(
      'ADMIN_LOGIN_SUCCESS',
      'LOW',
      `Admin ${username} logged in successfully`,
      {
        userId: result.admin.id,
        userEmail: result.admin.email,
        ipAddress,
        userAgent,
      }
    );
    
    return NextResponse.json({
      success: true,
      data: {
        admin: result.admin,
        token: result.token,
      },
    });
  } catch (error) {
    await logSecurityEvent(
      'ADMIN_LOGIN_ERROR',
      'HIGH',
      'Error during admin login',
      {
        errorType: error instanceof Error ? error.name : 'Unknown',
        errorMessage: error instanceof Error ? error.message : String(error),
        errorStack: error instanceof Error ? error.stack : undefined,
      }
    );
    
    return NextResponse.json(
      { success: false, error: 'Login failed' },
      { status: 500 }
    );
  }
}


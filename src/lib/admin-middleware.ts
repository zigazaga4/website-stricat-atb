/**
 * Admin Authentication Middleware
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminSession, AdminUser } from './admin-auth';
import { logSecurityEvent } from './logging-service';

export interface AdminRequest extends NextRequest {
  admin?: AdminUser;
}

/**
 * Middleware to require admin authentication
 */
export function requireAdmin(
  handler: (request: AdminRequest, admin: AdminUser, ...args: unknown[]) => Promise<NextResponse>
) {
  return async (request: NextRequest, ...args: unknown[]): Promise<NextResponse> => {
    const authHeader = request.headers.get('authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      await logSecurityEvent(
        'ADMIN_UNAUTHORIZED_ACCESS',
        'MEDIUM',
        'Unauthorized admin access attempt - no token',
        {
          url: request.url,
          method: request.method,
        }
      );
      
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }
    
    const token = authHeader.substring(7);
    
    const admin = await verifyAdminSession(token);
    
    if (!admin) {
      await logSecurityEvent(
        'ADMIN_UNAUTHORIZED_ACCESS',
        'MEDIUM',
        'Unauthorized admin access attempt - invalid token',
        {
          url: request.url,
          method: request.method,
        }
      );
      
      return NextResponse.json(
        { success: false, error: 'Invalid or expired session' },
        { status: 401 }
      );
    }
    
    // Add admin to request
    const adminRequest = request as AdminRequest;
    adminRequest.admin = admin;
    
    return handler(adminRequest, admin, ...args);
  };
}


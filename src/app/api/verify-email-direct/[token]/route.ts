import { verifyToken } from '@/lib/verification';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  try {
    const success = await verifyToken(token);

    return NextResponse.json({ 
      success, 
      message: success 
        ? 'Email verification successful' 
        : 'Email verification failed. Token may be invalid or expired.' 
    });
  } catch (error) {
    console.error('Error verifying email:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'An error occurred during verification' 
      },
      { status: 500 }
    );
  }
}

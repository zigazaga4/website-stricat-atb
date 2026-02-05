import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  try {
    // Call the backend API to verify the token
    const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:8000';
    const response = await fetch(`${apiBaseUrl}/auth/verify-email/${token}`);

    if (response.ok) {
      console.log('Email verification successful');
      // Redirect to success page
      return NextResponse.redirect(new URL('/verify-success', request.url));
    } else {
      console.log('Email verification failed');
      // Redirect to error page
      return NextResponse.redirect(new URL('/verify-error', request.url));
    }
  } catch (error) {
    console.error('Error verifying email:', error);
    return NextResponse.redirect(new URL('/verify-error', request.url));
  }
}

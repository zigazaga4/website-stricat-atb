import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/server-logger';

export async function GET(request: NextRequest) {
  logger.info('========== USER CREDIT INFO API CALLED ==========');
  try {
    logger.info('Request URL', { url: request.url });
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');
    const token = searchParams.get('token');

    logger.info('Request params', {
      userId,
      tokenPresent: !!token,
      tokenPreview: token?.substring(0, 50) + '...'
    });

    if (!userId || !token) {
      logger.error('Missing userId or token');
      return NextResponse.json(
        { error: 'Missing user_id or token' },
        { status: 400 }
      );
    }

    // Make server-to-server request to Python backend
    const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:8000';
    logger.info('API Configuration', {
      envValue: process.env.API_BASE_URL,
      usingUrl: apiBaseUrl,
      fullUrl: `${apiBaseUrl}/user-credit-info`
    });

    const fetchUrl = `${apiBaseUrl}/user-credit-info`;
    logger.info('About to fetch from Python server', { fetchUrl });

    const response = await fetch(fetchUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    logger.info('Python server response', { status: response.status });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error('Python server returned error', {
        status: response.status,
        errorText
      });
      return NextResponse.json(
        { error: `Failed to fetch user info: ${response.status}`, details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    logger.info('Successfully got data from Python server', { data });
    return NextResponse.json(data);

  } catch (error) {
    logger.error('API route exception caught', {
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'No stack',
      errorType: typeof error,
      errorString: String(error)
    });
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

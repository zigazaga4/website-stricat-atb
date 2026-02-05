import { NextRequest, NextResponse } from 'next/server';

/**
 * Credit Packages API Proxy
 * 
 * This endpoint fetches available credit packages from the Python backend.
 * No authentication required - this is public pricing information.
 */
export async function GET(request: NextRequest) {
  try {
    const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:8000';
    const apiUrl = `${apiBaseUrl}/credit-packages-public`;

    console.log('📦 Fetching credit packages from:', apiUrl);

    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    console.log('📥 Python backend response:', {
      status: response.status,
      statusText: response.statusText
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Python backend returned error:', {
        status: response.status,
        error: errorText
      });
      return NextResponse.json(
        { error: 'Failed to fetch credit packages', details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log('✅ Successfully fetched credit packages:', data);
    
    return NextResponse.json(data);

  } catch (error) {
    console.error('❌ API route error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


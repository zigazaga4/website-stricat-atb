import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { package_id, token } = body;

    if (!package_id || !token) {
      return NextResponse.json(
        { error: 'Missing package_id or token' },
        { status: 400 }
      );
    }

    // Make server-to-server request to Python backend
    const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:8000';
    const response = await fetch(`${apiBaseUrl}/create-checkout`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-Client-Type': 'nextjs-website',
      },
      body: JSON.stringify({
        package_id: package_id,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Python server error:', response.status, errorText);
      return NextResponse.json(
        { error: `Failed to create checkout: ${response.status}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('API route error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

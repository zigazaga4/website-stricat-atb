import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, session_id, stream = true } = body;

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Make server-to-server request to Python backend
    const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:8000';
    const response = await fetch(`${apiBaseUrl}/website-ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Client-Type': 'nextjs-website',
      },
      body: JSON.stringify({
        message,
        session_id,
        stream,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Python server error:', response.status, errorText);
      return NextResponse.json(
        { error: `Chat service error: ${response.status}` },
        { status: response.status }
      );
    }

    // For streaming responses, pipe the SSE stream through
    if (stream && response.body) {
      const headers = new Headers();
      headers.set('Content-Type', 'text/event-stream');
      headers.set('Cache-Control', 'no-cache');
      headers.set('Connection', 'keep-alive');

      // Pass through session ID if present
      const sessionId = response.headers.get('X-Session-Id');
      if (sessionId) {
        headers.set('X-Session-Id', sessionId);
      }

      return new Response(response.body, {
        status: 200,
        headers,
      });
    }

    // For non-streaming responses
    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Chat API route error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

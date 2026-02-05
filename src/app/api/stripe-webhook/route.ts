import { NextRequest, NextResponse } from 'next/server';

/**
 * Stripe Webhook Forwarder
 *
 * This endpoint receives webhooks from Stripe and forwards them to the Python backend server.
 * The Python backend runs on a different host (46.97.148.186) than the Next.js website (5.2.229.52).
 *
 * IMPORTANT: This preserves the raw body and Stripe signature for proper webhook verification.
 */
export async function POST(request: NextRequest) {
  try {
    console.log('🔥 Stripe webhook received on Next.js server');
    console.log('🔍 Request URL:', request.url);
    console.log('🔍 Request method:', request.method);

    // Get the raw body as text (CRITICAL: must be raw for Stripe signature verification)
    const body = await request.text();

    // Get the Stripe signature header
    const stripeSignature = request.headers.get('stripe-signature');

    console.log('🔍 Webhook details:', {
      bodySize: body.length,
      hasSignature: !!stripeSignature,
      signaturePreview: stripeSignature?.substring(0, 50) + '...',
      contentType: request.headers.get('content-type')
    });

    if (!stripeSignature) {
      console.error('❌ Missing Stripe signature header');
      return NextResponse.json(
        { error: 'Missing Stripe signature' },
        { status: 400 }
      );
    }

    // Forward to Python backend server
    const pythonBackendUrl = process.env.API_BASE_URL || 'http://46.97.148.186:8000';
    const webhookUrl = `${pythonBackendUrl}/stripe-webhook`;

    console.log('📤 Forwarding webhook to Python backend:', webhookUrl);

    // Forward the webhook with the exact same body and signature
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'stripe-signature': stripeSignature,
      },
      body: body,  // Send raw body as-is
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
        { error: 'Backend webhook processing failed', details: errorText },
        { status: response.status }
      );
    }

    const result = await response.json();
    console.log('✅ Webhook forwarded successfully:', result);

    // Return success to Stripe
    return NextResponse.json(result);

  } catch (error) {
    console.error('❌ Error forwarding webhook:', error);
    return NextResponse.json(
      { error: 'Webhook forwarding failed', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}


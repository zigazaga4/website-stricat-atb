import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@/generated/prisma';
import { emailService } from '@/lib/email-service';
import { enterpriseRateLimiter, getClientIP, createRateLimitResponse } from '@/lib/rate-limiter';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    // Rate limiting check
    const clientIP = getClientIP(request);
    if (!enterpriseRateLimiter.isAllowed(clientIP)) {
      const timeUntilReset = enterpriseRateLimiter.getTimeUntilReset(clientIP);
      return NextResponse.json(
        createRateLimitResponse(timeUntilReset),
        { status: 429 }
      );
    }

    const body = await request.json();
    const { companyName, email, representativeName, comments } = body;

    // Validate required fields
    if (!companyName || !email || !representativeName) {
      return NextResponse.json(
        { error: 'Company name, email, and representative name are required' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Create enterprise request in database
    const enterpriseRequest = await prisma.enterpriseRequest.create({
      data: {
        companyName: companyName.trim(),
        email: email.trim().toLowerCase(),
        representativeName: representativeName.trim(),
        comments: comments?.trim() || null,
      },
    });

    console.log('Enterprise request created:', {
      id: enterpriseRequest.id,
      companyName: enterpriseRequest.companyName,
      email: enterpriseRequest.email,
      representativeName: enterpriseRequest.representativeName,
      createdAt: enterpriseRequest.createdAt,
    });

    // Send confirmation email to the enterprise contact
    try {
      const emailSent = await emailService.sendEnterpriseConfirmation(
        enterpriseRequest.email,
        enterpriseRequest.companyName,
        enterpriseRequest.representativeName
      );

      if (emailSent) {
        console.log(`✅ Enterprise confirmation email sent to ${enterpriseRequest.email}`);
      } else {
        console.warn(`⚠️ Failed to send enterprise confirmation email to ${enterpriseRequest.email}`);
      }
    } catch (emailError) {
      console.error('❌ Error sending enterprise confirmation email:', emailError);
      // Don't fail the request if email fails - the request is still recorded
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Enterprise request submitted successfully',
        id: enterpriseRequest.id
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error creating enterprise request:', error);
    
    // Handle unique constraint violations (duplicate emails)
    if (error instanceof Error && error.message.includes('Unique constraint')) {
      return NextResponse.json(
        { error: 'An enterprise request with this email already exists' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}

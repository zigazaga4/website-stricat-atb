/**
 * Logs API - Query and retrieve logs from the database
 *
 * GET /api/logs - Query logs with filters (Admin only)
 * POST /api/logs - Create a new log entry
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { log } from '@/lib/logging-service';
import { requireAdmin } from '@/lib/admin-middleware';

/**
 * GET /api/logs
 * Query logs with various filters (Admin only)
 */
export const GET = requireAdmin(async (request: NextRequest) => {
  const startTime = Date.now();
  
  try {
    const { searchParams } = new URL(request.url);
    
    // Pagination
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '100'), 1000);
    const skip = (page - 1) * limit;
    
    // Filters
    const level = searchParams.get('level');
    const category = searchParams.get('category');
    const source = searchParams.get('source');
    const userId = searchParams.get('userId');
    const ipAddress = searchParams.get('ipAddress');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const search = searchParams.get('search');
    const tags = searchParams.get('tags')?.split(',');
    const errorType = searchParams.get('errorType');
    const apiEndpoint = searchParams.get('apiEndpoint');
    const securityEvent = searchParams.get('securityEvent');
    const traceId = searchParams.get('traceId');
    
    // Build where clause
    const where: Record<string, unknown> = {};

    if (level) where.level = level;
    if (category) where.category = category;
    if (source) where.source = source;
    if (userId) where.userId = userId;
    if (ipAddress) where.ipAddress = ipAddress;
    if (errorType) where.errorType = errorType;
    if (apiEndpoint) where.apiEndpoint = apiEndpoint;
    if (securityEvent) where.securityEvent = securityEvent;
    if (traceId) where.traceId = traceId;

    if (startDate || endDate) {
      where.timestamp = {
        ...(startDate ? { gte: new Date(startDate) } : {}),
        ...(endDate ? { lte: new Date(endDate) } : {}),
      };
    }

    if (search) {
      where.OR = [
        { message: { contains: search, mode: 'insensitive' } },
        { errorMessage: { contains: search, mode: 'insensitive' } },
        { url: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (tags && tags.length > 0) {
      where.tags = { hasSome: tags };
    }
    
    // Execute query
    const [logs, total] = await Promise.all([
      prisma.log.findMany({
        where,
        orderBy: { timestamp: 'desc' },
        skip,
        take: limit,
      }),
      prisma.log.count({ where }),
    ]);
    
    const responseTime = Date.now() - startTime;
    
    // Log this API request
    await log({
      level: 'INFO',
      category: 'API',
      source: 'logs-api',
      message: `Logs query returned ${logs.length} results`,
      method: 'GET',
      url: request.url,
      apiEndpoint: '/api/logs',
      statusCode: 200,
      responseTime,
      metadata: { filters: where, resultCount: logs.length, totalCount: total },
    });
    
    return NextResponse.json({
      success: true,
      data: logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    const responseTime = Date.now() - startTime;
    
    await log({
      level: 'ERROR',
      category: 'API',
      source: 'logs-api',
      message: 'Failed to query logs',
      method: 'GET',
      url: request.url,
      apiEndpoint: '/api/logs',
      statusCode: 500,
      responseTime,
      errorType: error instanceof Error ? error.name : 'Unknown',
      errorMessage: error instanceof Error ? error.message : String(error),
      errorStack: error instanceof Error ? error.stack : undefined,
    });
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to query logs',
        message: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
});

/**
 * POST /api/logs
 * Create a new log entry
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.level || !body.category || !body.source || !body.message) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: level, category, source, message',
        },
        { status: 400 }
      );
    }
    
    // Create log entry
    await log(body);
    
    const responseTime = Date.now() - startTime;
    
    return NextResponse.json({
      success: true,
      message: 'Log entry created',
      responseTime,
    });
  } catch (error) {
    const responseTime = Date.now() - startTime;
    
    await log({
      level: 'ERROR',
      category: 'API',
      source: 'logs-api',
      message: 'Failed to create log entry',
      method: 'POST',
      url: request.url,
      apiEndpoint: '/api/logs',
      statusCode: 500,
      responseTime,
      errorType: error instanceof Error ? error.name : 'Unknown',
      errorMessage: error instanceof Error ? error.message : String(error),
      errorStack: error instanceof Error ? error.stack : undefined,
    });
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to create log entry',
        message: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}


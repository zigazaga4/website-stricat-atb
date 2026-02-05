/**
 * Logs Cleanup API
 *
 * DELETE /api/logs/cleanup - Delete old logs based on retention policy (Admin only)
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { log } from '@/lib/logging-service';
import { requireAdmin } from '@/lib/admin-middleware';

export const DELETE = requireAdmin(async (request: NextRequest) => {
  const startTime = Date.now();
  
  try {
    const { searchParams } = new URL(request.url);
    
    // Get retention period in days (default: 90 days)
    const retentionDays = parseInt(searchParams.get('days') || '90');
    
    // Calculate cutoff date
    const cutoffDate = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);
    
    // Delete old logs
    const result = await prisma.log.deleteMany({
      where: {
        timestamp: {
          lt: cutoffDate,
        },
      },
    });
    
    const responseTime = Date.now() - startTime;
    
    // Log this cleanup operation
    await log({
      level: 'INFO',
      category: 'SYSTEM',
      source: 'logs-cleanup',
      message: `Deleted ${result.count} logs older than ${retentionDays} days`,
      method: 'DELETE',
      url: request.url,
      apiEndpoint: '/api/logs/cleanup',
      statusCode: 200,
      responseTime,
      metadata: {
        deletedCount: result.count,
        retentionDays,
        cutoffDate: cutoffDate.toISOString(),
      },
    });
    
    return NextResponse.json({
      success: true,
      message: `Deleted ${result.count} logs older than ${retentionDays} days`,
      data: {
        deletedCount: result.count,
        retentionDays,
        cutoffDate: cutoffDate.toISOString(),
      },
    });
  } catch (error) {
    const responseTime = Date.now() - startTime;
    
    await log({
      level: 'ERROR',
      category: 'SYSTEM',
      source: 'logs-cleanup',
      message: 'Failed to cleanup old logs',
      method: 'DELETE',
      url: request.url,
      apiEndpoint: '/api/logs/cleanup',
      statusCode: 500,
      responseTime,
      errorType: error instanceof Error ? error.name : 'Unknown',
      errorMessage: error instanceof Error ? error.message : String(error),
      errorStack: error instanceof Error ? error.stack : undefined,
    });
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to cleanup old logs',
        message: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
});


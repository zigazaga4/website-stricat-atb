/**
 * Logs Export API
 *
 * GET /api/logs/export - Export logs in various formats (JSON, CSV) (Admin only)
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { log } from '@/lib/logging-service';
import { requireAdmin } from '@/lib/admin-middleware';

/**
 * Convert logs to CSV format
 */
function logsToCSV(logs: Record<string, unknown>[]): string {
  if (logs.length === 0) return '';
  
  // Get all unique keys from all logs
  const allKeys = new Set<string>();
  logs.forEach(log => {
    Object.keys(log).forEach(key => allKeys.add(key));
  });
  
  const headers = Array.from(allKeys);
  
  // Create CSV header
  const csvLines = [headers.join(',')];
  
  // Create CSV rows
  logs.forEach(log => {
    const row = headers.map(header => {
      const value = log[header];
      if (value === null || value === undefined) return '';
      if (typeof value === 'object') return JSON.stringify(value).replace(/"/g, '""');
      return String(value).replace(/"/g, '""');
    });
    csvLines.push(row.map(v => `"${v}"`).join(','));
  });
  
  return csvLines.join('\n');
}

export const GET = requireAdmin(async (request: NextRequest) => {
  const startTime = Date.now();
  
  try {
    const { searchParams } = new URL(request.url);
    
    // Export format (json or csv)
    const format = searchParams.get('format') || 'json';
    
    // Filters (same as main logs API)
    const level = searchParams.get('level');
    const category = searchParams.get('category');
    const source = searchParams.get('source');
    const userId = searchParams.get('userId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const limit = Math.min(parseInt(searchParams.get('limit') || '10000'), 100000);

    // Build where clause
    const where: Record<string, unknown> = {};
    
    if (level) where.level = level;
    if (category) where.category = category;
    if (source) where.source = source;
    if (userId) where.userId = userId;
    
    if (startDate || endDate) {
      where.timestamp = {
        ...(startDate ? { gte: new Date(startDate) } : {}),
        ...(endDate ? { lte: new Date(endDate) } : {}),
      };
    }
    
    // Fetch logs
    const logs = await prisma.log.findMany({
      where,
      orderBy: { timestamp: 'desc' },
      take: limit,
    });
    
    const responseTime = Date.now() - startTime;
    
    // Log this export operation
    await log({
      level: 'INFO',
      category: 'API',
      source: 'logs-export',
      message: `Exported ${logs.length} logs in ${format} format`,
      method: 'GET',
      url: request.url,
      apiEndpoint: '/api/logs/export',
      statusCode: 200,
      responseTime,
      metadata: {
        format,
        exportedCount: logs.length,
        filters: where,
      },
    });
    
    // Return in requested format
    if (format === 'csv') {
      const csv = logsToCSV(logs);
      
      return new NextResponse(csv, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="logs-export-${new Date().toISOString()}.csv"`,
        },
      });
    } else {
      // JSON format
      return new NextResponse(JSON.stringify(logs, null, 2), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename="logs-export-${new Date().toISOString()}.json"`,
        },
      });
    }
  } catch (error) {
    const responseTime = Date.now() - startTime;
    
    await log({
      level: 'ERROR',
      category: 'API',
      source: 'logs-export',
      message: 'Failed to export logs',
      method: 'GET',
      url: request.url,
      apiEndpoint: '/api/logs/export',
      statusCode: 500,
      responseTime,
      errorType: error instanceof Error ? error.name : 'Unknown',
      errorMessage: error instanceof Error ? error.message : String(error),
      errorStack: error instanceof Error ? error.stack : undefined,
    });
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to export logs',
        message: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
});


/**
 * Logs Statistics API
 *
 * GET /api/logs/stats - Get aggregated statistics about logs (Admin only)
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { log } from '@/lib/logging-service';
import { requireAdmin } from '@/lib/admin-middleware';

export const GET = requireAdmin(async (request: NextRequest) => {
  const startTime = Date.now();
  
  try {
    const { searchParams } = new URL(request.url);
    
    // Time range filters
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const hours = searchParams.get('hours'); // Last N hours
    
    // Build time filter
    const timeFilter: Record<string, Date> = {};
    if (startDate || endDate) {
      if (startDate) timeFilter.gte = new Date(startDate);
      if (endDate) timeFilter.lte = new Date(endDate);
    } else if (hours) {
      const hoursAgo = new Date(Date.now() - parseInt(hours) * 60 * 60 * 1000);
      timeFilter.gte = hoursAgo;
    } else {
      // Default to last 24 hours
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      timeFilter.gte = oneDayAgo;
    }

    const where = timeFilter.gte || timeFilter.lte ? { timestamp: timeFilter } : {};
    
    // Get statistics in parallel
    const [
      totalLogs,
      logsByLevel,
      logsByCategory,
      logsBySource,
      errorStats,
      apiStats,
      securityEvents,
      performanceMetrics,
      topErrors,
      topAPIs,
      recentErrors,
    ] = await Promise.all([
      // Total logs count
      prisma.log.count({ where }),
      
      // Logs by level
      prisma.log.groupBy({
        by: ['level'],
        where,
        _count: { level: true },
      }),
      
      // Logs by category
      prisma.log.groupBy({
        by: ['category'],
        where,
        _count: { category: true },
      }),
      
      // Logs by source
      prisma.log.groupBy({
        by: ['source'],
        where,
        _count: { source: true },
        orderBy: { _count: { source: 'desc' } },
        take: 10,
      }),
      
      // Error statistics
      prisma.log.count({
        where: {
          ...where,
          level: { in: ['ERROR', 'FATAL'] },
        },
      }),
      
      // API statistics
      prisma.log.aggregate({
        where: {
          ...where,
          category: 'API',
          responseTime: { not: null },
        },
        _avg: { responseTime: true },
        _max: { responseTime: true },
        _min: { responseTime: true },
        _count: { responseTime: true },
      }),
      
      // Security events count
      prisma.log.count({
        where: {
          ...where,
          category: 'SECURITY',
        },
      }),
      
      // Performance metrics
      prisma.log.aggregate({
        where: {
          ...where,
          category: 'PERFORMANCE',
        },
        _avg: {
          loadTime: true,
          memoryUsage: true,
          cpuUsage: true,
        },
      }),
      
      // Top errors
      prisma.log.groupBy({
        by: ['errorType'],
        where: {
          ...where,
          errorType: { not: null },
        },
        _count: { errorType: true },
        orderBy: { _count: { errorType: 'desc' } },
        take: 10,
      }),
      
      // Top API endpoints
      prisma.log.groupBy({
        by: ['apiEndpoint'],
        where: {
          ...where,
          apiEndpoint: { not: null },
        },
        _count: { apiEndpoint: true },
        orderBy: { _count: { apiEndpoint: 'desc' } },
        take: 10,
      }),
      
      // Recent errors
      prisma.log.findMany({
        where: {
          ...where,
          level: { in: ['ERROR', 'FATAL'] },
        },
        orderBy: { timestamp: 'desc' },
        take: 10,
        select: {
          id: true,
          timestamp: true,
          level: true,
          category: true,
          source: true,
          message: true,
          errorType: true,
          errorMessage: true,
        },
      }),
    ]);
    
    const responseTime = Date.now() - startTime;
    
    // Log this API request
    await log({
      level: 'INFO',
      category: 'API',
      source: 'logs-stats-api',
      message: 'Logs statistics retrieved',
      method: 'GET',
      url: request.url,
      apiEndpoint: '/api/logs/stats',
      statusCode: 200,
      responseTime,
    });
    
    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalLogs,
          errorCount: errorStats,
          securityEventCount: securityEvents,
          timeRange: {
            start: timeFilter.gte?.toISOString(),
            end: timeFilter.lte?.toISOString() || new Date().toISOString(),
          },
        },
        byLevel: logsByLevel.map(item => ({
          level: item.level,
          count: item._count.level,
        })),
        byCategory: logsByCategory.map(item => ({
          category: item.category,
          count: item._count.category,
        })),
        bySour: logsBySource.map(item => ({
          source: item.source,
          count: item._count.source,
        })),
        api: {
          totalRequests: apiStats._count.responseTime || 0,
          avgResponseTime: apiStats._avg.responseTime || 0,
          maxResponseTime: apiStats._max.responseTime || 0,
          minResponseTime: apiStats._min.responseTime || 0,
        },
        performance: {
          avgLoadTime: performanceMetrics._avg.loadTime || 0,
          avgMemoryUsage: performanceMetrics._avg.memoryUsage || 0,
          avgCpuUsage: performanceMetrics._avg.cpuUsage || 0,
        },
        topErrors: topErrors.map(item => ({
          errorType: item.errorType,
          count: item._count.errorType,
        })),
        topAPIs: topAPIs.map(item => ({
          endpoint: item.apiEndpoint,
          count: item._count.apiEndpoint,
        })),
        recentErrors,
      },
    });
  } catch (error) {
    const responseTime = Date.now() - startTime;
    
    await log({
      level: 'ERROR',
      category: 'API',
      source: 'logs-stats-api',
      message: 'Failed to retrieve logs statistics',
      method: 'GET',
      url: request.url,
      apiEndpoint: '/api/logs/stats',
      statusCode: 500,
      responseTime,
      errorType: error instanceof Error ? error.name : 'Unknown',
      errorMessage: error instanceof Error ? error.message : String(error),
      errorStack: error instanceof Error ? error.stack : undefined,
    });
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to retrieve logs statistics',
        message: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
});


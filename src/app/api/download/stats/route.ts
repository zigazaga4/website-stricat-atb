import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

// Get client IP for admin check
function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');
  const remoteAddr = request.headers.get('remote-addr');
  
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  return realIP || remoteAddr || 'unknown';
}

// Check if request is from admin IP
function isAdminRequest(request: NextRequest): boolean {
  const clientIP = getClientIP(request);
  const adminIPs = process.env.ADMIN_IPS?.split(',') || [];
  
  return adminIPs.includes(clientIP) || clientIP === '127.0.0.1' || clientIP === '::1';
}

// Get installer file sizes
async function getInstallerStats() {
  const installerDir = path.join(process.cwd(), 'public', 'installers');
  
  try {
    const files = await fs.readdir(installerDir);
    const stats = await Promise.all(
      files.map(async (filename) => {
        const filePath = path.join(installerDir, filename);
        const stat = await fs.stat(filePath);
        
        // Determine OS type from filename
        let osType = 'unknown';
        if (filename.includes('.exe')) osType = 'windows';
        else if (filename.includes('.deb')) osType = 'linux-deb';
        else if (filename.includes('.AppImage')) osType = 'linux-appimage';
        else if (filename.includes('.dmg')) {
          osType = 'macos-arm64'; // Only Apple Silicon supported
        }
        
        return {
          filename,
          osType,
          size: stat.size,
          sizeFormatted: formatFileSize(stat.size),
          lastModified: stat.mtime.toISOString(),
          created: stat.birthtime.toISOString()
        };
      })
    );
    
    return stats;
  } catch (error) {
    console.error('Error getting installer stats:', error);
    return [];
  }
}

// Format file size
function formatFileSize(bytes: number): string {
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  if (bytes === 0) return '0 Bytes';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
}

/**
 * GET /api/download/stats
 * Get download statistics (admin only)
 * Returns information about available installer files
 */
export async function GET(request: NextRequest) {
  try {
    // Check admin access
    if (!isAdminRequest(request)) {
      return NextResponse.json(
        { error: 'Unauthorized access' },
        { status: 403 }
      );
    }
    
    // Get installer statistics
    const installerStats = await getInstallerStats();
    
    // Calculate totals
    const totalSize = installerStats.reduce((sum, file) => sum + file.size, 0);
    const totalFiles = installerStats.length;
    
    // Group by OS type
    const byOSType = installerStats.reduce((acc, file) => {
      if (!acc[file.osType]) {
        acc[file.osType] = {
          count: 0,
          totalSize: 0,
          files: []
        };
      }
      acc[file.osType].count++;
      acc[file.osType].totalSize += file.size;
      acc[file.osType].files.push(file);
      return acc;
    }, {} as Record<string, {
      count: number;
      totalSize: number;
      files: Array<{
        filename: string;
        osType: string;
        size: number;
        sizeFormatted: string;
        lastModified: string;
        created: string;
      }>;
    }>);
    
    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalFiles,
          totalSize,
          totalSizeFormatted: formatFileSize(totalSize)
        },
        installers: installerStats,
        byOSType,
        endpoint: '/api/download',
        infoEndpoint: '/api/download/info',
        lastUpdated: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('Download stats endpoint error:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: 'Failed to get download statistics'
      },
      { status: 500 }
    );
  }
}

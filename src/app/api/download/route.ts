import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Dynamic file discovery - scan for actual installer files
function findInstallerFiles() {
  const installerDir = path.join(process.cwd(), 'public', 'installers');

  try {
    const files = fs.readdirSync(installerDir);
    const installers: Record<string, {
      filename: string;
      contentType: string;
      downloadName: string;
    }> = {};

    for (const file of files) {
      // Windows installer
      if (file.includes('win') && file.endsWith('.exe')) {
        installers.windows = {
          filename: file,
          contentType: 'application/octet-stream',
          downloadName: 'AllTradeBot Setup for Windows.exe'
        };
      }
      // Linux installer
      else if (file.includes('linux') || file.endsWith('.deb') || file.endsWith('.AppImage')) {
        installers.linux = {
          filename: file,
          contentType: file.endsWith('.deb') ? 'application/vnd.debian.binary-package' : 'application/octet-stream',
          downloadName: file.endsWith('.deb') ? 'AllTradeBot for Linux.deb' : 'AllTradeBot for Linux.AppImage'
        };
      }
      // macOS installer (Apple Silicon)
      else if (file.includes('mac') && file.endsWith('.dmg')) {
        installers['macos-arm64'] = {
          filename: file,
          contentType: 'application/x-apple-diskimage',
          downloadName: 'AllTradeBot for macOS (Apple Silicon).dmg'
        };
        // Also set as default macos
        installers.macos = {
          filename: file,
          contentType: 'application/x-apple-diskimage',
          downloadName: 'AllTradeBot for macOS (Apple Silicon).dmg'
        };
      }
    }

    return installers;
  } catch (error) {
    console.error('Error scanning installer directory:', error);
    return {};
  }
}

// Simple macOS architecture detection - defaults to Apple Silicon
// Users can override this choice on the client side
function detectMacOSArchitecture(_userAgent: string): 'macos-arm64' {
  // Always return Apple Silicon as Intel support is removed
  return 'macos-arm64';
}

// OS detection from User-Agent
function detectOS(userAgent: string): string {
  const ua = userAgent.toLowerCase();

  if (ua.includes('windows') || ua.includes('win32') || ua.includes('win64')) {
    return 'windows';
  }

  if (ua.includes('mac') || ua.includes('darwin') || ua.includes('osx')) {
    // Detect macOS architecture
    return detectMacOSArchitecture(userAgent);
  }

  if (ua.includes('linux') || ua.includes('ubuntu') || ua.includes('debian') || ua.includes('fedora') || ua.includes('centos')) {
    return 'linux';
  }

  // Default fallback to Linux .deb
  return 'linux';
}

// Get client IP for logging
function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');
  const remoteAddr = request.headers.get('remote-addr');
  
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  return realIP || remoteAddr || 'unknown';
}

// Log download request
function logDownloadRequest(ip: string, userAgent: string, detectedOS: string, filename: string) {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    ip,
    userAgent,
    detectedOS,
    filename,
    action: 'download_request'
  };
  
  console.log('Download Request:', JSON.stringify(logEntry));
  
  // You can extend this to write to a file or database for analytics
  // Example: await fs.appendFile('download-logs.json', JSON.stringify(logEntry) + '\n');
}

/**
 * GET /api/download
 * Automatically detect OS and serve the appropriate installer file
 * Supports manual OS selection via ?os=<os_name> query parameter
 */
export async function GET(request: NextRequest) {
  try {
    // Get available installer files dynamically
    const INSTALLER_FILES = findInstallerFiles();

    // Check for manual OS selection via query parameter
    const { searchParams } = new URL(request.url);
    const manualOS = searchParams.get('os');

    // Get User-Agent header
    const userAgent = request.headers.get('user-agent') || '';
    const clientIP = getClientIP(request);

    // Use manual OS if provided and valid, otherwise detect from User-Agent
    let detectedOS: string;
    if (manualOS && INSTALLER_FILES[manualOS as keyof typeof INSTALLER_FILES]) {
      detectedOS = manualOS;
    } else {
      detectedOS = detectOS(userAgent);
    }
    
    // Get installer info
    const installerInfo = INSTALLER_FILES[detectedOS as keyof typeof INSTALLER_FILES];
    
    if (!installerInfo) {
      return NextResponse.json(
        { 
          error: 'Unsupported operating system',
          detectedOS,
          availableOS: Object.keys(INSTALLER_FILES)
        },
        { status: 400 }
      );
    }
    
    // Build file path
    const filePath = path.join(process.cwd(), 'public', 'installers', installerInfo.filename);
    
    // Check if file exists
    try {
      fs.accessSync(filePath);
    } catch (error) {
      console.error('Installer file not found:', filePath);
      return NextResponse.json(
        {
          error: 'Installer file not available',
          filename: installerInfo.filename
        },
        { status: 404 }
      );
    }

    // Get file stats
    const stats = fs.statSync(filePath);
    const fileSize = stats.size;

    // Log the download request
    logDownloadRequest(clientIP, userAgent, detectedOS, installerInfo.filename);

    // Read file
    const fileBuffer = fs.readFileSync(filePath);

    // Set response headers for file download
    const headers = new Headers();
    headers.set('Content-Type', installerInfo.contentType);
    headers.set('Content-Disposition', `attachment; filename="${installerInfo.downloadName}"`);
    headers.set('Content-Length', fileSize.toString());
    headers.set('Cache-Control', 'public, max-age=3600'); // Cache for 1 hour
    headers.set('X-Detected-OS', detectedOS);
    headers.set('X-Manual-OS', manualOS ? 'true' : 'false');

    return new NextResponse(fileBuffer as unknown as BodyInit, {
      status: 200,
      headers
    });

  } catch (error) {
    console.error('Download endpoint error:', error);

    return NextResponse.json(
      {
        error: 'Internal server error',
        message: 'Failed to process download request'
      },
      { status: 500 }
    );
  }
}

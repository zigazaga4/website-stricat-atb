import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Dynamic file discovery with detailed information
function findInstallerFilesWithInfo() {
  const installerDir = path.join(process.cwd(), 'public', 'installers');

  try {
    const files = fs.readdirSync(installerDir);
    const installers: Record<string, {
      filename: string;
      contentType: string;
      downloadName: string;
      displayName: string;
      description: string;
      size: number;
      lastModified: string;
    }> = {};

    for (const file of files) {
      const filePath = path.join(installerDir, file);
      const stats = fs.statSync(filePath);

      // Windows installer
      if (file.includes('win') && file.endsWith('.exe')) {
        installers.windows = {
          filename: file,
          contentType: 'application/octet-stream',
          downloadName: 'AllTradeBot Setup for Windows.exe',
          displayName: 'Windows Installer (.exe)',
          description: 'Windows executable installer for AllTradeBot AI Trading Assistant',
          size: stats.size,
          lastModified: stats.mtime.toISOString()
        };
      }
      // Linux installer
      else if (file.includes('linux') || file.endsWith('.deb') || file.endsWith('.AppImage')) {
        installers.linux = {
          filename: file,
          contentType: file.endsWith('.deb') ? 'application/vnd.debian.binary-package' : 'application/octet-stream',
          downloadName: file.endsWith('.deb') ? 'AllTradeBot for Linux.deb' : 'AllTradeBot for Linux.AppImage',
          displayName: file.endsWith('.deb') ? 'Linux Debian Package (.deb)' : 'Linux Application (.AppImage)',
          description: file.endsWith('.deb') ? 'Debian package for Ubuntu, Debian, and other Debian-based Linux distributions' : 'Universal Linux application image',
          size: stats.size,
          lastModified: stats.mtime.toISOString()
        };
      }
      // macOS installer (Apple Silicon)
      else if (file.includes('mac') && file.endsWith('.dmg')) {
        installers['macos-arm64'] = {
          filename: file,
          contentType: 'application/x-apple-diskimage',
          downloadName: 'AllTradeBot for macOS (Apple Silicon).dmg',
          displayName: 'macOS Installer for Apple Silicon (.dmg)',
          description: 'macOS disk image installer for Apple Silicon (M1, M2, M3) Mac computers',
          size: stats.size,
          lastModified: stats.mtime.toISOString()
        };
        // Also set as default macos
        installers.macos = {
          filename: file,
          contentType: 'application/x-apple-diskimage',
          downloadName: 'AllTradeBot for macOS (Apple Silicon).dmg',
          displayName: 'macOS Installer (.dmg)',
          description: 'macOS disk image installer (Apple Silicon version)',
          size: stats.size,
          lastModified: stats.mtime.toISOString()
        };
      }
    }

    return installers;
  } catch (error) {
    console.error('Error scanning installer directory:', error);
    return {};
  }
}

// Simple macOS architecture detection - defaults to Apple Silicon (same as main route)
// Users can override this choice on the client side
function detectMacOSArchitecture(_userAgent: string): 'macos-arm64' {
  // Always return Apple Silicon as Intel support is removed
  return 'macos-arm64';
}

// OS detection from User-Agent (same as main route)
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

// Get file size helper (removed since we get it in findInstallerFilesWithInfo)
// async function getFileSize(filename: string): Promise<number | null> {
//   try {
//     const filePath = path.join(process.cwd(), 'public', 'installers', filename);
//     const stats = fs.statSync(filePath);
//     return stats.size;
//   } catch (error) {
//     return null;
//   }
// }

// Format file size for display
function formatFileSize(bytes: number): string {
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  if (bytes === 0) return '0 Bytes';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
}

/**
 * GET /api/download/info
 * Get download information without actually downloading
 * Returns detected OS, available installers, and file information
 */
export async function GET(request: NextRequest) {
  try {
    // Get available installer files dynamically
    const INSTALLER_FILES = findInstallerFilesWithInfo();

    // Get User-Agent header
    const userAgent = request.headers.get('user-agent') || '';

    // Check for manual OS selection via query parameter
    const { searchParams } = new URL(request.url);
    const manualOS = searchParams.get('os');

    // Detect OS
    const detectedOS = detectOS(userAgent);
    const selectedOS = manualOS && INSTALLER_FILES[manualOS as keyof typeof INSTALLER_FILES] ? manualOS : detectedOS;

    // Get information for all available installers
    const availableInstallers = Object.entries(INSTALLER_FILES).map(([osKey, info]) => {
        return {
          os: osKey,
          displayName: info.displayName,
          description: info.description,
          filename: info.downloadName,
          size: info.size || 0,
          sizeFormatted: info.size ? formatFileSize(info.size) : 'N/A',
          available: info.size !== undefined,
          downloadUrl: `/api/download?os=${osKey}`,
          lastModified: info.lastModified
        };
      });
    
    // Get recommended installer info
    const recommendedInstaller = availableInstallers.find(installer => installer.os === selectedOS);
    
    return NextResponse.json({
      success: true,
      data: {
        detectedOS,
        selectedOS,
        manualSelection: !!manualOS,
        userAgent,
        recommended: recommendedInstaller,
        availableInstallers,
        downloadEndpoint: '/api/download',
        version: '0.1.0'
      }
    });
    
  } catch (error) {
    console.error('Download info endpoint error:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: 'Failed to get download information'
      },
      { status: 500 }
    );
  }
}

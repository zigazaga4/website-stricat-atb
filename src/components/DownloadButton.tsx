'use client';

import { useState, useEffect } from 'react';
import { detectClientOS, getAllDownloadOptions, triggerDownload, type OSInfo } from '../utils/os-detection';
import { useDownloadAnalytics } from '../hooks/useDownloadAnalytics';

interface DownloadButtonProps {
  variant?: 'primary' | 'secondary' | 'dark-outline';
  size?: 'sm' | 'md' | 'lg';
  showDropdown?: boolean;
  className?: string;
  source?: 'header' | 'mobile-menu' | 'direct';
}

export default function DownloadButton({
  variant = 'primary',
  size = 'md',
  showDropdown = true,
  className = '',
  source = 'direct'
}: DownloadButtonProps) {
  const [detectedOS, setDetectedOS] = useState<OSInfo | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { trackDownload, trackDropdownOpen } = useDownloadAnalytics();

  // Get all download options - includes Windows, Linux, macOS, Android, iOS
  const allOptions = getAllDownloadOptions();

  // Detect OS on component mount
  useEffect(() => {
    const osInfo = detectClientOS();
    setDetectedOS(osInfo);
  }, []);

  // Handle main download button click
  const handleMainDownload = async () => {
    // If OS is not detected or we want to force manual selection, open the dropdown
    if (!detectedOS || !detectedOS.os) {
      setIsDropdownOpen(true);
      return;
    }

    setIsLoading(true);
    try {
      trackDownload(detectedOS.os, source);
      triggerDownload();
    } catch (error) {
      console.error('Download failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle specific OS download
  const handleSpecificDownload = async (os: 'windows' | 'linux' | 'macos-arm64' | 'macos' | 'android' | 'ios') => {
    setIsLoading(true);
    setIsDropdownOpen(false);
    try {
      trackDownload(os, source);
      triggerDownload(os);
    } catch (error) {
      console.error('Download failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle dropdown toggle
  const handleDropdownToggle = () => {
    if (!isDropdownOpen) {
      trackDropdownOpen();
    }
    setIsDropdownOpen(!isDropdownOpen);
  };



  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.download-dropdown')) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isDropdownOpen]);

  // Style variants
  const getButtonStyles = () => {
    const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 w-full h-[60px]';
    
    const sizeStyles = {
      sm: 'px-3 text-sm',
      md: 'px-4 text-sm',
      lg: 'px-6 text-base'
    };

    const variantStyles = {
      primary: 'bg-indigo-500 text-white hover:bg-indigo-500 focus:ring-indigo-500 shadow-sm hover:shadow-md',
      secondary: 'bg-gray-100 text-gray-700 hover:bg-gray-200 focus:ring-gray-500 border border-gray-300',
      'dark-outline': 'bg-black hover:bg-gray-900 text-white border border-slate-700 hover:border-slate-500 focus:ring-slate-500'
    };

    return `${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]}`;
  };

  const getDropdownStyles = () => {
    return 'absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50';
  };

  const getDropdownItemStyles = () => {
    return 'flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors';
  };

  if (!detectedOS) {
    return (
      <div className={`relative download-dropdown ${className}`}>
        <div className="flex">
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className={`${getButtonStyles()} w-full`}
          >
            Download
          </button>
        </div>

        {/* Dropdown Menu for Manual Selection */}
        {showDropdown && isDropdownOpen && (
          <div className={getDropdownStyles()}>
            <div className="px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wide border-b border-gray-100">
              Choose Platform
            </div>
            {allOptions.map((option) => {
              const IconComponent = option.IconComponent;
              return (
                <button
                  key={option.os}
                  onClick={() => handleSpecificDownload(option.os)}
                  className={getDropdownItemStyles()}
                  disabled={isLoading}
                >
                  <IconComponent className="mr-3 text-lg flex-shrink-0" />
                  <div className="flex-1 text-left">
                    <div className="font-medium">{option.displayName}</div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`relative download-dropdown ${className}`}>
      {/* Main Download Button */}
      <div className="flex">
        <button
          onClick={handleMainDownload}
          disabled={isLoading}
          className={`${getButtonStyles()} ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
          aria-label={detectedOS.displayName}
        >
          {isLoading ? (
            <svg className="w-4 h-4 mr-2 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <detectedOS.IconComponent className="w-4 h-4 mr-2" />
          )}
          <span className="hidden sm:inline">Download</span>
          <span className="sm:hidden">Download</span>
        </button>
      </div>

      {/* Dropdown Menu - Triggered only if OS detection fails or user clicks button when it's in fallback mode (handled by handleMainDownload logic) */}
      {showDropdown && isDropdownOpen && (
        <div className={getDropdownStyles()}>
          <div className="px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wide border-b border-gray-100">
            Choose Platform
          </div>
          {allOptions.map((option) => {
            const IconComponent = option.IconComponent;
            return (
              <button
                key={option.os}
                onClick={() => handleSpecificDownload(option.os)}
                className={`${getDropdownItemStyles()} ${detectedOS.os === option.os ? 'bg-[#fae0ff] text-indigo-500' : ''}`}
                disabled={isLoading}
              >
                <IconComponent className="mr-3 text-lg flex-shrink-0" />
                <div className="flex-1 text-left">
                  <div className="font-medium">{option.displayName}</div>
                  {detectedOS.os === option.os && (
                    <div className="text-xs text-indigo-500">Recommended for your system</div>
                  )}
                </div>
              </button>
            );
          })}
          
          <div className="border-t border-gray-100 mt-1 pt-1">
            <div className="px-4 py-2 text-xs text-gray-500">
              Detected: {detectedOS.displayName}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import { FaGooglePlay, FaApple } from 'react-icons/fa';
import DownloadButton from './DownloadButton';

// App store URLs
const GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=com.justhemis.justhemis&hl=ro';
const APP_STORE_URL = 'https://apps.apple.com/ro/app/justhemis-law-ai-assistant/id6752519398?l=ro';

interface HeroDownloadButtonsProps {
  className?: string;
}

/**
 * HeroDownloadButtons component
 * Displays Google Play, App Store, and Desktop download buttons for the hero section.
 * Uses consistent styling with hover effects and proper app store links.
 */
export default function HeroDownloadButtons({ className = '' }: HeroDownloadButtonsProps) {
  return (
    <div className={`flex flex-col sm:flex-row items-center justify-center gap-4 ${className}`}>
      {/* Google Play Button */}
      <a
        href={GOOGLE_PLAY_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center gap-3 px-6 py-3 bg-black/80 hover:bg-black rounded-xl border border-white/20 hover:border-white/40 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-green-500/20"
      >
        <FaGooglePlay className="w-7 h-7 text-white group-hover:text-green-400 transition-colors" />
        <div className="flex flex-col items-start">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 group-hover:text-gray-300 transition-colors">
            Get it on
          </span>
          <span className="text-lg font-semibold text-white leading-tight">
            Google Play
          </span>
        </div>
      </a>

      {/* App Store Button */}
      <a
        href={APP_STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center gap-3 px-6 py-3 bg-black/80 hover:bg-black rounded-xl border border-white/20 hover:border-white/40 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/20"
      >
        <FaApple className="w-8 h-8 text-white group-hover:text-indigo-500 transition-colors" />
        <div className="flex flex-col items-start">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 group-hover:text-gray-300 transition-colors">
            Download on the
          </span>
          <span className="text-lg font-semibold text-white leading-tight">
            App Store
          </span>
        </div>
      </a>

      {/* Desktop Download Button - uses existing DownloadButton with OS detection */}
      <DownloadButton
        variant="primary"
        size="lg"
        showDropdown={true}
        source="direct"
        className="hero-download-btn"
      />
    </div>
  );
}


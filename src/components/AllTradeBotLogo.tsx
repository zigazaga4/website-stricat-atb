import React from 'react';
import Image from 'next/image';
import LogoAtb from '../images/logo-official.png';

interface AllTradeBotLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
}

export default function AllTradeBotLogo({
  className = '',
  size = 'md',
  showText = false
}: AllTradeBotLogoProps) {
  // Size mappings for container
  const sizeClasses = {
    sm: 'h-8 w-16',   // Wider aspect ratio for text-based logo if needed, but this is an icon-ish logo?
    md: 'h-12 w-24',
    lg: 'h-16 w-32',
    xl: 'h-24 w-48'
  };

  // Adjust aspect ratio based on the actual image. 
  // MainHeader uses h-16 w-40 (approx 2.5 aspect ratio).
  // Let's use similar proportions.
  const containerSizes = {
    sm: 'h-8 w-20',
    md: 'h-12 w-28',
    lg: 'h-16 w-40',
    xl: 'h-24 w-60'
  };

  const textSizeClasses = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-3xl', 
    xl: 'text-4xl'
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className={`relative ${containerSizes[size]} overflow-visible`}>
        <Image
          src={LogoAtb}
          alt="AllTradeBot"
          fill
          className="object-contain"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          priority
        />
      </div>
      
      {showText && (
        <span className={`font-bold text-white ${textSizeClasses[size]}`}>
          AllTradeBot
        </span>
      )}
    </div>
  );
}

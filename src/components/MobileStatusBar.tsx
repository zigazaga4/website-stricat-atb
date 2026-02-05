'use client';

import React from 'react';

interface MobileStatusBarProps {
  variant?: 'ios' | 'android';
  time?: string;
  batteryPercentage?: number;
  carrierName?: string;
}

export default function MobileStatusBar({ 
  variant = 'ios',
  time = '9:41',
  batteryPercentage = 87,
  carrierName = 'Carrier'
}: MobileStatusBarProps) {
  // Battery icon component
  const BatteryIcon = ({ percentage }: { percentage: number }) => (
    <div className="flex items-center">
      <div className="relative w-6 h-3 border border-white/80 rounded-sm mr-1">
        <div 
          className={`h-full rounded-sm ${
            percentage > 20 ? 'bg-white' : 'bg-red-400'
          }`}
          style={{ width: `${Math.max(percentage, 5)}%` }}
        />
        {/* Battery tip */}
        <div className="absolute -right-0.5 top-0.5 w-0.5 h-2 bg-white/80 rounded-r-sm" />
      </div>
      <span className="text-xs font-medium">{percentage}%</span>
    </div>
  );

  // Signal strength bars
  const SignalBars = () => (
    <div className="flex items-end space-x-0.5">
      {[1, 2, 3, 4].map((bar) => (
        <div
          key={bar}
          className={`w-1 bg-white rounded-sm ${
            bar <= 3 ? 'opacity-100' : 'opacity-40'
          }`}
          style={{ height: `${bar * 2 + 2}px` }}
        />
      ))}
    </div>
  );

  // WiFi icon
  const WiFiIcon = () => (
    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M17.778 8.222c-4.296-4.296-11.26-4.296-15.556 0A1 1 0 01.808 6.808c5.076-5.076 13.308-5.076 18.384 0a1 1 0 01-1.414 1.414zM14.95 11.05a7 7 0 00-9.9 0 1 1 0 01-1.414-1.414 9 9 0 0112.728 0 1 1 0 01-1.414 1.414zM12.12 13.88a3 3 0 00-4.24 0 1 1 0 01-1.415-1.414 5 5 0 017.07 0 1 1 0 01-1.415 1.414zM9 16a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" />
    </svg>
  );

  // Bluetooth icon (optional)
  const BluetoothIcon = () => (
    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M10 2a1 1 0 011 1v5.323l3.954-2.582a1 1 0 011.092 1.678L12.8 10l3.246 2.581a1 1 0 11-1.092 1.678L11 11.677V17a1 1 0 11-2 0v-5.323L5.046 14.259a1 1 0 11-1.092-1.678L7.2 10 3.954 7.419A1 1 0 115.046 5.741L9 8.323V3a1 1 0 011-1z" clipRule="evenodd" />
    </svg>
  );

  if (variant === 'ios') {
    return (
      <div className="w-full h-11 bg-black text-white px-6 flex items-center justify-between text-sm font-medium">
        {/* Left side - Time */}
        <div className="flex-1">
          <span className="font-semibold">{time}</span>
        </div>

        {/* Center - Dynamic Island area (keep empty for iPhone 14 Pro+ style) */}
        <div className="flex-1 flex justify-center">
          {/* Dynamic Island would be here, but we keep it empty since the mockup handles it */}
        </div>

        {/* Right side - Status icons */}
        <div className="flex-1 flex items-center justify-end space-x-1">
          <SignalBars />
          <WiFiIcon />
          <BatteryIcon percentage={batteryPercentage} />
        </div>
      </div>
    );
  }

  // Android variant
  return (
    <div className="w-full h-10 bg-black text-white px-4 flex items-center justify-between text-sm">
      {/* Left side - Time and carrier */}
      <div className="flex items-center space-x-2">
        <span className="font-medium">{time}</span>
        {carrierName && (
          <span className="text-xs opacity-80">{carrierName}</span>
        )}
      </div>

      {/* Right side - Status icons */}
      <div className="flex items-center space-x-1">
        <BluetoothIcon />
        <WiFiIcon />
        <SignalBars />
        <BatteryIcon percentage={batteryPercentage} />
      </div>
    </div>
  );
}

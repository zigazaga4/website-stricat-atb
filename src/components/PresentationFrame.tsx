'use client';

import React from 'react';

interface PresentationFrameProps {
  children: React.ReactNode;
  title?: string;
}

export default function PresentationFrame({
  children,
  title
}: PresentationFrameProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-indigo-900 to-indigo-500/20 flex items-center justify-center p-8">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
      </div>

      <div className="relative z-10 flex flex-col items-center">
        {title && (
          <h1 className="text-white text-2xl font-bold mb-8 text-center">
            {title}
          </h1>
        )}

        {/* Single Unified Presentation - Optimized for App Store Videos */}
        <div className="flex justify-center">
          <div className="flex flex-col items-center">
            <h2 className="text-white text-lg font-semibold mb-4">Mobile App Preview</h2>
            <div
              className="bg-white rounded-2xl shadow-2xl overflow-hidden"
              style={{ width: '540px', height: '960px' }}
            >
              <div className="w-full h-full">
                {children}
              </div>
            </div>
          </div>
        </div>

        {/* Recording Instructions */}
        <div className="mt-8 text-center text-white/70 max-w-2xl">
          <p className="text-sm">
            These presentations are optimized for high-quality screen recording. Each demo will auto-replay continuously.
            Use the recording controls in the top-right corner to capture presentations in Full HD quality.
          </p>
          <p className="text-xs mt-2 text-white/50">
            Tip: Select this browser window when prompted to record the presentation area.
          </p>
        </div>
      </div>
    </div>
  );
}

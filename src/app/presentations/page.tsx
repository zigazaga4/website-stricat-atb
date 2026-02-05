'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import PresentationFrame from '@/components/PresentationFrame';
import ThreeJSStub from '@/components/ThreeJSStub';
import RecordingControls from '@/components/RecordingControls';

type PresentationType =
  | 'hero'
  | 'email'
  | 'report-analysis'
  | 'strategy-generation'
  | 'document-analyzer'
  | 'document-creation'
  | 'encryption'
  | 'video-display'
  | 'check-past'
  | 'registration'
  | 'token-progression'
  | 'trading-simulation';

const PRESENTATIONS = [
  { id: 'hero', name: 'Market Analysis AI', description: 'Crypto Market Research' },
  { id: 'email', name: 'Alert Automation', description: 'Trading Signal Alerts' },
  { id: 'report-analysis', name: 'Report Analysis', description: 'Financial Report Review' },
  { id: 'strategy-generation', name: 'Strategy Generation', description: 'Trading Strategy Creation' },
  { id: 'encryption', name: 'Security Showcase', description: 'End-to-End Encryption' },
  { id: 'video-display', name: 'Live Trading Floor', description: 'Real-time Market Feed' },
  { id: 'check-past', name: 'Historical Data', description: 'Backtesting Analysis' },
  { id: 'registration', name: 'Registration Process', description: 'Trader Verification' },
  { id: 'token-progression', name: 'Token System', description: 'Pricing & Usage Demo' },
  { id: 'trading-simulation', name: 'Trading Simulation', description: 'AI Agent Simulation Demo' },
] as const;

// Component for development mode access restriction
function DevelopmentOnlyWrapper({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    if (process.env.NODE_ENV !== 'development') {
      router.replace('/');
    }
  }, [router]);

  if (process.env.NODE_ENV !== 'development') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-indigo-900 to-indigo-500/20 flex items-center justify-center">
        <div className="text-white text-center">
          <h1 className="text-2xl font-bold mb-4">Access Restricted</h1>
          <p className="text-gray-300">This page is only available in development mode.</p>
          <p className="text-sm text-gray-400 mt-2">Redirecting to home page...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export default function PresentationsPage() {
  const [currentPresentation, setCurrentPresentation] = useState<PresentationType>('hero');
  const [autoSwitch, setAutoSwitch] = useState(false);
  const [switchInterval, setSwitchInterval] = useState(10); // seconds

  // Auto-switch between presentations
  useEffect(() => {
    if (!autoSwitch) return;

    const timer = setInterval(() => {
      setCurrentPresentation(prev => {
        const currentIndex = PRESENTATIONS.findIndex(p => p.id === prev);
        const nextIndex = (currentIndex + 1) % PRESENTATIONS.length;
        return PRESENTATIONS[nextIndex].id as PresentationType;
      });
    }, switchInterval * 1000);

    return () => clearInterval(timer);
  }, [autoSwitch, switchInterval]);

  // Map presentation types to ThreeJSStub props
  const getPresentationProps = () => {
    switch (currentPresentation) {
      case 'hero':
        return { sectionId: 'Hero Section' };
      case 'email':
        return { sectionIndex: 2 };
      case 'report-analysis':
        return { sectionIndex: 3 };
      case 'strategy-generation':
        return { sectionIndex: 4 };
      case 'encryption':
        return { sectionIndex: 5 };
      case 'video-display':
        return { sectionIndex: 7 };
      case 'check-past':
        return { sectionIndex: 8 };
      case 'registration':
        return { sectionIndex: 9 };
      case 'token-progression':
        return { sectionIndex: 10 };
      case 'trading-simulation':
        return { sectionIndex: 11 };
      default:
        return { sectionId: 'Hero Section' };
    }
  };

  // Render the current presentation
  const renderPresentation = () => {
    const props = getPresentationProps();
    return <ThreeJSStub {...props} isPresentationMode={true} />;
  };



  const currentPresentationData = PRESENTATIONS.find(p => p.id === currentPresentation);

  return (
    <DevelopmentOnlyWrapper>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-indigo-900 to-indigo-500/20">
      {/* Recording Controls */}
      <RecordingControls
        position="top-right"
        defaultOptions={{
          quality: 'FHD',
          frameRate: 60,
          videoBitsPerSecond: 8000000,
          includeAudio: false
        }}
      />

      {/* Presentation Controls */}
      <div className="absolute bottom-4 left-4 z-50 bg-black/80 backdrop-blur-sm rounded-lg p-4 text-white">
        <h3 className="text-sm font-semibold mb-3">Presentation Controls</h3>

        {/* Presentation Selector */}
        <div className="mb-4">
          <label className="block text-xs text-gray-300 mb-2">Current Presentation:</label>
          <select
            value={currentPresentation}
            onChange={(e) => setCurrentPresentation(e.target.value as PresentationType)}
            className="bg-gray-800 text-white text-xs rounded px-2 py-1 w-48"
          >
            {PRESENTATIONS.map(presentation => (
              <option key={presentation.id} value={presentation.id}>
                {presentation.name}
              </option>
            ))}
          </select>
        </div>

        {/* Auto-switch Controls */}
        <div className="mb-4">
          <label className="flex items-center text-xs">
            <input
              type="checkbox"
              checked={autoSwitch}
              onChange={(e) => setAutoSwitch(e.target.checked)}
              className="mr-2"
            />
            Auto-switch every
          </label>
          <input
            type="number"
            value={switchInterval}
            onChange={(e) => setSwitchInterval(Number(e.target.value))}
            min="5"
            max="60"
            className="bg-gray-800 text-white text-xs rounded px-2 py-1 w-16 ml-2"
          />
          <span className="text-xs ml-1">seconds</span>
        </div>

        {/* Navigation Buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => {
              const currentIndex = PRESENTATIONS.findIndex(p => p.id === currentPresentation);
              const prevIndex = currentIndex === 0 ? PRESENTATIONS.length - 1 : currentIndex - 1;
              setCurrentPresentation(PRESENTATIONS[prevIndex].id as PresentationType);
            }}
            className="bg-indigo-500 hover:bg-indigo-600 text-xs px-3 py-1 rounded transition-colors"
          >
            ← Prev
          </button>
          <button
            onClick={() => {
              const currentIndex = PRESENTATIONS.findIndex(p => p.id === currentPresentation);
              const nextIndex = (currentIndex + 1) % PRESENTATIONS.length;
              setCurrentPresentation(PRESENTATIONS[nextIndex].id as PresentationType);
            }}
            className="bg-indigo-500 hover:bg-indigo-600 text-xs px-3 py-1 rounded transition-colors"
          >
            Next →
          </button>
        </div>
      </div>

      {/* Presentation Frame */}
      <PresentationFrame
        title={`${currentPresentationData?.name} - ${currentPresentationData?.description}`}
      >
        {renderPresentation()}
      </PresentationFrame>
      </div>
    </DevelopmentOnlyWrapper>
  );
}

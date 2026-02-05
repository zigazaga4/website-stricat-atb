'use client';

import React, { useState, useEffect, useRef } from 'react';
import { PresentationRecorder, RecordingOptions, RecordingState } from '@/utils/PresentationRecorder';

interface RecordingControlsProps {
  className?: string;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  defaultOptions?: RecordingOptions;
}

export default function RecordingControls({
  className = '',
  position = 'top-right',
  defaultOptions = {}
}: RecordingControlsProps) {
  const [recorder, setRecorder] = useState<PresentationRecorder | null>(null);
  const [recordingState, setRecordingState] = useState<RecordingState>({
    isRecording: false,
    isPaused: false,
    duration: 0
  });
  const [isExpanded, setIsExpanded] = useState(false);
  const [options, setOptions] = useState<RecordingOptions>({
    quality: 'FHD',
    frameRate: 60,
    videoBitsPerSecond: 8000000,
    includeAudio: false,
    ...defaultOptions
  });

  const unsubscribeRef = useRef<(() => void) | null>(null);

  // Initialize recorder
  useEffect(() => {
    const newRecorder = new PresentationRecorder();
    setRecorder(newRecorder);

    // Subscribe to state changes
    unsubscribeRef.current = newRecorder.onStateChange(setRecordingState);

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
      newRecorder.cleanup();
    };
  }, []);

  const handleStartRecording = async () => {
    if (!recorder) return;
    
    const success = await recorder.startRecording(options);
    if (!success) {
      console.error('Failed to start recording');
    }
  };

  const handleStopRecording = () => {
    if (!recorder) return;
    recorder.stopRecording();
  };

  const handlePauseRecording = () => {
    if (!recorder) return;
    if (recordingState.isPaused) {
      recorder.resumeRecording();
    } else {
      recorder.pauseRecording();
    }
  };

  const getPositionClasses = () => {
    switch (position) {
      case 'top-left':
        return 'top-4 left-4';
      case 'top-right':
        return 'top-4 right-4';
      case 'bottom-left':
        return 'bottom-4 left-4';
      case 'bottom-right':
        return 'bottom-4 right-4';
      default:
        return 'top-4 right-4';
    }
  };

  const getRecordingStatusColor = () => {
    if (recordingState.error) return 'text-red-400';
    if (recordingState.isRecording && !recordingState.isPaused) return 'text-red-400';
    if (recordingState.isPaused) return 'text-yellow-400';
    return 'text-gray-400';
  };

  const getRecordingStatusText = () => {
    if (recordingState.error) return 'Error';
    if (recordingState.isRecording && !recordingState.isPaused) return 'Recording';
    if (recordingState.isPaused) return 'Paused';
    return 'Ready';
  };

  return (
    <div className={`absolute ${getPositionClasses()} z-50 ${className}`}>
      <div className="bg-black/90 backdrop-blur-sm rounded-lg shadow-2xl border border-gray-700">
        {/* Header with status and toggle */}
        <div className="flex items-center justify-between p-3 border-b border-gray-700">
          <div className="flex items-center gap-2">
            {/* Recording indicator */}
            <div className={`w-2 h-2 rounded-full ${
              recordingState.isRecording && !recordingState.isPaused 
                ? 'bg-red-500 animate-pulse' 
                : recordingState.isPaused 
                ? 'bg-yellow-500' 
                : 'bg-gray-500'
            }`} />
            
            <div className="text-white">
              <div className="text-sm font-semibold">Screen Recording</div>
              <div className={`text-xs ${getRecordingStatusColor()}`}>
                {getRecordingStatusText()}
                {recordingState.duration > 0 && (
                  <span className="ml-2">
                    {PresentationRecorder.formatDuration(recordingState.duration)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-gray-400 hover:text-white transition-colors"
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            <svg 
              className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        {/* Main controls */}
        <div className="p-3">
          <div className="flex items-center gap-2 mb-3">
            {!recordingState.isRecording ? (
              <button
                onClick={handleStartRecording}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                title="Start Recording"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <circle cx="10" cy="10" r="8" />
                </svg>
                Start
              </button>
            ) : (
              <>
                <button
                  onClick={handlePauseRecording}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    recordingState.isPaused
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : 'bg-yellow-600 hover:bg-yellow-700 text-white'
                  }`}
                  title={recordingState.isPaused ? 'Resume' : 'Pause'}
                >
                  {recordingState.isPaused ? (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  )}
                  {recordingState.isPaused ? 'Resume' : 'Pause'}
                </button>

                <button
                  onClick={handleStopRecording}
                  className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  title="Stop Recording"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" />
                  </svg>
                  Stop
                </button>
              </>
            )}
          </div>

          {/* Error display */}
          {recordingState.error && (
            <div className="mb-3 p-2 bg-red-900/50 border border-red-700 rounded text-red-200 text-xs">
              {recordingState.error}
            </div>
          )}

          {/* Expanded settings */}
          {isExpanded && (
            <div className="border-t border-gray-700 pt-3 mt-3 space-y-3">
              <div>
                <label className="block text-xs text-gray-300 mb-1">Quality</label>
                <select
                  value={options.quality}
                  onChange={(e) => setOptions(prev => ({ ...prev, quality: e.target.value as RecordingOptions['quality'] }))}
                  disabled={recordingState.isRecording}
                  className="w-full bg-gray-800 text-white text-xs rounded px-2 py-1 border border-gray-600 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="HD">HD (1280x720)</option>
                  <option value="FHD">Full HD (1920x1080)</option>
                  <option value="4K">4K (3840x2160)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-300 mb-1">Frame Rate</label>
                <select
                  value={options.frameRate}
                  onChange={(e) => setOptions(prev => ({ ...prev, frameRate: Number(e.target.value) }))}
                  disabled={recordingState.isRecording}
                  className="w-full bg-gray-800 text-white text-xs rounded px-2 py-1 border border-gray-600 focus:border-indigo-500 focus:outline-none"
                >
                  <option value={30}>30 FPS</option>
                  <option value={60}>60 FPS</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-300 mb-1">Bitrate (Mbps)</label>
                <select
                  value={options.videoBitsPerSecond}
                  onChange={(e) => setOptions(prev => ({ ...prev, videoBitsPerSecond: Number(e.target.value) }))}
                  disabled={recordingState.isRecording}
                  className="w-full bg-gray-800 text-white text-xs rounded px-2 py-1 border border-gray-600 focus:border-indigo-500 focus:outline-none"
                >
                  <option value={2000000}>2 Mbps</option>
                  <option value={5000000}>5 Mbps</option>
                  <option value={8000000}>8 Mbps</option>
                  <option value={12000000}>12 Mbps</option>
                  <option value={20000000}>20 Mbps</option>
                </select>
              </div>

              <div>
                <label className="flex items-center text-xs text-gray-300">
                  <input
                    type="checkbox"
                    checked={options.includeAudio || false}
                    onChange={(e) => setOptions(prev => ({ ...prev, includeAudio: e.target.checked }))}
                    disabled={recordingState.isRecording}
                    className="mr-2 rounded"
                  />
                  Include Audio
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Instructions */}
        {!recordingState.isRecording && (
          <div className="px-3 pb-3">
            <div className="text-xs text-gray-400 bg-gray-800/50 rounded p-2">
              <div className="font-medium mb-1">Instructions:</div>
              <div>1. Click "Start" to begin recording</div>
              <div>2. Select the browser window/tab to record</div>
              <div>3. Recording will save automatically when stopped</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

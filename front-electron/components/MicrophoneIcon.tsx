/**
 * Microphone Icon Component using SVG
 * Web-compatible version using standard SVG elements
 */

import React from 'react';

interface MicrophoneIconProps {
  size?: number;
  color?: string;
  isRecording?: boolean;
}

export const MicrophoneIcon: React.FC<MicrophoneIconProps> = ({
  size = 24,
  color = '#fff',
  isRecording = false,
}) => {
  if (isRecording) {
    // Show a stop square when recording
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <rect x="6" y="6" width="12" height="12" rx="2" fill={color} />
      </svg>
    );
  }

  // Microphone icon
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Microphone body */}
      <path
        d="M12 1C10.34 1 9 2.34 9 4V12C9 13.66 10.34 15 12 15C13.66 15 15 13.66 15 12V4C15 2.34 13.66 1 12 1Z"
        fill={color}
      />
      {/* Microphone stand */}
      <path
        d="M19 10V12C19 15.87 15.87 19 12 19C8.13 19 5 15.87 5 12V10H7V12C7 14.76 9.24 17 12 17C14.76 17 17 14.76 17 12V10H19Z"
        fill={color}
      />
      {/* Microphone base */}
      <path
        d="M11 21H13V23H11V21Z"
        fill={color}
      />
      <path
        d="M9 23H15V24H9V23Z"
        fill={color}
      />
    </svg>
  );
};

export const TranscribingIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 24,
  color = '#fff',
}) => {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Three dots animation indicator */}
      <circle cx="6" cy="12" r="2" fill={color} opacity="0.4" />
      <circle cx="12" cy="12" r="2" fill={color} opacity="0.7" />
      <circle cx="18" cy="12" r="2" fill={color} opacity="1" />
    </svg>
  );
};

/**
 * Microphone Button Component
 * Handles audio recording with visual feedback
 */

import React from 'react';
import { MicrophoneIcon, TranscribingIcon } from './MicrophoneIcon';
import './MicrophoneButton.css';

interface MicrophoneButtonProps {
  isRecording: boolean;
  isTranscribing: boolean;
  onPress: () => void;
  disabled?: boolean;
  isDarkMode?: boolean;
}

export const MicrophoneButton: React.FC<MicrophoneButtonProps> = ({
  isRecording,
  isTranscribing,
  onPress,
  disabled = false,
  isDarkMode = true,
}) => {
  const getButtonClassName = () => {
    let className = 'mic-button';
    if (isRecording) {
      className += ' mic-button-recording';
    } else if (isTranscribing) {
      className += ' mic-button-transcribing';
    } else if (isDarkMode) {
      className += ' mic-button-dark';
    }
    return className;
  };

  const renderContent = () => {
    if (isTranscribing) {
      return <TranscribingIcon size={24} color="#fff" />;
    }

    return <MicrophoneIcon size={24} color="#fff" isRecording={isRecording} />;
  };

  return (
    <button
      type="button"
      className={getButtonClassName()}
      onClick={onPress}
      disabled={disabled || isTranscribing}
    >
      {renderContent()}
    </button>
  );
};

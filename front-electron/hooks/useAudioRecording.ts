/**
 * Custom hook for audio recording functionality
 */

import { useState, useRef, useEffect } from 'react';
import { AudioService } from '../services/audioService';

export interface UseAudioRecordingReturn {
  isRecording: boolean;
  isTranscribing: boolean;
  startRecording: () => Promise<void>;
  stopRecordingAndTranscribe: () => Promise<string | null>;
  toggleRecording: () => Promise<string | null>;
}

export const useAudioRecording = (): UseAudioRecordingReturn => {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const audioService = useRef(new AudioService()).current;

  useEffect(() => {
    return () => {
      audioService.cleanup();
    };
  }, [audioService]);

  const startRecording = async (): Promise<void> => {
    try {
      await audioService.startRecording();
      setIsRecording(true);
    } catch (error) {
      console.error('Failed to start recording:', error);
      setIsRecording(false);
    }
  };

  const stopRecordingAndTranscribe = async (): Promise<string | null> => {
    try {
      setIsRecording(false);
      setIsTranscribing(true);

      const audioPath = await audioService.stopRecording();
      if (!audioPath) {
        setIsTranscribing(false);
        return null;
      }

      const transcription = await audioService.transcribeAudio(audioPath);
      setIsTranscribing(false);
      return transcription;
    } catch (error) {
      console.error('Failed to transcribe audio:', error);
      setIsTranscribing(false);
      return null;
    }
  };

  const toggleRecording = async (): Promise<string | null> => {
    if (isRecording) {
      return await stopRecordingAndTranscribe();
    } else {
      await startRecording();
      return null;
    }
  };

  return {
    isRecording,
    isTranscribing,
    startRecording,
    stopRecordingAndTranscribe,
    toggleRecording,
  };
};


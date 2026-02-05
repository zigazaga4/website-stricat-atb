/**
 * Audio Recording Service
 * Handles audio recording and transcription using Web Audio API and MediaRecorder
 */

import { TranscriptionResponse } from '../types';
import { buildUrl, API_ENDPOINTS } from '../config/api';

export class AudioService {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private audioBlob: Blob | null = null;

  /**
   * Request microphone permission using Web API
   */
  async requestMicrophonePermission(): Promise<boolean> {
    try {
      // Check if getUserMedia is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.error('MediaDevices API not supported');
        throw new Error('Your browser does not support audio recording');
      }

      // Request permission by attempting to get media stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Stop the stream immediately - we just wanted to check permission
      stream.getTracks().forEach(track => track.stop());
      console.log('Microphone permission granted');
      return true;
    } catch (err: any) {
      console.error('Microphone permission denied:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        throw new Error('Microphone access is required to record voice messages. Please enable it in your browser settings.');
      }
      throw new Error('Failed to request microphone permission. Please try again.');
    }
  }

  /**
   * Start recording audio using MediaRecorder
   */
  async startRecording(): Promise<void> {
    try {
      await this.requestMicrophonePermission();

      console.log('Starting audio recording...');

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Reset chunks
      this.audioChunks = [];
      this.audioBlob = null;

      // Create MediaRecorder with webm/opus format (widely supported)
      const options: MediaRecorderOptions = {};
      if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        options.mimeType = 'audio/webm;codecs=opus';
      } else if (MediaRecorder.isTypeSupported('audio/webm')) {
        options.mimeType = 'audio/webm';
      } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
        options.mimeType = 'audio/mp4';
      }

      this.mediaRecorder = new MediaRecorder(stream, options);

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.mediaRecorder.onstop = () => {
        const mimeType = this.mediaRecorder?.mimeType || 'audio/webm';
        this.audioBlob = new Blob(this.audioChunks, { type: mimeType });
        // Stop all tracks to release the microphone
        stream.getTracks().forEach(track => track.stop());
      };

      this.mediaRecorder.start(100); // Collect data every 100ms
      console.log('Recording started');
    } catch (error: any) {
      console.error('Failed to start recording:', error);
      throw error;
    }
  }

  /**
   * Stop recording and return the audio blob as a data URL
   */
  async stopRecording(): Promise<string | null> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder || this.mediaRecorder.state === 'inactive') {
        console.warn('No active recording to stop');
        resolve(null);
        return;
      }

      console.log('Stopping audio recording...');

      this.mediaRecorder.onstop = () => {
        const mimeType = this.mediaRecorder?.mimeType || 'audio/webm';
        this.audioBlob = new Blob(this.audioChunks, { type: mimeType });

        // Convert to data URL for consistency with the API
        const reader = new FileReader();
        reader.onloadend = () => {
          console.log('Recording stopped');
          resolve(reader.result as string);
        };
        reader.onerror = () => {
          reject(new Error('Failed to process recorded audio'));
        };
        reader.readAsDataURL(this.audioBlob);

        // Stop all tracks
        this.mediaRecorder?.stream.getTracks().forEach(track => track.stop());
      };

      this.mediaRecorder.stop();
    });
  }

  /**
   * Transcribe audio using backend API
   */
  async transcribeAudio(_audioPath: string, language?: string): Promise<string> {
    try {
      if (!this.audioBlob) {
        throw new Error('No audio recorded');
      }

      console.log('Transcribing audio...');

      const formData = new FormData();
      // Get file extension from mime type
      const mimeType = this.audioBlob.type;
      const extension = mimeType.includes('webm') ? 'webm' : mimeType.includes('mp4') ? 'mp4' : 'wav';

      formData.append('audio', this.audioBlob, `recording.${extension}`);

      if (language) {
        formData.append('language', language);
      }

      const response = await fetch(buildUrl(API_ENDPOINTS.STT_TRANSCRIBE), {
        method: 'POST',
        body: formData,
      });

      const data: TranscriptionResponse = await response.json();

      if (!data.success || !data.transcription) {
        throw new Error(data.error || 'Transcription failed');
      }

      console.log(`Transcription successful: "${data.transcription}"`);
      return data.transcription;
    } catch (error: any) {
      console.error('Transcription failed:', error);
      throw error;
    }
  }

  /**
   * Cleanup resources
   */
  cleanup(): void {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }
    if (this.mediaRecorder?.stream) {
      this.mediaRecorder.stream.getTracks().forEach(track => track.stop());
    }
    this.mediaRecorder = null;
    this.audioChunks = [];
    this.audioBlob = null;
  }
}


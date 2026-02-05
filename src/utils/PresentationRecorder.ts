/**
 * High-quality presentation recording utility using MediaRecorder API
 * Supports full HD recording with configurable quality settings
 */

export interface RecordingOptions {
  targetElement?: HTMLElement;
  quality?: 'HD' | 'FHD' | '4K';
  frameRate?: number;
  videoBitsPerSecond?: number;
  includeAudio?: boolean;
}

export interface RecordingState {
  isRecording: boolean;
  isPaused: boolean;
  duration: number;
  error?: string;
}

export class PresentationRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private stream: MediaStream | null = null;
  private startTime: number = 0;
  private pausedTime: number = 0;
  private durationTimer: NodeJS.Timeout | null = null;
  
  // State management
  private state: RecordingState = {
    isRecording: false,
    isPaused: false,
    duration: 0
  };
  
  private stateChangeCallbacks: ((state: RecordingState) => void)[] = [];

  constructor() {
    this.checkBrowserSupport();
  }

  /**
   * Check if the browser supports the required APIs
   */
  private checkBrowserSupport(): boolean {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      console.error('getDisplayMedia is not supported in this browser');
      return false;
    }
    
    if (!window.MediaRecorder) {
      console.error('MediaRecorder is not supported in this browser');
      return false;
    }
    
    return true;
  }

  /**
   * Get the best supported MIME type for recording
   */
  private getSupportedMimeType(): string {
    const types = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8,opus',
      'video/webm;codecs=vp8',
      'video/webm',
      'video/mp4;codecs=h264',
      'video/mp4'
    ];
    
    const supportedType = types.find(type => MediaRecorder.isTypeSupported(type));
    return supportedType || 'video/webm';
  }

  /**
   * Get quality settings based on quality preset
   */
  private getQualitySettings(quality: RecordingOptions['quality'] = 'FHD') {
    switch (quality) {
      case 'HD':
        return { width: 1280, height: 720, bitrate: 5000000 };
      case 'FHD':
        return { width: 1920, height: 1080, bitrate: 8000000 };
      case '4K':
        return { width: 3840, height: 2160, bitrate: 20000000 };
      default:
        return { width: 1920, height: 1080, bitrate: 8000000 };
    }
  }

  /**
   * Start recording the presentation
   */
  async startRecording(options: RecordingOptions = {}): Promise<boolean> {
    try {
      if (this.state.isRecording) {
        console.warn('Recording is already in progress');
        return false;
      }

      const qualitySettings = this.getQualitySettings(options.quality);
      
      // Request screen capture with high quality settings
      this.stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: qualitySettings.width },
          height: { ideal: qualitySettings.height },
          frameRate: { ideal: options.frameRate || 60 }
        },
        audio: options.includeAudio || false
      });

      // Handle stream ending (user stops sharing)
      this.stream.getVideoTracks()[0].addEventListener('ended', () => {
        this.stopRecording();
      });

      // Configure MediaRecorder for high quality
      const mimeType = this.getSupportedMimeType();
      this.mediaRecorder = new MediaRecorder(this.stream, {
        mimeType,
        videoBitsPerSecond: options.videoBitsPerSecond || qualitySettings.bitrate
      });

      // Set up event handlers
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.recordedChunks.push(event.data);
        }
      };

      this.mediaRecorder.onstop = () => {
        this.handleRecordingStop();
      };

      this.mediaRecorder.onerror = (event) => {
        console.error('MediaRecorder error:', event);
        this.updateState({ error: 'Recording error occurred' });
      };

      // Start recording
      this.mediaRecorder.start(1000); // Collect data every second
      this.startTime = Date.now();
      this.startDurationTimer();
      
      this.updateState({
        isRecording: true,
        isPaused: false,
        duration: 0,
        error: undefined
      });

      console.log('Recording started successfully');
      return true;
      
    } catch (error) {
      console.error('Error starting recording:', error);
      this.updateState({ 
        error: error instanceof Error ? error.message : 'Failed to start recording' 
      });
      return false;
    }
  }

  /**
   * Stop recording
   */
  stopRecording(): void {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }
    
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }

    this.stopDurationTimer();
  }

  /**
   * Pause recording (if supported)
   */
  pauseRecording(): void {
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.pause();
      this.pausedTime = Date.now();
      this.stopDurationTimer();
      this.updateState({ isPaused: true });
    }
  }

  /**
   * Resume recording (if supported)
   */
  resumeRecording(): void {
    if (this.mediaRecorder && this.mediaRecorder.state === 'paused') {
      this.mediaRecorder.resume();
      this.startTime += Date.now() - this.pausedTime;
      this.startDurationTimer();
      this.updateState({ isPaused: false });
    }
  }

  /**
   * Handle recording stop
   */
  private handleRecordingStop(): void {
    this.saveRecording();
    this.updateState({
      isRecording: false,
      isPaused: false
    });
  }

  /**
   * Save the recorded video
   */
  private saveRecording(): void {
    if (this.recordedChunks.length === 0) {
      console.warn('No recorded data to save');
      return;
    }

    const mimeType = this.getSupportedMimeType();
    const blob = new Blob(this.recordedChunks, { type: mimeType });
    
    // Create download link
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    
    // Generate filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const extension = mimeType.includes('webm') ? 'webm' : 'mp4';
    a.download = `presentation-recording-${timestamp}.${extension}`;
    
    // Trigger download
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    // Cleanup
    URL.revokeObjectURL(url);
    this.recordedChunks = [];
    
    console.log('Recording saved successfully');
  }

  /**
   * Start duration timer
   */
  private startDurationTimer(): void {
    this.durationTimer = setInterval(() => {
      const duration = Math.floor((Date.now() - this.startTime) / 1000);
      this.updateState({ duration });
    }, 1000);
  }

  /**
   * Stop duration timer
   */
  private stopDurationTimer(): void {
    if (this.durationTimer) {
      clearInterval(this.durationTimer);
      this.durationTimer = null;
    }
  }

  /**
   * Update state and notify callbacks
   */
  private updateState(newState: Partial<RecordingState>): void {
    this.state = { ...this.state, ...newState };
    this.stateChangeCallbacks.forEach(callback => callback(this.state));
  }

  /**
   * Subscribe to state changes
   */
  onStateChange(callback: (state: RecordingState) => void): () => void {
    this.stateChangeCallbacks.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.stateChangeCallbacks.indexOf(callback);
      if (index > -1) {
        this.stateChangeCallbacks.splice(index, 1);
      }
    };
  }

  /**
   * Get current state
   */
  getState(): RecordingState {
    return { ...this.state };
  }

  /**
   * Format duration as MM:SS
   */
  static formatDuration(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  /**
   * Cleanup resources
   */
  cleanup(): void {
    this.stopRecording();
    this.stateChangeCallbacks = [];
  }
}

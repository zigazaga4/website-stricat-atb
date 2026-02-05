/**
 * Type declarations for react-native-audio-recorder-player
 */

declare module 'react-native-audio-recorder-player' {
  export interface RecordBackType {
    currentPosition: number;
    currentMetering?: number;
  }

  export interface PlayBackType {
    currentPosition: number;
    duration: number;
  }

  export default class AudioRecorderPlayer {
    constructor();
    
    startRecorder(path?: string): Promise<string>;
    stopRecorder(): Promise<string>;
    
    startPlayer(path?: string): Promise<string>;
    stopPlayer(): Promise<string>;
    pausePlayer(): Promise<string>;
    resumePlayer(): Promise<string>;
    
    addRecordBackListener(callback: (e: RecordBackType) => void): void;
    removeRecordBackListener(): void;
    
    addPlayBackListener(callback: (e: PlayBackType) => void): void;
    removePlayBackListener(): void;
    
    setSubscriptionDuration(duration: number): void;
  }
}


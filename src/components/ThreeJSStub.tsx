'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { usePathname } from 'next/navigation';
  import { Smartphone, Server } from 'lucide-react';

import TradingSimulationShowcase from './TradingSimulationShowcase';

// Global audio manager for TTS voice samples
class AudioManager {
  private static instance: AudioManager;
  private currentAudio: HTMLAudioElement | null = null;
  private currentVoiceName: string | null = null;
  private listeners: Set<(voiceName: string | null) => void> = new Set();

  static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  subscribe(callback: (voiceName: string | null) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  private notifyListeners() {
    this.listeners.forEach(callback => callback(this.currentVoiceName));
  }

  playAudio(audio: HTMLAudioElement, voiceName: string): void {
    // Stop any currently playing audio
    if (this.currentAudio && !this.currentAudio.paused) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
    }

    // Set new audio as current
    this.currentAudio = audio;
    this.currentVoiceName = voiceName;
    this.notifyListeners();

    // Setup event listeners for the new audio
    const handleEnded = () => {
      this.currentAudio = null;
      this.currentVoiceName = null;
      this.notifyListeners();
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('pause', handlePaused);
    };

    const handlePaused = () => {
      if (this.currentAudio === audio) {
        this.currentAudio = null;
        this.currentVoiceName = null;
        this.notifyListeners();
      }
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('pause', handlePaused);
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('pause', handlePaused);
  }

  stopAudio(audio: HTMLAudioElement): void {
    if (this.currentAudio === audio) {
      audio.pause();
      audio.currentTime = 0;
      this.currentAudio = null;
      this.currentVoiceName = null;
      this.notifyListeners();
    }
  }

  getCurrentVoice(): string | null {
    return this.currentVoiceName;
  }
}

// Voice Sample Component for TTS section
interface VoiceSampleProps {
  name: string;
  description: string;
  audioFile: string;
}

function VoiceSample({ name, description, audioFile }: VoiceSampleProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioManager = AudioManager.getInstance();

  // Subscribe to global audio state changes
  useEffect(() => {
    const unsubscribe = audioManager.subscribe((currentVoiceName) => {
      setIsPlaying(currentVoiceName === name);
      // If this voice is no longer playing, stop loading state
      if (currentVoiceName !== name) {
        setIsLoading(false);
      }
    });

    return unsubscribe;
  }, [name, audioManager]);

  // Setup audio event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleCanPlay = () => {
      // Audio is ready to play, but keep loading until it actually starts
    };

    const handlePlaying = () => {
      // Audio has actually started playing
      setIsLoading(false);
    };

    const handleWaiting = () => {
      // Audio is buffering
      if (isPlaying) {
        setIsLoading(true);
      }
    };

    const handleLoadStart = () => {
      // Audio started loading
      if (isPlaying) {
        setIsLoading(true);
      }
    };

    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('loadstart', handleLoadStart);

    return () => {
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('loadstart', handleLoadStart);
    };
  }, [isPlaying]);

  const handlePlayPause = async () => {
    if (!audioRef.current) return;

    try {
      if (isPlaying) {
        // Stop current audio
        audioManager.stopAudio(audioRef.current);
        setIsLoading(false);
      } else {
        // Start new audio - show loading immediately
        setIsLoading(true);

        try {
          await audioRef.current.play();
          audioManager.playAudio(audioRef.current, name);
          // Loading state will be cleared by the 'playing' event
        } catch (playError) {
          console.error('Error playing audio:', playError);
          setIsLoading(false);
        }
      }
    } catch (error) {
      console.error('Error in handlePlayPause:', error);
      setIsLoading(false);
    }
  };

  const handleAudioError = () => {
    setIsLoading(false);
    console.error('Error loading audio file:', audioFile);
  };

  return (
    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-gray-300 transition-colors">
      <audio
        ref={audioRef}
        src={audioFile}
        onError={handleAudioError}
        preload="metadata"
      />

      <div className="flex items-center justify-between">
        <div className="flex-1">
          <h5 className="font-semibold text-gray-800 mb-1">{name}</h5>
          <p className="text-sm text-gray-600">{description}</p>
        </div>

        <button
          onClick={handlePlayPause}
          disabled={isLoading}
          className="ml-4 w-10 h-10 bg-indigo-500 hover:bg-indigo-600 disabled:bg-gray-400 text-white rounded-full flex items-center justify-center transition-colors"
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : isPlaying ? (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}

export default function ChatMockup({
  sectionId,
  sectionIndex,
  isPresentationMode,
  isElectronMode
}: {
  sectionId?: string;
  sectionIndex?: number;
  isPresentationMode?: boolean;
  isElectronMode?: boolean;
}) {
  const pathname = usePathname();
  const [isMounted, setIsMounted] = useState(false);

  // Detect if we're on the presentations page
  const isOnPresentationsPage = pathname === '/presentations' || isPresentationMode;

  // Set mounted state to prevent hydration errors
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Chat container refs for smooth scrolling - one for each section
  const heroContainerRef = useRef<HTMLDivElement>(null);
  const emailContainerRef = useRef<HTMLDivElement>(null);
  const detailedAnalysisContainerRef = useRef<HTMLDivElement>(null);
  const strategyBuilderContainerRef = useRef<HTMLDivElement>(null);
  const encryptionContainerRef = useRef<HTMLDivElement>(null);
  const videoContainerRef = useRef<HTMLDivElement>(null);
  const checkPastContainerRef = useRef<HTMLDivElement>(null);
  const registrationContainerRef = useRef<HTMLDivElement>(null);
  const tokenContainerRef = useRef<HTMLDivElement>(null);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Beautiful, slow, smooth scroll function with custom animation
  const scrollToBottom = useCallback((targetContainer?: HTMLDivElement | null) => {
    if (!isOnPresentationsPage) return;

    // Use provided container or try to find the active one
    let container = targetContainer;
    if (!container) {
      // Fallback: try to find any visible chat container
      const containers = [
        heroContainerRef.current,
        emailContainerRef.current,
        detailedAnalysisContainerRef.current,
        strategyBuilderContainerRef.current,
        encryptionContainerRef.current,
        videoContainerRef.current,
        checkPastContainerRef.current,
        registrationContainerRef.current,
        tokenContainerRef.current
      ];
      container = containers.find(c => c && c.offsetParent !== null) || null;
    }

    if (!container) return;

    // Custom smooth, slow animation
    const startScrollTop = container.scrollTop;
    const targetScrollTop = container.scrollHeight - container.clientHeight;
    const distance = targetScrollTop - startScrollTop;

    // Only scroll if there's meaningful distance
    if (Math.abs(distance) < 10) return;

    // Skip custom scrolling for Token Progress screen - it has its own continuous scroll
    if (container === tokenContainerRef.current && showTokenProgressScreen) {
      return; // Let the continuous auto-scroll handle Token Progress screen
    }

    // Different durations for different sections
    const isTokenContainer = container === tokenContainerRef.current;
    // EXTREMELY slow for Token presentation section
    const duration = isTokenContainer ? 4000 : 900; // MUCH slower for Token section, normal for others
    const startTime = performance.now();

    const animateScroll = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Use easeInOutCubic for very smooth acceleration and deceleration
      const easeInOutCubic = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      container.scrollTop = startScrollTop + (distance * easeInOutCubic);

      if (progress < 1) {
        requestAnimationFrame(animateScroll);
      }
    };

    requestAnimationFrame(animateScroll);
  }, [isOnPresentationsPage]);


  const [isExpanded, setIsExpanded] = useState(false);
  const [currentStage, setCurrentStage] = useState('Preparing market data for analysis...');
  const [progress, setProgress] = useState(0.05);
  const [showTradingStrategy, setShowTradingStrategy] = useState(false);
  const [showMarketAnalysis, setShowMarketAnalysis] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isInViewport, setIsInViewport] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  // Hero section market analysis states
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [showAnalysisResponse, setShowAnalysisResponse] = useState(false);

  // Email demo states
  const [emailTypingText, setEmailTypingText] = useState('');
  const [emailTypingComplete, setEmailTypingComplete] = useState(false);
  const [showEmailFunctions, setShowEmailFunctions] = useState(false);
  const [emailFunctionStage, setEmailFunctionStage] = useState(0);
  const [emailSent, setEmailSent] = useState(false);

  // Second email request states
  const [secondEmailTypingText, setSecondEmailTypingText] = useState('');
  const [secondEmailTypingComplete, setSecondEmailTypingComplete] = useState(false);
  const [showSecondEmailRequest, setShowSecondEmailRequest] = useState(false);
  const [showEmailReadFunctions, setShowEmailReadFunctions] = useState(false);
  const [emailReadStage, setEmailReadStage] = useState(0);
  const [showEmailReport, setShowEmailReport] = useState(false);

  // Detailed Analysis states
  const [detailedAnalysisUploadText, setDetailedAnalysisUploadText] = useState('');
  const [showDetailedAnalysisUpload, setShowDetailedAnalysisUpload] = useState(false);
  const [showDetailedAnalysisProcess, setShowDetailedAnalysisProcess] = useState(false);
  const [detailedAnalysisStage, setDetailedAnalysisStage] = useState(0);
  const [showMarketAnalysisFunctions, setShowMarketAnalysisFunctions] = useState(false);
  const [marketAnalysisStage, setMarketAnalysisStage] = useState(0);
  const [showDetailedAnalysisReport, setShowDetailedAnalysisReport] = useState(false);
  const [isMarketAnalysisExpanded, setIsMarketAnalysisExpanded] = useState(false);
  const [isStrategyAnalysisExpanded, setIsStrategyAnalysisExpanded] = useState(false);

  // Strategy Builder states
  const [strategyCreationText, setStrategyCreationText] = useState('');
  const [strategyCreationComplete, setStrategyCreationComplete] = useState(false);
  const [showStrategyCreationResponse, setShowStrategyCreationResponse] = useState(false);
  const [showMarketSearch, setShowMarketSearch] = useState(false);
  const [marketSearchStage, setMarketSearchStage] = useState(0);
  const [showCreateStrategyFunction, setShowCreateStrategyFunction] = useState(false);
  const [createStrategyStage, setCreateStrategyStage] = useState(0);
  const [showStrategyCreated, setShowStrategyCreated] = useState(false);
  const [isStrategyMarketExpanded, setIsStrategyMarketExpanded] = useState(false);
  const [showStrategyModal, setShowStrategyModal] = useState(false);

  // Replace lines workflow states
  const [replaceText, setReplaceText] = useState('');
  const [replaceComplete, setReplaceComplete] = useState(false);
  const [showReplaceResponse, setShowReplaceResponse] = useState(false);
  const [showReplaceFunction, setShowReplaceFunction] = useState(false);
  const [replaceFunctionStage, setReplaceFunctionStage] = useState(0);
  const [showReplaceDiffModal, setShowReplaceDiffModal] = useState(false);
  const [showUpdatedStrategy, setShowUpdatedStrategy] = useState(false);
  const [showcaseComplete, setShowcaseComplete] = useState(false);

  // Encryption showcase states
  const [encryptionTypingText, setEncryptionTypingText] = useState('');
  const [encryptionTypingComplete, setEncryptionTypingComplete] = useState(false);
  const [showUserMessage, setShowUserMessage] = useState(false);
  const [showChatCollapse, setShowChatCollapse] = useState(false);
  const [showEncryptionVisualization, setShowEncryptionVisualization] = useState(false);
  const [encryptionStage, setEncryptionStage] = useState(0);
  const [showServerDeleteDialog, setShowServerDeleteDialog] = useState(false);
  const [showClientSaveDialog, setShowClientSaveDialog] = useState(false);

  // Video display showcase states
  const [videoTypingText, setVideoTypingText] = useState('');
  const [videoTypingComplete, setVideoTypingComplete] = useState(false);
  const [showVideoFunctionCall, setShowVideoFunctionCall] = useState(false);
  const [videoFunctionStage, setVideoFunctionStage] = useState(0);
  const [showVideoDisplay, setShowVideoDisplay] = useState(false);

  // Check past showcase states
  const [checkPastTypingText, setCheckPastTypingText] = useState('');
  const [checkPastTypingComplete, setCheckPastTypingComplete] = useState(false);
  const [showCheckPastUserMessage, setShowCheckPastUserMessage] = useState(false);
  const [showCheckPastResponse, setShowCheckPastResponse] = useState(false);
  const [showCheckPastFunction, setShowCheckPastFunction] = useState(false);
  const [checkPastFunctionStage, setCheckPastFunctionStage] = useState(0);
  const [showCheckPastResults, setShowCheckPastResults] = useState(false);
  const [isCheckPastExpanded, setIsCheckPastExpanded] = useState(false);

  // Registration showcase states
  const [registrationStage, setRegistrationStage] = useState(0);
  const [regNameTypingText, setRegNameTypingText] = useState('');
  const [regEmailTypingText, setRegEmailTypingText] = useState('');
  const [regExchangeTypingText, setRegExchangeTypingText] = useState('');
  const [showRegistrationCollapse, setShowRegistrationCollapse] = useState(false);
  const [showClientServerDiagram, setShowClientServerDiagram] = useState(false);
  const [registrationDialogStage, setRegistrationDialogStage] = useState(0);

  // Token progression showcase states
  const [tokenTypingText, setTokenTypingText] = useState('');
  const [tokenTypingComplete, setTokenTypingComplete] = useState(false);
  const [showTokenUserMessage, setShowTokenUserMessage] = useState(false);
  const [showTokenResponse, setShowTokenResponse] = useState(false);
  const [showTokenProgressScreen, setShowTokenProgressScreen] = useState(false);
  const [currentTokenCount, setCurrentTokenCount] = useState(0);
  const [currentInputTokens, setCurrentInputTokens] = useState(0);
  const [currentOutputTokens, setCurrentOutputTokens] = useState(0);
  const [currentCachedTokens, setCurrentCachedTokens] = useState(0);
  const [currentTier, setCurrentTier] = useState(1);
  const [currentProgress, setCurrentProgress] = useState(0);
  const [currentPricePerMillion, setCurrentPricePerMillion] = useState(16.00);
  const [currentInputPrice, setCurrentInputPrice] = useState(16.00);
  const [currentOutputPrice, setCurrentOutputPrice] = useState(64.00);
  const [currentCachedPrice, setCurrentCachedPrice] = useState(4.00);
  const [currentMarkup, setCurrentMarkup] = useState(700);
  const [showTierUpgrade, setShowTierUpgrade] = useState(false);
  const [tierUpgradeMessage, setTierUpgradeMessage] = useState('');

  // Different content based on section index (more reliable than title-based detection)
  const isMarketAnalysisSection = sectionIndex === 0; // MarketAnalysisFeatureSection
  const isStrategyGenerationSection = sectionIndex === 1;
  const isEmailSection = sectionIndex === 2;
  const isDetailedAnalysisSection = sectionIndex === 3;
  const isStrategyBuilderSection = sectionIndex === 4;
  const isEncryptionSection = sectionIndex === 5;
  const isVideoDisplaySection = sectionIndex === 7;
  const isCheckPastSection = sectionIndex === 8;
  const isRegistrationSection = sectionIndex === 9;
  const isTokenProgressionSection = sectionIndex === 10;
  const isTradingSimulationSection = sectionIndex === 11;

  // Hero section check - should show market analysis showcase
  const isHeroSection = sectionId === 'Hero Section';

  // Viewport detection using Intersection Observer
  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const isVisible = entry.isIntersecting && entry.intersectionRatio >= 0.5;
        setIsInViewport(isVisible);

        // Auto-start showcase when section comes into view (middle of screen)
        if (isVisible && !hasStarted) {
          setHasStarted(true);
        }
      },
      {
        threshold: [0, 0.5, 1],
        rootMargin: '-20% 0px -20% 0px' // Only trigger when near middle of viewport
      }
    );

    observer.observe(containerRef.current);

    return () => observer.disconnect();
  }, [hasStarted]);

  // Reset function to restart showcase
  const resetShowcase = () => {
    // Reset all states to initial values
    setIsExpanded(false);
    setCurrentStage('Preparing market data for analysis...');
    setProgress(0.05);
    setShowTradingStrategy(false);

    // Hero section states
    setAnalysisComplete(false);
    setShowAnalysisResponse(false);

    // Email demo states
    setEmailTypingText('');
    setEmailTypingComplete(false);
    setShowEmailFunctions(false);
    setEmailFunctionStage(0);
    setEmailSent(false);
    setSecondEmailTypingText('');
    setSecondEmailTypingComplete(false);
    setShowSecondEmailRequest(false);
    setShowEmailReadFunctions(false);
    setEmailReadStage(0);
    setShowEmailReport(false);

    // Detailed Analysis states
    setDetailedAnalysisUploadText('');
    setShowDetailedAnalysisUpload(false);
    setShowDetailedAnalysisProcess(false);
    setDetailedAnalysisStage(0);
    setShowMarketAnalysisFunctions(false);
    setMarketAnalysisStage(0);
    setShowDetailedAnalysisReport(false);
    setIsMarketAnalysisExpanded(false);

    // Strategy Builder states
    setStrategyCreationText('');
    setStrategyCreationComplete(false);
    setShowStrategyCreationResponse(false);
    setShowMarketAnalysis(false);
    setMarketSearchStage(0);
    setShowCreateStrategyFunction(false);
    setCreateStrategyStage(0);
    setShowStrategyCreated(false);
    setIsStrategyMarketExpanded(false);
    setShowStrategyModal(false);
    setReplaceText('');
    setReplaceComplete(false);
    setShowReplaceResponse(false);
    setShowReplaceFunction(false);
    setReplaceFunctionStage(0);
    setShowReplaceDiffModal(false);
    setShowUpdatedStrategy(false);
    setShowcaseComplete(false);

    // Encryption showcase states
    setEncryptionTypingText('');
    setEncryptionTypingComplete(false);
    setShowUserMessage(false);
    setShowChatCollapse(false);
    setShowEncryptionVisualization(false);
    setEncryptionStage(0);
    setShowServerDeleteDialog(false);
    setShowClientSaveDialog(false);

    // Video display showcase states
    setVideoTypingText('');
    setVideoTypingComplete(false);
    setShowVideoFunctionCall(false);
    setVideoFunctionStage(0);
    setShowVideoDisplay(false);

    // Check past showcase states
    setCheckPastTypingText('');
    setCheckPastTypingComplete(false);
    setShowCheckPastUserMessage(false);
    setShowCheckPastResponse(false);
    setShowCheckPastFunction(false);
    setCheckPastFunctionStage(0);
    setShowCheckPastResults(false);
    setIsCheckPastExpanded(false);

    // Registration showcase states
    setRegistrationStage(0);
    setRegNameTypingText('');
    setRegEmailTypingText('');
    setRegExchangeTypingText('');
    setShowRegistrationCollapse(false);
    setShowClientServerDiagram(false);
    setRegistrationDialogStage(0);

    // Token progression showcase states
    setTokenTypingText('');
    setTokenTypingComplete(false);
    setShowTokenUserMessage(false);
    setShowTokenResponse(false);
    setShowTokenProgressScreen(false);
    setCurrentTokenCount(0);
    setCurrentInputTokens(0);
    setCurrentOutputTokens(0);
    setCurrentCachedTokens(0);
    setCurrentTier(1);
    setCurrentProgress(0);
    setCurrentPricePerMillion(16.00);
    setCurrentInputPrice(16.00);
    setCurrentOutputPrice(64.00);
    setCurrentCachedPrice(4.00);
    setCurrentMarkup(700);
    setShowTierUpgrade(false);
    setTierUpgradeMessage('');

    // Reset started flag to allow restart
    setHasStarted(false);

    // Trigger restart after a brief delay
    setTimeout(() => {
      setHasStarted(true);
    }, 100);
  };

  // Sample comprehensive trading strategy
  const defenseStrategy = `# Comprehensive Market Analysis

## Executive Summary

Based on our analysis of the current market structure, we have identified multiple high-probability setups. This comprehensive strategy leverages both technical and fundamental analysis.

## Key Trading Arguments

### 1. **Market Structure Analysis**
- **Trend Alignment**: The primary trend is bullish with higher highs and higher lows on the 4H timeframe.
- **Liquidity Pools**: Significant buy-side liquidity detected below the current swing low.
- **Volume Profile**: High volume node acting as strong support at key levels.

### 2. **Risk Management**
- **Stop Loss**: Placed below the invalidation level to protect capital.
- **Position Sizing**: Calculated dynamically based on volatility (ATR).
- **Risk/Reward**: Minimum 1:3 ratio for all entries.

### 3. **Entry Triggers**

#### **Breakout Strategy**
- Wait for a confirmed close above the resistance zone.
- Volume confirmation required (above average volume).

#### **Pullback Strategy**
- Enter on a retest of the broken resistance (now support).
- Look for bullish candlestick patterns (Engulfing, Pinbar).

## Recommended Actions

### **Immediate Steps**
1. **Set Alerts**: Monitor key price levels for reaction.
2. **Prepare Orders**: Limit orders placed at high-value zones.
3. **Review Correlations**: Ensure no conflicting signals from correlated assets.

### **Action Plan**
- **Entry Approach**: Enter 50% at the breakout, 50% on the retest.
- **Exit Targets**: Scale out at predefined resistance levels.

## Risk Assessment

**Strengths**: Strong momentum, institutional backing, favorable macro conditions.

**Risks**: Potential volatility from upcoming economic news events.

## Conclusion

This multi-faceted trading strategy provides multiple pathways to profit while strictly managing downside risk. The combination of technical structure and risk controls creates a robust trading framework.

---
*This strategy has been generated using advanced AI analysis of market data and historical patterns.*`;

  // Auto-scroll when ANY new message appears in presentation mode
  useEffect(() => {
    if (!isOnPresentationsPage) return;

    // Get the active container for the current section
    let activeContainer = null;
    if (isHeroSection) activeContainer = heroContainerRef.current;
    else if (isEmailSection) activeContainer = emailContainerRef.current;
    else if (isDetailedAnalysisSection) activeContainer = detailedAnalysisContainerRef.current;
    else if (isStrategyBuilderSection) activeContainer = strategyBuilderContainerRef.current;
    else if (isEncryptionSection) activeContainer = encryptionContainerRef.current;
    else if (isVideoDisplaySection) activeContainer = videoContainerRef.current;
    else if (isCheckPastSection) activeContainer = checkPastContainerRef.current;
    else if (isRegistrationSection) activeContainer = registrationContainerRef.current;
    else if (isTokenProgressionSection) activeContainer = tokenContainerRef.current;

    if (activeContainer) {
      // Skip Token presentation - it has its own continuous scroll, no listeners!
      if (isTokenProgressionSection) return;

      // Beautiful slow smooth scroll when any message state changes
      const timer = setTimeout(() => {
        scrollToBottom(activeContainer);
      }, 200); // Slightly longer delay for smoother experience

      return () => clearTimeout(timer);
    }
  }, [
    isOnPresentationsPage,
    isHeroSection, isEmailSection, isDetailedAnalysisSection, isStrategyBuilderSection,
    isEncryptionSection, isVideoDisplaySection, isCheckPastSection, isRegistrationSection, isTokenProgressionSection,
    // Hero section states
    showAnalysisResponse,
    // Email section states
    showEmailFunctions, emailSent, showSecondEmailRequest, showEmailReport,
    // Detailed Analysis states
    showDetailedAnalysisUpload, showDetailedAnalysisProcess, showDetailedAnalysisReport,
    // Strategy Builder states
    showStrategyCreationResponse, showMarketAnalysis, showCreateStrategyFunction, showStrategyCreated,
    // Encryption states
    showUserMessage, showChatCollapse, showEncryptionVisualization,
    // Video display states
    showVideoFunctionCall, showVideoDisplay,
    // Check past states
    showCheckPastUserMessage, showCheckPastResponse, showCheckPastFunction, showCheckPastResults,
    // Registration states
    showRegistrationCollapse, showClientServerDiagram, registrationDialogStage,
    // Token progression states
    showTokenUserMessage, showTokenResponse, showTokenProgressScreen
  ]);

  // Additional aggressive scroll trigger - runs on every render in presentation mode
  useEffect(() => {
    if (!isOnPresentationsPage) return;

    // Skip Token presentation - it has its own continuous scroll, no listeners!
    if (isTokenProgressionSection) return;

    const scrollToBottomNow = () => {
      // Find any visible chat container and scroll it
      const containers = [
        heroContainerRef.current,
        emailContainerRef.current,
        detailedAnalysisContainerRef.current,
        strategyBuilderContainerRef.current,
        encryptionContainerRef.current,
        videoContainerRef.current,
        checkPastContainerRef.current,
        registrationContainerRef.current,
        tokenContainerRef.current
      ];

      const visibleContainer = containers.find(container =>
        container &&
        container.offsetParent !== null &&
        container.scrollHeight > container.clientHeight
      );

      if (visibleContainer) {
        scrollToBottom(visibleContainer);
      }
    };

    // Scroll immediately and then again after a short delay
    scrollToBottomNow();
    const timer = setTimeout(scrollToBottomNow, 200);

    return () => clearTimeout(timer);
  });

  // MutationObserver to detect when new content is added to chat containers
  useEffect(() => {
    if (!isOnPresentationsPage) return;

    // Skip Token presentation - it has its own continuous scroll, no listeners!
    if (isTokenProgressionSection) return;

    const containers = [
        heroContainerRef.current,
        emailContainerRef.current,
        detailedAnalysisContainerRef.current,
        strategyBuilderContainerRef.current,
        encryptionContainerRef.current,
      videoContainerRef.current,
      checkPastContainerRef.current,
      registrationContainerRef.current,
      tokenContainerRef.current
    ].filter(Boolean);

    const observers: MutationObserver[] = [];

    containers.forEach(container => {
      if (container) {
        const observer = new MutationObserver(() => {
          // Use our custom slow, smooth scroll when new content is added
          setTimeout(() => {
            scrollToBottom(container);
          }, 100);
        });

        observer.observe(container, {
          childList: true,
          subtree: true,
          attributes: false,
          characterData: false
        });

        observers.push(observer);
      }
    });

    return () => {
      observers.forEach(observer => observer.disconnect());
    };
  }, [isOnPresentationsPage]);

  // EXTREMELY slow continuous scroll for Token presentation - NO LISTENERS, JUST SCROLL DOWN!
  useEffect(() => {
    if (!isOnPresentationsPage || !isTokenProgressionSection) return;

    const container = tokenContainerRef.current;
    if (!container) return;

    // Start scrolling after delay - just scroll down slowly, no matter what!
    setTimeout(() => {
      let scrollPosition = 0; // Start from top

      const scrollStep = 0.1; // Scroll 0.1 pixels at a time (3x slower - EXTREMELY slow)
      const scrollInterval = 100; // Every 100ms = 10 times per second

      const intervalId = setInterval(() => {
        // Just keep scrolling down slowly, no conditions, no listeners!
        scrollPosition += scrollStep;
        container.scrollTop = scrollPosition;

        // Only stop if we've scrolled way past the content (safety measure)
        if (scrollPosition > container.scrollHeight + 1000) {
          clearInterval(intervalId);
        }
      }, scrollInterval);

      // Cleanup function
      return () => clearInterval(intervalId);
    }, 2000); // Start after 2 seconds

  }, [isOnPresentationsPage, isTokenProgressionSection]);

  // Simulate market processing stages for Strategy Generation section
  useEffect(() => {
    if (!isStrategyGenerationSection || !hasStarted) return;

    const stages = [
      { text: 'Preparing market data for analysis...', progress: 0.05 },
      { text: 'Extracting key indicators from price action', progress: 0.12 },
      { text: 'Identifying key support/resistance levels', progress: 0.16 },
      { text: 'Initializing trend analysis algorithm', progress: 0.25 },
      { text: 'Scanning historical price data and volume', progress: 0.32 },
      { text: 'Processing technical indicator signals', progress: 0.38 },
      { text: 'Analyzing volatility metrics (ATR, Bollinger)', progress: 0.42 },
      { text: 'Reviewing chart patterns and fractals', progress: 0.46 },
      { text: 'Compiling technical analysis results', progress: 0.55 },
      { text: 'Proceeding to strategy formulation', progress: 0.60 },
      { text: 'Generating comprehensive market analysis', progress: 0.68 },
      { text: 'Analyzing potential entry/exit points', progress: 0.73 },
      { text: 'Calculating risk/reward ratios', progress: 0.78 },
      { text: 'Structuring opportunity setup', progress: 0.82 },
      { text: 'Backtesting against historical data', progress: 0.89 },
      { text: 'Finalizing detailed analysis', progress: 0.98 },
      { text: 'Analysis completed successfully', progress: 1.0 }
    ];

    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex < stages.length) {
        setCurrentStage(stages[currentIndex].text);
        setProgress(stages[currentIndex].progress);

        // Show defense strategy when completed
        if (stages[currentIndex].progress === 1.0) {
          setTimeout(() => setShowTradingStrategy(true), 1000);
        }

        currentIndex++;
      } else {
        clearInterval(interval);
      }
    }, 800);

    return () => clearInterval(interval);
  }, [isStrategyGenerationSection, hasStarted]);

  // Simulate detailed analysis demo
  useEffect(() => {
    if (!isDetailedAnalysisSection || !hasStarted) return;

    // Start data upload simulation
    setTimeout(() => {
      setShowDetailedAnalysisUpload(true);
      setDetailedAnalysisUploadText("I've uploaded a market report. Please analyze it for trading signals and strategic insights.");
      // Scroll when upload appears
      setTimeout(() => scrollToBottom(), 100);

      // Start analysis process after upload
      setTimeout(() => {
        setShowDetailedAnalysisProcess(true);
        // Scroll when analysis starts
        setTimeout(() => scrollToBottom(), 100);
        startDetailedAnalysisSequence();
      }, 2000);
    }, 1000);

    return () => {};
  }, [isDetailedAnalysisSection, hasStarted]);

  const startDetailedAnalysisSequence = () => {
    const stages = [
      { stage: 1, delay: 1500 }, // Show market analysis search function
      { stage: 2, delay: 3000 }, // Show market data info function
      { stage: 3, delay: 2500 }, // Show analysis complete
      { stage: 4, delay: 2000 }, // Show final report
    ];

    stages.forEach(({ stage }, index) => {
      setTimeout(() => {
        if (stage <= 2) {
          setShowMarketAnalysisFunctions(true);
          setMarketAnalysisStage(stage);
          // Scroll when market analysis functions appear
          setTimeout(() => scrollToBottom(), 100);
        } else if (stage === 3) {
          setDetailedAnalysisStage(3);
          // Scroll when analysis completes
          setTimeout(() => scrollToBottom(), 100);
        } else if (stage === 4) {
          setShowDetailedAnalysisReport(true);
          // Scroll when report appears
          setTimeout(() => scrollToBottom(), 100);
        }
      }, stages.slice(0, index + 1).reduce((acc, curr) => acc + curr.delay, 0));
    });
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = '40px';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = Math.min(scrollHeight, 120) + 'px';
    }
  }, [emailTypingText, secondEmailTypingText]);

  // Simulate email demo for Email section
  useEffect(() => {
    if (!isEmailSection || !hasStarted) return;

    const fullText = "Configure a high-priority alert for BTC/USD margin requirements crossing 80% utilization and trigger automatic deleveraging protocols.";

    // Typing animation
    let charIndex = 0;
    const typingInterval = setInterval(() => {
      if (charIndex <= fullText.length) {
        setEmailTypingText(fullText.slice(0, charIndex));
        charIndex++;
      } else {
        clearInterval(typingInterval);
        setEmailTypingComplete(true);
        // Simulate send button click after typing completes
        setTimeout(() => {
          setEmailTypingText(''); // Clear input
          setShowEmailFunctions(true);
          // Scroll when email functions appear - more gradual
          setTimeout(() => scrollToBottom(emailContainerRef.current), 600);
          startEmailFunctionSequence();
        }, 1500);
      }
    }, 50);

    return () => clearInterval(typingInterval);
  }, [isEmailSection, hasStarted]);

  const startEmailFunctionSequence = () => {
    const stages = [
      { stage: 1, delay: 2000 }, // Show send email function call
      { stage: 2, delay: 3000 }, // Email sent confirmation
    ];

    stages.forEach(({ stage }, index) => {
      setTimeout(() => {
        setEmailFunctionStage(stage);
        // Scroll when function stage updates - more gradual
        setTimeout(() => scrollToBottom(emailContainerRef.current), 400);

        if (stage === 2) {
          setEmailSent(true);
          // Scroll when email sent - more gradual
          setTimeout(() => scrollToBottom(emailContainerRef.current), 600);
          // Start second email request after first email is sent
          setTimeout(() => startSecondEmailRequest(), 3000);
        }
      }, stages.slice(0, index + 1).reduce((acc, curr) => acc + curr.delay, 0));
    });
  };

  const startSecondEmailRequest = () => {
    const secondText = "Scan recent exchange notifications for any critical compliance warnings or API status updates.";

    // Reset states for second email
    setSecondEmailTypingText('');
    setSecondEmailTypingComplete(false);

    // Typing animation for second request
    let charIndex = 0;
    const typingInterval = setInterval(() => {
      if (charIndex <= secondText.length) {
        setSecondEmailTypingText(secondText.slice(0, charIndex));
        charIndex++;
      } else {
        clearInterval(typingInterval);
        setSecondEmailTypingComplete(true);
        // Simulate send button click after typing completes
        setTimeout(() => {
          setSecondEmailTypingText(''); // Clear input
          setShowSecondEmailRequest(true);
          // Scroll when second request appears
          setTimeout(() => scrollToBottom(emailContainerRef.current), 100);
          // Start email reading functions after typing completes
          setTimeout(() => {
            setShowEmailReadFunctions(true);
            // Scroll when email read functions appear
            setTimeout(() => scrollToBottom(emailContainerRef.current), 100);
            startEmailReadSequence();
          }, 1000);
        }, 1500);
      }
    }, 50);
  };

  const startEmailReadSequence = () => {
    const stages = [
      { stage: 1, delay: 1500 }, // Search emails function
      { stage: 2, delay: 2500 }, // Read email function
      { stage: 3, delay: 3000 }, // Show report
    ];

    stages.forEach(({ stage }, index) => {
      setTimeout(() => {
        setEmailReadStage(stage);
        // Scroll when email read stage updates
        setTimeout(() => scrollToBottom(emailContainerRef.current), 100);

        if (stage === 3) {
          setShowEmailReport(true);
          // Scroll when email report appears
          setTimeout(() => scrollToBottom(emailContainerRef.current), 100);
        }
      }, stages.slice(0, index + 1).reduce((acc, curr) => acc + curr.delay, 0));
    });
  };

  // Strategy creation workflow functions
  const startStrategyCreationDemo = () => {
    const fullText = "Analyze ETH/USDT for grid trading opportunities";

    // Reset states
    setStrategyCreationText('');
    setStrategyCreationComplete(false);

    // Typing animation
    let charIndex = 0;
    const typingInterval = setInterval(() => {
      if (charIndex <= fullText.length) {
        setStrategyCreationText(fullText.slice(0, charIndex));
        charIndex++;
      } else {
        clearInterval(typingInterval);
        setStrategyCreationComplete(true);
        // Simulate send button click after typing completes
        setTimeout(() => {
          setStrategyCreationText(''); // Clear input
          setShowStrategyCreationResponse(true);
          // Scroll when document creation response appears
          setTimeout(() => scrollToBottom(), 100);
          // Start market analysis search after response
          setTimeout(() => {
            setShowMarketSearch(true);
            // Scroll when market analysis search appears
            setTimeout(() => scrollToBottom(), 100);
            startMarketAnalysisSequence();
          }, 1500);
        }, 1500);
      }
    }, 50);

    return () => clearInterval(typingInterval);
  };

  const startMarketAnalysisSequence = () => {
    const stages = [
      { stage: 1, delay: 2000 }, // Show market analysis search function call
      { stage: 2, delay: 3000 }, // Show search results
      { stage: 3, delay: 2500 }, // Show create strategy function call
      { stage: 4, delay: 3000 }, // Show strategy created
      { stage: 5, delay: 2000 }, // User clicks strategy button
      { stage: 6, delay: 3000 }, // Close modal and start replace workflow
    ];

    stages.forEach((stage, index) => {
      setTimeout(() => {
        setMarketAnalysisStage(stage.stage);
        if (stage.stage === 3) {
          setShowCreateStrategyFunction(true);
          startCreateStrategySequence();
        } else if (stage.stage === 4) {
          setShowStrategyCreated(true);
        } else if (stage.stage === 5) {
          // Simulate user clicking document button
          setShowStrategyModal(true);
        } else if (stage.stage === 6) {
          // Close modal and start replace workflow
          setShowStrategyModal(false);
          startReplaceWorkflow();
        }
      }, stages.slice(0, index + 1).reduce((acc, curr) => acc + curr.delay, 0));
    });
  };

  const startCreateStrategySequence = () => {
    const stages = [
      { stage: 1, delay: 1500 }, // Show create document function call
      { stage: 2, delay: 3000 }, // Show document generation
      { stage: 3, delay: 2000 }, // Show document created confirmation
    ];

    stages.forEach((stage, index) => {
      setTimeout(() => {
        setCreateStrategyStage(stage.stage);
      }, stages.slice(0, index + 1).reduce((acc, curr) => acc + curr.delay, 0));
    });
  };

  const startReplaceWorkflow = () => {
    const fullText = "I want to adjust the stop-loss parameters to 2% trailing deviation";

    // Reset states
    setReplaceText('');
    setReplaceComplete(false);

    // Start typing animation
    let currentIndex = 0;
    const typingInterval = setInterval(() => {
      if (currentIndex <= fullText.length) {
        setReplaceText(fullText.slice(0, currentIndex));
        currentIndex++;
      } else {
        clearInterval(typingInterval);
        setReplaceComplete(true);

        // Show response after typing completes
        setTimeout(() => {
          setShowReplaceResponse(true);
          startReplaceSequence();
        }, 1000);
      }
    }, 50);
  };

  const startReplaceSequence = () => {
    const stages = [
      { stage: 1, delay: 2000 }, // Show replace function call
      { stage: 2, delay: 3000 }, // Show replacement complete
      { stage: 3, delay: 2000 }, // User clicks on function call
      { stage: 4, delay: 3000 }, // Close diff modal and show updated document
      { stage: 5, delay: 3000 }, // Close document modal and enable user interaction
    ];

    stages.forEach((stage, index) => {
      setTimeout(() => {
        setReplaceFunctionStage(stage.stage);
        if (stage.stage === 1) {
          setShowReplaceFunction(true);
        } else if (stage.stage === 3) {
          // Simulate user clicking on replace function call
          setShowReplaceDiffModal(true);
        } else if (stage.stage === 4) {
          // Close diff modal and show updated document modal
          setShowReplaceDiffModal(false);
          setShowUpdatedStrategy(true);
          setTimeout(() => {
            setShowStrategyModal(true);
          }, 500);
        } else if (stage.stage === 5) {
          // Close document modal and enable user interaction
          setShowStrategyModal(false);
          setShowcaseComplete(true);
        }
      }, stages.slice(0, index + 1).reduce((acc, curr) => acc + curr.delay, 0));
    });
  };

  // Simulate document creation demo for Document Creation section
  useEffect(() => {
    if (!isStrategyBuilderSection || !hasStarted) return;

    const timer = setTimeout(() => {
      startStrategyCreationDemo();
    }, 1000);

    return () => clearTimeout(timer);
  }, [isStrategyBuilderSection, hasStarted]);

  // Simulate case processing stages for Strategy Generation section (duplicate)
  useEffect(() => {
    if (!isStrategyGenerationSection || !hasStarted) return;

    const stages = [
      { text: 'Preparing market data for analysis...', progress: 0.05 },
      { text: 'Extracting key indicators from price action', progress: 0.12 },
      { text: 'Identifying key support/resistance levels', progress: 0.16 },
      { text: 'Initializing trend analysis algorithm', progress: 0.25 },
      { text: 'Scanning historical price data and volume', progress: 0.32 },
      { text: 'Processing technical indicator signals', progress: 0.38 },
      { text: 'Analyzing volatility metrics (ATR, Bollinger)', progress: 0.42 },
      { text: 'Reviewing chart patterns and fractals', progress: 0.46 },
      { text: 'Compiling technical analysis results', progress: 0.55 },
      { text: 'Proceeding to strategy formulation', progress: 0.60 },
      { text: 'Generating comprehensive market analysis', progress: 0.68 },
      { text: 'Analyzing potential entry/exit points', progress: 0.73 },
      { text: 'Calculating risk/reward ratios', progress: 0.78 },
      { text: 'Structuring opportunity setup', progress: 0.82 },
      { text: 'Backtesting against historical data', progress: 0.89 },
      { text: 'Finalizing detailed analysis', progress: 0.98 },
      { text: 'Analysis completed successfully', progress: 1.0 }
    ];

    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex < stages.length) {
        setCurrentStage(stages[currentIndex].text);
        setProgress(stages[currentIndex].progress);
        currentIndex++;
      } else {
        clearInterval(interval);
      }
    }, 800);

    return () => clearInterval(interval);
  }, [isStrategyGenerationSection, hasStarted]);

  // Auto-resize textarea for document creation (same as email section)
  useEffect(() => {
    if (textareaRef.current && isStrategyGenerationSection) {
      textareaRef.current.style.height = '40px';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = Math.min(scrollHeight, 120) + 'px';
    }
  }, [strategyCreationText, replaceText, isStrategyGenerationSection]);

  // Auto-resize textarea for check past section
  useEffect(() => {
    if (textareaRef.current && isCheckPastSection) {
      textareaRef.current.style.height = '40px';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = Math.min(scrollHeight, 120) + 'px';
    }
  }, [checkPastTypingText, isCheckPastSection]);

  // Simulate market analysis completion for hero section
  useEffect(() => {
    if (isHeroSection && hasStarted) {
      const timer = setTimeout(() => {
        setAnalysisComplete(true);
        // Scroll when analysis completes - more gradual
        setTimeout(() => scrollToBottom(heroContainerRef.current), 500);

        setTimeout(() => {
          setShowAnalysisResponse(true);
          // Scroll when response appears - more gradual
          setTimeout(() => scrollToBottom(heroContainerRef.current), 800);
        }, 1000);
      }, 5000); // Complete after 5 seconds

      return () => clearTimeout(timer);
    }
  }, [isHeroSection, hasStarted, scrollToBottom]);

  // Simulate encryption showcase for Encryption section
  useEffect(() => {
    if (!isEncryptionSection || !hasStarted) return;

    const fullText = "Hello, tell me what the latest crypto regulations are";

    // Typing animation
    let charIndex = 0;
    const typingInterval = setInterval(() => {
      if (charIndex <= fullText.length) {
        setEncryptionTypingText(fullText.slice(0, charIndex));
        charIndex++;
      } else {
        clearInterval(typingInterval);
        setEncryptionTypingComplete(true);

        // Simulate user pressing send button
        setTimeout(() => {
          setShowUserMessage(true);
          // Scroll when user message appears
          setTimeout(() => scrollToBottom(), 100);
          // Clear input after sending
          setEncryptionTypingText('');
          setEncryptionTypingComplete(false);

          // Start collapse and visualization sequence
          setTimeout(() => {
            setShowChatCollapse(true);
            setTimeout(() => {
              setShowEncryptionVisualization(true);
              startEncryptionSequence();
            }, 1000);
          }, 1000);
        }, 1000);
      }
    }, 50);

    return () => clearInterval(typingInterval);
  }, [isEncryptionSection, hasStarted]);

  const startEncryptionSequence = () => {
    const stages = [
      { stage: 1, delay: 1000 }, // Show device encryption
      { stage: 2, delay: 1000 }, // Start arch - icon leaves device
      { stage: 3, delay: 1000 }, // Peak of arch - icon at middle top
      { stage: 4, delay: 1000 }, // Icon lands at server - processing encrypted data
      { stage: 5, delay: 1500 }, // Server decrypts data
      { stage: 6, delay: 1500 }, // Server generates response
      { stage: 7, delay: 1000 }, // Server encrypts response
      { stage: 8, delay: 1000 }, // Start return - icon leaves server
      { stage: 9, delay: 1000 }, // Peak of return arch
      { stage: 10, delay: 1000 }, // Icon lands back at device
    ];

    stages.forEach((stage, index) => {
      setTimeout(() => {
        setEncryptionStage(stage.stage);

        // Show server delete dialog after sending (stage 8) - stays visible
        if (stage.stage === 8) {
          setTimeout(() => {
            setShowServerDeleteDialog(true);
          }, 500);
        }

        // Show client save dialog after arriving (stage 10) - stays visible
        if (stage.stage === 10) {
          setTimeout(() => {
            setShowClientSaveDialog(true);
          }, 500);
        }
      }, stages.slice(0, index + 1).reduce((acc, curr) => acc + curr.delay, 0));
    });
  };

  // Simulate video display showcase for Video Display section
  useEffect(() => {
    if (!isVideoDisplaySection || !hasStarted) return;

    // Start the video display sequence
    setTimeout(() => {
      setShowVideoFunctionCall(true);
      startVideoDisplaySequence();
    }, 1000);

    return () => {};
  }, [isVideoDisplaySection, hasStarted]);

  // Simulate check past showcase for Check Past section
  useEffect(() => {
    if (!isCheckPastSection || !hasStarted) return;

    const fullText = "Analyze market structure for BTC/USD pair including volume profile, key support/resistance levels, and institutional order flow.";

    // Typing animation
    let charIndex = 0;
    const typingInterval = setInterval(() => {
      if (charIndex <= fullText.length) {
        setCheckPastTypingText(fullText.slice(0, charIndex));
        charIndex++;
      } else {
        clearInterval(typingInterval);
        setCheckPastTypingComplete(true);
        // Simulate send button click after typing completes
        setTimeout(() => {
          setCheckPastTypingText(''); // Clear input
          setShowCheckPastUserMessage(true); // Show user message first
          // Scroll when user message appears
          setTimeout(() => scrollToBottom(), 100);
          // Show AI response after a longer delay to make sequence clear
          setTimeout(() => {
            setShowCheckPastResponse(true);
            // Scroll when response appears
            setTimeout(() => scrollToBottom(), 100);
            // Start check past function sequence
            setTimeout(() => {
              setShowCheckPastFunction(true);
              // Scroll when function appears
              setTimeout(() => scrollToBottom(), 100);
              startCheckPastSequence();
            }, 1500);
          }, 2000);
        }, 1500);
      }
    }, 50);

    return () => clearInterval(typingInterval);
  }, [isCheckPastSection, hasStarted]);

  // Simulate registration showcase for Registration section
  useEffect(() => {
    if (!isRegistrationSection || !hasStarted) return;

    const sequence = [
      { stage: 1, delay: 1000 }, // Start typing name
      { stage: 2, delay: 2000 }, // Start typing email
      { stage: 3, delay: 2000 }, // Start typing market data
      { stage: 4, delay: 2000 }, // Complete registration
      { stage: 5, delay: 1500 }, // Start collapse
      { stage: 6, delay: 1000 }, // Show client-server diagram
      { stage: 7, delay: 1000 }, // Start dialog sequence
    ];

    sequence.forEach((step, index) => {
      setTimeout(() => {
        setRegistrationStage(step.stage);
        if (step.stage === 1) {
          startNameTyping();
        } else if (step.stage === 2) {
          startEmailTyping();
        } else if (step.stage === 3) {
          startExchangeTyping();
        } else if (step.stage === 5) {
          setShowRegistrationCollapse(true);
        } else if (step.stage === 6) {
          setShowClientServerDiagram(true);
        } else if (step.stage === 7) {
          startRegistrationDialogSequence();
        }
      }, sequence.slice(0, index + 1).reduce((acc, curr) => acc + curr.delay, 0));
    });

    return () => {};
  }, [isRegistrationSection, hasStarted]);

  // Simulate token progression showcase for Token Progression section
  useEffect(() => {
    if (!isTokenProgressionSection || !hasStarted) return;

    const fullText = "Analyze the market implications of the Bitcoin Halving 2024 in relation to cross-border capital flows post-approval";

    // Typing animation
    let charIndex = 0;
    const typingInterval = setInterval(() => {
      if (charIndex <= fullText.length) {
        setTokenTypingText(fullText.slice(0, charIndex));
        charIndex++;
      } else {
        clearInterval(typingInterval);
        setTokenTypingComplete(true);
        // Simulate send button click after typing completes
        setTimeout(() => {
          setTokenTypingText(''); // Clear input
          setShowTokenUserMessage(true); // Show user message first
          // Scroll when user message appears
          setTimeout(() => scrollToBottom(), 100);
          // Show AI response after a delay
          setTimeout(() => {
            setShowTokenResponse(true);
            // Scroll when response appears
            setTimeout(() => scrollToBottom(), 100);
            // Show token progress screen after AI response
            setTimeout(() => {
              setShowTokenProgressScreen(true);
              startTokenProgressAnimation();
            }, 2000);
          }, 1000);
        }, 1500);
      }
    }, 50);

    return () => clearInterval(typingInterval);
  }, [isTokenProgressionSection, hasStarted]);

  const startNameTyping = () => {
    const nameText = "John Smith";
    let charIndex = 0;
    const interval = setInterval(() => {
      if (charIndex <= nameText.length) {
        setRegNameTypingText(nameText.slice(0, charIndex));
        charIndex++;
      } else {
        clearInterval(interval);
      }
    }, 100);
  };

  const startEmailTyping = () => {
    const emailText = "john.smith@trader.com";
    let charIndex = 0;
    const interval = setInterval(() => {
      if (charIndex <= emailText.length) {
        setRegEmailTypingText(emailText.slice(0, charIndex));
        charIndex++;
      } else {
        clearInterval(interval);
      }
    }, 80);
  };

  const startExchangeTyping = () => {
    const exchangeText = "Binance";
    let charIndex = 0;
    const interval = setInterval(() => {
      if (charIndex <= exchangeText.length) {
        setRegExchangeTypingText(exchangeText.slice(0, charIndex));
        charIndex++;
      } else {
        clearInterval(interval);
      }
    }, 120);
  };

  const startRegistrationDialogSequence = () => {
    const dialogStages = [
      { stage: 1, delay: 1000 }, // Client: "Sending registration info"
      { stage: 2, delay: 2000 }, // Blue line: "Transferring registration info"
      { stage: 3, delay: 2000 }, // Server: "Verifying trader info"
      { stage: 4, delay: 2500 }, // Server: "Trader/Broker verified"
      { stage: 5, delay: 1500 }, // Green line: "Transferring success message"
      { stage: 6, delay: 1500 }, // Client: Show checkmark
    ];

    dialogStages.forEach((stage, index) => {
      setTimeout(() => {
        setRegistrationDialogStage(stage.stage);
      }, dialogStages.slice(0, index + 1).reduce((acc, curr) => acc + curr.delay, 0));
    });
  };

  // Helper function to animate numbers progressively
  const animateNumber = (
    setter: (value: number) => void,
    targetValue: number,
    duration: number = 1000,
    startValue: number = 0
  ) => {
    const startTime = Date.now();
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentValue = startValue + (targetValue - startValue) * easeOutQuart;

      setter(Math.floor(currentValue));

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  };

  // Helper function to animate pricing progressively (with decimals)
  const animatePrice = (
    setter: (value: number) => void,
    targetValue: number,
    duration: number = 1000,
    startValue: number = 0
  ) => {
    const startTime = Date.now();
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentValue = startValue + (targetValue - startValue) * easeOutQuart;

      setter(Math.round(currentValue * 100) / 100); // Round to 2 decimal places

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  };

  // Calculate continuous pricing based on token count (like the server does)
  const calculateContinuousPricing = (tokenCount: number) => {
    // Base prices (from server)
    const BASE_INPUT_PRICE = 0.75;
    const BASE_OUTPUT_PRICE = 4.75;
    const BASE_CACHED_PRICE = 0.50;

    // Tier definitions (progress_threshold, markup_multiplier)
    const PRICING_TIERS = [
      { threshold: 0, multiplier: 8.0 },          // Tier 1: 700% markup
      { threshold: 10000000, multiplier: 7.0 },   // Tier 2: 600% markup
      { threshold: 30000000, multiplier: 6.0 },   // Tier 3: 500% markup
      { threshold: 90000000, multiplier: 5.0 },   // Tier 4: 400% markup
      { threshold: 250000000, multiplier: 4.0 },  // Tier 5: 300% markup
      { threshold: 1000000000, multiplier: 3.0 }  // Tier 6: 200% markup
    ];

    // Find current tier
    let currentTierIndex = 0;
    for (let i = 0; i < PRICING_TIERS.length; i++) {
      if (tokenCount >= PRICING_TIERS[i].threshold) {
        currentTierIndex = i;
      } else {
        break;
      }
    }

    // If at highest tier, use that tier's multiplier
    if (currentTierIndex >= PRICING_TIERS.length - 1) {
      const multiplier = PRICING_TIERS[PRICING_TIERS.length - 1].multiplier;
      return {
        inputPrice: BASE_INPUT_PRICE * multiplier,
        outputPrice: BASE_OUTPUT_PRICE * multiplier,
        cachedPrice: BASE_CACHED_PRICE * multiplier,
        markup: (multiplier - 1) * 100,
        tier: currentTierIndex + 1
      };
    }

    // Get current and next tier information
    const currentTier = PRICING_TIERS[currentTierIndex];
    const nextTier = PRICING_TIERS[currentTierIndex + 1];

    // Calculate how far through the current tier the user is (0.0 to 1.0)
    const tierRange = nextTier.threshold - currentTier.threshold;
    const positionInTier = tokenCount - currentTier.threshold;
    const progressRatio = positionInTier / tierRange;

    // Calculate the continuous multiplier by interpolating between tiers
    const multiplierRange = currentTier.multiplier - nextTier.multiplier;
    const continuousMultiplier = currentTier.multiplier - (progressRatio * multiplierRange);

    return {
      inputPrice: BASE_INPUT_PRICE * continuousMultiplier,
      outputPrice: BASE_OUTPUT_PRICE * continuousMultiplier,
      cachedPrice: BASE_CACHED_PRICE * continuousMultiplier,
      markup: (continuousMultiplier - 1) * 100,
      tier: currentTierIndex + 1,
      progressRatio: progressRatio
    };
  };

  const startTokenProgressAnimation = () => {
    // Define the progression stages with token counts that will trigger continuous pricing
    const tokenStages = [
      50000,     // Start small
      150000,    // Still in Tier 1
      500000,    // Tier 1 progress
      1200000,   // More Tier 1 progress
      3500000,   // Getting close to Tier 2
      7500000,   // Almost Tier 2
      9500000,   // Very close to Tier 2
      10500000,  // Just entered Tier 2!
      15000000,  // Tier 2 progress
      20000000,  // More Tier 2 progress
      25000000,  // Getting close to Tier 3
      28000000,  // Very close to Tier 3
      32000000,  // Just entered Tier 3!
      40000000,  // Tier 3 progress
      50000000,  // More Tier 3 progress
    ];

    let cumulativeDelay = 0;
    tokenStages.forEach((targetTokens, index) => {
      const delay = index === 0 ? 1000 : 1800; // First stage 1s, others 1.8s
      cumulativeDelay += delay;

      setTimeout(() => {
        // Get previous values for smooth animation
        const prevTotalTokens = index > 0 ? tokenStages[index - 1] : 0;
        const prevInputTokens = Math.floor(prevTotalTokens * 0.6); // 60% input
        const prevOutputTokens = Math.floor(prevTotalTokens * 0.3); // 30% output
        const prevCachedTokens = Math.floor(prevTotalTokens * 0.1); // 10% cached

        // Calculate new token breakdown
        const newInputTokens = Math.floor(targetTokens * 0.6);
        const newOutputTokens = Math.floor(targetTokens * 0.3);
        const newCachedTokens = Math.floor(targetTokens * 0.1);

        // Calculate continuous pricing for this token count
        const pricing = calculateContinuousPricing(targetTokens);

        // Get previous pricing for smooth animation
        const prevPricing = index > 0 ? calculateContinuousPricing(tokenStages[index - 1]) : {
          inputPrice: 16.00,
          outputPrice: 64.00,
          cachedPrice: 4.00,
          markup: 700
        };

        // Animate all numbers progressively
        animateNumber(setCurrentTokenCount, targetTokens, 1500, prevTotalTokens);
        animateNumber(setCurrentInputTokens, newInputTokens, 1500, prevInputTokens);
        animateNumber(setCurrentOutputTokens, newOutputTokens, 1500, prevOutputTokens);
        animateNumber(setCurrentCachedTokens, newCachedTokens, 1500, prevCachedTokens);

        // Animate pricing progressively (this is the key improvement!)
        animatePrice(setCurrentInputPrice, pricing.inputPrice, 1500, prevPricing.inputPrice);
        animatePrice(setCurrentOutputPrice, pricing.outputPrice, 1500, prevPricing.outputPrice);
        animatePrice(setCurrentCachedPrice, pricing.cachedPrice, 1500, prevPricing.cachedPrice);
        animatePrice(setCurrentMarkup, pricing.markup, 1500, prevPricing.markup);

        // Update tier
        setCurrentTier(pricing.tier);

        // Calculate progress within current tier
        if (pricing.tier === 1) {
          setCurrentProgress((targetTokens / 10000000) * 100);
        } else if (pricing.tier === 2) {
          setCurrentProgress(((targetTokens - 10000000) / 20000000) * 100);
        } else if (pricing.tier === 3) {
          setCurrentProgress(((targetTokens - 30000000) / 60000000) * 100);
        }

        // Show tier upgrade notification when crossing thresholds
        const prevTier = index > 0 ? calculateContinuousPricing(tokenStages[index - 1]).tier : 1;
        if (pricing.tier > prevTier) {
          setShowTierUpgrade(true);
          setTierUpgradeMessage(`🎉 Congratulations! You've reached Tier ${pricing.tier}! Your pricing improved to £${pricing.inputPrice.toFixed(2)} per 1M input tokens!`);
          // Hide upgrade message after 4 seconds
          setTimeout(() => setShowTierUpgrade(false), 4000);
        }
      }, cumulativeDelay);
    });
  };

  const startVideoDisplaySequence = () => {
    const stages = [
      { stage: 1, delay: 1500 }, // Show get_case_videos function call
      { stage: 2, delay: 2000 }, // Show video found confirmation
      { stage: 3, delay: 1500 }, // Show display_video function call
      { stage: 4, delay: 2000 }, // Show video display widget
    ];

    stages.forEach((stage, index) => {
      setTimeout(() => {
        setVideoFunctionStage(stage.stage);
        if (stage.stage === 4) {
          setShowVideoDisplay(true);
        }
      }, stages.slice(0, index + 1).reduce((acc, curr) => acc + curr.delay, 0));
    });
  };

  const startCheckPastSequence = () => {
    const stages = [
      { stage: 1, delay: 2000 }, // Show check past function call
      { stage: 2, delay: 3000 }, // Show market data search in progress
      { stage: 3, delay: 2500 }, // Show market data found and extracted
      { stage: 4, delay: 2000 }, // Show analysis complete and results
    ];

    stages.forEach((stage, index) => {
      setTimeout(() => {
        setCheckPastFunctionStage(stage.stage);
        if (stage.stage === 4) {
          setShowCheckPastResults(true);
        }
      }, stages.slice(0, index + 1).reduce((acc, curr) => acc + curr.delay, 0));
    });
  };

  // Prevent hydration errors by only rendering dynamic content on client
  if (!isMounted) {
    return (
      <div ref={containerRef} className={`relative w-full ${isOnPresentationsPage ? 'h-full' : 'h-[500px]'} ${isOnPresentationsPage ? '' : 'rounded-2xl'} overflow-hidden select-none bg-gradient-to-br from-indigo-500/5 to-purple-50 flex items-center justify-center`} suppressHydrationWarning>
        <div className="text-gray-600 text-lg" suppressHydrationWarning>Loading...</div>
      </div>
    );
  }

  // Hero section - show market analysis showcase
  if (isHeroSection) {
    return (
      <div ref={containerRef} className={`relative w-full ${isOnPresentationsPage ? 'h-full' : 'h-[500px]'} ${isElectronMode ? 'bg-[#000000]' : 'bg-gradient-to-br from-indigo-500/5 to-purple-50'} ${isOnPresentationsPage ? '' : 'rounded-2xl'} overflow-hidden ${isOnPresentationsPage ? '' : 'p-4'} select-none`}>
        {/* Mock Chat Interface */}
        <div className={`w-full h-full ${isElectronMode ? 'bg-[#0f1117]' : 'bg-white'} ${isOnPresentationsPage ? '' : 'rounded-xl'} shadow-lg overflow-hidden flex flex-col`}>
          {/* Header */}
          <div className={`${isElectronMode ? 'bg-black border-b border-gray-800' : 'bg-black'} text-white px-4 py-3 flex items-center shadow-lg`}>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white">AllTradeBot</h3>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
              </button>
              <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>

          {/* Chat Messages */}
          <div
            ref={heroContainerRef}
            className={`flex-1 p-3 space-y-3 overflow-y-auto ${isElectronMode ? 'bg-gray-900' : 'bg-gray-50'} ${isOnPresentationsPage ? 'scroll-smooth [&::-webkit-scrollbar]:hidden' : ''}`}
            style={isOnPresentationsPage ? {
              scrollBehavior: 'smooth',
              scrollPaddingTop: '20px',
              scrollPaddingBottom: '20px',
              scrollbarWidth: 'none', // Firefox
              msOverflowStyle: 'none' // IE/Edge
            } : {}}
          >
            {/* User Message */}
            <div className="flex justify-end">
              <div className="bg-indigo-500 text-white rounded-lg px-4 py-2 max-w-xs text-sm shadow-lg">
                Get the latest crypto market trends and their potential impact on major tokens
              </div>
            </div>

            {/* AI Response */}
            <div className="flex justify-start">
              <div className={`${isElectronMode ? 'bg-transparent pl-1 shadow-none' : 'bg-white rounded-lg px-3 py-2 shadow-sm'} max-w-sm`}>
                <p className={`text-sm ${isElectronMode ? 'text-gray-200' : 'text-gray-800'}`}>
                  I'll search for the latest crypto market trends and analyze their potential impact. Let me gather comprehensive market data for you.
                </p>
              </div>
            </div>

            {/* Market Analysis Function Call Widget - Standalone (Authentic Flutter Design) */}
            <div className="mx-4 my-2">
              <div
                className={`border ${isElectronMode ? 'border-yellow-700 bg-yellow-900/20' : 'border-indigo-500/20 bg-indigo-500/5/50'} rounded-xl overflow-hidden`}
                style={{ margin: '4px 0' }}
              >
                {/* Header - Clickable for expansion */}
                <div
                  className={`cursor-pointer transition-all duration-200 ${
                    isExpanded ? 'max-h-48' : 'max-h-28'
                  } overflow-hidden`}
                  onClick={() => setIsExpanded(!isExpanded)}
                >
                  <div className={`${isElectronMode ? 'bg-yellow-900/40' : 'bg-indigo-500/10/80'} rounded-t-xl p-3`}>
                    <div className="flex items-start gap-2">
                      <div className={`${isElectronMode ? 'text-yellow-200' : 'text-indigo-500'} mt-0.5`}>
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className={`font-bold ${isElectronMode ? 'text-yellow-200' : 'text-indigo-500'} text-sm mb-1`}>
                          {analysisComplete ? 'Market Analysis Complete' : 'Strategy Engine AI'}
                        </div>
                        <div className={`${isElectronMode ? 'text-yellow-200/80' : 'text-indigo-500/80'} text-xs italic leading-relaxed`}>
                          {isExpanded
                            ? "Analyze market structure using multi-timeframe volatility metrics, order book imbalance, and institutional volume flows. Execute comparative backtest against benchmark indices (S&P 500, BTC) and optimize risk parameters for maximum Sharpe ratio."
                            : "Analyze market structure using multi-timeframe volatility metrics, order book imbalance, and institutional volume flows..."
                          }
                        </div>
                        <div className={`${isElectronMode ? 'text-yellow-200/60' : 'text-indigo-500/60'} text-xs italic mt-1`}>
                          {analysisComplete ? 'Analysis completed successfully' : 'It may take a minute'}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {analysisComplete ? (
                          <div className="w-4 h-4 text-green-500">
                            <svg fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          </div>
                        ) : (
                          <div className="w-4 h-4">
                            <div className={`w-full h-full border-2 ${isElectronMode ? 'border-yellow-200' : 'border-indigo-500'} border-t-transparent rounded-full animate-spin`}></div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* AI Response with Trading Strategy Information */}
            {showAnalysisResponse && (
              <div className="flex justify-start">
                <div className={`${isElectronMode ? 'bg-[#1e293b]' : 'bg-white'} rounded-lg px-3 py-2 max-w-2xl shadow-sm`}>
                  <div className={`text-sm ${isElectronMode ? 'text-gray-200' : 'text-gray-800'}`}>
                    <div className="space-y-3 text-xs leading-relaxed">
                      <div>
                        <h1 className={`text-base font-bold ${isElectronMode ? 'text-white' : 'text-gray-900'} mb-2`}># Algorithmic Trading Strategy: Volatility Breakout & Trend Following</h1>
                      </div>

                      <div>
                        <p className={`font-bold ${isElectronMode ? 'text-gray-100' : 'text-gray-900'} mb-1`}><em>1. Entry Signals (Technical Indicators)</em></p>
                        <p>- <strong>Bollinger Bands Squeeze:</strong> Volatility contraction precedes significant price moves.</p>
                        <p>- <strong>RSI Divergence:</strong> Momentum shift confirmation (RSI &lt; 30 or &gt; 70).</p>
                        <p>- <strong>Volume Spike:</strong> 200% above 20-day moving average volume.</p>
                      </div>

                      <div>
                        <p className={`font-bold ${isElectronMode ? 'text-gray-100' : 'text-gray-900'} mb-1`}><em>2. Risk Management (Dynamic Position Sizing)</em></p>
                        <p>- <em>Stop Loss:</em> 2 ATR (Average True Range) trailing stop.</p>
                        <p>- <em>Take Profit:</em> Fibonacci extension levels (1.618, 2.618).</p>
                        <p>- <em>Max Drawdown:</em> Hard cap at 1.5% equity risk per trade.</p>
                        <p>- <em>Correlation Check:</em> Avoid exposure to highly correlated assets.</p>
                      </div>

                      <div>
                        <p className={`font-bold ${isElectronMode ? 'text-gray-100' : 'text-gray-900'} mb-1`}><em>3. Market Microstructure Analysis</em></p>
                        <p>- <em>Order Book Imbalance:</em> Detect institutional buy/sell walls.</p>
                        <p>- <em>Liquidity Gaps:</em> Identify potential slippage zones.</p>
                        <p>- <em>Latency Arbitrage:</em> Execution speed optimization &lt; 5ms.</p>
                      </div>

                      <hr className={`${isElectronMode ? 'border-gray-600' : 'border-gray-300'} my-3`} />

                      <div>
                        <h1 className={`text-base font-bold ${isElectronMode ? 'text-white' : 'text-gray-900'} mb-2`}># Historical Backtest Performance</h1>
                      </div>

                      <div>
                        <h3 className={`text-sm font-bold ${isElectronMode ? 'text-gray-100' : 'text-gray-900'} mb-1`}>### Bull Market (2020-2021)</h3>
                        <p>- Win Rate: 68% | Profit Factor: 2.4 | Max DD: 12%</p>
                        <p>- Key Driver: Momentum trend following on major pairs.</p>
                      </div>

                      <div>
                        <h3 className={`text-sm font-bold ${isElectronMode ? 'text-gray-100' : 'text-gray-900'} mb-1`}>### Bear Market (2022)</h3>
                        <p>- Win Rate: 55% | Profit Factor: 1.8 | Max DD: 15%</p>
                        <p>- Strategy Adjustment: Short-bias with tighter trailing stops.</p>
                      </div>

                      <hr className={`${isElectronMode ? 'border-gray-600' : 'border-gray-300'} my-3`} />

                      <div>
                        <h1 className={`text-base font-bold ${isElectronMode ? 'text-white' : 'text-gray-900'} mb-2`}># Strategy Metrics</h1>
                      </div>

                      <div className="overflow-x-auto">
                        <table className={`w-full text-xs border-collapse border ${isElectronMode ? 'border-gray-600' : 'border-gray-300'}`}>
                          <thead>
                            <tr className={isElectronMode ? 'bg-gray-700' : 'bg-gray-100'}>
                              <th className={`border ${isElectronMode ? 'border-gray-600' : 'border-gray-300'} px-2 py-1 text-left font-bold`}>Metric</th>
                              <th className={`border ${isElectronMode ? 'border-gray-600' : 'border-gray-300'} px-2 py-1 text-left font-bold`}>Value</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr><td className={`border ${isElectronMode ? 'border-gray-600' : 'border-gray-300'} px-2 py-1`}>Sharpe Ratio</td><td className={`border ${isElectronMode ? 'border-gray-600' : 'border-gray-300'} px-2 py-1`}>2.1</td></tr>
                            <tr><td className={`border ${isElectronMode ? 'border-gray-600' : 'border-gray-300'} px-2 py-1`}>Sortino Ratio</td><td className={`border ${isElectronMode ? 'border-gray-600' : 'border-gray-300'} px-2 py-1`}>3.5</td></tr>
                            <tr><td className={`border ${isElectronMode ? 'border-gray-600' : 'border-gray-300'} px-2 py-1`}>Beta</td><td className={`border ${isElectronMode ? 'border-gray-600' : 'border-gray-300'} px-2 py-1`}>0.4</td></tr>
                            <tr><td className={`border ${isElectronMode ? 'border-gray-600' : 'border-gray-300'} px-2 py-1`}>Alpha</td><td className={`border ${isElectronMode ? 'border-gray-600' : 'border-gray-300'} px-2 py-1`}>15%</td></tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center mt-3 pt-2">
                    <span className="text-xs text-gray-500">15:42</span>
                    <div className="flex items-center gap-2">
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </button>
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M9 12a1 1 0 01-1-1V9a1 1 0 011-1h1l3.5-3.5A1 1 0 0115 5.414v13.172a1 1 0 01-1.5.914L10 16H9a1 1 0 01-1-1v-2z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>



          {/* Chat Input */}
          <div className={`border-t ${isElectronMode ? 'border-gray-700 bg-gray-800' : 'border-gray-300 bg-white'}`}>
            <div className="p-4 flex items-end gap-2">
              <button className={`p-2 rounded-xl bg-transparent ${isElectronMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-colors`}>
                <svg className={`w-5 h-5 ${isElectronMode ? 'text-gray-400' : 'text-gray-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
              </button>
              <button className={`p-2 rounded-xl bg-transparent ${isElectronMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-colors`}>
                <svg className={`w-5 h-5 ${isElectronMode ? 'text-gray-400' : 'text-gray-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              </button>
              <div className={`flex-1 border ${isElectronMode ? 'border-gray-600 bg-gray-700' : 'border-gray-300 rounded-xl bg-gray-50'} rounded-xl`}>
                <textarea
                  placeholder="Paste text or upload files..."
                  className={`w-full px-4 py-2 text-sm bg-transparent border-none outline-none ${isElectronMode ? 'text-white placeholder-gray-400' : 'text-gray-900'} resize-none overflow-hidden`}
                  style={{
                    minHeight: '40px',
                    maxHeight: '120px',
                    height: '40px'
                  }}
                  disabled
                />
              </div>
              <button className={`p-2 rounded-xl ${isElectronMode ? 'bg-indigo-500 hover:bg-indigo-600' : 'bg-gray-100'} transition-all duration-300`}>
                <svg className={`w-5 h-5 ${isElectronMode ? 'text-white' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Replay Button - Hidden on presentations page */}
        {!isOnPresentationsPage && (
          <button
            onClick={resetShowcase}
            className="absolute top-2 left-2 bg-black/20 hover:bg-black/40 text-white text-xs px-2 py-1 rounded backdrop-blur-sm transition-colors duration-200 flex items-center gap-1"
            title="Replay showcase"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Replay
          </button>
        )}
      </div>
    );
  }

  if (isStrategyGenerationSection) {
    // Strategy Generation Engine Processing Widget
    return (
      <div ref={containerRef} className={`relative w-full ${isOnPresentationsPage ? 'h-full' : 'h-[500px]'} bg-gradient-to-br from-indigo-500/5 to-purple-50 ${isOnPresentationsPage ? '' : 'rounded-2xl'} overflow-hidden ${isOnPresentationsPage ? '' : 'p-4'} select-none`}>
        <div className={`w-full h-full bg-white ${isOnPresentationsPage ? '' : 'rounded-xl'} shadow-lg overflow-hidden flex flex-col`}>
          {/* Header - Exact Flutter AppBar Design */}
          <div className="bg-black text-white px-4 py-3 flex items-center shadow-lg">
            {/* Back Button */}
            <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors mr-2">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </button>

            {/* Logo Container - Exact Flutter Design */}

            {/* Title - Exact Flutter Style */}
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white">AllTradeBot</h3>
            </div>
          </div>

          {/* Market Analysis Content */}
          <div className="flex-1 p-4 bg-gray-50 overflow-y-auto">

            {/* Market Data Upload Simulation */}
            <div className="mb-4 p-3 bg-white rounded-lg border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-500/10 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 00-1-1H3zm6 8a1 1 0 100-2 1 1 0 000 2zm-2-4a1 1 0 112 0 1 1 0 01-2 0zm4 0a1 1 0 112 0 1 1 0 01-2 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm text-gray-900">Market_Data_BTC_USD.csv</p>
                  <p className="text-xs text-gray-500">450 MB • Processed</p>
                </div>
                <div className="w-5 h-5 text-green-500">
                  <svg fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Market Analysis Progress Bar - Exact Flutter Design */}
            <div className="bg-gradient-to-r from-indigo-500/5 to-indigo-500/10 border border-indigo-500/30/40 rounded-2xl p-5 shadow-sm mb-4">
              {/* Title Row */}
              <div className="flex items-center mb-4">
                <svg className="w-6 h-6 text-[#b300cc] mr-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 6a3 3 0 013-3h10a1 1 0 01.8 1.6L14.25 8l2.55 3.4A1 1 0 0116 13H6a1 1 0 00-1 1v3a1 1 0 11-2 0V6z" clipRule="evenodd" />
                </svg>
                <h3 className="font-bold text-[#800099] text-base flex-1">
                  Algorithmic Trading Strategy Generation Process
                </h3>
              </div>

              {/* Progress Bar */}
              <div className="mb-3">
                <div className="h-2 bg-indigo-500/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${progress * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Current Stage and Progress */}
              <div className="flex justify-between items-center mb-2">
                <p className="text-sm text-[#b300cc] font-medium flex-1 pr-4">
                  {currentStage}
                </p>
                <span className="text-sm font-bold text-[#800099]">
                  {Math.round(progress * 100)}%
                </span>
              </div>

              {/* Market Name */}
              <p className="text-xs text-indigo-500 font-medium">
                Market: BTC/USD Technical Analysis
              </p>
            </div>

            {/* Defense Strategy Message - Flutter Style */}
            {showTradingStrategy && (
              <div className="bg-gray-100 rounded-2xl p-4 shadow-sm animate-fade-in">
                {/* Message Content - Exact XML Content */}
                <div className="prose prose-sm max-w-none">
                  <div className="text-gray-800 space-y-3 text-sm leading-relaxed">
                    <h1 className="text-base font-bold text-gray-900 mb-2"># 1. Market Overview: BTC/USD</h1>
                    <p className="text-gray-700 mb-2">
                      Bitcoin (BTC) is currently trading within a high-volatility zone against the US Dollar (USD). Our multi-agent analysis indicates a potential breakout from the current consolidation pattern. Key market drivers include institutional accumulation and macroeconomic shifts. Our primary objectives are:
                    </p>
                    <ul className="text-gray-700 space-y-1 ml-4 mb-3">
                      <li>• Identify optimal entry points within the 4H consolidation range.</li>
                      <li>• Leverage volatility for short-term scalping opportunities.</li>
                      <li>• Deploy a multi-layered risk management strategy: <strong>Dynamic Stop-Loss</strong>, <strong>Position Sizing</strong>, and <strong>Correlation Hedging</strong>.</li>
                      <li>• Monitor on-chain metrics for whale movement confirmation.</li>
                    </ul>

                    <h1 className="text-base font-bold text-gray-900 mb-2"># 2. Technical Analysis Breakdown</h1>
                    <ol className="text-gray-700 space-y-2 ml-4 mb-3">
                      <li><strong>1. Trend Analysis</strong> – Primary trend is <strong>BULLISH</strong> on the daily timeframe, but experiencing a corrective pullback on the 4H chart.</li>
                      <li><strong>2. Key Indicators</strong>:
                        <ul className="ml-4 mt-1 space-y-1">
                          <li>- <strong>RSI (14)</strong>: 45.2 (Neutral-Bullish divergence observed).</li>
                          <li>- <strong>MACD</strong>: Histogram narrowing, potential bullish crossover imminent.</li>
                          <li>- <strong>Bollinger Bands</strong>: Price testing the lower band, suggesting potential mean reversion.</li>
                        </ul>
                      </li>
                      <li><strong>3. Support/Resistance</strong> – Major support at $92,500. Key resistance at $98,200. Breakout above $98,500 confirms trend continuation.</li>
                    </ol>

                    <h1 className="text-base font-bold text-gray-900 mb-2"># 3. Algorithmic Strategy Architecture</h1>

                    <h2 className="text-sm font-bold text-gray-800 mb-1">## 3.1 Entry Logic</h2>
                    <ul className="text-gray-700 ml-4 space-y-1 mb-3">
                      <li>• <strong>Long Entry:</strong> Trigger on 15m candle close above $94,200 with volume spike {'>'} 1.5x average.</li>
                      <li>• <strong>Confirmation:</strong> Requires RSI {'>'} 50 and stochastic crossover.</li>
                    </ul>

                    <h2 className="text-sm font-bold text-gray-800 mb-1">## 3.2 Risk Management</h2>
                    <p className="text-gray-700 mb-1">Strict adherence to capital preservation rules:</p>
                    <ul className="text-gray-700 ml-4 space-y-1 mb-3">
                      <li>• <strong>Stop Loss:</strong> Hard stop at $91,800 (ATR based). Trailing stop activation at +1.5% profit.</li>
                      <li>• <strong>Position Size:</strong> 2% of total equity per trade. Max leverage 5x.</li>
                      <li>• <strong>Risk/Reward Ratio:</strong> Minimum 1:2.5 required for execution.</li>
                    </ul>

                    <h2 className="text-sm font-bold text-gray-800 mb-1">## 3.3 AI Sentiment Overlay</h2>
                    <p className="text-gray-700 mb-1">Sentiment analysis agents report:</p>
                    <ul className="text-gray-700 ml-4 space-y-1 mb-3">
                      <li>• <strong>News Sentiment:</strong> Positive (78%). Recent regulatory clarity driving institutional interest.</li>
                      <li>• <strong>Social Volume:</strong> High. "Buy the dip" narrative dominating discussion boards.</li>
                    </ul>

                    <h1 className="text-base font-bold text-gray-900 mb-2"># 4. Execution Plan</h1>
                    <div className="overflow-x-auto mb-3">
                      <table className="min-w-full border border-gray-300 text-xs">
                        <thead>
                          <tr className="bg-gray-100">
                            <th className="border border-gray-300 px-2 py-1 text-left font-bold">Action</th>
                            <th className="border border-gray-300 px-2 py-1 text-left font-bold">Level</th>
                            <th className="border border-gray-300 px-2 py-1 text-left font-bold">Condition</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="border border-gray-300 px-2 py-1">BUY LIMIT</td>
                            <td className="border border-gray-300 px-2 py-1">$93,500</td>
                            <td className="border border-gray-300 px-2 py-1">Re-test of support zone</td>
                          </tr>
                          <tr>
                            <td className="border border-gray-300 px-2 py-1">SELL STOP</td>
                            <td className="border border-gray-300 px-2 py-1">$91,800</td>
                            <td className="border border-gray-300 px-2 py-1">Invalidation of thesis</td>
                          </tr>
                          <tr>
                            <td className="border border-gray-300 px-2 py-1">TAKE PROFIT 1</td>
                            <td className="border border-gray-300 px-2 py-1">$96,800</td>
                            <td className="border border-gray-300 px-2 py-1">Fibonacci 0.618 level</td>
                          </tr>
                          <tr>
                            <td className="border border-gray-300 px-2 py-1">TAKE PROFIT 2</td>
                            <td className="border border-gray-300 px-2 py-1">$99,500</td>
                            <td className="border border-gray-300 px-2 py-1">Psychological resistance</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <hr className="border-gray-300 my-3" />

                    <p className="text-gray-600 italic text-xs">
                      <em>Generated by AllTradeBot Algorithmic Engine. Past performance is not indicative of future results.</em>
                    </p>
                  </div>
                </div>

                {/* Divider like Flutter */}
                <div className="border-t border-gray-300 my-3"></div>

                {/* Strategy Execution Widget */}
                <div
                  className="bg-gray-100 rounded-2xl overflow-hidden max-w-xs"
                  style={{
                    border: '1px solid rgba(34, 197, 94, 0.3)', // green-500 with 30% opacity
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)'
                  }}
                >
                  {/* Header */}
                  <div
                    className="px-2.5 py-2 cursor-pointer"
                    style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)' }} // green-500 with 10% opacity
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M3 6a3 3 0 013-3h10a1 1 0 01.8 1.6L14.25 8l2.55 3.4A1 1 0 0116 13H6a1 1 0 00-1 1v3a1 1 0 11-2 0V6z" clipRule="evenodd" />
                        </svg>
                        <span className="font-bold text-green-600 text-sm">Strategy Active: BTC/USD Breakout...</span>
                      </div>
                      <button className="p-0 text-green-600">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Expanded Content */}
                  <div className="border-t border-gray-300">
                    <div className="p-3">
                      <div className="space-y-2">
                        <div>
                          <span className="font-bold text-green-600 text-sm">Description:</span>
                        </div>
                        <p className="text-sm text-gray-700 leading-relaxed">
                          Automated execution protocol initialized. Monitoring order book for liquidity gaps.
                        </p>
                      </div>

                      {/* Copy Button */}
                      <div className="flex justify-end mt-2">
                        <button className="flex items-center gap-1 text-gray-500 hover:text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M8 2a1 1 0 000 2h2a1 1 0 100-2H8z" />
                            <path d="M3 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v6h-4.586l1.293-1.293a1 1 0 10-1.414-1.414l-3 3a1 1 0 000 1.414l3 3a1 1 0 001.414-1.414L10.414 13H15v3a2 2 0 01-2 2H5a2 2 0 01-2-2V5zM15 11h2V9h-2v2z" />
                          </svg>
                          Copy
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Message Footer - Flutter Style */}
                <div className="flex justify-between items-center mt-3 pt-2">
                  <span className="text-xs text-gray-500">12:34</span>
                  <div className="flex items-center gap-2">
                    {/* Copy Button */}
                    <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </button>
                    {/* TTS Button */}
                    <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M9 12a1 1 0 01-1-1V9a1 1 0 011-1h1l3.5-3.5A1 1 0 0115 5.414v13.172a1 1 0 01-1.5.914L10 16H9a1 1 0 01-1-1v-2z" />
                      </svg>
                    </button>
                    {/* PDF Button */}
                    <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Chat Input - Authentic Flutter Design */}
          <div className="border-t border-gray-300 bg-white">
            <div className="p-4 flex items-end gap-2">
              {/* File Attachment Button */}
              <button className="p-2 rounded-xl bg-transparent hover:bg-gray-100 transition-colors">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
              </button>

              {/* Microphone Button */}
              <button className="p-2 rounded-xl bg-transparent hover:bg-gray-100 transition-colors">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              </button>

              {/* Text Input */}
              <div className="flex-1 border border-gray-300 rounded-xl bg-gray-50">
                <textarea
                  placeholder="Ask about the market..."
                  className="w-full px-4 py-2 text-sm bg-transparent border-none outline-none text-gray-900 resize-none overflow-hidden"
                  style={{
                    minHeight: '40px',
                    maxHeight: '120px',
                    height: '40px'
                  }}
                  disabled
                />
              </div>

              {/* Send Button */}
              <button className="p-2 rounded-xl bg-gray-100 transition-all duration-300">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Replay Button - Hidden on presentations page */}
        {!isOnPresentationsPage && (
          <button
            onClick={resetShowcase}
            className="absolute top-2 left-2 bg-black/20 hover:bg-black/40 text-white text-xs px-2 py-1 rounded backdrop-blur-sm transition-colors duration-200 flex items-center gap-1"
            title="Replay showcase"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Replay
          </button>
        )}
      </div>
    );
  }

  if (isEmailSection) {
    // Email Function Calling Demo
    return (
      <div ref={containerRef} className={`relative w-full ${isOnPresentationsPage ? 'h-full' : 'h-[500px]'} bg-gradient-to-br from-indigo-500/5 to-purple-50 ${isOnPresentationsPage ? '' : 'rounded-2xl'} overflow-hidden ${isOnPresentationsPage ? '' : 'p-4'} select-none`}>
        <div className={`w-full h-full bg-white ${isOnPresentationsPage ? '' : 'rounded-xl'} shadow-lg overflow-hidden flex flex-col`}>
          {/* Chat Header - Exact Flutter AppBar Design */}
          <div className="bg-black text-white px-4 py-3 flex items-center shadow-lg">
            {/* Logo Container - Exact Flutter Design */}

            {/* Title - Exact Flutter Style */}
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white">AllTradeBot</h3>
            </div>

            {/* Actions - Exact Flutter Style */}
            <div className="flex items-center gap-2">
              {/* History Button */}
              <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
              </button>

              {/* Menu Button */}
              <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>

          {/* Chat Messages */}
          <div
            ref={emailContainerRef}
            className={`flex-1 p-4 bg-gray-50 overflow-y-auto ${isOnPresentationsPage ? 'scroll-smooth [&::-webkit-scrollbar]:hidden' : ''}`}
            style={isOnPresentationsPage ? {
              scrollBehavior: 'smooth',
              scrollPaddingTop: '20px',
              scrollPaddingBottom: '20px',
              scrollbarWidth: 'none', // Firefox
              msOverflowStyle: 'none' // IE/Edge
            } : {}}
          >

            {/* User Message - Only show after typing is complete */}
            {showEmailFunctions && (
              <div className="flex justify-end mb-4">
                <div className="bg-indigo-500 text-white rounded-lg px-3 py-2 max-w-xs text-sm">
            Configure a high-priority alert for BTC/USD margin requirements crossing 80% utilization and trigger automatic deleveraging protocols.
          </div>
              </div>
            )}

            {/* AI Response */}
            {showEmailFunctions && (
              <div className="flex justify-start mb-4">
                <div className="bg-gray-100 rounded-2xl p-4 max-w-sm shadow-sm">
                  <p className="text-sm text-gray-800">
                    I'll help you send that email to the Global Trading Exchange. Let me draft and send this for you.
                  </p>
                  <div className="flex justify-between items-center mt-3 pt-2">
                    <span className="text-xs text-gray-500">14:30</span>
                    <div className="flex items-center gap-2">
                      {/* Copy Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                      {/* TTS Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M9 12a1 1 0 01-1-1V9a1 1 0 011-1h1l3.5-3.5A1 1 0 0115 5.414v13.172a1 1 0 01-1.5.914L10 16H9a1 1 0 01-1-1v-2z" />
                        </svg>
                      </button>
                      {/* PDF Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Send Email Function Call Widget - Exact Flutter Design */}
            {emailFunctionStage >= 1 && (
              <div className="flex justify-start mb-2">
                <div
                  className="bg-indigo-500/5 rounded-xl overflow-hidden max-w-xs"
                  style={{
                    border: '1px solid rgba(59, 130, 246, 0.3)',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)'
                  }}
                >
                  <div
                    className="px-3 py-2 cursor-pointer"
                    style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-[#b300cc]" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                          <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                        </svg>
                        <span className="font-bold text-[#b300cc] text-sm">Configure Alert</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {emailFunctionStage === 1 ? (
                          <div className="w-4 h-4">
                            <div className="w-full h-full border-2 border-[#b300cc] border-t-transparent rounded-full animate-spin"></div>
                          </div>
                        ) : (
                          <div className="px-1.5 py-0.5 bg-green-100 border border-green-300 rounded text-xs text-green-700 font-bold">
                            COMPLETED
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  {emailSent && (
                    <div className="border-t border-gray-300 p-3">
                      <div className="space-y-1 text-xs text-gray-700">
                        <div><span className="font-bold text-[#b300cc]">Channel:</span> Trading Ops Dashboard</div>
                        <div><span className="font-bold text-[#b300cc]">Alert:</span> Margin Usage Critical (&gt;80%)</div>
                        <div><span className="font-bold text-[#b300cc]">Status:</span> Active & Monitoring</div>
                        <div><span className="font-bold text-[#b300cc]">Alert ID:</span> alt_20250128_143052</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Success Message */}
            {emailSent && (
              <div className="flex justify-start mb-4">
                <div className="bg-gray-100 rounded-2xl p-4 max-w-sm shadow-sm">
                  <p className="text-sm text-gray-800 font-medium">
                    ✅ Your email has been successfully sent to the Global Trading Exchange. You should receive a response within 5-10 business days.
                  </p>
                  <div className="flex justify-between items-center mt-3 pt-2">
                    <span className="text-xs text-gray-500">14:32</span>
                    <div className="flex items-center gap-2">
                      {/* Copy Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                      {/* TTS Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M9 12a1 1 0 01-1-1V9a1 1 0 011-1h1l3.5-3.5A1 1 0 0115 5.414v13.172a1 1 0 01-1.5.914L10 16H9a1 1 0 01-1-1v-2z" />
                        </svg>
                      </button>
                      {/* PDF Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Second User Message - Only show after typing is complete */}
            {showSecondEmailRequest && (
              <div className="flex justify-end mb-4">
                <div className="bg-indigo-500 text-white rounded-lg px-3 py-2 max-w-xs text-sm">
                  Please read my recent emails and report any important ones from exchanges or regulatory bodies.
                </div>
              </div>
            )}

            {/* AI Response for Email Reading */}
            {showSecondEmailRequest && (
              <div className="flex justify-start mb-4">
                <div className="bg-gray-100 rounded-2xl p-4 max-w-sm shadow-sm">
                  <p className="text-sm text-gray-800">
                    I'll search through your recent emails and read any important ones from exchanges or regulatory bodies.
                  </p>
                  <div className="flex justify-between items-center mt-3 pt-2">
                    <span className="text-xs text-gray-500">14:33</span>
                    <div className="flex items-center gap-2">
                      {/* Copy Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                      {/* TTS Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M9 12a1 1 0 01-1-1V9a1 1 0 011-1h1l3.5-3.5A1 1 0 0115 5.414v13.172a1 1 0 01-1.5.914L10 16H9a1 1 0 01-1-1v-2z" />
                        </svg>
                      </button>
                      {/* PDF Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Search Emails Function Call Widget */}
            {emailReadStage >= 1 && (
              <div className="flex justify-start mb-2">
                <div
                  className="bg-indigo-500/5 rounded-xl overflow-hidden max-w-xs"
                  style={{
                    border: '1px solid rgba(59, 130, 246, 0.3)',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)'
                  }}
                >
                  <div
                    className="px-3 py-2 cursor-pointer"
                    style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-[#b300cc]" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                        </svg>
                        <span className="font-bold text-[#b300cc] text-sm">Search Emails</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {emailReadStage === 1 ? (
                          <div className="w-4 h-4">
                            <div className="w-full h-full border-2 border-[#b300cc] border-t-transparent rounded-full animate-spin"></div>
                          </div>
                        ) : (
                          <div className="px-1.5 py-0.5 bg-green-100 border border-green-300 rounded text-xs text-green-700 font-bold">
                            COMPLETED
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  {emailReadStage > 1 && (
                    <div className="border-t border-gray-300 p-3">
                      <div className="space-y-1 text-xs text-gray-700">
                        <div><span className="font-bold text-[#b300cc]">Query:</span> exchange regulatory important</div>
                        <div><span className="font-bold text-[#b300cc]">Found:</span> 3 relevant emails</div>
                        <div><span className="font-bold text-[#b300cc]">Date Range:</span> Last 30 days</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Read Email Function Call Widget */}
            {emailReadStage >= 2 && (
              <div className="flex justify-start mb-2">
                <div
                  className="bg-indigo-500/5 rounded-xl overflow-hidden max-w-xs"
                  style={{
                    border: '1px solid rgba(59, 130, 246, 0.3)',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)'
                  }}
                >
                  <div
                    className="px-3 py-2 cursor-pointer"
                    style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-[#b300cc]" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                          <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                        </svg>
                        <span className="font-bold text-[#b300cc] text-sm">Parse Alert</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {emailReadStage === 2 ? (
                          <div className="w-4 h-4">
                            <div className="w-full h-full border-2 border-[#b300cc] border-t-transparent rounded-full animate-spin"></div>
                          </div>
                        ) : (
                          <div className="px-1.5 py-0.5 bg-green-100 border border-green-300 rounded text-xs text-green-700 font-bold">
                            COMPLETED
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  {emailReadStage > 2 && (
                    <div className="border-t border-gray-300 p-3">
                      <div className="space-y-1 text-xs text-gray-700">
                        <div><span className="font-bold text-[#b300cc]">Alert ID:</span> alt_20250115_091234</div>
                        <div><span className="font-bold text-[#b300cc]">From:</span> Exchange Compliance</div>
                        <div><span className="font-bold text-[#b300cc]">Subject:</span> API Key Expiration Warning</div>
                        <div><span className="font-bold text-[#b300cc]">Status:</span> Successfully processed</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Email Report */}
            {showEmailReport && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-2xl p-4 max-w-sm shadow-sm">
                  <div className="text-sm text-gray-800 space-y-2">
                    <p className="font-medium">🔔 Notification Analysis Report</p>
                    <div className="space-y-1 text-xs">
                      <p><strong>🔴 URGENT:</strong> Margin Call Warning - Additional collateral required within 1 hour</p>
                      <p><strong>📊 SIGNAL:</strong> Strategy execution confirmation from High Frequency Desk</p>
                      <p><strong>📋 ADMIN:</strong> API rate limit status update from Exchange</p>
                    </div>
                    <p className="text-xs text-gray-600 mt-2">
                      Recommendation: Prioritize Margin Call response immediately.
                    </p>
                  </div>
                  <div className="flex justify-between items-center mt-3 pt-2">
                    <span className="text-xs text-gray-500">14:35</span>
                    <div className="flex items-center gap-2">
                      {/* Copy Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                      {/* TTS Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M9 12a1 1 0 01-1-1V9a1 1 0 011-1h1l3.5-3.5A1 1 0 0115 5.414v13.172a1 1 0 01-1.5.914L10 16H9a1 1 0 01-1-1v-2z" />
                        </svg>
                      </button>
                      {/* PDF Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Chat Input - Authentic Flutter Design */}
          <div className="border-t border-gray-300 bg-white">
            <div className="p-4 flex items-end gap-2">
              {/* File Attachment Button */}
              <button className="p-2 rounded-xl bg-transparent hover:bg-gray-100 transition-colors">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
              </button>

              {/* Microphone Button */}
              <button className="p-2 rounded-xl bg-transparent hover:bg-gray-100 transition-colors">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              </button>

              {/* Text Input */}
              <div className="flex-1 border border-gray-300 rounded-xl bg-gray-50">
                <textarea
                  ref={textareaRef}
                  value={emailTypingText || secondEmailTypingText}
                  placeholder="Type your message..."
                  className="w-full px-4 py-2 text-sm bg-transparent border-none outline-none text-gray-900 resize-none overflow-hidden"
                  style={{
                    minHeight: '40px',
                    maxHeight: '120px',
                    height: '40px'
                  }}
                  disabled
                />
              </div>

              {/* Send Button */}
              <button className={`p-2 rounded-xl transition-all duration-300 ${
                (emailTypingComplete && !showEmailFunctions) || (secondEmailTypingComplete && !showSecondEmailRequest)
                  ? 'bg-green-100 animate-pulse'
                  : (emailTypingText || secondEmailTypingText) ? 'bg-indigo-500/10' : 'bg-gray-100'
              }`}>
                <svg className={`w-5 h-5 transition-colors ${
                  (emailTypingComplete && !showEmailFunctions) || (secondEmailTypingComplete && !showSecondEmailRequest)
                    ? 'text-green-600'
                    : (emailTypingText || secondEmailTypingText) ? 'text-indigo-500' : 'text-gray-400'
                }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>

        </div>

        {/* Replay Button - Hidden on presentations page */}
        {!isOnPresentationsPage && (
          <button
            onClick={resetShowcase}
            className="absolute top-2 left-2 bg-black/20 hover:bg-black/40 text-white text-xs px-2 py-1 rounded backdrop-blur-sm transition-colors duration-200 flex items-center gap-1"
            title="Replay showcase"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Replay
          </button>
        )}
      </div>
    );
  }

  if (isDetailedAnalysisSection) {
    // Document Analyzer Demo
    return (
      <div ref={containerRef} className={`relative w-full ${isOnPresentationsPage ? 'h-full' : 'h-[500px]'} bg-gradient-to-br from-indigo-500/5 to-purple-50 ${isOnPresentationsPage ? '' : 'rounded-2xl'} overflow-hidden ${isOnPresentationsPage ? '' : 'p-4'} select-none`}>
        <div className={`w-full h-full bg-white ${isOnPresentationsPage ? '' : 'rounded-xl'} shadow-lg overflow-hidden flex flex-col`}>
          {/* Chat Header - Exact Flutter AppBar Design */}
          <div className="bg-black text-white px-4 py-3 flex items-center shadow-lg">
            {/* Back Button */}
            <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors mr-2">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </button>

            {/* Logo Container - Exact Flutter Design */}

            {/* Title - Exact Flutter Style */}
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white">AllTradeBot</h3>
            </div>

            {/* View Document Button - Exact Flutter Design */}
            <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          {/* Chat Messages */}
          <div
            ref={detailedAnalysisContainerRef}
            className={`flex-1 p-4 bg-gray-50 overflow-y-auto ${isOnPresentationsPage ? 'scroll-smooth [&::-webkit-scrollbar]:hidden' : ''}`}
            style={isOnPresentationsPage ? {
              scrollBehavior: 'smooth',
              scrollPaddingTop: '20px',
              scrollPaddingBottom: '20px',
              scrollbarWidth: 'none', // Firefox
              msOverflowStyle: 'none' // IE/Edge
            } : {}}
          >

            {/* Document Upload Message with PDF Attachment */}
            {showDetailedAnalysisUpload && (
              <div className="flex justify-end mb-4">
                <div className="space-y-2">
                  {/* PDF Attachment Widget - Exact Flutter Design */}
                  <div className="bg-gray-100 border border-gray-300 rounded-lg p-3 max-w-xs">
                    <div className="flex items-center gap-3">
                      {/* PDF Icon */}
                      <svg className="w-8 h-8 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                      </svg>

                      {/* File Info */}
                      <div className="flex-1">
                        <div className="font-bold text-sm text-gray-900">Employment_Contract_2024.pdf</div>
                        <div className="text-xs text-gray-600">PDF Document</div>
                      </div>

                      {/* View Icon */}
                      <svg className="w-5 h-5 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>

                  {/* User Message */}
                  <div className="bg-indigo-500 text-white rounded-lg px-3 py-2 max-w-xs text-sm">
                    {detailedAnalysisUploadText}
                  </div>
                </div>
              </div>
            )}

            {/* AI Response */}
            {showDetailedAnalysisProcess && (
              <div className="flex justify-start mb-4">
                <div className="bg-gray-100 rounded-2xl p-4 max-w-sm shadow-sm">
                  <p className="text-sm text-gray-800">
                    I'll analyze this market report for trading signals and strategic insights. Let me gather relevant market data first.
                  </p>
                  <div className="flex justify-between items-center mt-3 pt-2">
                    <span className="text-xs text-gray-500">15:42</span>
                    <div className="flex items-center gap-2">
                      {/* Copy Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                      {/* TTS Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M9 12a1 1 0 01-1-1V9a1 1 0 011-1h1l3.5-3.5A1 1 0 0115 5.414v13.172a1 1 0 01-1.5.914L10 16H9a1 1 0 01-1-1v-2z" />
                        </svg>
                      </button>
                      {/* PDF Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Market Analysis Function Call Widget - Exact Flutter Design */}
            {marketAnalysisStage >= 1 && (
              <div className="flex justify-start mb-2">
                <div
                  className="bg-indigo-500/5 rounded-xl overflow-hidden max-w-sm"
                  style={{
                    border: '1px solid rgba(59, 130, 246, 0.2)',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)'
                  }}
                >
                  <div
                    className="px-3 py-3 cursor-pointer hover:bg-indigo-500/10/50 transition-colors"
                    style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}
                    onClick={() => setIsMarketAnalysisExpanded(!isMarketAnalysisExpanded)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <svg className="w-5 h-5 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                        </svg>
                        <div className="flex-1">
                          <div className="font-bold text-indigo-500 text-sm">
                            Market Analysis AI
                          </div>
                          <div className="text-indigo-500/80 text-xs italic leading-relaxed">
                            {isMarketAnalysisExpanded
                              ? "Search crypto exchange data for ETH/USDT price history, volatility metrics, and order book depth. Focus on recent high-volatility periods, support/resistance levels, and correlation with BTC to determine optimal grid spacing and profit targets."
                              : marketAnalysisStage === 1
                                ? "Search crypto exchange data for ETH/USDT price history, volatility metrics..."
                                : "Search crypto exchange data for ETH/USDT price history, volatility metrics, and order book depth..."
                            }
                          </div>
                          <div className="text-indigo-500/60 text-xs italic mt-1">
                            It may take a minute
                          </div>
                        </div>
                      </div>

                      {/* Status and Expand Indicators */}
                      <div className="flex items-center gap-2">
                        {/* Status Indicator */}
                        {marketAnalysisStage === 1 ? (
                          <div className="w-4 h-4">
                            <div className="w-full h-full border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                          </div>
                        ) : (
                          <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}

                        {/* Expand/Collapse Arrow */}
                        <svg
                          className={`w-4 h-4 text-indigo-500/60 transition-transform ${isMarketAnalysisExpanded ? 'rotate-180' : ''}`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}



            {/* Document Analysis Report */}
            {showDetailedAnalysisReport && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-2xl p-4 max-w-lg shadow-sm">
                  <div className="text-sm text-gray-800">
                    <div className="space-y-3">
                      <h1 className="text-base font-bold text-gray-900 mb-2"># Executive Summary</h1>
                      <p className="text-gray-700 mb-3">
                        The BTC/USD market structure is currently exhibiting a bullish continuation pattern following a breakout above the $65,000 resistance level. Institutional accumulation has increased by 15% over the last 48 hours, signaling strong support. Volatility indices suggest a potential consolidation phase before the next impulse move, with key Fibonacci extension levels targeting $72,000 in the near term.
                      </p>
                      <p className="text-gray-700 mb-3">
                        <strong>Market Sentiment:</strong> Extreme Greed (78/100) suggests caution, but on-chain metrics indicate sustainable growth driven by spot ETF inflows.
                      </p>

                      <h1 className="text-base font-bold text-gray-900 mb-2"># Technical Market Analysis</h1>

                      <h2 className="text-sm font-bold text-gray-800 mb-1">## 1. Price Action & Volume Profile</h2>
                      <div className="text-gray-700 ml-4 mb-3">
                        <p className="mb-2"><strong>Primary Trend:</strong> Bullish channel formation since Q3 2024.</p>
                        <ul className="ml-4 space-y-1">
                          <li>• <strong>Support Zones:</strong> $62,500 (20-day MA), $58,000 (Strong historical pivot)</li>
                          <li>• <strong>Resistance Zones:</strong> $68,500 (Local high), $73,000 (ATH psychological barrier)</li>
                          <li>• <strong>Volume Analysis:</strong> Increasing buy volume on dips suggests institutional accumulation</li>
                          <li>• <strong>Liquidity Pools:</strong> Significant resting orders detected at $64,200 level</li>
                        </ul>
                      </div>

                      <h2 className="text-sm font-bold text-gray-800 mb-1">## 2. Momentum Indicators</h2>
                      <div className="text-gray-700 ml-4 mb-3">
                        <ul className="ml-4 space-y-1">
                          <li>• <strong>RSI (14):</strong> 62.5 - Bullish but approaching overbought territory</li>
                          <li>• <strong>MACD:</strong> Bullish crossover confirmed on daily timeframe</li>
                          <li>• <strong>Bollinger Bands:</strong> Price testing upper band, indicating strong momentum or potential mean reversion</li>
                          <li>• <strong>Stochastic Oscillator:</strong> Divergence detected, suggesting short-term consolidation</li>
                        </ul>
                      </div>

                      <h2 className="text-sm font-bold text-gray-800 mb-1">## 3. On-Chain Metrics</h2>
                      <div className="text-gray-700 ml-4 mb-3">
                        <ul className="ml-4 space-y-1">
                          <li>• <strong>Exchange Net Flow:</strong> -$450M (Outflow) - Bullish supply shock indicator</li>
                          <li>• <strong>Miner Position Index:</strong> Neutral (2.1) - No significant selling pressure from miners</li>
                          <li>• <strong>MVRV Ratio:</strong> 2.4 - Profitability is high but not yet at cycle top levels</li>
                          <li>• <strong>Active Addresses:</strong> +12% WoW - Growing network activity</li>
                        </ul>
                      </div>

                      <h1 className="text-base font-bold text-gray-900 mb-2"># Risk Assessment & Volatility Profile</h1>

                      <h2 className="text-sm font-bold text-gray-800 mb-1">## 1. Market Volatility</h2>
                      <div className="text-gray-700 ml-4 mb-3">
                        <p className="mb-2"><strong>Implied Volatility (IV):</strong> Rising (65%) ahead of upcoming FOMC meeting.</p>
                        <ul className="ml-4 space-y-1">
                          <li>• <strong>ATR (14):</strong> $1,250 - Daily range is expanding</li>
                          <li>• <strong>Beta to Nasdaq:</strong> 0.65 - Decoupling correlation observed</li>
                          <li>• <strong>Funding Rates:</strong> 0.01% - Healthy baseline, no excessive leverage</li>
                        </ul>
                      </div>

                      <h2 className="text-sm font-bold text-gray-800 mb-1">## 2. Liquidation Heatmap</h2>
                      <div className="text-gray-700 ml-4 mb-3">
                        <p className="mb-2"><strong>Cluster Analysis:</strong> High leverage concentration detected.</p>
                        <ul className="ml-4 space-y-1">
                          <li>• <strong>Long Liquidations:</strong> Significant cluster at $61,800</li>
                          <li>• <strong>Short Liquidations:</strong> Massive cluster at $67,500 (Potential squeeze target)</li>
                        </ul>
                        <p className="mt-2"><strong>Strategic Implication:</strong> High probability of volatility wick to $61,800 to clear late longs before upward continuation.</p>
                      </div>

                      <h1 className="text-base font-bold text-gray-900 mb-2"># Risk Assessment & Compliance Challenges</h1>

                      <h2 className="text-sm font-bold text-gray-800 mb-1">## Implementation Timeline Risks</h2>
                      <div className="text-gray-700 ml-4 mb-3">
                        <p className="mb-2"><strong>Critical Path Analysis:</strong> 4-month implementation window insufficient for comprehensive compliance preparation.</p>
                        <ul className="ml-4 space-y-1">
                          <li>• <strong>Payment System Integration:</strong> 6-8 weeks for merchant account setup, PCI DSS certification</li>
                          <li>• <strong>Website Development:</strong> 8-12 weeks for WCAG 2.1 AA compliant site build and testing</li>
                          <li>• <strong>Staff Training:</strong> 4-6 weeks for comprehensive digital literacy and compliance training</li>
                          <li>• <strong>Strategy Validation:</strong> 2-4 weeks for backtesting, forward testing, and parameter optimization</li>
                          <li>• <strong>Testing & Validation:</strong> 2-3 weeks for paper trading and execution latency audits</li>
                        </ul>
                      </div>

                      <h2 className="text-sm font-bold text-gray-800 mb-1">## Technical Compliance Challenges</h2>
                      <div className="text-gray-700 ml-4 mb-3">
                        <p className="mb-2"><strong>WCAG 2.1 AA Implementation Complexity:</strong></p>
                        <ul className="ml-4 space-y-1">
                          <li>• <strong>Colour Contrast Requirements:</strong> 4.5:1 ratio for normal text, 3:1 for large text</li>
                          <li>• <strong>Keyboard Navigation:</strong> Full functionality without mouse dependency</li>
                          <li>• <strong>Screen Reader Compatibility:</strong> Semantic HTML, ARIA labels, focus management</li>
                          <li>• <strong>Mobile Responsiveness:</strong> Touch targets minimum 44px, zoom to 200% without horizontal scrolling</li>
                          <li>• <strong>Form Accessibility:</strong> Error identification, labels, instructions, validation feedback</li>
                        </ul>
                        <p className="mt-2"><strong>Cost Implications:</strong> Professional accessibility audit £2,000-£5,000; remediation work £5,000-£15,000 depending on site complexity.</p>
                      </div>

                      <h2 className="text-sm font-bold text-gray-800 mb-1">## Regulatory Enforcement Risks</h2>
                      <div className="text-gray-700 ml-4 mb-3">
                        <ul className="ml-4 space-y-1">
                          <li>• <strong>Inspection Powers:</strong> FCA may conduct unannounced premises visits with minimal notice</li>
                          <li>• <strong>Data Seizure:</strong> Electronic devices and records subject to forensic examination</li>
                          <li>• <strong>Third-Party Disclosure:</strong> Banks, suppliers, customers may be compelled to provide information</li>
                          <li>• <strong>Risk Accumulation:</strong> Multiple exposures across correlation clusters create cumulative risk</li>
                          <li>• <strong>Reputational Damage:</strong> Public enforcement register may impact customer confidence</li>
                        </ul>
                      </div>

                      <h2 className="text-sm font-bold text-gray-800 mb-1">## Sector-Specific Vulnerabilities</h2>
                      <div className="text-gray-700 ml-4 mb-3">
                        <ul className="ml-4 space-y-1">
                          <li>• <strong>Traditional Retail:</strong> Cash-dependent businesses face fundamental operational restructuring</li>
                          <li>• <strong>Service Industries:</strong> Professional services require sophisticated online booking and payment systems</li>
                          <li>• <strong>Manufacturing SMEs:</strong> B2B operations need customer-facing digital presence for compliance</li>
                          <li>• <strong>Rural Businesses:</strong> Limited broadband infrastructure complicates digital payment processing</li>
                          <li>• <strong>Elderly Proprietors:</strong> Digital literacy gaps create implementation barriers</li>
                        </ul>
                      </div>

                      <h1 className="text-base font-bold text-gray-900 mb-2"># Strategic Compliance Framework</h1>

                      <h2 className="text-sm font-bold text-gray-800 mb-1">## Immediate Actions (December 2024 - January 2025)</h2>
                      <div className="text-gray-700 ml-4 mb-3">
                        <ol className="ml-4 space-y-1">
                          <li><strong>1. Comprehensive Gap Analysis:</strong>
                            <ul className="ml-4 mt-1 space-y-1">
                              <li>• Audit existing portfolio against risk requirements</li>
                              <li>• Evaluate current market structure for entry compliance</li>
                              <li>• Commission professional WCAG 2.1 AA accessibility assessment</li>
                              <li>• Document compliance gaps with remediation cost estimates</li>
                            </ul>
                          </li>
                          <li><strong>2. Risk Parameter Validation:</strong>
                            <ul className="ml-4 mt-1 space-y-1">
                              <li>• Review strategy logic for exposure to high volatility zones</li>
                              <li>• Assess drawdown potential across multiple market crash scenarios</li>
                              <li>• Evaluate stop-loss placement and position sizing strategy</li>
                            </ul>
                          </li>
                          <li><strong>3. Vendor Selection & Procurement:</strong>
                            <ul className="ml-4 mt-1 space-y-1">
                              <li>• Obtain quotes from FCA-approved payment processors</li>
                              <li>• Engage WCAG 2.1 AA certified web developers</li>
                              <li>• Secure accessibility consultancy for ongoing compliance monitoring</li>
                            </ul>
                          </li>
                        </ol>
                      </div>

                      <h2 className="text-sm font-bold text-gray-800 mb-1">## Execution Phase (Current Cycle)</h2>
                      <div className="text-gray-700 ml-4 mb-3">
                        <ol className="ml-4 space-y-1">
                          <li><strong>1. Infrastructure Setup:</strong>
                            <ul className="ml-4 mt-1 space-y-1">
                              <li>• Connect to low-latency exchange websockets</li>
                              <li>• Configure API rate limits and authentication</li>
                              <li>• Initialize local order book cache</li>
                              <li>• Establish connection monitoring and heartbeat processes</li>
                            </ul>
                          </li>
                          <li><strong>2. Strategy Deployment:</strong>
                            <ul className="ml-4 mt-1 space-y-1">
                              <li>• Deploy algorithmic strategy with strict risk parameters</li>
                              <li>• Implement robust state management and recovery procedures</li>
                              <li>• Establish secondary data feeds as backup source</li>
                            </ul>
                          </li>
                          <li><strong>3. Execution Optimization:</strong>
                            <ul className="ml-4 mt-1 space-y-1">
                              <li>• Execute smart order routing across liquidity pools</li>
                              <li>• Conduct latency testing with exchange endpoints</li>
                              <li>• Publish execution quality reports and slippage analysis</li>
                            </ul>
                          </li>
                        </ol>
                      </div>

                      <h2 className="text-sm font-bold text-gray-800 mb-1">## Ongoing Risk Management</h2>
                      <div className="text-gray-700 ml-4 mb-3">
                        <ul className="ml-4 space-y-1">
                          <li>• <strong>Real-time Volatility Monitoring:</strong> Continuous tracking of VIX and ATR metrics</li>
                          <li>• <strong>Dynamic Position Sizing:</strong> Automated adjustment based on portfolio heat</li>
                          <li>• <strong>Correlation Analysis:</strong> Daily review of asset correlation matrices</li>
                          <li>• <strong>Trade Journaling:</strong> Automated logging of all entry/exit rationale</li>
                          <li>• <strong>Circuit Breakers:</strong> Hard stops for daily max loss limits</li>
                        </ul>
                      </div>

                      <h1 className="text-base font-bold text-gray-900 mb-2"># Strategic Roadmap & Milestones</h1>

                      <h2 className="text-sm font-bold text-gray-800 mb-1">## Phase 1: Accumulation (Hours 0-4)</h2>
                      <div className="text-gray-700 ml-4 mb-3">
                        <p className="mb-2"><strong>Objective:</strong> Establish core position with minimal slippage.</p>
                        <ul className="ml-4 space-y-1">
                          <li>• Execute TWAP (Time-Weighted Average Price) entry orders</li>
                          <li>• Verify liquidity depth across execution venues</li>
                          <li>• Establish initial hedge via options or futures</li>
                          <li>• Confirm API connectivity and latency baselines</li>
                        </ul>
                      </div>

                      <h2 className="text-sm font-bold text-gray-800 mb-1">## Phase 2: Momentum Capture (Hours 5-24)</h2>
                      <div className="text-gray-700 ml-4 mb-3">
                        <ul className="ml-4 space-y-1">
                          <li>• Trail stop-losses to breakeven + fees</li>
                          <li>• Scale in additional size on breakout confirmation</li>
                          <li>• Monitor social sentiment and news feeds for catalysts</li>
                          <li>• Adjust leverage based on trend strength indicators</li>
                        </ul>
                      </div>

                      <h2 className="text-sm font-bold text-gray-800 mb-1">## Phase 3: Distribution & Exit (Hours 25-48)</h2>
                      <div className="text-gray-700 ml-4 mb-3">
                        <ul className="ml-4 space-y-1">
                          <li>• Scale out positions into strength at key resistance</li>
                          <li>• Close hedge positions as spot exposure reduces</li>
                          <li>• Generate performance attribution report</li>
                          <li>• Reset capital for next opportunity cycle</li>
                        </ul>
                      </div>

                      <h2 className="text-sm font-bold text-gray-800 mb-1">## Capital Allocation Strategy</h2>
                      <div className="text-gray-700 ml-4 mb-3">
                        <p className="mb-2"><strong>Allocation Breakdown:</strong> BTC Spot: 40% | ETH Spot: 30% | Stablecoin Reserve: 20% | Speculative Alts: 10%</p>
                        <ul className="ml-4 space-y-1">
                          <li>• <strong>Total Capital Deployed:</strong> Dynamic based on opportunity score (currently 80%)</li>
                          <li>• <strong>Reserve Buffer:</strong> 20% maintained for high-volatility dip buying</li>
                          <li>• <strong>Risk/Reward Target:</strong> Minimum 1:3 ratio for all active setups</li>
                        </ul>
                      </div>

                      <h1 className="text-base font-bold text-gray-900 mb-2"># Risk Mitigation & Hedging</h1>
                      <div className="text-gray-700 ml-4 mb-3">
                        <h2 className="text-sm font-bold text-gray-800 mb-1">## Defensive Protocols</h2>
                        <ul className="ml-4 space-y-1">
                          <li>• <strong>Correlation Hedging:</strong> Short correlated assets to neutralize beta</li>
                          <li>• <strong>Options Overlay:</strong> Long protective puts for tail risk protection</li>
                          <li>• <strong>Exchange Diversification:</strong> Split capital across 3+ venues to reduce counterparty risk</li>
                          <li>• <strong>Emergency Liquidation:</strong> Automated "kill switch" for extreme market events</li>
                        </ul>

                        <h2 className="text-sm font-bold text-gray-800 mb-1 mt-2">## Contingency Planning</h2>
                        <ul className="ml-4 space-y-1">
                          <li>• <strong>Flash Crash Protocol:</strong> Pre-set bids at deep discount levels</li>
                          <li>• <strong>Network Congestion:</strong> Alternative routing via L2s or different chains</li>
                          <li>• <strong>API Failure:</strong> Redundant connection failover to backup endpoints</li>
                          <li>• <strong>Stablecoin Depeg:</strong> Auto-rotation to fiat or BTC upon deviation &gt;0.5%</li>
                        </ul>
                      </div>

                      <h1 className="text-base font-bold text-gray-900 mb-2"># Strategy Summary & Recommendations</h1>
                      <p className="text-gray-700 mb-2">
                        <strong>The current market structure presents a high-conviction opportunity for trend-following strategies, supported by robust on-chain accumulation.</strong>
                        With volatility compressing, a directional expansion is imminent. Execution precision and disciplined risk management will be the primary drivers of alpha generation.
                      </p>
                      <p className="text-gray-700 mb-1"><strong>Immediate Priority Actions:</strong> Calibrate execution algos, fund margin accounts, and arm volatility triggers.</p>
                      <p className="text-gray-700 mb-1"><strong>Critical Risk Factors:</strong> Macro-economic data shocks, exchange liquidity drying up, and leverage cascades.</p>
                      <p className="text-gray-700 mb-2"><strong>Performance Outlook:</strong> Positive expectancy with high Sharpe potential over the 48-hour horizon.</p>
                      <p className="text-gray-700">
                        <em>This analysis serves as the blueprint for immediate trade execution. It synthesizes technical, fundamental, and on-chain data
                        to provide a comprehensive edge. Strict adherence to the risk parameters defined herein is mandatory for capital preservation.</em>
                      </p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center mt-3 pt-2">
                    <span className="text-xs text-gray-500">15:45</span>
                    <div className="flex items-center gap-2">
                      {/* Copy Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                      {/* TTS Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M9 12a1 1 0 01-1-1V9a1 1 0 011-1h1l3.5-3.5A1 1 0 0115 5.414v13.172a1 1 0 01-1.5.914L10 16H9a1 1 0 01-1-1v-2z" />
                        </svg>
                      </button>
                      {/* PDF Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Chat Input - Authentic Flutter Design */}
          <div className="border-t border-gray-300 bg-white">
            <div className="p-4 flex items-end gap-2">
              {/* File Attachment Button */}
              <button className="p-2 rounded-xl bg-transparent hover:bg-gray-100 transition-colors">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
              </button>

              {/* Microphone Button */}
              <button className="p-2 rounded-xl bg-transparent hover:bg-gray-100 transition-colors">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              </button>

              {/* Text Input */}
              <div className="flex-1 border border-gray-300 rounded-xl bg-gray-50">
                <textarea
                  placeholder="Paste text or upload files..."
                  className="w-full px-4 py-2 text-sm bg-transparent border-none outline-none text-gray-900 resize-none overflow-hidden"
                  style={{
                    minHeight: '40px',
                    maxHeight: '120px',
                    height: '40px'
                  }}
                  disabled
                />
              </div>

              {/* Send Button */}
              <button className="p-2 rounded-xl bg-gray-100 transition-all duration-300">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>

        </div>

        {/* Replay Button - Hidden on presentations page */}
        {!isOnPresentationsPage && (
          <button
            onClick={resetShowcase}
            className="absolute top-2 left-2 bg-black/20 hover:bg-black/40 text-white text-xs px-2 py-1 rounded backdrop-blur-sm transition-colors duration-200 flex items-center gap-1"
            title="Replay showcase"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Replay
          </button>
        )}
      </div>
    );
  }

  if (isEncryptionSection) {
    // Encryption Security Showcase
    return (
      <div ref={containerRef} className={`relative w-full ${isOnPresentationsPage ? 'h-full' : 'h-[800px]'} bg-gradient-to-br from-indigo-500/5 to-purple-50 ${isOnPresentationsPage ? '' : 'rounded-2xl'} overflow-hidden ${isOnPresentationsPage ? '' : 'p-4'} select-none`}>
        <style jsx>{`
          @keyframes fade-in {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in {
            animation: fade-in 0.3s ease-out;
          }
          @keyframes dash-flow {
            0% { stroke-dashoffset: 0; }
            100% { stroke-dashoffset: -20; }
          }
          @keyframes dash-flow-reverse {
            0% { stroke-dashoffset: 0; }
            100% { stroke-dashoffset: 20; }
          }
          .animate-dash-flow {
            animation: dash-flow 1s linear infinite;
          }
          .animate-dash-flow-reverse {
            animation: dash-flow-reverse 1s linear infinite;
          }
        `}</style>
        {!showEncryptionVisualization ? (
          // Chat Interface (same as hero section)
          <div className={`w-full h-full bg-white ${isOnPresentationsPage ? '' : 'rounded-xl'} shadow-lg overflow-hidden flex flex-col transition-all duration-1000 ${
            showChatCollapse ? 'scale-50 opacity-50' : 'scale-100 opacity-100'
          }`}>
            {/* Header */}
            <div className="bg-black text-white px-4 py-3 flex items-center shadow-lg">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-white">AllTradeBot</h3>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                </button>
                <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Chat Messages */}
            <div
              ref={encryptionContainerRef}
              className={`flex-1 p-3 space-y-3 overflow-y-auto bg-gray-50 ${isOnPresentationsPage ? 'scroll-smooth [&::-webkit-scrollbar]:hidden' : ''}`}
              style={isOnPresentationsPage ? {
                scrollBehavior: 'smooth',
                scrollPaddingTop: '20px',
                scrollPaddingBottom: '20px',
                scrollbarWidth: 'none', // Firefox
                msOverflowStyle: 'none' // IE/Edge
              } : {}}
            >
              {/* User Message - only show after send button is pressed */}
              {showUserMessage && (
                <div className="flex justify-end">
                  <div className="bg-indigo-500 text-white rounded-lg px-3 py-2 max-w-xs text-sm">
                    Hello, show me the latest market trends for BTC
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input */}
            <div className="border-t border-gray-300 bg-white">
              <div className="p-4 flex items-end gap-2">
                <button className="p-2 rounded-xl bg-transparent hover:bg-gray-100 transition-colors">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                  </svg>
                </button>

                <div className="flex-1 border border-gray-300 rounded-xl bg-gray-50">
                  <textarea
                    value={encryptionTypingText}
                    placeholder="Type your message..."
                    className="w-full px-4 py-2 text-sm bg-transparent border-none outline-none text-gray-900 resize-none overflow-hidden"
                    style={{ minHeight: '40px', maxHeight: '120px' }}
                    readOnly
                  />
                </div>

                <button className={`p-2 rounded-xl transition-all duration-300 ${
                  encryptionTypingComplete ? 'bg-green-100 animate-pulse' : encryptionTypingText ? 'bg-indigo-500/10' : 'bg-gray-100'
                }`}>
                  <svg className={`w-5 h-5 transition-colors ${
                    encryptionTypingComplete ? 'text-green-600' : encryptionTypingText ? 'text-indigo-500' : 'text-gray-400'
                  }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        ) : (
          // Encryption Visualization
          <div className="w-full h-full flex items-center justify-center pt-28">
            <div className="flex items-start justify-between w-full max-w-4xl px-8">
              {/* User Device */}
              <div className="flex flex-col items-center space-y-2 relative">
                {/* Client Save Dialog */}
                {showClientSaveDialog && (
                  <div className="absolute -top-20 left-1/2 transform -translate-x-1/2 bg-white border border-gray-300 rounded-lg px-4 py-2 shadow-lg animate-fade-in z-30 max-w-xs">
                    <div className="text-xs text-gray-700 font-medium break-words">
                      Conversations saved only on client
                    </div>
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full">
                      <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-300"></div>
                    </div>
                  </div>
                )}

                <div className={`relative p-4 bg-indigo-500/10 rounded-2xl transition-all duration-1000 ${
                  encryptionStage >= 1 ? 'ring-4 ring-indigo-500/30 ring-opacity-50' : ''
                }`}>
                  <Smartphone className="w-16 h-16 text-indigo-500" />
                  {encryptionStage >= 1 && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="text-sm font-medium text-gray-700">Your Device</div>
                {encryptionStage >= 1 && (
                  <div className="text-xs text-green-600 font-medium">🔒 Encrypted</div>
                )}
              </div>

              {/* Data Flow Animation with Arched Lines */}
              <div className="flex-1 flex items-center justify-center relative px-8 h-40">
                {/* Top Arch - Device to Server (Always Visible) */}
                {showEncryptionVisualization && (
                  <div className="absolute -top-2 left-0 right-0 z-10">
                    <svg className="w-full h-16" viewBox="0 0 400 64" preserveAspectRatio="none">
                      {/* Moving Stripes - always active */}
                      <path
                        d="M 60 48 Q 200 8 340 48"
                        stroke="#6366f1"
                        strokeWidth="3"
                        fill="none"
                        strokeDasharray="12 8"
                        className="animate-dash-flow"
                      />
                    </svg>

                    {/* Dialog for Top Arch - appears when data starts transit and stays */}
                    {encryptionStage >= 2 && (
                      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full bg-white border border-gray-300 rounded-lg px-3 py-2 shadow-lg z-30 max-w-sm">
                        <div className="text-xs text-gray-700 font-medium break-words text-center">
                          The message is sent from the client's device to the server, encrypted with top encryption and received and decrypted on the server
                        </div>
                        <div className="absolute top-full left-1/2 transform -translate-x-1/2">
                          <div className="w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-gray-300"></div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Bottom Arch - Server to Device (Always Visible) */}
                {showEncryptionVisualization && (
                  <div className="absolute top-16 left-0 right-0 z-10">
                    <svg className="w-full h-16" viewBox="0 0 400 64" preserveAspectRatio="none">
                      {/* Moving Stripes - always active, flowing server to client */}
                      <path
                        d="M 340 16 Q 200 56 60 16"
                        stroke="#059669"
                        strokeWidth="3"
                        fill="none"
                        strokeDasharray="12 8"
                        className="animate-dash-flow"
                      />
                    </svg>

                    {/* Dialog for Bottom Arch - appears when data starts transit and stays */}
                    {encryptionStage >= 8 && (
                      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full bg-white border border-gray-300 rounded-lg px-3 py-2 shadow-lg z-30 max-w-sm">
                        <div className="text-xs text-gray-700 font-medium break-words text-center">
                          The server processes the request and sends back the encrypted response to the client's device where it is decrypted
                        </div>
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2">
                          <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-300"></div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Server */}
              <div className="flex flex-col items-center space-y-2 relative">
                {/* Server Delete Dialog */}
                {showServerDeleteDialog && (
                  <div className="absolute -top-24 left-1/2 transform -translate-x-1/2 bg-white border border-gray-300 rounded-lg px-4 py-2 shadow-lg animate-fade-in z-30 max-w-xs">
                    <div className="text-xs text-gray-700 font-medium break-words">
                      Message deleted from server
                    </div>
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full">
                      <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-300"></div>
                    </div>
                  </div>
                )}

                <div className={`relative p-4 bg-gray-100 rounded-2xl transition-all duration-1000 ${
                  encryptionStage >= 4 ? 'ring-4 ring-orange-300 ring-opacity-50' : ''
                }`}>
                  <Server className="w-16 h-16 text-gray-600" />
                  {encryptionStage >= 4 && encryptionStage <= 7 && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-white animate-spin" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                  {encryptionStage >= 8 && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="text-sm font-medium text-gray-700">Secure Server</div>
                {encryptionStage >= 4 && encryptionStage <= 7 && (
                  <div className="text-xs text-orange-600 font-medium">
                    {encryptionStage === 4 && "🔓 Decrypting"}
                    {encryptionStage === 5 && "🔓 Decrypted"}
                    {encryptionStage === 6 && "🤖 Generating"}
                    {encryptionStage === 7 && "🔒 Encrypting"}
                  </div>
                )}
                {encryptionStage >= 8 && (
                  <div className="text-xs text-green-600 font-medium">✅ Ready to Send</div>
                )}

                {/* Connection Line from Server to AI - appears after decryption */}
                {encryptionStage >= 5 && (
                  <div className="flex justify-center animate-fade-in">
                    <svg className="w-1 h-8" viewBox="0 0 4 32" preserveAspectRatio="none">
                      {/* Vertical Line */}
                      <line
                        x1="2"
                        y1="4"
                        x2="2"
                        y2="28"
                        stroke="#6B7280"
                        strokeWidth="2"
                        className="animate-pulse"
                      />
                      {/* Top Arrow (pointing down) */}
                      <polygon
                        points="2,0 0,4 4,4"
                        fill="#6B7280"
                      />
                      {/* Bottom Arrow (pointing down) */}
                      <polygon
                        points="2,32 0,28 4,28"
                        fill="#6B7280"
                      />
                    </svg>
                  </div>
                )}

                {/* AI Agents Component - Under Server */}
                <div className="relative mt-0 p-4 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-xl border border-purple-200 shadow-md">
                  <div className="text-center">
                    <div className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent mb-1">
                      AI
                    </div>
                    <div className="text-xs text-gray-600 font-medium">
                      AI Agents
                    </div>
                    <div className="flex justify-center space-x-1 mt-2">
                      <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-pulse"></div>
                      <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-1.5 h-1.5 bg-indigo-500/60 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                  </div>

                  {/* AI Processing Dialog - starts from bottom left corner, extends outward */}
                  {encryptionStage >= 5 && (
                    <div className="absolute left-0 top-full transform translate-y-2 bg-white border border-gray-300 rounded-lg px-3 py-2 shadow-lg animate-fade-in z-30 max-w-xs">
                      <div className="text-xs text-gray-700 font-medium break-words">
                        Analyzing market structure, calculating volatility, identifying setups, thinking...
                      </div>
                      <div className="absolute bottom-full left-2">
                        <div className="w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-gray-300"></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Encryption Status */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
              <div className="bg-white/90 backdrop-blur-sm rounded-lg px-4 py-2 shadow-lg">
                <div className="text-sm font-medium text-gray-800">
                  {encryptionStage === 1 && "🔒 Message encrypted on device"}
                  {encryptionStage === 2 && "📡 Sending encrypted data"}
                  {encryptionStage === 3 && "📡 Data in transit"}
                  {encryptionStage === 4 && "🔓 Server decrypting message"}
                  {encryptionStage === 5 && "✅ Message decrypted on server"}
                  {encryptionStage === 6 && "🤖 AI generating response"}
                  {encryptionStage === 7 && "🔒 Server encrypting response"}
                  {encryptionStage === 8 && "📤 Sending encrypted response"}
                  {encryptionStage === 9 && "📡 Response in transit"}
                  {encryptionStage >= 10 && "✅ Response decrypted on device"}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Replay Button - Hidden on presentations page */}
        {!isOnPresentationsPage && (
          <button
            onClick={resetShowcase}
            className="absolute top-2 left-2 bg-black/20 hover:bg-black/40 text-white text-xs px-2 py-1 rounded backdrop-blur-sm transition-colors duration-200 flex items-center gap-1"
            title="Replay showcase"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Replay
          </button>
        )}
      </div>
    );
  }

  if (isStrategyGenerationSection) {
    // Strategy Generation Demo
    return (
      <div ref={containerRef} className={`relative w-full ${isOnPresentationsPage ? 'h-full' : 'h-[500px]'} bg-gradient-to-br from-indigo-500/5 to-purple-50 ${isOnPresentationsPage ? '' : 'rounded-2xl'} overflow-hidden ${isOnPresentationsPage ? '' : 'p-4'} select-none`}>
        <div className={`w-full h-full bg-white ${isOnPresentationsPage ? '' : 'rounded-xl'} shadow-lg overflow-hidden flex flex-col`}>
          {/* Header - Strategy Generation Mode */}
          <div className="bg-black text-white px-4 py-3 flex items-center shadow-lg">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white">AllTradeBot</h3>
            </div>
            {/* Only Strategy Button for Strategy Builder Mode */}
            <button
              className={`p-2 hover:bg-gray-800 rounded-lg transition-colors relative ${
                showcaseComplete ? 'cursor-pointer' : 'pointer-events-none'
              }`}
              onClick={showcaseComplete ? () => setShowStrategyModal(true) : undefined}
            >
              {/* Ping animation when showcase is complete */}
              {showcaseComplete && (
                <>
                  <div className="absolute inset-0 rounded-lg bg-indigo-500/60 animate-ping opacity-75"></div>
                  <div className="absolute inset-0 rounded-lg bg-indigo-500/30 animate-pulse opacity-50"></div>
                </>
              )}
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </button>
          </div>

          {/* Chat Messages */}
          <div
            ref={strategyBuilderContainerRef}
            className={`flex-1 p-4 bg-gray-50 overflow-y-auto space-y-4 ${isOnPresentationsPage ? 'scroll-smooth [&::-webkit-scrollbar]:hidden' : ''}`}
            style={isOnPresentationsPage ? {
              scrollBehavior: 'smooth',
              scrollPaddingTop: '20px',
              scrollPaddingBottom: '20px',
              scrollbarWidth: 'none', // Firefox
              msOverflowStyle: 'none' // IE/Edge
            } : {}}
          >

            {/* User Message - Only show after typing is complete */}
            {showStrategyCreationResponse && (
              <div className="flex justify-end">
                <div className="bg-indigo-500 text-white rounded-lg px-3 py-2 max-w-xs text-sm">
                  Create a high-frequency grid trading strategy for ETH/USDT
                </div>
              </div>
            )}

            {/* AI Response */}
            {showStrategyCreationResponse && (
              <div className="flex justify-start">
                <div className="bg-white rounded-lg px-3 py-2 max-w-sm shadow-sm">
                  <p className="text-sm text-gray-800 mb-2">I'll create a high-frequency grid trading strategy. Let me search for the latest market volatility data and then generate the configuration.</p>
                </div>
              </div>
            )}

            {/* Market Analysis Function Call - Clickable & Expandable */}
            {showMarketAnalysis && (
              <div className="mx-4 my-2">
                <div className="border border-indigo-500/20 rounded-xl bg-indigo-500/5/50 overflow-hidden">
                  <div
                    className={`cursor-pointer transition-all duration-200 ${
                      isStrategyAnalysisExpanded ? 'max-h-48' : 'max-h-28'
                    } overflow-hidden`}
                    onClick={() => setIsStrategyMarketExpanded(!isStrategyMarketExpanded)}
                  >
                    <div className="bg-indigo-500/10/80 rounded-t-xl p-3">
                      <div className="flex items-start gap-2">
                        <div className="text-indigo-500 mt-0.5">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-indigo-500 text-sm mb-1">
                            Market Analysis AI
                          </div>
                          <div className="text-indigo-500/80 text-xs italic leading-relaxed">
                            {isStrategyAnalysisExpanded
                              ? "Search crypto exchange data for ETH/USDT price history, volatility metrics, and order book depth. Focus on recent high-volatility periods, support/resistance levels, and correlation with BTC to determine optimal grid spacing and profit targets."
                              : "Search crypto exchange data for ETH/USDT price history, volatility metrics..."
                            }
                          </div>
                          <div className="text-indigo-500/60 text-xs italic mt-1">
                            It may take a minute
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {marketAnalysisStage >= 1 ? (
                            <div className="w-4 h-4 text-green-500">
                              <svg fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                              </svg>
                            </div>
                          ) : (
                            <div className="w-4 h-4">
                              <div className="w-full h-full border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Create Strategy Function Call - Authentic Flutter Design */}
            {showCreateStrategyFunction && (
              <div className="mx-4 my-2">
                <div className="border border-green-200 rounded-xl bg-green-50 overflow-hidden">
                  <div className="cursor-pointer">
                    <div className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="text-green-600">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <div className="font-bold text-green-600 text-sm">
                            {createStrategyStage >= 3 ? 'Strategy Generated' : 'Generating Strategy Configuration'}
                          </div>
                          <div className="text-green-600/80 text-xs mt-1">
                            ETH/USDT High-Frequency Grid Strategy
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {createStrategyStage >= 3 ? (
                            <div className="w-4 h-4 text-green-500">
                              <svg fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                              </svg>
                            </div>
                          ) : (
                            <div className="w-4 h-4">
                              <div className="w-full h-full border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Strategy Created Confirmation */}
            {showStrategyCreated && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-2xl p-4 max-w-lg shadow-sm">
                  <div className="text-sm text-gray-800">
                    <h3 className="font-bold text-gray-900 mb-2">✓ Strategy Generated Successfully</h3>
                    <p className="mb-3">I've generated a high-frequency grid trading strategy configuration with the following parameters:</p>
                    <ul className="text-xs space-y-1 ml-4">
                      <li>• Upper/Lower Grid Limits based on 20-day volatility</li>
                      <li>• 50 grid lines with 0.5% spacing</li>
                      <li>• Dynamic stop-loss at key support levels</li>
                      <li>• Re-balancing interval set to 4 hours</li>
                      <li>• Risk per trade limited to 1% of equity</li>
                      <li>• Profit taking at 1.5% deviations</li>
                      <li>• Emergency shutdown on high volatility spikes</li>
                      <li>• Backtest period: Last 6 months</li>
                    </ul>
                    <p className="mt-3 text-xs text-gray-600">The strategy has been saved to your library and is ready for backtesting.</p>
                  </div>
                  <div className="flex justify-between items-center mt-3 pt-2">
                    <span className="text-xs text-gray-500">16:25</span>
                    <div className="flex items-center gap-2">
                      {/* Copy Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                      {/* TTS Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M9 12a1 1 0 01-1-1V9a1 1 0 011-1h1l3.5-3.5A1 1 0 0115 5.414v13.172a1 1 0 01-1.5.914L10 16H9a1 1 0 01-1-1v-2z" />
                        </svg>
                      </button>
                      {/* PDF Button */}
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Replace Lines Workflow - User Message */}
            {(replaceText || showReplaceResponse) && (
              <div className="flex justify-end mb-4">
                <div className="bg-indigo-500 text-white rounded-lg px-3 py-2 max-w-xs text-sm">
                  I want to change the confidentiality clause to include social media restrictions
                </div>
              </div>
            )}

            {/* Replace Lines Workflow - AI Response */}
            {showReplaceResponse && (
              <div className="flex justify-start">
                <div className="bg-white rounded-lg px-3 py-2 max-w-sm shadow-sm">
                  <p className="text-sm text-gray-800 mb-2">I'll update the confidentiality clause to include social media restrictions. Let me replace that section for you.</p>
                </div>
              </div>
            )}

            {/* Replace Lines Function Call - Authentic Flutter Design */}
            {showReplaceFunction && (
              <div className="mx-4 my-2">
                <div
                  className={`border border-orange-200 rounded-xl bg-orange-50 overflow-hidden relative ${
                    showcaseComplete ? 'cursor-pointer hover:bg-orange-100' : 'cursor-default'
                  } transition-colors`}
                  onClick={showcaseComplete ? () => setShowReplaceDiffModal(true) : undefined}
                >
                  {/* Ping animation when showcase is complete */}
                  {showcaseComplete && (
                    <>
                      <div className="absolute inset-0 rounded-xl bg-orange-300 animate-ping opacity-50"></div>
                      <div className="absolute inset-0 rounded-xl bg-orange-200 animate-pulse opacity-30"></div>
                    </>
                  )}
                  <div className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="text-orange-600">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <div className="font-bold text-orange-600 text-sm">
                          {replaceFunctionStage >= 2 ? 'Lines 5-5 Replaced' : 'Replacing Document Lines'}
                        </div>
                        <div className="text-orange-600/80 text-xs mt-1">
                          Confidentiality clause updated with social media restrictions
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {replaceFunctionStage >= 2 ? (
                          <div className="w-4 h-4 text-green-500">
                            <svg fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          </div>
                        ) : (
                          <div className="w-4 h-4">
                            <div className="w-full h-full border-2 border-orange-600 border-t-transparent rounded-full animate-spin"></div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Chat Input - Authentic Flutter Design */}
          <div className="border-t border-gray-300 bg-white">
            <div className="p-4 flex items-end gap-2">
              {/* File Attachment Button */}
              <button className="p-2 rounded-xl bg-transparent hover:bg-gray-100 transition-colors">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
              </button>

              {/* Microphone Button */}
              <button className="p-2 rounded-xl bg-transparent hover:bg-gray-100 transition-colors">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              </button>

              {/* Text Input */}
              <div className="flex-1 border border-gray-300 rounded-xl bg-gray-50">
                <textarea
                  ref={textareaRef}
                  value={showStrategyModal || showReplaceResponse ? '' : (replaceText || strategyCreationText)}
                  placeholder="Type your message..."
                  className="w-full px-4 py-2 text-sm bg-transparent border-none outline-none text-gray-900 resize-none overflow-hidden"
                  style={{
                    minHeight: '40px',
                    maxHeight: '120px',
                    height: '40px'
                  }}
                  disabled
                />
              </div>

              {/* Send Button */}
              <button className={`p-2 rounded-xl transition-all duration-300 ${
                (strategyCreationComplete && !showStrategyCreationResponse) || (replaceComplete && !showReplaceResponse)
                  ? 'bg-green-100 animate-pulse'
                  : (strategyCreationText || replaceText) ? 'bg-indigo-500/10' : 'bg-gray-100'
              }`}>
                <svg className={`w-5 h-5 transition-colors ${
                  (strategyCreationComplete && !showStrategyCreationResponse) || (replaceComplete && !showReplaceResponse)
                    ? 'text-white' 
                    : (strategyCreationText || replaceText) ? 'text-indigo-500' : 'text-gray-400'
                }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>

        </div>

        {/* Document Modal - Overlay within Chat Screen */}
        {showStrategyModal && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
            <div className="bg-white rounded-2xl shadow-xl max-w-md max-h-[85%] w-[90%] flex flex-col">
              {/* Header */}
              <div className="bg-indigo-500/5 p-3 rounded-t-2xl border-b">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-[#b300cc]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <h2 className="text-base font-bold text-black flex-1">Current Document Content</h2>
                  <button
                    className={`p-1 hover:bg-indigo-500/10 rounded transition-colors ${
                      showcaseComplete ? 'cursor-pointer' : 'pointer-events-none'
                    }`}
                    onClick={showcaseComplete ? () => setShowStrategyModal(false) : undefined}
                  >
                    <svg className="w-4 h-4 text-[#b300cc]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Content - Scrollable */}
              <div className="flex-1 overflow-y-auto p-3">
                <div className="text-gray-900 space-y-3">
                  <h1 className="text-sm font-bold mb-3 border-b pb-2 text-black">ETH/USDT HIGH-FREQUENCY GRID STRATEGY</h1>

                  <div>
                    <h2 className="text-sm font-semibold mb-1 text-black">1. MARKET PARAMETERS</h2>
                    <p className="mb-1 text-xs text-gray-800"><strong>Pair:</strong> ETH/USDT</p>
                    <p className="mb-1 text-xs text-gray-800"><strong>Exchange:</strong> Binance / Bybit</p>
                    <p className="mb-2 text-xs text-gray-800"><strong>Trend Filter:</strong> RSI(14) &lt; 70 &amp; EMA(50) &gt; EMA(200)</p>
                  </div>

                  <div>
                    <h2 className="text-sm font-semibold mb-1 text-black">2. GRID CONFIGURATION</h2>
                    <p className="mb-1 text-xs text-gray-800"><strong>Grid Type:</strong> Geometric</p>
                    <p className="mb-1 text-xs text-gray-800"><strong>Grid Lines:</strong> 50</p>
                    <p className="mb-2 text-xs text-gray-800">The strategy places buy/sell orders at mathematically calculated intervals to capture volatility.</p>
                  </div>

                  <div>
                    <h2 className="text-sm font-semibold mb-1 text-black">3. RISK MANAGEMENT</h2>
                    <p className="mb-1 text-xs text-gray-800"><strong>Stop Loss:</strong> 5% below lower grid limit</p>
                    <p className="mb-2 text-xs text-gray-800"><strong>Take Profit:</strong> Dynamic based on volatility</p>
                  </div>

                  <div>
                    <h2 className="text-sm font-semibold mb-1 text-black">4. EXECUTION RULES</h2>
                    <p className="mb-1 text-xs text-gray-800"><strong>Order Type:</strong> Limit Orders (Post-Only)</p>
                    <p className="mb-2 text-xs text-gray-800"><strong>Rebalance:</strong> Every 4 hours</p>
                  </div>

                  <div>
                    <h2 className="text-sm font-semibold mb-1 text-black">5. AI OPTIMIZATION</h2>
                    <p className="mb-2 text-xs text-gray-800">
                      {showUpdatedStrategy
                        ? "The AI agent continuously monitors market volatility and adjusts grid spacing in real-time. During high volatility, grid spacing is increased to capture larger swings, while in low volatility, it is tightened to maximize frequency."
                        : "The AI agent continuously monitors market volatility and adjusts grid spacing in real-time."
                      }
                    </p>
                  </div>

                  <div>
                    <h2 className="text-sm font-semibold mb-1 text-black">6. BACKTEST RESULTS</h2>
                    <p className="mb-2 text-xs text-gray-800">Projected APY based on last 30 days: 42.5% (Past performance is not indicative of future results)</p>
                  </div>

                  <div>
                    <h2 className="text-sm font-semibold mb-1 text-black">7. DEPLOYMENT</h2>
                    <p className="mb-1 text-xs text-gray-800"><strong>Status:</strong> Ready for deployment</p>
                  </div>

                  <div className="mt-4 pt-3 border-t">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="font-semibold mb-2 text-xs text-black">CREATED BY</p>
                        <div className="border-b border-gray-400 w-20 mb-1"></div>
                        <p className="text-xs text-gray-800">AllTradeBot AI</p>
                        <p className="text-xs mt-1 text-gray-800">Date: {new Date().toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="font-semibold mb-2 text-xs text-black">APPROVED BY</p>
                        <div className="border-b border-gray-400 w-20 mb-1"></div>
                        <p className="text-xs text-gray-800">User</p>
                        <p className="text-xs mt-1 text-gray-800">Date: {new Date().toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="bg-gray-50 p-2 rounded-b-2xl border-t">
                <div className="flex justify-end">
                  <button className="flex items-center gap-2 px-3 py-1 text-indigo-500 rounded transition-colors text-xs pointer-events-none">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Copy to Clipboard
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Replace Lines Diff Modal - Authentic Flutter Design */}
        {showReplaceDiffModal && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-20">
            <div className="bg-white rounded-2xl shadow-xl max-w-md max-h-[85%] w-[90%] flex flex-col">
              {/* Header */}
              <div className="bg-orange-50 p-3 rounded-t-2xl border-b">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-orange-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  <h2 className="text-base font-bold text-orange-700 flex-1">Lines 5-5 Replaced</h2>
                  <button
                    className={`p-1 hover:bg-orange-100 rounded transition-colors ${
                      showcaseComplete ? 'cursor-pointer' : 'pointer-events-none'
                    }`}
                    onClick={showcaseComplete ? () => setShowReplaceDiffModal(false) : undefined}
                  >
                    <svg className="w-4 h-4 text-orange-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Content - Diff Visualization */}
              <div className="flex-1 overflow-y-auto p-3">
                <div className="space-y-3">

                  {/* Removed Lines */}
                  <div className="bg-red-50 border border-red-200 rounded p-2">
                    <div className="flex items-center gap-2 mb-2">
                      <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                      </svg>
                      <span className="text-xs text-red-700 font-medium">Original Parameter (replaced)</span>
                    </div>
                    <div className="bg-white border-l-4 border-red-400 pl-3 py-1">
                      <div className="text-xs text-gray-600 font-mono">
                        <span className="text-red-600 mr-2">5</span>
                        <span className="line-through text-red-700">stop_loss_percentage = 2.5%</span>
                      </div>
                    </div>
                  </div>

                  {/* Added Lines */}
                  <div className="bg-green-50 border border-green-200 rounded p-2">
                    <div className="flex items-center gap-2 mb-2">
                      <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                      </svg>
                      <span className="text-xs text-green-700 font-medium">New Parameter</span>
                    </div>
                    <div className="bg-white border-l-4 border-green-400 pl-3 py-1">
                      <div className="text-xs text-gray-800 font-mono">
                        <span className="text-green-600 mr-2">5</span>
                        <span className="text-green-700">stop_loss_percentage = 1.5% # Tighter stop loss for high volatility</span>
                      </div>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="bg-indigo-500/5 border border-indigo-500/20 rounded p-2">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                      <span className="text-xs text-[#b300cc]">Replaced parameter 'stop_loss_percentage'</span>
                    </div>
                  </div>

                </div>
              </div>

              {/* Footer */}
              <div className="bg-gray-50 p-2 rounded-b-2xl border-t">
                <div className="flex justify-end">
                  <button className="flex items-center gap-2 px-3 py-1 text-indigo-500 rounded transition-colors text-xs pointer-events-none">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Copy Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Replay Button - Hidden on presentations page */}
        {!isOnPresentationsPage && (
          <button
            onClick={resetShowcase}
            className="absolute top-2 left-2 bg-black/20 hover:bg-black/40 text-white text-xs px-2 py-1 rounded backdrop-blur-sm transition-colors duration-200 flex items-center gap-1"
            title="Replay showcase"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Replay
          </button>
        )}
      </div>
    );
  }

  if (isVideoDisplaySection) {
    // Video Display Function Call Showcase
    return (
      <div ref={containerRef} className={`relative w-full ${isOnPresentationsPage ? 'h-full' : 'h-[500px]'} bg-gradient-to-br from-indigo-500/5 to-purple-50 ${isOnPresentationsPage ? '' : 'rounded-2xl'} overflow-hidden ${isOnPresentationsPage ? '' : 'p-4'} select-none`}>
        <div className={`w-full h-full bg-white ${isOnPresentationsPage ? '' : 'rounded-xl'} shadow-lg overflow-hidden flex flex-col`}>
          {/* Header - Matching Hero Section Design */}
          <div className="bg-black text-white px-4 py-3 flex items-center shadow-lg">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white">AllTradeBot</h3>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
              </button>
              <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>

          {/* Chat Messages - Matching Hero Section Background */}
          <div
            ref={videoContainerRef}
            className={`flex-1 p-3 space-y-3 overflow-y-auto bg-gray-50 ${isOnPresentationsPage ? 'scroll-smooth [&::-webkit-scrollbar]:hidden' : ''}`}
            style={isOnPresentationsPage ? {
              scrollBehavior: 'smooth',
              scrollPaddingTop: '20px',
              scrollPaddingBottom: '20px',
              scrollbarWidth: 'none', // Firefox
              msOverflowStyle: 'none' // IE/Edge
            } : {}}
          >
            {/* User Message */}
            <div className="flex justify-end">
              <div className="bg-indigo-500 text-white rounded-lg px-3 py-2 max-w-xs text-sm">
                show me the BTC/USD price action video
              </div>
            </div>

            {/* AI Response */}
            <div className="flex justify-start">
              <div className="bg-white rounded-lg px-3 py-2 max-w-sm shadow-sm">
                <p className="text-sm text-gray-800 mb-3">
                  I'll search for the BTC/USD price action video and display it for you.
                </p>

                {/* Timestamp and Actions Row */}
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">12:35</span>
                  <div className="flex items-center gap-2">
                    {/* Copy Button */}
                    <button className="p-1 hover:bg-gray-100 rounded transition-colors" title="Copy message">
                      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </button>

                    {/* PDF Button */}
                    <button className="p-1 hover:bg-gray-100 rounded transition-colors" title="Export to PDF">
                      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </button>

                    {/* TTS Button */}
                    <button className="p-1 hover:bg-gray-100 rounded transition-colors" title="Text to speech">
                      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M9 12a1 1 0 01-1-1V8a1 1 0 011-1h1.586l4.707-4.707C16.923 1.663 18 2.109 18 3v18c0 .891-1.077 1.337-1.707.707L11.586 17H9a1 1 0 01-1-1v-3a1 1 0 011-1z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Function Call Widget - Authentic Flutter Design */}
            {showVideoFunctionCall && (
              <div className="mx-4 my-2">
                <div
                  className="border border-indigo-500/20 rounded-xl bg-indigo-500/5/50 overflow-hidden"
                  style={{ margin: '4px 0' }}
                >
                  {/* Header */}
                  <div className="bg-indigo-500/10/80 rounded-t-xl p-3">
                    <div className="flex items-start gap-2">
                      <div className="text-indigo-500 mt-0.5">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-indigo-500 text-sm mb-1">
                          {videoFunctionStage >= 3 ? 'Video Display Complete' : 'Market Video Search'}
                        </div>
                        <div className="text-indigo-500/80 text-xs italic leading-relaxed">
                          {videoFunctionStage >= 1 && videoFunctionStage < 3 && (
                            "Searching for market analysis videos for ETH/USDT grid trading strategies..."
                          )}
                          {videoFunctionStage >= 3 && (
                            "Found and displaying Live Trading Floor Feed with low latency player."
                          )}
                          {videoFunctionStage === 0 && (
                            "Initializing video search for market analysis..."
                          )}
                        </div>
                        <div className="text-indigo-500/60 text-xs italic mt-1">
                          {videoFunctionStage >= 3 ? 'Video ready for playback' : 'Searching market video database'}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {videoFunctionStage >= 3 ? (
                          <div className="w-4 h-4 text-green-500">
                            <svg fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          </div>
                        ) : (
                          <div className="w-4 h-4">
                            <div className="w-full h-full border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Video Display Widget - Authentic Flutter Design */}
            {showVideoDisplay && (
              <div className="flex justify-start">
                <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-xl p-4 max-w-md w-full" style={{ margin: '8px 0' }}>
                  {/* Video icon and title */}
                  <div className="flex items-center gap-2 mb-3">
                    <svg className="w-6 h-6 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
                    </svg>
                    <span className="font-bold text-[#800099] text-sm">
                      Live Trading Floor Feed
                    </span>
                  </div>

                  {/* JCPC Badge */}
                  <div className="mb-3">
                    <span className="bg-indigo-500/10 text-[#b300cc] px-2 py-1 rounded text-xs font-medium">
                      Live Trading Session
                    </span>
                  </div>

                  {/* Play Button */}
                  <button className="w-full bg-indigo-500 text-white py-3 px-4 rounded-lg flex items-center justify-center gap-2 hover:bg-indigo-600 transition-colors">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
                    </svg>
                    <span className="font-semibold text-sm">Play Video</span>
                  </button>

                  {/* Player ID */}
                  <p className="text-xs text-gray-500 mt-2">
                    Player ID: kaltura_player_1750163045
                  </p>
                </div>
              </div>
            )}

            {/* AI Response with Copy, TTS, and PDF buttons */}
            {showVideoDisplay && (
              <div className="flex justify-start">
                <div className="bg-white rounded-lg px-3 py-2 max-w-sm shadow-sm">
                  <p className="text-sm text-gray-800 mb-3">
                    I've found and displayed the Live Trading Floor Feed. You can now watch the market action in real-time.
                  </p>

                  {/* Timestamp and Actions Row */}
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">12:36</span>
                    <div className="flex items-center gap-2">
                      {/* Copy Button */}
                      <button className="p-1 hover:bg-gray-100 rounded transition-colors" title="Copy message">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>

                      {/* PDF Button */}
                      <button className="p-1 hover:bg-gray-100 rounded transition-colors" title="Export to PDF">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </button>

                      {/* TTS Button */}
                      <button className="p-1 hover:bg-gray-100 rounded transition-colors" title="Text to speech">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M9 12a1 1 0 01-1-1V8a1 1 0 011-1h1.586l4.707-4.707C16.923 1.663 18 2.109 18 3v18c0 .891-1.077 1.337-1.707.707L11.586 17H9a1 1 0 01-1-1v-3a1 1 0 011-1z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input Area - Matching Hero Section Design */}
          <div className="border-t border-gray-300 bg-white">
            <div className="p-4 flex items-end gap-2">
              {/* Attachment Button */}
              <button className="p-2 rounded-xl bg-transparent hover:bg-gray-100 transition-colors">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
              </button>

              {/* Microphone Button */}
              <button className="p-2 rounded-xl bg-transparent hover:bg-gray-100 transition-colors">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              </button>

              {/* Text Input Field */}
              <div className="flex-1 border border-gray-300 rounded-xl bg-gray-50">
                <textarea
                  placeholder="Ask about market videos..."
                  className="w-full px-4 py-2 text-sm bg-transparent border-none outline-none text-gray-900 resize-none overflow-hidden"
                  style={{
                    minHeight: '40px',
                    maxHeight: '120px',
                    height: '40px'
                  }}
                  disabled
                />
              </div>

              {/* Send Button */}
              <button className="p-2 rounded-xl bg-gray-100 transition-all duration-300">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Replay Button - Hidden on presentations page */}
        {!isOnPresentationsPage && (
          <button
            onClick={resetShowcase}
            className="absolute top-4 right-4 bg-white/90 hover:bg-white text-gray-700 px-3 py-2 rounded-lg shadow-md transition-colors flex items-center gap-2 text-sm font-medium"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Replay
          </button>
        )}
      </div>
    );
  }

  if (isCheckPastSection) {
    // Check Past Market Analysis Showcase
    return (
      <div ref={containerRef} className={`relative w-full ${isOnPresentationsPage ? 'h-full' : 'h-[500px]'} bg-gradient-to-br from-indigo-500/5 to-purple-50 ${isOnPresentationsPage ? '' : 'rounded-2xl'} overflow-hidden ${isOnPresentationsPage ? '' : 'p-4'} select-none`}>
        <div className={`w-full h-full bg-white ${isOnPresentationsPage ? '' : 'rounded-xl'} shadow-lg overflow-hidden flex flex-col`}>
          {/* Header - Matching Hero Section Design */}
          <div className="bg-black text-white px-4 py-3 flex items-center shadow-lg">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white">AllTradeBot</h3>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
              </button>
              <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>

          {/* Chat Messages - Matching Hero Section Background */}
          <div
            ref={checkPastContainerRef}
            className={`flex-1 p-3 space-y-3 overflow-y-auto bg-gray-50 ${isOnPresentationsPage ? 'scroll-smooth [&::-webkit-scrollbar]:hidden' : ''}`}
            style={isOnPresentationsPage ? {
              scrollBehavior: 'smooth',
              scrollPaddingTop: '20px',
              scrollPaddingBottom: '20px',
              scrollbarWidth: 'none', // Firefox
              msOverflowStyle: 'none' // IE/Edge
            } : {}}
          >
            {/* User Message - Show first after message is sent */}
            {showCheckPastUserMessage && (
              <div className="flex justify-end">
                <div className="bg-indigo-500 text-white rounded-lg px-3 py-2 max-w-sm text-sm">
                  Analyze market structure for BTC/USD pair including volume profile, key support/resistance levels, and institutional order flow.
                </div>
              </div>
            )}

            {/* AI Response */}
            {showCheckPastResponse && (
              <div className="flex justify-start">
                <div className="bg-white rounded-lg px-3 py-2 max-w-sm shadow-sm">
                  <p className="text-sm text-gray-800">
                    I'll search the historical database for similar setups and extract performance metrics for the ETH/USDT pair during similar volatility conditions.
                  </p>
                </div>
              </div>
            )}

            {/* Check Past Function Call Widget - Authentic Flutter Design */}
            {showCheckPastFunction && (
              <div className="mx-4 my-2">
                <div
                  className="border border-indigo-500/20 rounded-xl bg-indigo-500/5/50 overflow-hidden"
                  style={{ margin: '4px 0' }}
                >
                  {/* Header - Clickable for expansion */}
                  <div
                    className={`cursor-pointer transition-all duration-200 ${
                      isCheckPastExpanded ? 'max-h-48' : 'max-h-28'
                    } overflow-hidden`}
                    onClick={() => setIsCheckPastExpanded(!isCheckPastExpanded)}
                  >
                    <div className="bg-indigo-500/10/80 rounded-t-xl p-3">
                      <div className="flex items-start gap-2">
                        <div className="text-indigo-500 mt-0.5">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-indigo-500 text-sm mb-1">
                            {checkPastFunctionStage >= 4 ? 'Check Past Complete' : 'Check Past'}
                          </div>
                          <div className="text-indigo-500/80 text-xs italic leading-relaxed">
                            {isCheckPastExpanded
                              ? "Searching Binance historical data for BTC/USD pair. Extracting complete price action content including volume profiles, support/resistance levels, order flow, and volatility history for comprehensive analysis."
                              : "Searching Binance historical data for BTC/USD pair..."
                            }
                          </div>
                          <div className="text-indigo-500/60 text-xs italic mt-1">
                            {checkPastFunctionStage >= 4 ? 'Market analysis completed successfully' :
                             checkPastFunctionStage >= 3 ? 'Data found, extracting metrics...' :
                             checkPastFunctionStage >= 2 ? 'Searching Binance database...' : 'Initializing search...'}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {checkPastFunctionStage >= 4 ? (
                            <div className="w-4 h-4 text-green-500">
                              <svg fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                              </svg>
                            </div>
                          ) : (
                            <div className="w-4 h-4">
                              <div className="w-full h-full border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* AI Response with Market Analysis Results */}
            {showCheckPastResults && (
              <div className="flex justify-start">
                <div className="bg-white rounded-lg px-3 py-2 max-w-2xl shadow-sm">
                  <div className="text-sm text-gray-800">
                    <div className="space-y-3 text-xs leading-relaxed">
                      <div>
                        <h1 className="text-base font-bold text-gray-900 mb-2"># BTC/USD Market Analysis Report - Q1 2024</h1>
                      </div>

                      <div>
                        <p><strong>Exchange:</strong> Binance, Global Trading Exchange</p>
                        <p><strong>Date:</strong> 26 January 2024</p>
                        <p><strong>Pair:</strong> BTC/USD</p>
                        <p><strong>Analyst:</strong> AI Trading Bot (v2.0)</p>
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-gray-900 mb-1">## Market Background</h3>
                        <p>- Significant volatility observed in BTC/USD pair following ETF approval anticipation.</p>
                        <p>- Major support levels tested at $38,500 with strong institutional buy walls.</p>
                        <p>- Volume analysis indicates accumulation phase with declining sell pressure.</p>
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-gray-900 mb-1">## Technical Indicators</h3>
                        <p>1. <strong>RSI Divergence</strong> – Bullish divergence on the 4H chart indicating potential reversal.</p>
                        <p>2. <strong>MACD Crossover</strong> – Bullish cross confirmed on daily timeframe.</p>
                        <p>3. <strong>Volume Profile</strong> – High volume node at $40,200 acting as immediate resistance.</p>
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-gray-900 mb-1">## Analysis Conclusion</h3>
                        <div className="bg-gray-100 p-2 rounded italic text-xs mb-2 border-l-4 border-gray-400">
                          "Market structure shift confirmed by high-volume breakout above key resistance, signaling transition from accumulation to markup phase."
                        </div>
                        <p>1. <strong>Volume Analysis</strong></p>
                        <p>&nbsp;&nbsp;&nbsp;- Institutional buying detected across major exchanges.</p>
                        <p>&nbsp;&nbsp;&nbsp;- The analysis indicates these were <em>significant volume spikes</em> consistent with smart money entry.</p>
                        <p></p>
                        <p>2. <strong>Trend Projection</strong></p>
                        <p>&nbsp;&nbsp;&nbsp;- Price action broke above the 50-day moving average with conviction.</p>
                        <p>&nbsp;&nbsp;&nbsp;- Projected targets:</p>
                        <p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Immediate target at $44,000 (0.618 Fib).</p>
                        <p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Secondary target at $48,000 (Weekly resistance).</p>
                        <p></p>
                        <p>3. <strong>Strategy Recommendation</strong></p>
                        <p>&nbsp;&nbsp;&nbsp;- Recommended strategy: Long position with stop loss below $39,000.</p>
                        <p>&nbsp;&nbsp;&nbsp;- Risk/Reward ratio: 1:3.5.</p>
                        <p>&nbsp;&nbsp;&nbsp;- Suggest trailing stop activation after first target is reached.</p>
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-gray-900 mb-1">## Related Market Events</h3>
                        <p>- SEC Spot Bitcoin ETF Approval (Jan 10, 2024) – catalyst for institutional inflows and increased market depth.</p>
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-gray-900 mb-1">## Key Takeaways</h3>
                        <p>- <strong>Trend Reversal</strong></p>
                        <p>&nbsp;&nbsp;&nbsp;- Confirmed by multiple timeframe analysis: <em>bullish structure</em> intact.</p>
                        <p>- <strong>Risk Management</strong></p>
                        <p>&nbsp;&nbsp;&nbsp;- Position sizing should not exceed 2% of portfolio.</p>
                        <p>- <strong>Profit Targets</strong></p>
                        <p>&nbsp;&nbsp;&nbsp;- First target at $44,000, extended target at $48,000.</p>
                      </div>

                      <hr className="border-gray-300 my-3" />

                      <div>
                        <p className="text-xs italic text-gray-600">
                          <em>If you require detailed order book analysis or correlation data with other assets, please let me know.</em>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center mt-3 pt-2">
                    <span className="text-xs text-gray-500">14:27</span>
                    <div className="flex items-center gap-2">
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M9 12a1 1 0 01-1-1V9a1 1 0 011-1h1l3.5-3.5A1 1 0 0115 5.414v13.172a1 1 0 01-1.5.914L10 16H9a1 1 0 01-1-1v-2z" />
                        </svg>
                      </button>
                      <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Chat Input - Authentic Flutter Design */}
          <div className="border-t border-gray-300 bg-white">
            <div className="p-4 flex items-end gap-2">
              {/* File Attachment Button */}
              <button className="p-2 rounded-xl bg-transparent hover:bg-gray-100 transition-colors">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
              </button>

              {/* Microphone Button */}
              <button className="p-2 rounded-xl bg-transparent hover:bg-gray-100 transition-colors">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              </button>

              {/* Text Input */}
              <div className="flex-1 border border-gray-300 rounded-xl bg-gray-50">
                <textarea
                  ref={textareaRef}
                  placeholder="Ask about your case..."
                  className="w-full px-4 py-2 text-sm bg-transparent border-none outline-none text-gray-900 resize-none overflow-hidden"
                  style={{
                    minHeight: '40px',
                    maxHeight: '120px',
                    height: '40px'
                  }}
                  value={checkPastTypingText}
                  readOnly
                />
              </div>

              {/* Send Button */}
              <button className="p-2 rounded-xl bg-gray-100 transition-all duration-300">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Replay Button - Hidden on presentations page */}
        {!isOnPresentationsPage && (
          <button
            onClick={resetShowcase}
            className="absolute top-4 right-4 bg-white/90 hover:bg-white text-gray-700 px-3 py-2 rounded-lg shadow-md transition-colors flex items-center gap-2 text-sm font-medium"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Replay
          </button>
        )}
      </div>
    );
  }

  if (isRegistrationSection) {
    // Registration Process Showcase
    return (
      <div ref={containerRef} className={`relative w-full ${isOnPresentationsPage ? 'h-full' : 'h-[500px]'} bg-gradient-to-br from-indigo-500/5 to-purple-50 ${isOnPresentationsPage ? '' : 'rounded-2xl'} overflow-hidden ${isOnPresentationsPage ? '' : 'p-4'} select-none`}>
        {!showRegistrationCollapse ? (
          // Registration Form - Matching Flutter Design
          <div className={`w-full h-full bg-white ${isOnPresentationsPage ? '' : 'rounded-xl'} shadow-lg overflow-hidden flex flex-col`}>
            {/* Header */}
            <div className="bg-indigo-500 text-white px-6 py-4 flex items-center">
              <h3 className="text-xl font-semibold">Trader Registration</h3>
            </div>

            {/* Registration Form */}
            <div className="flex-1 p-6 bg-gray-50">
              <div className="max-w-md mx-auto space-y-4">
                {/* Name Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="w-5 h-5 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <input
                      type="text"
                      value={regNameTypingText}
                      readOnly
                      className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Enter your full name"
                    />
                  </div>
                </div>

                {/* Email Field */}
                {registrationStage >= 2 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="w-5 h-5 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                          <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                        </svg>
                      </div>
                      <input
                        type="email"
                        value={regEmailTypingText}
                        readOnly
                        className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        placeholder="Enter your email address"
                      />
                    </div>
                  </div>
                )}

                {/* Exchange Field */}
                {registrationStage >= 3 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Primary Exchange</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="w-5 h-5 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm0 2h12v8H4V6z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        value={regExchangeTypingText}
                        readOnly
                        className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        placeholder="Select your Primary Exchange"
                      />
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                {registrationStage >= 4 && (
                  <div className="pt-4">
                    <button className="w-full bg-indigo-500 text-white py-3 px-4 rounded-lg font-semibold hover:bg-indigo-600 transition-colors flex items-center justify-center">
                      {registrationStage >= 5 ? (
                        <>
                          <svg className="w-5 h-5 mr-2 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                          Creating Account...
                        </>
                      ) : (
                        'CREATE ACCOUNT'
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          // Encryption Visualization (exact copy from encryption section without dialogs and AI)
          <div className="w-full h-full flex items-center justify-center pt-22">
            <style jsx>{`
              @keyframes fade-in {
                from { opacity: 0; transform: translateY(-10px); }
                to { opacity: 1; transform: translateY(0); }
              }
              .animate-fade-in {
                animation: fade-in 0.3s ease-out;
              }
              @keyframes dash-flow {
                0% { stroke-dashoffset: 0; }
                100% { stroke-dashoffset: -20; }
              }
              @keyframes dash-flow-reverse {
                0% { stroke-dashoffset: 0; }
                100% { stroke-dashoffset: 20; }
              }
              .animate-dash-flow {
                animation: dash-flow 1s linear infinite;
              }
              .animate-dash-flow-reverse {
                animation: dash-flow-reverse 1s linear infinite;
              }
            `}</style>
            <div className="flex items-start justify-between w-full max-w-4xl px-8">
              {/* User Device */}
              <div className="flex flex-col items-center space-y-2 relative">
                {/* Client Dialog */}
                {registrationDialogStage >= 1 && (
                  <div className="absolute -top-20 left-1/2 transform -translate-x-1/2 bg-white border border-gray-300 rounded-lg px-4 py-2 shadow-lg animate-fade-in z-30 max-w-xs">
                    <div className="text-xs text-gray-700 font-medium break-words">
                      Sending registration info
                    </div>
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full">
                      <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-300"></div>
                    </div>
                  </div>
                )}

                <div className="relative p-4 bg-indigo-500/10 rounded-2xl">
                  <Smartphone className="w-16 h-16 text-indigo-500" />
                  {/* Checkmark appears at stage 6 */}
                  {registrationDialogStage >= 6 && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center animate-fade-in">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="text-sm font-medium text-gray-700">Your Device</div>
              </div>

              {/* Data Flow Animation with Arched Lines */}
              <div className="flex-1 flex items-center justify-center relative px-8 h-40">
                {/* Top Arch - Device to Server */}
                <div className="absolute -top-2 left-0 right-0 z-10">
                  <svg className="w-full h-16" viewBox="0 0 400 64" preserveAspectRatio="none">
                    <path
                      d="M 60 48 Q 200 8 340 48"
                      stroke="#6366f1"
                      strokeWidth="3"
                      fill="none"
                      strokeDasharray="12 8"
                      className="animate-dash-flow"
                    />
                  </svg>

                  {/* Dialog over data line */}
                  {registrationDialogStage >= 2 && (
                    <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full bg-white border border-gray-300 rounded-lg px-3 py-2 shadow-lg z-30 max-w-sm animate-fade-in">
                      <div className="text-xs text-gray-700 font-medium break-words text-center">
                        Transferring registration info
                      </div>
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2">
                        <div className="w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-gray-300"></div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Arch - Server to Device */}
                <div className="absolute top-16 left-0 right-0 z-10">
                  <svg className="w-full h-16" viewBox="0 0 400 64" preserveAspectRatio="none">
                    <path
                      d="M 340 16 Q 200 56 60 16"
                      stroke="#059669"
                      strokeWidth="3"
                      fill="none"
                      strokeDasharray="12 8"
                      className="animate-dash-flow"
                    />
                  </svg>

                  {/* Dialog under green line */}
                  {registrationDialogStage >= 5 && (
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full bg-white border border-gray-300 rounded-lg px-3 py-2 shadow-lg z-30 max-w-sm animate-fade-in">
                      <div className="text-xs text-gray-700 font-medium break-words text-center">
                        Transferring success message
                      </div>
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2">
                        <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-300"></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Server */}
              <div className="flex flex-col items-center space-y-2 relative">
                {/* Server Dialog */}
                {registrationDialogStage >= 3 && (
                  <div className="absolute -top-20 left-1/2 transform -translate-x-1/2 bg-white border border-gray-300 rounded-lg px-4 py-2 shadow-lg animate-fade-in z-30 max-w-xs">
                    <div className="text-xs text-gray-700 font-medium break-words text-center">
                      {registrationDialogStage >= 4 ? 'Trader verified' : 'Verifying trader info'}
                    </div>
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full">
                      <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-300"></div>
                    </div>
                  </div>
                )}

                <div className="relative p-4 bg-gray-100 rounded-2xl">
                  <Server className="w-16 h-16 text-gray-600" />
                </div>
                <div className="text-sm font-medium text-gray-700">Secure Server</div>
              </div>
            </div>
          </div>
        )}

        {/* Replay Button - Hidden on presentations page */}
        {!isOnPresentationsPage && (
          <button
            onClick={resetShowcase}
            className="absolute top-4 right-4 bg-white/90 hover:bg-white text-gray-700 px-3 py-2 rounded-lg shadow-md transition-colors flex items-center gap-2 text-sm font-medium"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Replay
          </button>
        )}
      </div>
    );
  }

  if (isTokenProgressionSection) {
    // Token Progression System Showcase - Copy of Hero Section Chat + Token Progress Screen
    return (
      <div ref={containerRef} className={`relative w-full ${isOnPresentationsPage ? 'h-full' : 'h-[500px]'} bg-gradient-to-br from-indigo-500/5 to-purple-50 ${isOnPresentationsPage ? '' : 'rounded-2xl'} overflow-hidden ${isOnPresentationsPage ? '' : 'p-4'} select-none`}>
        {!showTokenProgressScreen ? (
          // Chat Screen - Exact copy of Hero Section
          <div className={`w-full h-full bg-white ${isOnPresentationsPage ? '' : 'rounded-xl'} shadow-lg overflow-hidden flex flex-col`}>
            {/* Header - Exact copy from Hero Section */}
            <div className="bg-black text-white px-4 py-3 flex items-center shadow-lg">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-white">AllTradeBot</h3>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                </button>
                <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Chat Messages - Exact copy from Hero Section */}
            <div
              ref={registrationContainerRef}
              className={`flex-1 p-3 space-y-3 overflow-y-auto bg-gray-50 ${isOnPresentationsPage ? 'scroll-smooth [&::-webkit-scrollbar]:hidden' : ''}`}
              style={isOnPresentationsPage ? {
                scrollBehavior: 'smooth',
                scrollPaddingTop: '20px',
                scrollPaddingBottom: '20px',
                scrollbarWidth: 'none', // Firefox
                msOverflowStyle: 'none' // IE/Edge
              } : {}}
            >
              {/* User Message - Show after typing completes */}
              {showTokenUserMessage && (
                <div className="flex justify-end">
                  <div className="bg-indigo-500 text-white rounded-lg px-3 py-2 max-w-sm text-sm">
                    Analyze the market implications of the recent SEC ETF approval in relation to institutional capital flows
                  </div>
                </div>
              )}

              {/* AI Response */}
              {showTokenResponse && (
                <div className="flex justify-start">
                  <div className="bg-white rounded-lg px-3 py-2 max-w-sm shadow-sm">
                    <p className="text-sm text-gray-800">
                      I'll analyze the SEC spot ETF approval and its impact on institutional capital inflows. This involves examining volume data, custodial holdings, and the shift in market structure for major crypto assets.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input - Exact copy from Hero Section */}
            <div className="border-t border-gray-300 bg-white">
              <div className="p-4 flex items-end gap-2">
                {/* File Attachment Button */}
                <button className="p-2 rounded-xl bg-transparent hover:bg-gray-100 transition-colors">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                  </svg>
                </button>

                {/* Microphone Button */}
                <button className="p-2 rounded-xl bg-transparent hover:bg-gray-100 transition-colors">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                </button>

                {/* Text Input */}
                <div className="flex-1 border border-gray-300 rounded-xl bg-gray-50">
                  <textarea
                    ref={textareaRef}
                    placeholder="Ask about your strategy..."
                    className="w-full px-4 py-2 text-sm bg-transparent border-none outline-none text-gray-900 resize-none overflow-hidden"
                    style={{
                      minHeight: '40px',
                      maxHeight: '120px',
                      height: '40px'
                    }}
                    value={tokenTypingText}
                    readOnly
                  />
                </div>

                {/* Send Button */}
                <button className="p-2 rounded-xl bg-gray-100 transition-all duration-300">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        ) : (
          // Token Progress Screen - Based on Flutter design
          <div className={`w-full h-full bg-white ${isOnPresentationsPage ? '' : 'rounded-xl'} shadow-lg overflow-hidden flex flex-col`}>
            {/* Header */}
            <div className="bg-indigo-500 text-white px-6 py-4 flex items-center">
              <h3 className="text-xl font-semibold">Token Usage & Tier Progress</h3>
            </div>

            {/* Content */}
            <div
              ref={tokenContainerRef}
              className={`flex-1 p-6 bg-gray-50 overflow-y-auto ${isOnPresentationsPage ? 'scroll-smooth [&::-webkit-scrollbar]:hidden' : ''}`}
              style={isOnPresentationsPage ? {
                // Remove maxHeight constraint in presentation mode for full content display
                scrollBehavior: 'smooth',
                scrollPaddingTop: '20px',
                scrollPaddingBottom: '20px',
                scrollbarWidth: 'none', // Firefox
                msOverflowStyle: 'none' // IE/Edge
              } : { maxHeight: 'calc(500px - 80px)' }}
            >
              <div className="max-w-2xl mx-auto space-y-6">
                {/* Current Usage Overview Card */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex items-center mb-6">
                    <div className="w-12 h-12 bg-indigo-500/10 rounded-xl flex items-center justify-center mr-4">
                      <svg className="w-6 h-6 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg font-semibold text-gray-900">Total Tokens Used</h4>
                      <p className="text-3xl font-bold text-indigo-500 mt-1">
                        {currentTokenCount.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Current Tier Badge */}
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center">
                    <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                      <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-green-800">Current Tier</p>
                      <p className="text-lg font-bold text-green-600">Tier {currentTier}</p>
                    </div>
                  </div>
                </div>

                {/* Token Breakdown Card - Matching Flutter Design */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Token Breakdown</h4>
                  <div className="space-y-4">
                    {/* Input Tokens */}
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-indigo-500/10 rounded-lg flex items-center justify-center mr-3">
                        <svg className="w-4 h-4 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-700">Input Tokens</p>
                      </div>
                      <p className="text-sm font-bold text-indigo-500">
                        {currentInputTokens.toLocaleString()}
                      </p>
                    </div>

                    {/* Output Tokens */}
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                        <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M3 3a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293 9.293a1 1 0 001.414 1.414L9 12.414V20a1 1 0 102 0v-7.586l1.293 1.293a1 1 0 001.414-1.414l-3-3a1 1 0 00-1.414 0l-3 3z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-700">Output Tokens</p>
                      </div>
                      <p className="text-sm font-bold text-green-600">
                        {currentOutputTokens.toLocaleString()}
                      </p>
                    </div>

                    {/* Cached Tokens */}
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center mr-3">
                        <svg className="w-4 h-4 text-orange-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-700">Cached Tokens</p>
                      </div>
                      <p className="text-sm font-bold text-orange-600">
                        {currentCachedTokens.toLocaleString()}
                      </p>
                    </div>

                    <div className="border-t pt-4">
                      {/* Total Tokens */}
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-indigo-500/10 rounded-lg flex items-center justify-center mr-3">
                          <svg className="w-4 h-4 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <p className="text-base font-semibold text-gray-900">Total Tokens</p>
                        </div>
                        <p className="text-base font-bold text-indigo-500">
                          {currentTokenCount.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tier Information Card */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-xl font-bold text-indigo-500">Tier {currentTier}</h4>
                    <div className="bg-indigo-500/10 px-3 py-1 rounded-full">
                      <span className="text-sm font-semibold text-indigo-500">
                        £{currentPricePerMillion.toFixed(2)} per 1M tokens
                      </span>
                    </div>
                  </div>

                  <p className="text-gray-600 mb-4">
                    {currentTier === 1 && "0M - 10M tokens"}
                    {currentTier === 2 && "10M - 30M tokens"}
                    {currentTier === 3 && "30M - 90M tokens"}
                  </p>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                      <span>Progress to Next Tier</span>
                      <span>{currentProgress.toFixed(1)}% complete</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-indigo-500 h-3 rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${Math.min(currentProgress, 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Tier Upgrade Notification */}
                  {showTierUpgrade && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4 animate-pulse">
                      <div className="flex items-center">
                        <svg className="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <p className="text-green-800 font-medium">{tierUpgradeMessage}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Current Pricing Card - Matching Flutter Design */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Current Pricing (per 1M tokens)</h4>
                  <div className="space-y-3">
                    {/* Input Token Pricing */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">Input Tokens</span>
                      <span className="text-sm font-bold text-indigo-500">£{currentInputPrice.toFixed(2)}</span>
                    </div>

                    {/* Output Token Pricing */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">Output Tokens</span>
                      <span className="text-sm font-bold text-indigo-500">£{currentOutputPrice.toFixed(2)}</span>
                    </div>

                    {/* Cached Token Pricing */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">Cached Tokens</span>
                      <span className="text-sm font-bold text-indigo-500">£{currentCachedPrice.toFixed(2)}</span>
                    </div>

                    {/* Markup Info */}
                    <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-lg p-3 mt-4">
                      <div className="flex items-center">
                        <svg className="w-4 h-4 text-indigo-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                        <span className="text-xs text-[#b300cc] font-medium">
                          Prices include {currentMarkup}% markup for Tier {currentTier}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pricing Tiers Comparison */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">All Pricing Tiers</h4>
                  <div className="space-y-3">
                    {[
                      { tier: 1, range: "0M - 10M", inputPrice: 16.00, outputPrice: 64.00, cachedPrice: 4.00, markup: 700, current: currentTier === 1 },
                      { tier: 2, range: "10M - 30M", inputPrice: 14.00, outputPrice: 56.00, cachedPrice: 3.50, markup: 600, current: currentTier === 2 },
                      { tier: 3, range: "30M - 90M", inputPrice: 12.00, outputPrice: 48.00, cachedPrice: 3.00, markup: 500, current: currentTier === 3 },
                      { tier: 4, range: "90M - 250M", inputPrice: 10.00, outputPrice: 40.00, cachedPrice: 2.50, markup: 400, current: currentTier === 4 },
                      { tier: 5, range: "250M+", inputPrice: 8.00, outputPrice: 32.00, cachedPrice: 2.00, markup: 300, current: currentTier === 5 },
                    ].map((tier) => (
                      <div
                        key={tier.tier}
                        className={`p-4 rounded-lg border ${
                          tier.current ? 'bg-indigo-500/5 border-indigo-500/20' : 'bg-gray-50 border-gray-200'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center">
                            <span className={`font-semibold ${tier.current ? 'text-indigo-500' : 'text-gray-700'}`}>
                              Tier {tier.tier}
                            </span>
                            <span className="text-gray-500 ml-2 text-sm">{tier.range} tokens</span>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            tier.current ? 'bg-indigo-500/10 text-indigo-500' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {tier.markup}% markup
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div className="text-center">
                            <p className="text-gray-500">Input</p>
                            <p className={`font-bold ${tier.current ? 'text-indigo-500' : 'text-gray-700'}`}>
                              £{tier.inputPrice.toFixed(2)}
                            </p>
                          </div>
                          <div className="text-center">
                            <p className="text-gray-500">Output</p>
                            <p className={`font-bold ${tier.current ? 'text-indigo-500' : 'text-gray-700'}`}>
                              £{tier.outputPrice.toFixed(2)}
                            </p>
                          </div>
                          <div className="text-center">
                            <p className="text-gray-500">Cached</p>
                            <p className={`font-bold ${tier.current ? 'text-indigo-500' : 'text-gray-700'}`}>
                              £{tier.cachedPrice.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Replay Button - Hidden on presentations page */}
        {!isOnPresentationsPage && (
          <button
            onClick={resetShowcase}
            className="absolute top-4 right-4 bg-white/90 hover:bg-white text-gray-700 px-3 py-2 rounded-lg shadow-md transition-colors flex items-center gap-2 text-sm font-medium"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Replay
          </button>
        )}
      </div>
    );
  }

  if (isTradingSimulationSection) {
    // Trading Simulation Showcase
    return (
      <div ref={containerRef} className={`relative w-full ${isOnPresentationsPage ? 'h-full' : 'h-[500px]'} ${isOnPresentationsPage ? '' : 'rounded-2xl'} overflow-hidden select-none`}>
        <TradingSimulationShowcase />
      </div>
    );
  }

  // If no section matches, return null
  return null;
}

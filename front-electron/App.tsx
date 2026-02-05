/**
 * Simple Chatbox App with Grok Integration
 * Electron/React Web Version
 * @format
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import * as FeatherIcons from 'react-feather';
import { MicrophoneButton, ToolCallComponent, TradeCallComponent, TradeSelectionComponent, OCOCallComponent, GroupedToolCallsComponent, LoadingSkeleton, ServerStatusBanner, AIThinkingIndicator, ThinkingComponent } from './components';
import { AuthScreen } from './components/AuthScreen';
import { BrokerageConnectionScreen } from './screens/BrokerageConnectionScreen';
import { MyTradesScreen } from './screens/MyTradesScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { StatisticsScreen } from './screens/StatisticsScreen';
import { RiskSentinelScreen, RiskSentinelFilterConfig } from './screens/RiskSentinelScreen';
import { SentimentDetailedScreen } from './screens/SentimentDetailedScreen';
import { EconomicCalendarScreen } from './screens/EconomicCalendarScreen';
import { useAudioRecording } from './hooks';
import type { Message as MessageType, ApiMessage, Conversation, ContentBlock, ToolCallBlock, ThinkingBlock } from './types';
import { buildUrl, API_ENDPOINTS, initializeApiConfig } from './config/api';
import { streamingService, StreamChunk } from './services/streamingService';
import { authService, supabase } from './services/authService';
import { userProfileService } from './services/userProfileService';
import { conversationCacheService } from './services/conversationCacheService';
import { startServerStatusChecks, stopServerStatusChecks, getCurrentServerStatus } from './services/serverStatusService';
import type { Session } from '@supabase/supabase-js';
import type { UserProfile } from './types';
import { captureException, addBreadcrumb, setUser } from './utils/sentry';
import { tradesDataService } from './services/tradesDataService';
import { statisticsDataService } from './services/statisticsDataService';
import { getAgentsTeamMode, setAgentsTeamMode } from './services/agentsTeamModeService';
import { getSentimentMode, setSentimentMode } from './services/sentimentModeService';
import { GuestTutorialOverlay } from './components/GuestTutorialOverlay';
import { guestTutorialService } from './services/guestTutorialService';
import { GUEST_MOCK_CONVERSATIONS } from './data/guestMockConversations';
import { GuestDemoOverlay } from './components/GuestDemoOverlay';
import {
  guestDemoService,
  DemoState,
  DEMO_ANALYSIS_REQUEST,
  DEMO_NARRATOR_MESSAGES,
  PRIMARY_DEMO_TRADE,
  ADDITIONAL_DEMO_TRADES,
  DEMO_USER_MESSAGE,
  DEMO_AI_INITIAL_RESPONSE,
  DEMO_ANALYSIS_COMPLETE_RESPONSE,
  DEMO_TRADES_EXECUTED_RESPONSE,
  DEMO_COMPLETION_MESSAGE,
} from './services/guestDemoService';
import './App.css';

// Use Message type alias to avoid conflicts
type Message = MessageType;

function App() {
  const isDarkMode = true; // Always dark mode

  // Authentication state
  const [session, setSession] = useState<Session | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  // Profile completion state for Google OAuth users
  const [isProfileComplete, setIsProfileComplete] = useState(true);
  const [missingProfileFields, setMissingProfileFields] = useState<string[]>([]);
  // Guest mode state - allows exploring app with demo data
  const [isGuestMode, setIsGuestMode] = useState(false);
  const [guestSessionToken, setGuestSessionToken] = useState<string | null>(null);
  // Guest demo state - interactive trading demo flow
  const [isDemoActive, setIsDemoActive] = useState(false);
  const [demoState, setDemoState] = useState<DemoState>('idle');
  const [demoTradeStatuses, setDemoTradeStatuses] = useState<Record<string, 'pending' | 'approved' | 'executing' | 'completed'>>({});

  // Chat state
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingConversation, setIsLoadingConversation] = useState(false); // Loading state for conversation switching
  const [isLoadingMoreMessages, setIsLoadingMoreMessages] = useState(false); // Loading state for "load more" button
  const [conversationHistory, setConversationHistory] = useState<ApiMessage[]>([]);
  const [isApiConfigReady, setIsApiConfigReady] = useState(false); // Track if API config has been initialized

  // Pagination state - true backend pagination, fetching only needed messages
  const MESSAGES_PER_PAGE = 7; // Number of messages to fetch from database at a time
  const [totalMessageCount, setTotalMessageCount] = useState(0); // Total messages in conversation (from backend)
  const [currentOffset, setCurrentOffset] = useState(0); // Current offset for pagination

  // Helper to transform content blocks from database format to UI format
  // - Maps 'thinking' field to 'content' for thinking blocks
  // - Sets isComplete=true for all blocks (since they're loaded from DB, they're complete)
  const transformContentBlocks = (blocks: any[] | undefined): any[] | undefined => {
    if (!blocks) return undefined;
    return blocks.map(block => {
      if (block.type === 'thinking') {
        return {
          ...block,
          content: block.thinking || block.content || '',
          isComplete: true,
        };
      }
      return block;
    });
  };

  // Generate unique initial conversation ID
  const initialConvId = `conv_${Date.now()}`;
  const [currentConversationId, setCurrentConversationId] = useState<string>(initialConvId);
  // Ref to track the current conversation ID for race condition prevention in async operations
  // This is needed because closures capture state values at function creation time
  const currentConversationIdRef = useRef<string>(initialConvId);
  const [conversations, setConversations] = useState<Conversation[]>([
    { id: initialConvId, title: 'New Conversation', lastMessage: '', timestamp: new Date() }
  ]);
  const [showBrokerageConnection, setShowBrokerageConnection] = useState(false);
  const [showMyTrades, setShowMyTrades] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showStatistics, setShowStatistics] = useState(false);
  const [showRiskSentinel, setShowRiskSentinel] = useState(false);
  const [riskSentinelFilters, setRiskSentinelFilters] = useState<RiskSentinelFilterConfig | undefined>(undefined);
  const [showSentimentDetailed, setShowSentimentDetailed] = useState(false);
  const [showEconomicCalendar, setShowEconomicCalendar] = useState(false);
  const [showAiNewsDropdown, setShowAiNewsDropdown] = useState(false);
  const [aiNewsDropdownClosing, setAiNewsDropdownClosing] = useState(false);
  const [conversationFilter, setConversationFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [conversationSearchQuery, setConversationSearchQuery] = useState('');
  // AI Agents Team mode state - when disabled, AI responds faster without research team access
  const [aiAgentsTeamEnabled, setAiAgentsTeamEnabled] = useState(true);
  const [isAiAgentsTeamLoading, setIsAiAgentsTeamLoading] = useState(false);
  const [showAiAgentsTeamTooltip, setShowAiAgentsTeamTooltip] = useState(false);
  // Sentiment mode state - when disabled, AI agents skip sentiment analysis for faster execution
  const [sentimentModeEnabled, setSentimentModeEnabled] = useState(true);
  const [isSentimentModeLoading, setIsSentimentModeLoading] = useState(false);
  const [showSentimentTooltip, setShowSentimentTooltip] = useState(false);

  // Asset class filter state - controls which tools are available to the AI
  const [showOptionsModal, setShowOptionsModal] = useState(false);
  const [isFirstTimeSetup, setIsFirstTimeSetup] = useState(false);
  const [showAssetClassInfo, setShowAssetClassInfo] = useState(false);
  const [enabledAssetClasses, setEnabledAssetClasses] = useState<string[]>([]);
  const MAX_ASSET_CLASSES = 2;

  // Check if this is the first time user is opening the app
  useEffect(() => {
    const hasCompletedSetup = localStorage.getItem('assetClassSetupComplete');
    if (!hasCompletedSetup) {
      setIsFirstTimeSetup(true);
      setShowOptionsModal(true);
    } else {
      // Load saved asset classes
      const saved = localStorage.getItem('enabledAssetClasses');
      if (saved) {
        setEnabledAssetClasses(JSON.parse(saved));
      }
    }
  }, []);

  // Save asset classes when they change
  useEffect(() => {
    if (enabledAssetClasses.length > 0) {
      localStorage.setItem('enabledAssetClasses', JSON.stringify(enabledAssetClasses));
    }
  }, [enabledAssetClasses]);

  const handleAssetClassSetupComplete = () => {
    localStorage.setItem('assetClassSetupComplete', 'true');
    setIsFirstTimeSetup(false);
    setShowOptionsModal(false);
  };
  const allAssetClasses = [
    { id: 'Stocks', label: 'Stocks', description: 'Individual company stocks' },
    { id: 'Options', label: 'Options', description: 'Stock options contracts' },
    { id: 'ETFs', label: 'ETFs', description: 'Exchange Traded Funds' },
    { id: 'Futures', label: 'Futures', description: 'Commodity and index futures' },
    { id: 'Commodities', label: 'Commodities', description: 'Oil, Gold, Silver, etc.' },
    { id: 'CFDs', label: 'CFDs', description: 'Contract for Differences' },
    { id: 'Crypto', label: 'Crypto', description: 'Cryptocurrency spot trading' },
    { id: 'CryptoFutures', label: 'Crypto Futures', description: 'Crypto perpetual contracts' },
    { id: 'Bonds', label: 'Bonds', description: 'Treasury and corporate bonds' },
    { id: 'Forex', label: 'Forex', description: 'Currency pairs' },
  ];
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // Scroll management state
  // Tracks whether user has manually scrolled up (disables auto-scroll)
  const isUserScrolledUpRef = useRef(false);
  // Tracks the scroll position for detecting user scroll direction
  const lastScrollOffsetRef = useRef(0);
  // Content height for calculating if near bottom
  const contentHeightRef = useRef(0);
  // Visible height for calculating if near bottom
  const visibleHeightRef = useRef(0);
  // Threshold in pixels - if within this distance from bottom, consider "at bottom"
  const SCROLL_THRESHOLD = 100;
  // Flag to track when we're about to send a message (force scroll)
  const shouldForceScrollRef = useRef(false);
  // Flag to track when loading more messages (maintain position)
  const isLoadingMoreRef = useRef(false);
  // Store scroll position before loading more messages
  const scrollPositionBeforeLoadRef = useRef(0);
  const contentHeightBeforeLoadRef = useRef(0);

  // Audio recording hook
  const { isRecording, isTranscribing, toggleRecording } = useAudioRecording();

  // Initialize API config and check authentication status on mount
  useEffect(() => {
    const initializeApp = async () => {
      // Start server status check FIRST and wait for it to complete
      // This ensures we know the server status before making any backend calls
      await startServerStatusChecks(30000);

      // Initialize API config
      await initializeApiConfig();

      // Mark API config as ready - this allows other parts of the app to make API calls
      setIsApiConfigReady(true);

      // Then check auth status (will skip backend calls if server is unavailable)
      await checkAuthStatus();
    };

    initializeApp();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      // Note: Don't load conversations here - wait for isApiConfigReady
      // The useEffect below handles loading conversations when both session and API config are ready
    });

    return () => {
      subscription.unsubscribe();
      stopServerStatusChecks();
    };
  }, []);

  // Load conversations when authenticated AND API config is ready
  // Also start background loading of trades data for instant My Trades screen
  useEffect(() => {
    if (session && isApiConfigReady) {
      loadConversations();
      requestInitialPermissions();
      // Start background loading of trades data for instant My Trades screen
      tradesDataService.startBackgroundLoading();
      // Start background loading of statistics data for instant Statistics screen
      statisticsDataService.startBackgroundLoading();
      // Load AI Agents Team mode setting from backend
      loadAgentsTeamMode();
      // Load sentiment mode setting from backend
      loadSentimentMode();
    }
  }, [session, isApiConfigReady]);

  // Load AI Agents Team mode setting from backend
  const loadAgentsTeamMode = async () => {
    const result = await getAgentsTeamMode();
    if (result.success && result.agentsTeamModeEnabled !== undefined) {
      setAiAgentsTeamEnabled(result.agentsTeamModeEnabled);
    }
  };

  // Handle AI Agents Team mode toggle
  const handleAgentsTeamModeToggle = async () => {
    setIsAiAgentsTeamLoading(true);
    const newValue = !aiAgentsTeamEnabled;
    const result = await setAgentsTeamMode(newValue);
    if (result.success && result.agentsTeamModeEnabled !== undefined) {
      setAiAgentsTeamEnabled(result.agentsTeamModeEnabled);
    }
    setIsAiAgentsTeamLoading(false);
  };

  // Load sentiment mode setting from backend
  const loadSentimentMode = async () => {
    const result = await getSentimentMode();
    if (result.success && result.sentimentModeEnabled !== undefined) {
      setSentimentModeEnabled(result.sentimentModeEnabled);
    }
  };

  // Handle sentiment mode toggle
  const handleSentimentModeToggle = async () => {
    setIsSentimentModeLoading(true);
    const newValue = !sentimentModeEnabled;
    const result = await setSentimentMode(newValue);
    if (result.success && result.sentimentModeEnabled !== undefined) {
      setSentimentModeEnabled(result.sentimentModeEnabled);
    }
    setIsSentimentModeLoading(false);
  };

  // Track window/tab visibility changes to update user session
  // When window becomes visible again, make an API call to update last_activity_at in user_sessions
  useEffect(() => {
    const handleVisibilityChange = () => {
      // Window/tab became visible - only load if API config is ready
      if (document.visibilityState === 'visible' && session && isApiConfigReady) {
        // Trigger loadConversations to make an authenticated API call
        // The auth middleware will update user_sessions.last_activity_at
        loadConversations();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [session]);

  const checkAuthStatus = async () => {
    try {
      // Get Supabase session first (this works without backend server)
      const { session: currentSession } = await authService.getSession();
      setSession(currentSession);

      // Check if server is available before making backend API calls
      const serverStatus = getCurrentServerStatus();
      if (!serverStatus.isAvailable) {
        console.log('[App] Server unavailable, skipping backend profile calls');
        // Server is down - skip backend calls, just use Supabase session
        // The app will retry profile loading when server becomes available
        return;
      }

      // Load user profile (requires backend server)
      if (currentSession) {
        // Clear any existing guest session when a real user is authenticated
        // This prevents the streamingService from routing to guest endpoints
        if (authService.isGuestMode()) {
          console.log('[App] Clearing stale guest session - user is authenticated');
          authService.signOutGuest();
          setIsGuestMode(false);
          setGuestSessionToken(null);
          tradesDataService.setGuestMode(false);
        }
        // Check if user signed in with Google (OAuth provider)
        const provider = currentSession.user.app_metadata?.provider;
        if (provider === 'google') {
          // For Google users, ensure profile exists (create if needed)
          const googleData = currentSession.user.user_metadata;
          console.log('Setting up Google profile with data:', {
            full_name: googleData?.full_name || googleData?.name,
            avatar_url: googleData?.avatar_url || googleData?.picture,
          });
          const setupResult = await authService.setupGoogleProfile(
            googleData?.full_name || googleData?.name,
            googleData?.avatar_url || googleData?.picture
          );
          console.log('Google profile setup result:', setupResult);

          // Use the profile status from setupGoogleProfile
          if (setupResult.success) {
            setIsProfileComplete(setupResult.isComplete);
            setMissingProfileFields(setupResult.missingFields);
          }
        }

        const profile = await userProfileService.getCurrentUserProfile();
        setUserProfile(profile);

        // Check profile completion status (for non-Google users or as fallback)
        if (provider !== 'google') {
          const profileStatus = await authService.getProfileStatus();
          if (profileStatus.success) {
            setIsProfileComplete(profileStatus.isComplete);
            setMissingProfileFields(profileStatus.missingFields);
          }
        }

        // Set user context in Sentry
        if (profile) {
          setUser(
            currentSession.user.id,
            currentSession.user.email,
            `${profile.first_name} ${profile.last_name}`
          );
          addBreadcrumb('User profile loaded', 'user', {
            userId: currentSession.user.id,
            email: currentSession.user.email,
          });
        }
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      captureException(
        error instanceof Error ? error : new Error('Failed to check auth status'),
        { context: 'checkAuthStatus' }
      );
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleAuthSuccess = () => {
    checkAuthStatus();
  };

  // Guest mode success handler
  // Sets up guest mode with demo data and starts tutorial
  const handleGuestSuccess = (sessionToken: string) => {
    console.log('[App] Guest mode activated with token:', sessionToken.substring(0, 8) + '...');
    setIsGuestMode(true);
    setGuestSessionToken(sessionToken);
    // Enable guest mode in tradesDataService to load demo data
    tradesDataService.setGuestMode(true, sessionToken);
    // Start loading demo data
    tradesDataService.startBackgroundLoading();
    // Start the guest tutorial after a short delay to allow UI to render
    setTimeout(() => {
      guestTutorialService.start('chat');
    }, 500);
  };

  // Sign out handler
  // Clears all state, cache, and resets to initial conversation
  const handleSignOut = async () => {
    // Stop tutorial if active
    guestTutorialService.stop();

    // If in guest mode, just clear guest state
    if (isGuestMode) {
      authService.signOutGuest();
      setIsGuestMode(false);
      setGuestSessionToken(null);
      tradesDataService.setGuestMode(false);
      return;
    }

    await authService.signOut();
    // Clear all cached data on logout
    await conversationCacheService.clear();
    // Clear trades data cache (positions, orders, OCO trades, realtime subscriptions)
    await tradesDataService.clearCache();
    setSession(null);
    setMessages([]);
    setConversationHistory([]);
    setConversations([{ id: initialConvId, title: 'New Conversation', lastMessage: '', timestamp: new Date() }]);
    // Update both state and ref for consistency
    setCurrentConversationId(initialConvId);
    currentConversationIdRef.current = initialConvId;
  };

  // Start the interactive trading demo flow
  // Track the demo analysis message ID for updating narrator messages
  const demoAnalysisMsgIdRef = useRef<string | null>(null);

  const startGuestDemo = useCallback(() => {
    console.log('[App] Starting guest demo flow');
    setIsDemoActive(true);
    guestDemoService.start();

    // Initialize demo trade statuses
    setDemoTradeStatuses({
      [DEMO_ANALYSIS_REQUEST.id]: 'pending',
      [PRIMARY_DEMO_TRADE.id]: 'pending',
      ...Object.fromEntries(ADDITIONAL_DEMO_TRADES.map(t => [t.id, 'pending' as const])),
    });

    // Step 1: Add user message and wait for "Next"
    const userMessage: Message = {
      id: `demo_user_${Date.now()}`,
      text: DEMO_USER_MESSAGE,
      sender: 'user',
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);
    setDemoState('typing_user_message');

    // Wait for user to click "Next" before showing AI response
    setTimeout(() => {
      guestDemoService.waitForNext(() => {
        // Step 2: Show AI response and wait for "Next"
        setDemoState('showing_ai_response');
        guestDemoService.advanceState('showing_ai_response');

        const aiMessage: Message = {
          id: `demo_ai_${Date.now()}`,
          text: '',
          sender: 'bot',
          timestamp: new Date(),
          contentBlocks: [{ type: 'text', content: DEMO_AI_INITIAL_RESPONSE }],
        };
        setMessages(prev => [...prev, aiMessage]);

        setTimeout(() => {
          guestDemoService.waitForNext(() => {
            // Step 3: Show analysis card and wait for "Next"
            setDemoState('showing_analysis_card');
            guestDemoService.advanceState('showing_analysis_card');

            const analysisMsgId = `demo_analysis_msg_${Date.now()}`;
            demoAnalysisMsgIdRef.current = analysisMsgId;
            const analysisMessage: Message = {
              id: analysisMsgId,
              text: '',
              sender: 'bot',
              timestamp: new Date(),
              contentBlocks: [{
                type: 'tool_call',
                id: DEMO_ANALYSIS_REQUEST.id,
                name: DEMO_ANALYSIS_REQUEST.name,
                arguments: JSON.stringify({ investment_request: DEMO_ANALYSIS_REQUEST.investment_request }),
                isStreaming: false,
                requiresApproval: true,
                approvalStatus: 'pending',
                narratorMessages: [],
              } as ToolCallBlock],
            };
            setMessages(prev => [...prev, analysisMessage]);

            setTimeout(() => {
              guestDemoService.waitForNext(() => {
                // After Next, auto-approve the analysis and run it
                setDemoState('waiting_for_analysis_accept');
                guestDemoService.advanceState('waiting_for_analysis_accept');
                // Trigger the analysis approval automatically
                setTimeout(() => {
                  handleDemoAnalysisApproval(DEMO_ANALYSIS_REQUEST.id);
                }, 300);
              });
            }, 300);
          });
        }, 300);
      });
    }, 300);
  }, []);

  // Handle demo analysis approval (when user clicks Accept on investment analysis)
  const handleDemoAnalysisApproval = useCallback((toolId: string) => {
    console.log('[App] Demo analysis approved:', toolId);
    setDemoTradeStatuses(prev => ({ ...prev, [toolId]: 'executing' }));

    // Update approval status
    setMessages(prev => prev.map(msg => {
      if (msg.contentBlocks) {
        return {
          ...msg,
          contentBlocks: msg.contentBlocks.map(block => {
            if (block.type === 'tool_call' && block.id === toolId) {
              return { ...block, approvalStatus: 'approved' as const };
            }
            return block;
          }),
        };
      }
      return msg;
    }));

    setDemoState('running_analysis');
    guestDemoService.advanceState('running_analysis');

    // Simulate narrator messages one by one
    let narratorIndex = 0;
    const addNextNarratorMessage = () => {
      if (narratorIndex >= DEMO_NARRATOR_MESSAGES.length) {
        // Analysis complete - show results
        setTimeout(() => showAnalysisComplete(toolId), 1000);
        return;
      }
      const narratorMsg = DEMO_NARRATOR_MESSAGES[narratorIndex];
      narratorIndex++;

      // Add narrator message to the analysis tool call (prepend so newest is first)
      setMessages(prev => prev.map(msg => {
        if (msg.id === demoAnalysisMsgIdRef.current && msg.contentBlocks) {
          return {
            ...msg,
            contentBlocks: msg.contentBlocks.map(block => {
              if (block.type === 'tool_call' && block.id === toolId) {
                return {
                  ...block,
                  narratorMessages: [narratorMsg, ...(block.narratorMessages || [])],
                };
              }
              return block;
            }),
          };
        }
        return msg;
      }));

      // Add next message after delay
      setTimeout(addNextNarratorMessage, 1200);
    };

    // Start narrator messages after short delay
    setTimeout(addNextNarratorMessage, 800);
  }, []);

  // Show analysis complete and trade recommendations
  const showAnalysisComplete = useCallback((analysisId: string) => {
    setDemoState('analysis_complete');
    setDemoTradeStatuses(prev => ({ ...prev, [analysisId]: 'completed' }));

    // Mark analysis as complete
    setMessages(prev => prev.map(msg => {
      if (msg.contentBlocks) {
        return {
          ...msg,
          contentBlocks: msg.contentBlocks.map(block => {
            if (block.type === 'tool_call' && block.id === analysisId) {
              return { ...block, isStreaming: false, result: JSON.stringify({ success: true }) };
            }
            return block;
          }),
        };
      }
      return msg;
    }));

    // Show AI message about analysis results
    setTimeout(() => {
      const resultsMessage: Message = {
        id: `demo_results_${Date.now()}`,
        text: '',
        sender: 'bot',
        timestamp: new Date(),
        contentBlocks: [{ type: 'text', content: DEMO_ANALYSIS_COMPLETE_RESPONSE }],
      };
      setMessages(prev => [...prev, resultsMessage]);

      // Show all trade recommendations
      setTimeout(() => showTradeRecommendations(), 1500);
    }, 500);
  }, []);

  // Show all trade recommendations after analysis - wait for "Next" then auto-accept
  const showTradeRecommendations = useCallback(() => {
    setDemoState('showing_trade_recommendations');
    guestDemoService.advanceState('showing_trade_recommendations');
    const allTrades = [PRIMARY_DEMO_TRADE, ...ADDITIONAL_DEMO_TRADES];

    const tradesMessage: Message = {
      id: `demo_trades_${Date.now()}`,
      text: '',
      sender: 'bot',
      timestamp: new Date(),
      contentBlocks: allTrades.map(trade => ({
        type: 'tool_call' as const,
        id: trade.id,
        name: 'execute_trade',
        arguments: JSON.stringify({
          symbol: trade.symbol,
          action: trade.action,
          quantity: trade.quantity,
          orderType: trade.orderType,
          limitPrice: trade.limitPrice,
          stopPrice: trade.stopPrice,
          stopLoss: trade.stopLoss,
          takeProfit: trade.takeProfit,
          risk_level: trade.risk_level,
          trade_comment: trade.trade_comment,
          assetType: trade.assetType,
          timeInForce: trade.timeInForce,
        }),
        isStreaming: false,
        requiresApproval: true,
        approvalStatus: 'pending' as const,
      })),
    };
    setMessages(prev => [...prev, tradesMessage]);

    // Step 4: Wait for user to click "Next" (or "Finish") before auto-accepting trades
    setTimeout(() => {
      guestDemoService.waitForNext(() => {
        // After "Finish" clicked, auto-accept all trades
        setDemoState('executing_trades');
        guestDemoService.advanceState('executing_trades');
        autoAcceptAllTrades(0);
      });
    }, 300);
  }, []);

  // Auto-accept ALL trades one by one (no cursor animation, just quick auto-approve)
  const autoAcceptAllTrades = useCallback((index: number) => {
    const allTrades = [PRIMARY_DEMO_TRADE, ...ADDITIONAL_DEMO_TRADES];

    if (index >= allTrades.length) {
      // All trades accepted, show completion message
      setTimeout(() => {
        const executedMessage: Message = {
          id: `demo_executed_${Date.now()}`,
          text: '',
          sender: 'bot',
          timestamp: new Date(),
          contentBlocks: [{ type: 'text', content: DEMO_TRADES_EXECUTED_RESPONSE }],
        };
        setMessages(prev => [...prev, executedMessage]);
        setTimeout(() => completeDemoFlow(), 3000);
      }, 500);
      return;
    }

    const trade = allTrades[index];

    // Approve the trade immediately (no cursor, no glow)
    setDemoTradeStatuses(prev => ({ ...prev, [trade.id]: 'executing' }));
    setMessages(prev => prev.map(msg => {
      if (msg.contentBlocks) {
        return {
          ...msg,
          contentBlocks: msg.contentBlocks.map(block => {
            if (block.type === 'tool_call' && block.id === trade.id) {
              return { ...block, approvalStatus: 'approved' as const };
            }
            return block;
          }),
        };
      }
      return msg;
    }));

    // Mark as complete after brief delay, then continue to next
    setTimeout(() => {
      setDemoTradeStatuses(prev => ({ ...prev, [trade.id]: 'completed' }));
      setMessages(prev => prev.map(msg => {
        if (msg.contentBlocks) {
          return {
            ...msg,
            contentBlocks: msg.contentBlocks.map(block => {
              if (block.type === 'tool_call' && block.id === trade.id) {
                return { ...block, result: JSON.stringify({ success: true, brokerage_order_id: 'DEMO-' + Date.now() }) };
              }
              return block;
            }),
          };
        }
        return msg;
      }));
      // Continue to next trade
      setTimeout(() => autoAcceptAllTrades(index + 1), 300);
    }, 400);
  }, []);

  // Legacy handler - kept for compatibility but trades auto-accept now
  const handleDemoTradeApproval = useCallback((tradeId: string) => {
    console.log('[App] Demo trade approval called but trades auto-accept now:', tradeId);
  }, []);

  // Complete the demo flow
  const completeDemoFlow = useCallback(() => {
    setDemoState('completed');
    guestDemoService.stop();
    guestDemoService.setGhostCursorVisible(false);

    // Show completion message
    const completionMessage: Message = {
      id: `demo_complete_${Date.now()}`,
      text: '',
      sender: 'bot',
      timestamp: new Date(),
      contentBlocks: [{ type: 'text', content: DEMO_COMPLETION_MESSAGE }],
    };
    setMessages(prev => [...prev, completionMessage]);

    // After delay, continue tutorial with remaining steps
    setTimeout(() => {
      setIsDemoActive(false);
      guestTutorialService.start('chat');
      // Skip to the menu step (after trading-mode)
      guestTutorialService.nextStep(); // welcome -> chat-input
      guestTutorialService.nextStep(); // chat-input -> trading-mode
      guestTutorialService.nextStep(); // trading-mode -> menu
    }, 3000);
  }, []);

  // Request microphone permissions on app start (web version)
  const requestInitialPermissions = async () => {
    try {
      // Check if getUserMedia is available
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        // Request permission by attempting to get media stream
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Stop the stream immediately - we just wanted to check permission
        stream.getTracks().forEach(track => track.stop());
        console.log('Microphone permission granted');
      }
    } catch (error) {
      console.log('Microphone permission not granted or not available:', error);
    }
  };

  // With true backend pagination, messages array contains only what we've fetched
  // No need to slice - we display all fetched messages
  const visibleMessages = messages;

  // Check if there are more messages to load from backend
  const hasMoreMessages = currentOffset + messages.length < totalMessageCount;

  // Load more messages from backend (fetch older messages)
  const loadMoreMessages = async () => {
    if (isLoadingMoreMessages || !hasMoreMessages) return;

    // Mark that we're loading more messages (prevents auto-scroll, maintains position)
    isLoadingMoreRef.current = true;
    // Store current scroll position and content height BEFORE loading
    scrollPositionBeforeLoadRef.current = lastScrollOffsetRef.current;
    contentHeightBeforeLoadRef.current = contentHeightRef.current;

    setIsLoadingMoreMessages(true);
    try {
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      if (!currentSession) {
        setIsLoadingMoreMessages(false);
        isLoadingMoreRef.current = false;
        return;
      }

      // Calculate new offset to fetch older messages
      const newOffset = currentOffset + MESSAGES_PER_PAGE;

      const response = await fetch(
        buildUrl(API_ENDPOINTS.CONVERSATION_MESSAGES(currentConversationId, MESSAGES_PER_PAGE, newOffset)),
        { headers: { 'Authorization': `Bearer ${currentSession.access_token}` } }
      );
      const data = await response.json();

      if (data.success && data.messages) {
        // Convert backend messages to UI format
        const olderMessages: Message[] = data.messages
          .filter((msg: any) => msg.role !== 'tool')
          .map((msg: any, index: number) => ({
            id: `${currentConversationId}_${msg.created_at}_${index}_older`,
            text: msg.content,
            sender: msg.role === 'user' ? 'user' : 'bot',
            timestamp: new Date(msg.created_at),
            contentBlocks: transformContentBlocks(msg.content_blocks),
          }));

        // Prepend older messages to existing messages (older messages go at the start)
        setMessages(prev => [...olderMessages, ...prev]);
        setCurrentOffset(newOffset);

        // Also update conversationHistory for AI context
        const olderApiMessages: ApiMessage[] = data.messages.map((msg: any) => ({
          role: msg.role,
          content: msg.content,
        }));
        setConversationHistory(prev => [...olderApiMessages, ...prev]);

        // Update cache with combined messages (include totalCount for pagination)
        setMessages(latestMessages => {
          setConversationHistory(latestHistory => {
            conversationCacheService.set(currentConversationId, latestMessages, latestHistory, totalMessageCount).catch(() => {});
            return latestHistory;
          });
          return latestMessages;
        });
      }
    } catch (error) {
      console.error('Error loading more messages:', error);
      // Reset loading flag on error
      isLoadingMoreRef.current = false;
    } finally {
      setIsLoadingMoreMessages(false);
    }
  };

  // Reset pagination and scroll state when switching conversations
  useEffect(() => {
    setCurrentOffset(0);
    setTotalMessageCount(0);
    // Reset scroll state - new conversation should start at bottom
    isUserScrolledUpRef.current = false;
    shouldForceScrollRef.current = true;
  }, [currentConversationId]);

  // Smart auto-scroll management
  // Scrolls to bottom only when appropriate based on user scroll position
  const prevMessageCountRef = useRef(messages.length);
  useEffect(() => {
    const messageCountIncreased = messages.length > prevMessageCountRef.current;
    const shouldAutoScroll =
      // Force scroll when explicitly requested (user sent message, new AI response started)
      shouldForceScrollRef.current ||
      // Auto-scroll if user is near bottom (not manually scrolled up)
      (!isUserScrolledUpRef.current && messageCountIncreased && !isLoadingMoreRef.current);

    if (shouldAutoScroll && messagesContainerRef.current) {
      // Small delay to ensure content is rendered
      setTimeout(() => {
        messagesContainerRef.current?.scrollTo({
          top: messagesContainerRef.current.scrollHeight,
          behavior: 'smooth'
        });
      }, 50);
      shouldForceScrollRef.current = false;
    }

    prevMessageCountRef.current = messages.length;
  }, [messages.length]);

  // Handle scroll events to detect user manual scrolling
  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    const currentOffset = target.scrollTop;
    const maxOffset = target.scrollHeight - target.clientHeight;
    const distanceFromBottom = maxOffset - currentOffset;

    // Update refs for position tracking
    contentHeightRef.current = target.scrollHeight;
    visibleHeightRef.current = target.clientHeight;
    lastScrollOffsetRef.current = currentOffset;

    // User is considered "scrolled up" if they're more than threshold from bottom
    // This disables auto-scroll until they scroll back down
    if (distanceFromBottom > SCROLL_THRESHOLD) {
      isUserScrolledUpRef.current = true;
    } else {
      // User scrolled back near bottom - re-enable auto-scroll
      isUserScrolledUpRef.current = false;
    }

    // Infinite scroll: Load more messages when scrolling near the top
    const LOAD_MORE_THRESHOLD = 100; // pixels from top to trigger load
    if (currentOffset < LOAD_MORE_THRESHOLD && hasMoreMessages && !isLoadingMoreMessages && !isLoadingMoreRef.current) {
      loadMoreMessages();
    }
  };

  // Maintain scroll position when loading more messages (prepending older messages)
  const handleContentSizeChange = () => {
    // When loading more messages, the content height increases at the TOP
    // We need to adjust scroll position to maintain the same visible content
    if (isLoadingMoreRef.current && contentHeightBeforeLoadRef.current > 0 && messagesContainerRef.current) {
      const contentHeight = messagesContainerRef.current.scrollHeight;
      const heightDifference = contentHeight - contentHeightBeforeLoadRef.current;
      if (heightDifference > 0) {
        // Scroll by the height of the newly added content to maintain position
        messagesContainerRef.current.scrollTop = scrollPositionBeforeLoadRef.current + heightDifference;
      }
      // Reset the loading more flag after adjusting
      isLoadingMoreRef.current = false;
      contentHeightBeforeLoadRef.current = 0;
    }
  };

  // Helper function to format conversation date
  const formatConversationDate = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
    }
  };

  // OPTIMIZATION: Helper function to fetch conversation messages for prefetching
  // Uses pagination to only fetch the last 7 messages (same as initial load)
  // Returns data in cache-compatible format, or null on failure
  const fetchConversationForCache = async (convId: string): Promise<{messages: Message[], apiMessages: ApiMessage[]} | null> => {
    try {
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      if (!currentSession) return null;

      // PAGINATION: Prefetch only last 7 messages (same as initial load)
      const response = await fetch(buildUrl(API_ENDPOINTS.CONVERSATION_MESSAGES(convId, MESSAGES_PER_PAGE, 0)), {
        headers: { 'Authorization': `Bearer ${currentSession.access_token}` },
      });
      const data = await response.json();

      if (data.success && data.messages) {
        const loadedMessages: Message[] = data.messages
          .filter((msg: any) => msg.role !== 'tool')
          .map((msg: any, index: number) => ({
            id: `${convId}_${msg.created_at}_${index}`,
            text: msg.content,
            sender: msg.role === 'user' ? 'user' : 'bot',
            timestamp: new Date(msg.created_at),
            contentBlocks: transformContentBlocks(msg.content_blocks),
          }));

        const apiMessages: ApiMessage[] = data.messages.map((msg: any) => ({
          role: msg.role,
          content: msg.content,
        }));

        return { messages: loadedMessages, apiMessages };
      }
    } catch (error) {
      // Silently fail - prefetch is non-critical
    }
    return null;
  };

  const loadConversations = async () => {
    try {
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      if (!currentSession) return;

      const response = await fetch(buildUrl(API_ENDPOINTS.CONVERSATIONS), {
        headers: {
          'Authorization': `Bearer ${currentSession.access_token}`,
        },
      });

      if (!response.ok) {
        // Silently fail if conversations endpoint is not available
        return;
      }

      const data = await response.json();

      if (data.success && data.conversations) {
        const loadedConvs: Conversation[] = data.conversations.map((conv: any) => ({
          id: conv.conversation_id,
          title: conv.title || 'Conversation',
          lastMessage: conv.last_message || '',
          timestamp: new Date(conv.updated_at || conv.created_at),
          symbols: conv.symbols || [],
        }));

        if (loadedConvs.length > 0) {
          setConversations(loadedConvs);

          // OPTIMIZATION: Prefetch first 3 conversations into cache for instant switching
          // This runs in background, non-blocking
          const idsToPreFetch = loadedConvs.slice(0, 3).map(c => c.id);
          conversationCacheService.prefetch(idsToPreFetch, fetchConversationForCache);
        }
      }
    } catch (error) {
      // Silently ignore network errors when loading conversations
      if (import.meta.env.DEV) {
        console.log('Conversations endpoint not available (this is normal on first load)');
      }
    }
  };

  // Create new conversation
  // Generates a unique conversation ID and clears all message state for a fresh start
  const createNewConversation = () => {
    const newConvId = `conv_${Date.now()}`;
    const conversationNumber = conversations.length + 1;
    const newConv: Conversation = {
      id: newConvId,
      title: `Conversation ${conversationNumber}`,
      lastMessage: '',
      timestamp: new Date(),
    };
    setConversations(prev => [newConv, ...prev]);
    // Update both state and ref for consistency with switchConversation
    setCurrentConversationId(newConvId);
    currentConversationIdRef.current = newConvId;
    setMessages([]);
    setConversationHistory([]);
  };

  // Switch conversation with LRU cache for instant switching on cached conversations
  // OPTIMIZATION: Check in-memory cache first for instant load, then AsyncStorage, then network
  // PAGINATION: Only fetches last 7 messages initially, more can be loaded on demand
  const switchConversation = async (convId: string) => {
    // Update conversation ID state and ref for race condition prevention
    setCurrentConversationId(convId);
    currentConversationIdRef.current = convId;

    // Reset pagination state for new conversation
    setCurrentOffset(0);
    setTotalMessageCount(0);

    // Get session first (needed for all API calls)
    const { data: { session: currentSession } } = await supabase.auth.getSession();
    if (!currentSession) {
      return;
    }

    // OPTIMIZATION: Check cache first for instant loading
    const cached = await conversationCacheService.get(convId);
    if (cached) {
      // Cache hit - instant load cached messages for immediate display
      setMessages(cached.messages);
      setConversationHistory(cached.apiMessages);
      setIsLoadingConversation(false);

      // ROBUST: Always verify totalCount with database (non-blocking)
      // This ensures "Load More" button shows correctly even with stale cache
      fetch(buildUrl(API_ENDPOINTS.CONVERSATION_MESSAGE_COUNT(convId)), {
        headers: { 'Authorization': `Bearer ${currentSession.access_token}` },
      })
        .then(res => res.json())
        .then(data => {
          if (data.success && convId === currentConversationIdRef.current) {
            console.log('[Pagination] Database count verified:', { cachedCount: cached.totalCount, dbCount: data.totalCount });
            setTotalMessageCount(data.totalCount);
            // Update cache with correct totalCount if different
            if (data.totalCount !== cached.totalCount) {
              conversationCacheService.set(convId, cached.messages, cached.apiMessages, data.totalCount).catch(() => {});
            }
          }
        })
        .catch(() => {
          // Fallback to cached count on error
          setTotalMessageCount(cached.totalCount || cached.messages.length);
        });

      return;
    }

    // Cache miss - show loading skeleton and fetch from network with pagination
    setMessages([]);
    setConversationHistory([]);
    setIsLoadingConversation(true);

    try {

      // PAGINATION: Fetch only last 7 messages initially (offset 0 = newest messages)
      const response = await fetch(buildUrl(API_ENDPOINTS.CONVERSATION_MESSAGES(convId, MESSAGES_PER_PAGE, 0)), {
        headers: {
          'Authorization': `Bearer ${currentSession.access_token}`,
        },
      });
      const data = await response.json();

      // Verify the conversation ID has not changed during async fetch to prevent race conditions
      if (convId !== currentConversationIdRef.current) {
        return;
      }

      if (data.success && data.messages) {
        // Store total count for pagination
        setTotalMessageCount(data.totalCount || 0);

        // Include conversation ID in message ID to prevent key collisions between conversations
        const loadedMessages: Message[] = data.messages
          .filter((msg: any) => msg.role !== 'tool')
          .map((msg: any, index: number) => ({
            id: `${convId}_${msg.created_at}_${index}`,
            text: msg.content,
            sender: msg.role === 'user' ? 'user' : 'bot',
            timestamp: new Date(msg.created_at),
            contentBlocks: transformContentBlocks(msg.content_blocks),
          }));

        const apiMessages: ApiMessage[] = data.messages.map((msg: any) => ({
          role: msg.role,
          content: msg.content,
        }));

        // Update state
        setMessages(loadedMessages);
        setConversationHistory(apiMessages);

        // OPTIMIZATION: Store in cache for future instant access (include totalCount for pagination)
        await conversationCacheService.set(convId, loadedMessages, apiMessages, data.totalCount || 0);
      } else {
        setMessages([]);
        setConversationHistory([]);
        setTotalMessageCount(0);
      }
    } catch (error) {
      console.error('Error loading conversation:', error);
      setMessages([]);
      setConversationHistory([]);
      setTotalMessageCount(0);
    } finally {
      setIsLoadingConversation(false);
    }
  };

  // Update conversation title based on first message
  const updateConversationTitle = (convId: string, firstMessage: string) => {
    console.log('Updating conversation title:', convId, firstMessage.substring(0, 40));
    setConversations(prev => {
      console.log('Current conversations before update:', prev.length, prev.map(c => ({ id: c.id, title: c.title })));
      const updated = prev.map(conv => {
        if (conv.id === convId && (conv.title.startsWith('Conversation ') || conv.title === 'New Conversation')) {
          const title = firstMessage.substring(0, 40).trim();
          console.log('Updating conversation:', conv.id, 'from', conv.title, 'to', title);
          return { ...conv, title: title + (firstMessage.length > 40 ? '...' : ''), lastMessage: firstMessage, timestamp: new Date() };
        }
        return conv;
      });
      console.log('Conversations after update:', updated.length, updated.map(c => ({ id: c.id, title: c.title })));
      return updated;
    });
  };

  // Delete conversation function
  // Handles deletion from Supabase, cache, and manages state transitions
  const deleteConversation = async (convId: string) => {
    try {
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      if (!currentSession) return;

      // Delete from backend/Supabase
      await fetch(buildUrl(API_ENDPOINTS.DELETE_CONVERSATION(convId)), {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${currentSession.access_token}`,
        },
      });

      // OPTIMIZATION: Remove from cache
      await conversationCacheService.remove(convId);

      // If deleting current conversation, switch to another or create new
      if (convId === currentConversationId) {
        const remainingConvs = conversations.filter(conv => conv.id !== convId);
        if (remainingConvs.length > 0) {
          // Remove from local state
          setConversations(prev => prev.filter(conv => conv.id !== convId));
          // switchConversation will update both state and ref
          switchConversation(remainingConvs[0].id);
        } else {
          // All conversations deleted - create a fresh new one with unique ID
          const newConvId = `conv_${Date.now()}`;
          const newConv: Conversation = {
            id: newConvId,
            title: 'New Conversation',
            lastMessage: '',
            timestamp: new Date()
          };
          console.log('Creating new conversation after deleting all:', newConv);
          setConversations([newConv]);
          // Update both state and ref for consistency
          setCurrentConversationId(newConvId);
          currentConversationIdRef.current = newConvId;
          setMessages([]);
          setConversationHistory([]);
        }
      } else {
        // Not deleting current conversation, just remove from list
        setConversations(prev => prev.filter(conv => conv.id !== convId));
      }
    } catch (error) {
      console.error('Error deleting conversation:', error);
    }
  };

  // Handle microphone button press
  const handleMicrophonePress = async () => {
    const transcription = await toggleRecording();
    if (transcription) {
      setInputText(transcription);
    }
  };

  // Handle tool approval with optional modified arguments
  const handleToolApproval = async (toolCallId: string, modifiedArgs?: any) => {
    try {
      // Update UI immediately to show approved status
      setMessages(prev =>
        prev.map(msg => {
          if (msg.contentBlocks) {
            return {
              ...msg,
              contentBlocks: msg.contentBlocks.map(block => {
                if (block.type === 'tool_call' && block.id === toolCallId) {
                  return { ...block, approvalStatus: 'approved' as const };
                }
                return block;
              }),
            };
          }
          return msg;
        })
      );

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // Build request body with optional modified arguments
      const requestBody: any = {
        toolCallId,
        conversationId: currentConversationId,
        approved: true,
      };

      // Include modified trade settings if provided
      if (modifiedArgs) {
        requestBody.modifiedArgs = modifiedArgs;
        console.log('[App] Sending modified trade settings:', modifiedArgs);
      }

      const response = await fetch(buildUrl('/api/tool-approval'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        console.error('Failed to approve tool call');
      }
    } catch (error) {
      console.error('Error approving tool call:', error);
    }
  };

  // Handle tool rejection
  const handleToolRejection = async (toolCallId: string) => {
    try {
      // Update UI immediately to show rejected status
      setMessages(prev =>
        prev.map(msg => {
          if (msg.contentBlocks) {
            return {
              ...msg,
              contentBlocks: msg.contentBlocks.map(block => {
                if (block.type === 'tool_call' && block.id === toolCallId) {
                  return { ...block, approvalStatus: 'rejected' as const };
                }
                return block;
              }),
            };
          }
          return msg;
        })
      );

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const response = await fetch(buildUrl('/api/tool-approval'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          toolCallId,
          conversationId: currentConversationId,
          approved: false,
        }),
      });

      if (!response.ok) {
        console.error('Failed to reject tool call');
      }
    } catch (error) {
      console.error('Error rejecting tool call:', error);
    }
  };

  // Send message function with streaming
  const sendMessage = async () => {
    if (inputText.trim() === '' || isLoading) return;

    // Force scroll to bottom when user sends a message
    shouldForceScrollRef.current = true;
    // Re-enable auto-scroll (user is sending a message, they want to see the response)
    isUserScrolledUpRef.current = false;

    const userMessageText = inputText.trim();
    const newMessage: Message = {
      id: Date.now().toString(),
      text: userMessageText,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prevMessages => [...prevMessages, newMessage]);
    setInputText('');
    setIsLoading(true);

    // Track if this is the first message (for title generation)
    const isFirstMessage = messages.length === 0;

    // Update conversation title temporarily if it's the first message
    if (isFirstMessage) {
      updateConversationTitle(currentConversationId, userMessageText);
    }

    // Track the bot's response message with content blocks
    let botMessageId: string | null = null;
    const contentBlocks: ContentBlock[] = [];
    const toolCallsMap = new Map<string, ToolCallBlock>(); // Map by toolCallId
    let currentTextBlock: { type: 'text'; content: string } | null = null;
    let currentThinkingBlock: ThinkingBlock | null = null; // Track thinking block

    try {
      // Stream chat responses
      await streamingService.streamChat(
        userMessageText,
        conversationHistory,
        currentConversationId,
        (chunk: StreamChunk) => {
          if (chunk.type === 'text') {
            // Add text to current text block
            const textContent = chunk.content || '';

            if (!currentTextBlock) {
              // Create new text block
              currentTextBlock = {
                type: 'text',
                content: textContent,
              };
              contentBlocks.push(currentTextBlock);
            } else {
              // Append to existing text block
              currentTextBlock.content += textContent;
            }

            // Create or update bot message
            if (!botMessageId) {
              // First chunk of AI response - force scroll to show the response starting
              shouldForceScrollRef.current = true;

              botMessageId = `${Date.now()}_bot`;
              const botMessage: Message = {
                id: botMessageId,
                text: '', // Not used for bot messages with content blocks
                sender: 'bot',
                timestamp: new Date(),
                isStreaming: true,
                contentBlocks: [...contentBlocks],
              };
              setMessages(prev => [...prev, botMessage]);
            } else {
              // Update existing message - merge blocks while preserving order and React state properties
              setMessages(prev =>
                prev.map(msg => {
                  if (msg.id === botMessageId) {
                    const existingBlocks = msg.contentBlocks || [];

                    // Build new blocks array by iterating through contentBlocks in order
                    // and enriching tool calls with properties from React state
                    const newBlocks: ContentBlock[] = contentBlocks.map(block => {
                      if (block.type === 'tool_call') {
                        // Find this tool call in existing blocks to preserve React state properties
                        const existingToolCall = existingBlocks.find(
                          eb => eb.type === 'tool_call' && eb.id === block.id
                        ) as ToolCallBlock | undefined;

                        if (existingToolCall) {
                          // Merge: keep all properties from React state, update with latest from contentBlocks
                          const toolBlock = block as ToolCallBlock;
                          return {
                            ...existingToolCall,  // Preserves approvalStatus, narratorMessages, etc.
                            ...toolBlock,  // Update with latest name, arguments, etc.
                            // Explicitly preserve critical React-only properties that shouldn't be overwritten
                            // CRITICAL: Always use React state approvalStatus if it exists (user may have approved/rejected)
                            // Backend may send stale "pending" status in conversation history
                            approvalStatus: existingToolCall.approvalStatus !== undefined
                              ? existingToolCall.approvalStatus
                              : toolBlock.approvalStatus,
                            narratorMessages: existingToolCall.narratorMessages || toolBlock.narratorMessages,
                          };
                        }
                      }
                      return block;
                    });

                    return { ...msg, contentBlocks: newBlocks };
                  }
                  return msg;
                })
              );
            }
          } else if (chunk.type === 'thinking') {
            // Handle thinking chunks - create new block for each thinking phase (interleaved thinking)
            const thinkingContent = chunk.content || '';
            const isComplete = chunk.isComplete || false;

            // If this is a completion signal (isComplete=true with no content), just mark current block complete
            if (isComplete && !thinkingContent && currentThinkingBlock) {
              currentThinkingBlock.isComplete = true;
              currentThinkingBlock = null; // Reset for next thinking phase

              // Update message to reflect completion
              if (botMessageId) {
                setMessages(prev =>
                  prev.map(msg => {
                    if (msg.id === botMessageId) {
                      return { ...msg, contentBlocks: [...contentBlocks] };
                    }
                    return msg;
                  })
                );
              }
              return; // Don't create empty blocks
            }

            // Only create/update blocks if there's actual content
            if (thinkingContent) {
              if (!currentThinkingBlock) {
                // Create new thinking block at current position (interleaved with other content)
                currentThinkingBlock = {
                  type: 'thinking',
                  content: thinkingContent,
                  isComplete: false,
                };
                contentBlocks.push(currentThinkingBlock);
              } else {
                // Append to existing thinking block
                currentThinkingBlock.content += thinkingContent;
              }

              // Create or update bot message
              if (!botMessageId) {
                // First chunk of AI response - force scroll to show the response starting
                shouldForceScrollRef.current = true;

                botMessageId = `${Date.now()}_bot`;
                const botMessage: MessageType = {
                  id: botMessageId,
                  text: '',
                  sender: 'bot',
                  timestamp: new Date(),
                  isStreaming: true,
                  contentBlocks: [...contentBlocks],
                };
                setMessages(prev => [...prev, botMessage]);
              } else {
                // Update existing message with all content blocks
                setMessages(prev =>
                  prev.map(msg => {
                    if (msg.id === botMessageId) {
                      return { ...msg, contentBlocks: [...contentBlocks] };
                    }
                    return msg;
                  })
                );
              }
            }
          } else if (chunk.type === 'tool_call_start') {
            // Start a new tool call block - this closes any current text block
            currentTextBlock = null;

            const toolCallId = chunk.toolCallId || '';
            const toolCallBlock: ToolCallBlock = {
              type: 'tool_call',
              id: toolCallId,
              name: '',
              arguments: '',
              isStreaming: true,
            };

            toolCallsMap.set(toolCallId, toolCallBlock);
            contentBlocks.push(toolCallBlock);

            // Create or update bot message
            if (!botMessageId) {
              botMessageId = `${Date.now()}_bot`;
              const botMessage: Message = {
                id: botMessageId,
                text: '',
                sender: 'bot',
                timestamp: new Date(),
                isStreaming: true,
                contentBlocks: [...contentBlocks],
              };
              setMessages(prev => [...prev, botMessage]);
            } else {
              // Add new tool call block to existing message (only if not already present)
              setMessages(prev =>
                prev.map(msg => {
                  if (msg.id === botMessageId) {
                    const existingBlocks = msg.contentBlocks || [];
                    // Check if this tool call already exists
                    const alreadyExists = existingBlocks.some(
                      block => block.type === 'tool_call' && block.id === toolCallId
                    );
                    if (!alreadyExists) {
                      return { ...msg, contentBlocks: [...existingBlocks, toolCallBlock] };
                    }
                    return msg;
                  }
                  return msg;
                })
              );
            }
          } else if (chunk.type === 'tool_call_delta') {
            // Update tool call with name or arguments - preserve all properties
            const toolCallId = chunk.toolCallId || '';
            const toolCallBlock = toolCallsMap.get(toolCallId);

            if (toolCallBlock) {
              if (chunk.toolName) {
                toolCallBlock.name = chunk.toolName;
              }
              if (chunk.toolArguments) {
                toolCallBlock.arguments += chunk.toolArguments;
              }

              // Update message immutably, preserving all properties
              setMessages(prev =>
                prev.map(msg => {
                  if (msg.id === botMessageId && msg.contentBlocks) {
                    const updatedBlocks = msg.contentBlocks.map(block => {
                      if (block.type === 'tool_call' && block.id === toolCallId) {
                        return {
                          ...block,  // Preserve all properties
                          name: chunk.toolName || block.name,
                          arguments: block.arguments + (chunk.toolArguments || ''),
                        };
                      }
                      return block;
                    });
                    return { ...msg, contentBlocks: updatedBlocks };
                  }
                  return msg;
                })
              );
            }
          } else if (chunk.type === 'tool_call_end') {
            // Mark tool call as complete AND update with final complete data
            const toolCallId = chunk.toolCallId || '';
            const toolCallBlock = toolCallsMap.get(toolCallId);

            if (toolCallBlock) {
              toolCallBlock.isStreaming = false;
              // Update with complete data from chunk
              if (chunk.toolName) {
                toolCallBlock.name = chunk.toolName;
              }
              if (chunk.toolArguments) {
                toolCallBlock.arguments = typeof chunk.toolArguments === 'string'
                  ? chunk.toolArguments
                  : JSON.stringify(chunk.toolArguments);
              }

              // Update message immutably with complete data
              setMessages(prev =>
                prev.map(msg => {
                  if (msg.id === botMessageId && msg.contentBlocks) {
                    const updatedBlocks = msg.contentBlocks.map(block => {
                      if (block.type === 'tool_call' && block.id === toolCallId) {
                        return {
                          ...block,  // Preserve all properties
                          name: chunk.toolName || block.name,
                          arguments: chunk.toolArguments
                            ? (typeof chunk.toolArguments === 'string'
                                ? chunk.toolArguments
                                : JSON.stringify(chunk.toolArguments))
                            : block.arguments,
                          isStreaming: false,
                        };
                      }
                      return block;
                    });
                    return { ...msg, contentBlocks: updatedBlocks };
                  }
                  return msg;
                })
              );
            }
          } else if (chunk.type === 'tool_approval_required') {
            // Mark tool call as requiring approval AND update with complete data
            const toolCallId = chunk.toolCallId || '';
            const toolCallBlock = toolCallsMap.get(toolCallId);

            if (toolCallBlock) {
              // Update the local reference with complete data from server
              toolCallBlock.requiresApproval = true;
              toolCallBlock.approvalStatus = 'pending';
              toolCallBlock.isStreaming = false;
              // Update name and arguments with complete data from chunk
              if (chunk.toolName) {
                toolCallBlock.name = chunk.toolName;
              }
              if (chunk.toolArguments) {
                // Use complete arguments from chunk (overwrite any partial data)
                toolCallBlock.arguments = typeof chunk.toolArguments === 'string'
                  ? chunk.toolArguments
                  : JSON.stringify(chunk.toolArguments);
              }

              // Update messages immutably from React state with complete data
              setMessages(prev =>
                prev.map(msg => {
                  if (msg.id === botMessageId && msg.contentBlocks) {
                    const updatedBlocks = msg.contentBlocks.map(block => {
                      if (block.type === 'tool_call' && block.id === toolCallId) {
                        return {
                          ...block,  // Preserve all existing properties from React state
                          name: chunk.toolName || block.name,
                          // Use complete arguments from chunk
                          arguments: chunk.toolArguments
                            ? (typeof chunk.toolArguments === 'string'
                                ? chunk.toolArguments
                                : JSON.stringify(chunk.toolArguments))
                            : block.arguments,
                          requiresApproval: true,
                          approvalStatus: 'pending' as const,
                          isStreaming: false,
                        };
                      }
                      return block;  // Keep other blocks unchanged with their current approval status
                    });
                    return { ...msg, contentBlocks: updatedBlocks };
                  }
                  return msg;
                })
              );
            }
          } else if (chunk.type === 'tool_result') {
            // Update tool call with result - preserve ALL properties (approvalStatus, narratorMessages, etc.)
            const toolCallId = chunk.toolCallId || '';

            // Update messages immutably, preserving ALL properties from React state
            setMessages(prev =>
              prev.map(msg => {
                if (msg.id === botMessageId && msg.contentBlocks) {
                  const updatedBlocks = msg.contentBlocks.map(block => {
                    if (block.type === 'tool_call' && block.id === toolCallId) {
                      // Create NEW block with ALL properties preserved
                      return {
                        ...block,  // ← Preserves approvalStatus, narratorMessages, requiresApproval, etc.
                        result: chunk.toolResult,  // ← Add the result
                        isStreaming: false,  // ← Mark as complete
                      };
                    }
                    return block;
                  });

                  return { ...msg, contentBlocks: updatedBlocks };
                }
                return msg;
              })
            );

            // Also update the local toolCallsMap for consistency during streaming
            const toolCallBlock = toolCallsMap.get(toolCallId);
            if (toolCallBlock) {
              toolCallBlock.result = chunk.toolResult;
              toolCallBlock.isStreaming = false;

              // If this was an execute_trade tool, refresh trades data
              // This ensures new OCO orders appear immediately in My Trades screen
              if (toolCallBlock.name === 'execute_trade' && chunk.toolResult) {
                try {
                  const result = typeof chunk.toolResult === 'string'
                    ? JSON.parse(chunk.toolResult)
                    : chunk.toolResult;
                  // Only refresh if trade was successful (has brokerage_order_id or success status)
                  if (result.orderDetails?.brokerage_order_id || result.status !== 'error') {
                    console.log('[App] Trade executed successfully, refreshing trades data...');
                    tradesDataService.onTradeExecuted();
                  }
                } catch (parseError) {
                  // If parsing fails, still try to refresh to be safe
                  console.log('[App] Trade result received, refreshing trades data...');
                  tradesDataService.onTradeExecuted();
                }
              }

              // If this was a place_oco_on_existing_holdings tool, refresh OCO trades data
              // This ensures newly created OCO orders appear immediately in My Trades screen
              if (toolCallBlock.name === 'place_oco_on_existing_holdings' && chunk.toolResult) {
                try {
                  const result = typeof chunk.toolResult === 'string'
                    ? JSON.parse(chunk.toolResult)
                    : chunk.toolResult;
                  // Only refresh if OCO was placed successfully (has ocoTradeId and status is success)
                  if (result.ocoTradeId || result.status === 'success') {
                    console.log('[App] OCO placed successfully, refreshing OCO trades data...', {
                      ocoTradeId: result.ocoTradeId,
                      symbol: result.details?.symbol,
                    });
                    tradesDataService.refreshAllOCOTrades();
                  }
                } catch (parseError) {
                  // If parsing fails, still try to refresh to be safe
                  console.log('[App] OCO result received, refreshing OCO trades data...');
                  tradesDataService.refreshAllOCOTrades();
                }
              }
            }
          } else if (chunk.type === 'narrator_message') {
            // Add narrator text message to investment analysis tool call
            const narratorMessage = chunk.narratorMessage || '';

            setMessages(prev =>
              prev.map(msg => {
                if (msg.id === botMessageId && msg.contentBlocks) {
                  // Find the investment analysis tool call and add narrator message
                  const updatedBlocks = msg.contentBlocks.map(block => {
                    if (block.type === 'tool_call' && block.name === 'request_investment_analysis') {
                      // Create new block with narrator message added, preserving all other properties
                      return {
                        ...block,
                        narratorMessages: [...(block.narratorMessages || []), narratorMessage]
                      };
                    }
                    return block;
                  });

                  return { ...msg, contentBlocks: updatedBlocks };
                }
                return msg;
              })
            );
          } else if (chunk.type === 'done') {
            // Mark bot message as complete
            if (botMessageId) {
              setMessages(prev =>
                prev.map(msg =>
                  msg.id === botMessageId
                    ? { ...msg, isStreaming: false }
                    : msg
                )
              );
            }
          } else if (chunk.type === 'error') {
            throw new Error(chunk.error || 'Streaming error');
          }
        },
        enabledAssetClasses, // Pass enabled asset classes to filter AI tools
        sentimentModeEnabled // Pass sentiment mode to filter sentiment analysis tools
      );

      // Update conversation history - extract all text from content blocks
      const assistantText = contentBlocks
        .filter(block => block.type === 'text')
        .map(block => (block as any).content)
        .join('\n');

      setConversationHistory(prev => [
        ...prev,
        { role: 'user', content: userMessageText },
        { role: 'assistant', content: assistantText },
      ]);

    } catch (error) {
      console.error('Error sending message:', error);

      // Track error in Sentry
      captureException(
        error instanceof Error ? error : new Error('Failed to send message'),
        {
          conversationId: currentConversationId,
          messageLength: userMessageText.length,
          isFirstMessage,
        }
      );

      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: `Error: ${error instanceof Error ? error.message : 'Failed to connect to server. Make sure the backend is running.'}`,
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages(prevMessages => [...prevMessages, errorMessage]);
    } finally {
      setIsLoading(false);

      // OPTIMIZATION: Update cache with latest messages after send completes
      // Use callback form to get latest state values
      // Note: When sending new messages, increment totalCount since we added messages
      setMessages(latestMessages => {
        setConversationHistory(latestHistory => {
          // Update cache asynchronously (non-blocking)
          // New messages increase total count, so cache with current messages length as minimum
          const updatedTotalCount = Math.max(totalMessageCount, latestMessages.length);
          conversationCacheService.set(currentConversationId, latestMessages, latestHistory, updatedTotalCount).catch(() => {});
          return latestHistory;
        });
        return latestMessages;
      });

      // Reload conversations after first message to fetch AI-generated title
      if (isFirstMessage) {
        // Wait a bit for backend to generate and save the title
        setTimeout(() => {
          loadConversations();
        }, 2000); // 2 second delay to allow title generation to complete
      }
    }
  };

  /**
   * Stop the current AI generation mid-stream
   * Aborts the streaming request which propagates to xAI API to stop token generation
   */
  const stopGeneration = () => {
    if (!isLoading) return;

    addBreadcrumb('User stopped generation', 'user_action', { conversationId: currentConversationId });

    // Abort the streaming request - this will:
    // 1. Cancel the XHR request on the client
    // 2. Trigger req.on('close') on the server
    // 3. Abort the AbortController which signals xAI to stop generating
    streamingService.abort();

    // Mark streaming as complete for any in-progress bot message
    setMessages(prev =>
      prev.map(msg =>
        msg.isStreaming ? { ...msg, isStreaming: false } : msg
      )
    );

    // Reset loading state
    setIsLoading(false);
  };

  // Render individual message
  const renderMessage = (item: Message) => {
    const isUser = item.sender === 'user';
    const isError = item.text.startsWith('Error:');

    // Determine demo step data attribute based on message ID during demo mode
    const getDemoStepAttr = () => {
      if (!isDemoActive) return undefined;
      // Demo user message starts with 'demo_user_'
      if (item.id.startsWith('demo_user_')) return 'user-message';
      // Demo AI initial response starts with 'demo_ai_'
      if (item.id.startsWith('demo_ai_')) return 'ai-response';
      // Demo analysis message contains 'demo_analysis_msg_'
      if (item.id.includes('demo_analysis_msg_')) return 'analysis-card';
      // Demo trades message starts with 'demo_trades_'
      if (item.id.startsWith('demo_trades_')) return 'trade-cards';
      return undefined;
    };

    const demoStep = getDemoStepAttr();

    if (isUser) {
      // User messages: right-aligned container with left border accent
      return (
        <div
          key={item.id}
          className={`user-message-container ${isDarkMode ? 'user-message-container-dark' : ''}`}
          data-demo-step={demoStep}
        >
          <span className={`user-message-text ${isDarkMode ? 'user-message-text-dark' : ''}`}>{item.text}</span>
          <span className={`user-timestamp ${isDarkMode ? 'user-timestamp-dark' : ''}`}>
            {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      );
    } else {
      // Bot messages: render content blocks in order, grouping consecutive info-gathering tool calls
      // Tools that should remain as individual components (action tools)
      // OCO placement tool requires user approval and has its own component
      const ACTION_TOOLS = ['execute_trade', 'request_investment_analysis', 'place_oco_on_existing_holdings', 'ask_user_trades'];

      // Helper to check if a tool is an info-gathering tool (should be grouped)
      const isInfoGatheringTool = (toolName?: string) => {
        if (!toolName) return false;
        return !ACTION_TOOLS.includes(toolName);
      };

      // Process content blocks to group consecutive info-gathering tool calls
      const processedBlocks: Array<ContentBlock | { type: 'grouped_tools'; tools: ToolCallBlock[]; key: string }> = [];
      let currentInfoGroup: ToolCallBlock[] = [];

      if (item.contentBlocks) {
        item.contentBlocks.forEach((block) => {
          if (block.type === 'tool_call') {
            // Cast to ToolCallBlock to access name property
            const toolBlock = block as ToolCallBlock;
            if (isInfoGatheringTool(toolBlock.name)) {
              // Add to current info-gathering group
              currentInfoGroup.push(toolBlock);
            } else {
              // This is an action tool (execute_trade, request_investment_analysis, place_oco_on_existing_holdings)
              // Flush any pending info group before adding this block
              if (currentInfoGroup.length > 0) {
                processedBlocks.push({
                  type: 'grouped_tools',
                  tools: currentInfoGroup,
                  key: `group-${currentInfoGroup[0].id}`,
                });
                currentInfoGroup = [];
              }
              // Add the action tool as individual block
              processedBlocks.push(toolBlock);
            }
          } else if (block.type === 'thinking') {
            // Thinking block - flush any pending info group before adding
            if (currentInfoGroup.length > 0) {
              processedBlocks.push({
                type: 'grouped_tools',
                tools: currentInfoGroup,
                key: `group-${currentInfoGroup[0].id}`,
              });
              currentInfoGroup = [];
            }
            processedBlocks.push(block);
          } else {
            // Text block - flush any pending info group before adding
            if (currentInfoGroup.length > 0) {
              processedBlocks.push({
                type: 'grouped_tools',
                tools: currentInfoGroup,
                key: `group-${currentInfoGroup[0].id}`,
              });
              currentInfoGroup = [];
            }
            processedBlocks.push(block);
          }
        });
        // Flush any remaining info group at the end
        if (currentInfoGroup.length > 0) {
          processedBlocks.push({
            type: 'grouped_tools',
            tools: currentInfoGroup,
            key: `group-${currentInfoGroup[0].id}`,
          });
        }
      }

      return (
        <div key={item.id} className="ai-message-container" data-demo-step={demoStep}>
          {processedBlocks.length > 0 ? (
            // Render processed blocks (text, grouped tools, and individual action tools)
            <>
              {processedBlocks.map((block, index) => {
                if (block.type === 'thinking') {
                  // Render thinking block
                  const thinkingBlock = block as ThinkingBlock;
                  return (
                    <ThinkingComponent
                      key={`thinking-${index}`}
                      content={thinkingBlock.content}
                      isComplete={thinkingBlock.isComplete || false}
                      isStreaming={item.isStreaming}
                    />
                  );
                } else if (block.type === 'text') {
                  return (
                    <div key={`text-${index}`} className={`markdown-content ${isDarkMode ? 'markdown-content-dark' : ''} ${isError ? 'error' : ''}`}>
                      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                        {(block as any).text || (block as any).content || ''}
                      </ReactMarkdown>
                    </div>
                  );
                } else if (block.type === 'grouped_tools') {
                  // Render grouped info-gathering tool calls
                  return (
                    <div key={(block as any).key} className="function-call-container">
                      <GroupedToolCallsComponent
                        toolCalls={(block as any).tools.map((t: ToolCallBlock) => ({
                          id: t.id || '',
                          name: t.name || '',
                          arguments: t.arguments,
                          result: t.result,
                          isStreaming: t.isStreaming,
                        }))}
                      />
                    </div>
                  );
                } else if (block.type === 'tool_call') {
                  // Render action tools (execute_trade, request_investment_analysis, place_oco_on_existing_holdings, ask_user_trades) individually
                  const toolBlock = block as ToolCallBlock;
                  const isTradeCall = toolBlock.name === 'execute_trade';
                  const isOCOCall = toolBlock.name === 'place_oco_on_existing_holdings';
                  const isTradeSelectionCall = toolBlock.name === 'ask_user_trades';

                  // Determine demo step for this specific tool call
                  const getToolDemoStep = () => {
                    if (!isDemoActive) return undefined;
                    // Demo analysis tool call
                    if (toolBlock.id === DEMO_ANALYSIS_REQUEST.id) return 'analysis-tool';
                    // Demo trade tool calls (first one gets the attribute for targeting)
                    if (toolBlock.id === PRIMARY_DEMO_TRADE.id) return 'trade-tool';
                    return undefined;
                  };

                  return (
                    <div
                      key={`tool-${toolBlock.id}`}
                      className="function-call-container"
                      data-demo-step={getToolDemoStep()}
                    >
                      {isTradeCall ? (
                        <TradeCallComponent
                          toolCallId={toolBlock.id}
                          toolName={toolBlock.name}
                          toolArguments={toolBlock.arguments}
                          toolResult={toolBlock.result}
                          isComplete={!toolBlock.isStreaming}
                          requiresApproval={toolBlock.requiresApproval}
                          approvalStatus={toolBlock.approvalStatus}
                          onApprove={(id, modifiedArgs) => {
                            // Check if this is a demo trade
                            if (isDemoActive && id.startsWith('demo_trade_')) {
                              handleDemoTradeApproval(id);
                            } else {
                              // Pass modified trade settings to approval handler
                              handleToolApproval(id, modifiedArgs);
                            }
                          }}
                          onReject={handleToolRejection}
                        />
                      ) : isOCOCall ? (
                        <OCOCallComponent
                          toolCallId={toolBlock.id}
                          toolName={toolBlock.name}
                          toolArguments={toolBlock.arguments}
                          toolResult={toolBlock.result}
                          isComplete={!toolBlock.isStreaming}
                          requiresApproval={toolBlock.requiresApproval}
                          approvalStatus={toolBlock.approvalStatus}
                          onApprove={handleToolApproval}
                          onReject={handleToolRejection}
                        />
                      ) : isTradeSelectionCall ? (
                        <TradeSelectionComponent
                          toolCallId={toolBlock.id}
                          toolArguments={toolBlock.arguments}
                          toolResult={toolBlock.result}
                          isComplete={!toolBlock.isStreaming}
                          onSubmit={async (id, selectedTrades) => {
                            // Save trade selection to backend
                            try {
                              const { data: { session: currentSession } } = await supabase.auth.getSession();
                              if (!currentSession) return;

                              const response = await fetch(buildUrl('/api/trade-selection'), {
                                method: 'POST',
                                headers: {
                                  'Content-Type': 'application/json',
                                  'Authorization': `Bearer ${currentSession.access_token}`,
                                },
                                body: JSON.stringify({
                                  toolCallId: id,
                                  conversationId: currentConversationId,
                                  selectedTrades,
                                  cancelled: false,
                                }),
                              });

                              const result = await response.json();
                              if (result.success) {
                                // Update local state to show submitted
                                setMessages(prev =>
                                  prev.map(msg => {
                                    if (msg.contentBlocks) {
                                      return {
                                        ...msg,
                                        contentBlocks: msg.contentBlocks.map(block => {
                                          if (block.type === 'tool_call' && block.id === id) {
                                            return {
                                              ...block,
                                              result: { status: 'submitted', selectedTrades },
                                            };
                                          }
                                          return block;
                                        }),
                                      };
                                    }
                                    return msg;
                                  })
                                );
                              }
                            } catch (error) {
                              console.error('Failed to save trade selection:', error);
                            }
                          }}
                          onCancel={async (id) => {
                            // Save cancellation to backend
                            try {
                              const { data: { session: currentSession } } = await supabase.auth.getSession();
                              if (!currentSession) return;

                              const response = await fetch(buildUrl('/api/trade-selection'), {
                                method: 'POST',
                                headers: {
                                  'Content-Type': 'application/json',
                                  'Authorization': `Bearer ${currentSession.access_token}`,
                                },
                                body: JSON.stringify({
                                  toolCallId: id,
                                  conversationId: currentConversationId,
                                  selectedTrades: [],
                                  cancelled: true,
                                }),
                              });

                              const result = await response.json();
                              if (result.success) {
                                // Update local state to show cancelled
                                setMessages(prev =>
                                  prev.map(msg => {
                                    if (msg.contentBlocks) {
                                      return {
                                        ...msg,
                                        contentBlocks: msg.contentBlocks.map(block => {
                                          if (block.type === 'tool_call' && block.id === id) {
                                            return {
                                              ...block,
                                              result: { status: 'cancelled' },
                                            };
                                          }
                                          return block;
                                        }),
                                      };
                                    }
                                    return msg;
                                  })
                                );
                              }
                            } catch (error) {
                              console.error('Failed to save trade cancellation:', error);
                            }
                          }}
                        />
                      ) : (
                        <ToolCallComponent
                          toolCallId={toolBlock.id}
                          toolName={toolBlock.name}
                          toolArguments={toolBlock.arguments}
                          toolResult={toolBlock.result}
                          isComplete={!toolBlock.isStreaming}
                          requiresApproval={toolBlock.requiresApproval}
                          approvalStatus={toolBlock.approvalStatus}
                          narratorMessages={toolBlock.narratorMessages}
                          onApprove={(id) => {
                            // Check if this is a demo analysis
                            if (isDemoActive && id === DEMO_ANALYSIS_REQUEST.id) {
                              handleDemoAnalysisApproval(id);
                            } else {
                              handleToolApproval(id);
                            }
                          }}
                          onReject={handleToolRejection}
                        />
                      )}
                    </div>
                  );
                }
                return null;
              })}
            </>
          ) : (
            // Fallback for old messages without content blocks
            <div className={`markdown-content ${isDarkMode ? 'markdown-content-dark' : ''} ${isError ? 'error' : ''}`}>
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                {item.text}
              </ReactMarkdown>
            </div>
          )}
          {item.isStreaming && (
            <span className={`streaming-indicator ${isDarkMode ? 'streaming-indicator-dark' : ''}`}>●</span>
          )}
          <span className={`ai-timestamp ${isDarkMode ? 'ai-timestamp-dark' : ''}`}>
            {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      );
    }
  };

  // Show loading screen while checking auth
  if (isAuthLoading) {
    return (
      <div className="container container-dark center-content">
        {/* Server Status Banner - Show even during auth loading */}
        <ServerStatusBanner isDarkMode={isDarkMode} />
        <div className="loading-spinner" />
        <span className="loading-text">Loading...</span>
      </div>
    );
  }

  // Show auth screen if not authenticated and not in guest mode
  if (!session && !isGuestMode) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} onGuestSuccess={handleGuestSuccess} />;
  }

  return (
    <div className={`container ${isDarkMode ? 'container-dark' : ''}`}>
      {/* Guest Tutorial Overlay - Shows tutorial steps for guest mode */}
      {/* Flow: Chat -> My Accounts -> My Trades */}
      {isGuestMode && (
        <GuestTutorialOverlay
          isDarkMode={isDarkMode}
          onNavigateToMyAccounts={() => setShowBrokerageConnection(true)}
          onNavigateToMyTrades={() => setShowMyTrades(true)}
          onStartDemo={startGuestDemo}
        />
      )}

      {/* Guest Demo Overlay - Ghost cursor and demo effects */}
      {isGuestMode && isDemoActive && (
        <GuestDemoOverlay isDarkMode={isDarkMode} />
      )}

      {/* Server Status Banner - Non-invasive notification */}
      <ServerStatusBanner isDarkMode={isDarkMode} />

      {/* Main Content Area */}
      <div className="main-content">
        {/* Header */}
        <header className={`header ${isDarkMode ? 'header-dark' : ''}`}>
          <span className="header-text">AllTradeBots</span>
          {isLoading && (
            <div className="loading-spinner header-loader" style={{ width: 20, height: 20 }} />
          )}
          {/* AI Options Button */}
          <button
            className={`options-button ${isDarkMode ? 'options-button-dark' : ''}`}
            onClick={() => setShowOptionsModal(true)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
            Options
            {enabledAssetClasses.length < 10 && (
              <span className="options-badge">{enabledAssetClasses.length}</span>
            )}
          </button>
        </header>

      {/* Brokerage Connection Modal */}
      {showBrokerageConnection && (
        <div className={`fullscreen-modal ${isDarkMode ? 'fullscreen-modal-dark' : ''}`}>
          <BrokerageConnectionScreen
            onClose={() => setShowBrokerageConnection(false)}
            isDarkMode={isDarkMode}
            isGuestMode={isGuestMode}
            onNavigateToMyTrades={() => {
              setShowBrokerageConnection(false);
              setShowMyTrades(true);
            }}
          />
        </div>
      )}

      {/* My Trades Modal */}
      {showMyTrades && (
        <div className={`fullscreen-modal ${isDarkMode ? 'fullscreen-modal-dark' : ''}`}>
          <MyTradesScreen
            onClose={() => setShowMyTrades(false)}
            isDarkMode={isDarkMode}
            isGuestMode={isGuestMode}
            onNavigateToRiskSentinel={(filters) => {
              setShowMyTrades(false);
              setRiskSentinelFilters(filters);
              setShowRiskSentinel(true);
            }}
          />
        </div>
      )}

      {/* Statistics Modal */}
      {showStatistics && (
        <div className={`fullscreen-modal ${isDarkMode ? 'fullscreen-modal-dark' : ''}`}>
          <StatisticsScreen
            onClose={() => setShowStatistics(false)}
          />
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div className={`fullscreen-modal ${isDarkMode ? 'fullscreen-modal-dark' : ''}`}>
          <SettingsScreen
            userProfile={userProfile}
            onClose={() => setShowSettings(false)}
            onLogout={handleSignOut}
            isDarkMode={isDarkMode}
            isProfileComplete={isProfileComplete}
            missingProfileFields={missingProfileFields}
            onProfileCompleted={() => {
              setIsProfileComplete(true);
              setMissingProfileFields([]);
              // Reload profile to get updated data
              checkAuthStatus();
            }}
          />
        </div>
      )}

      {/* AI Insider Risk Sentinel Modal */}
      {showRiskSentinel && (
        <div className={`fullscreen-modal ${isDarkMode ? 'fullscreen-modal-dark' : ''}`}>
          <RiskSentinelScreen
            onClose={() => {
              setShowRiskSentinel(false);
              setRiskSentinelFilters(undefined);
            }}
            isDarkMode={isDarkMode}
            initialFilters={riskSentinelFilters}
          />
        </div>
      )}

      {/* AI Sentiment Detailed Modal */}
      {showSentimentDetailed && (
        <div className={`fullscreen-modal ${isDarkMode ? 'fullscreen-modal-dark' : ''}`}>
          <SentimentDetailedScreen
            onClose={() => setShowSentimentDetailed(false)}
            isDarkMode={isDarkMode}
          />
        </div>
      )}

      {/* Economic Calendar Modal */}
      {showEconomicCalendar && (
        <div className={`fullscreen-modal ${isDarkMode ? 'fullscreen-modal-dark' : ''}`}>
          <EconomicCalendarScreen
            onClose={() => setShowEconomicCalendar(false)}
            isDarkMode={isDarkMode}
          />
        </div>
      )}

      {/* AI Options Modal */}
      {showOptionsModal && (
        <div className={`options-modal-overlay ${isDarkMode ? 'options-modal-overlay-dark' : ''}`} onClick={() => setShowOptionsModal(false)}>
          <div className={`options-modal ${isDarkMode ? 'options-modal-dark' : ''}`} onClick={e => e.stopPropagation()}>
            <div className="options-modal-header">
              <h3>AI Options</h3>
              <button className="options-modal-close" onClick={() => setShowOptionsModal(false)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="options-modal-section">
              <h4>AI Mode</h4>
              <div className="options-toggle-row">
                <div className="options-toggle-info">
                  <span className="options-toggle-label">{aiAgentsTeamEnabled ? 'AI Team Mode' : 'Fast Mode'}</span>
                  <span className="options-toggle-description">
                    {aiAgentsTeamEnabled
                      ? 'Comprehensive analysis with research team'
                      : 'Quick responses without research team'}
                  </span>
                </div>
                <button
                  className={`options-toggle-pill ${aiAgentsTeamEnabled ? 'options-toggle-pill-on' : 'options-toggle-pill-off'} ${isAiAgentsTeamLoading ? 'options-toggle-pill-loading' : ''}`}
                  onClick={handleAgentsTeamModeToggle}
                  disabled={isAiAgentsTeamLoading}
                >
                  <span className="options-toggle-pill-slider" />
                  <span className="options-toggle-pill-text">{aiAgentsTeamEnabled ? 'ON' : 'OFF'}</span>
                </button>
              </div>
              <div className="options-toggle-row">
                <div className="options-toggle-info">
                  <span className="options-toggle-label">Sentiment Analysis</span>
                  <span className="options-toggle-description">
                    {sentimentModeEnabled
                      ? 'Analyze social media and news sentiment'
                      : 'Skip sentiment for faster execution'}
                  </span>
                </div>
                <button
                  className={`options-toggle-pill ${sentimentModeEnabled ? 'options-toggle-pill-on' : 'options-toggle-pill-off'} ${isSentimentModeLoading ? 'options-toggle-pill-loading' : ''}`}
                  onClick={handleSentimentModeToggle}
                  disabled={isSentimentModeLoading}
                >
                  <span className="options-toggle-pill-slider" />
                  <span className="options-toggle-pill-text">{sentimentModeEnabled ? 'ON' : 'OFF'}</span>
                </button>
              </div>
            </div>

            <div className="options-modal-section">
              {isFirstTimeSetup && (
                <div className="options-first-time-intro">
                  <p className="options-intro-text">
                    <strong>Welcome!</strong> Select up to {MAX_ASSET_CLASSES} asset classes you want to trade.
                    The AI will focus its research tools on your selected markets.
                  </p>
                  <p className="options-intro-subtext">
                    You can always change this later using the Options button at the top of the chat.
                  </p>
                </div>
              )}
              <div className="options-section-header">
                <h4>
                  Asset Classes
                  <button
                    className="options-info-button"
                    onClick={() => setShowAssetClassInfo(!showAssetClassInfo)}
                    title="Why limit asset classes?"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="16" x2="12" y2="12" />
                      <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>
                  </button>
                </h4>
                <div className="options-section-actions">
                  <button
                    className="options-clear-all"
                    onClick={() => setEnabledAssetClasses([])}
                  >
                    Clear All
                  </button>
                </div>
              </div>
              {showAssetClassInfo && (
                <div className="options-info-box">
                  <p>
                    <strong>Why limit to {MAX_ASSET_CLASSES}?</strong> The AI has 80+ research tools.
                    By focusing on fewer asset classes, the AI receives less information and can concentrate
                    more deeply on your specific markets—resulting in better, more focused analysis.
                  </p>
                </div>
              )}
              <p className="options-section-description">
                Select up to {MAX_ASSET_CLASSES} asset classes. Fewer = more focused AI analysis.
                {enabledAssetClasses.length >= MAX_ASSET_CLASSES && (
                  <span className="options-limit-reached"> (Maximum reached)</span>
                )}
              </p>
              <div className="options-checkbox-grid">
                {allAssetClasses.map(asset => {
                  const isChecked = enabledAssetClasses.includes(asset.id);
                  const isDisabled = !isChecked && enabledAssetClasses.length >= MAX_ASSET_CLASSES;
                  return (
                    <label
                      key={asset.id}
                      className={`options-checkbox-item ${isChecked ? 'options-checkbox-item-checked' : ''} ${isDisabled ? 'options-checkbox-item-disabled' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        disabled={isDisabled}
                        onChange={(e) => {
                          if (e.target.checked && enabledAssetClasses.length < MAX_ASSET_CLASSES) {
                            setEnabledAssetClasses(prev => [...prev, asset.id]);
                          } else if (!e.target.checked) {
                            setEnabledAssetClasses(prev => prev.filter(id => id !== asset.id));
                          }
                        }}
                      />
                      <div className="options-checkbox-content">
                        <span className="options-checkbox-label">{asset.label}</span>
                        <span className="options-checkbox-description">{asset.description}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
              {isFirstTimeSetup && (
                <button
                  className="options-continue-button"
                  onClick={handleAssetClassSetupComplete}
                  disabled={enabledAssetClasses.length === 0}
                >
                  {enabledAssetClasses.length === 0 ? 'Select at least 1 asset class' : 'Continue'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Messages List */}
      <div className="chat-container">
        {/* Show loading skeleton while conversation is being fetched */}
        {isLoadingConversation ? (
          <LoadingSkeleton messageCount={3} />
        ) : (
          <div
            key={currentConversationId}
            ref={messagesContainerRef}
            className="messages-list"
            onScroll={handleScroll}
          >
            {/* Loading indicator for infinite scroll */}
            {isLoadingMoreMessages && (
              <div className={`infinite-scroll-loader ${isDarkMode ? 'infinite-scroll-loader-dark' : ''}`}>
                <div className="loading-spinner" style={{ width: 20, height: 20 }} />
                <span>Loading older messages...</span>
              </div>
            )}
            {/* Render messages */}
            {visibleMessages.map(message => renderMessage(message))}
            {/* AI Thinking Indicator - shown when loading but before streaming starts */}
            {isLoading && !messages.some(msg => msg.isStreaming) && <AIThinkingIndicator isDarkMode={isDarkMode} />}
          </div>
        )}

        {/* Input Area */}
        <div className={`input-container ${isDarkMode ? 'input-container-dark' : ''}`}>
          <MicrophoneButton
            isRecording={isRecording}
            isTranscribing={isTranscribing}
            onPress={handleMicrophonePress}
            disabled={isLoading}
            isDarkMode={isDarkMode}
          />
          <input
            type="text"
            className={`input ${isDarkMode ? 'input-dark' : ''}`}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a message..."
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                sendMessage();
              }
            }}
            disabled={isRecording || isTranscribing}
          />
          <button
            className={`send-button ${isLoading ? 'stop-button' : ''}`}
            onClick={isLoading ? stopGeneration : sendMessage}
            disabled={isRecording || isTranscribing}
          >
            {isLoading ? (
              // Stop icon (square) when generating
              <span className="stop-icon">■</span>
            ) : (
              <span className="send-button-text">➤</span>
            )}
          </button>
        </div>
      </div>
      </div>

      {/* Side Panel - Always visible */}
      <div className={`side-panel ${isDarkMode ? 'side-panel-dark' : ''}`}>
        {/* User Profile Section - Compact */}
        <div className={`user-profile-compact ${isDarkMode ? 'user-profile-compact-dark' : ''}`}>
          <div className="user-avatar-small">
            <span className="user-avatar-text-small">{userProfileService.getInitials(userProfile)}</span>
          </div>
          <span className={`user-name-compact ${isDarkMode ? 'user-name-compact-dark' : ''}`}>
            {userProfileService.getFullName(userProfile)}
          </span>
          {/* Profile incomplete warning icon */}
          {!isProfileComplete && (
            <button
              className="profile-warning-btn"
              onClick={() => setShowSettings(true)}
              title="Complete your profile"
            >
              <FeatherIcons.AlertTriangle size={16} color="#f59e0b" />
            </button>
          )}
          <button
            className={`settings-icon-btn ${isDarkMode ? 'settings-icon-btn-dark' : ''}`}
            onClick={() => setShowSettings(true)}
            title="Settings"
          >
            <FeatherIcons.Settings size={16} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
          </button>
        </div>

        {/* Subscription Plan and Request Count Display */}
        <div className={`request-count-section ${isDarkMode ? 'request-count-section-dark' : ''}`}>
          <div className="request-count-display">
            {/* Show subscription plan badge if user has one */}
            {userProfile?.subscription_plan && userProfile.subscription_status === 'active' && (
              <span className={`plan-badge plan-badge-${userProfile.subscription_plan}`}>
                {userProfile.subscription_plan.charAt(0).toUpperCase() + userProfile.subscription_plan.slice(1)}
              </span>
            )}
            <FeatherIcons.Zap size={16} color={isDarkMode ? '#10b981' : '#059669'} />
            <span className={`request-count-text ${isDarkMode ? 'request-count-text-dark' : ''}`}>
              {userProfile?.subscription_requests ?? 0} requests
            </span>
          </div>
          <button
            className="request-upgrade-btn"
            onClick={() => {
              // Open subscribe page in system browser (not webview)
              // Pass user ID so Stripe knows who is subscribing
              const subscribeUrl = `https://alltradebot.com/subscribe?userId=${userProfile?.id || ''}`;
              (window as any).electronAPI?.openExternal(subscribeUrl);
            }}
            title="Get more requests"
          >
            <FeatherIcons.Plus size={14} color="#ffffff" />
          </button>
        </div>

        {/* Menu Buttons - Minimalistic List */}
        <div className="menu-buttons-list">
          <button
            className={`menu-list-button ${isDarkMode ? 'menu-list-button-dark' : ''}`}
            onClick={() => setShowBrokerageConnection(true)}
          >
            <FeatherIcons.Briefcase size={18} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
            <span className={`menu-list-button-text ${isDarkMode ? 'menu-list-button-text-dark' : ''}`}>
              Trading Accounts
            </span>
          </button>

          <button
            className={`menu-list-button ${isDarkMode ? 'menu-list-button-dark' : ''}`}
            onClick={() => setShowMyTrades(true)}
          >
            <FeatherIcons.TrendingUp size={18} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
            <span className={`menu-list-button-text ${isDarkMode ? 'menu-list-button-text-dark' : ''}`}>
              My Trades
            </span>
          </button>

          <button
            className={`menu-list-button ${isDarkMode ? 'menu-list-button-dark' : ''}`}
            onClick={() => setShowStatistics(true)}
          >
            <FeatherIcons.BarChart2 size={18} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
            <span className={`menu-list-button-text ${isDarkMode ? 'menu-list-button-text-dark' : ''}`}>
              Statistics
            </span>
          </button>

          {/* AI News Dropdown */}
          <div className="ai-news-dropdown-container">
            <button
              className={`menu-list-button ${isDarkMode ? 'menu-list-button-dark' : ''}`}
              onClick={() => {
                if (showAiNewsDropdown) {
                  // Start closing animation
                  setAiNewsDropdownClosing(true);
                  setTimeout(() => {
                    setShowAiNewsDropdown(false);
                    setAiNewsDropdownClosing(false);
                  }, 150); // Match animation duration
                } else {
                  setShowAiNewsDropdown(true);
                }
              }}
            >
              <FeatherIcons.Cpu size={18} color={isDarkMode ? '#10b981' : '#059669'} />
              <span className={`menu-list-button-text ${isDarkMode ? 'menu-list-button-text-dark' : ''}`}>
                AI News
              </span>
              <FeatherIcons.ChevronDown
                size={14}
                color={isDarkMode ? '#9ca3af' : '#6b7280'}
                style={{ marginLeft: 'auto', transform: showAiNewsDropdown ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)' }}
              />
            </button>
            {showAiNewsDropdown && (
              <div className={`ai-news-dropdown ${isDarkMode ? 'ai-news-dropdown-dark' : ''} ${aiNewsDropdownClosing ? 'closing' : 'opening'}`}>
                <button
                  className={`ai-news-dropdown-item ${isDarkMode ? 'ai-news-dropdown-item-dark' : ''}`}
                  onClick={() => {
                    setAiNewsDropdownClosing(true);
                    setTimeout(() => {
                      setShowAiNewsDropdown(false);
                      setAiNewsDropdownClosing(false);
                      setShowRiskSentinel(true);
                    }, 150);
                  }}
                >
                  <FeatherIcons.Shield size={16} color="#ef4444" />
                  <span>AI Insider Risk Sentinel</span>
                </button>
                <button
                  className={`ai-news-dropdown-item ${isDarkMode ? 'ai-news-dropdown-item-dark' : ''}`}
                  onClick={() => {
                    setAiNewsDropdownClosing(true);
                    setTimeout(() => {
                      setShowAiNewsDropdown(false);
                      setAiNewsDropdownClosing(false);
                      setShowSentimentDetailed(true);
                    }, 150);
                  }}
                >
                  <FeatherIcons.Activity size={16} color="#8b5cf6" />
                  <span>AI Sentiment Detailed</span>
                </button>
                <button
                  className={`ai-news-dropdown-item ${isDarkMode ? 'ai-news-dropdown-item-dark' : ''}`}
                  onClick={() => {
                    setAiNewsDropdownClosing(true);
                    setTimeout(() => {
                      setShowAiNewsDropdown(false);
                      setAiNewsDropdownClosing(false);
                      setShowEconomicCalendar(true);
                    }, 150);
                  }}
                >
                  <FeatherIcons.Calendar size={16} color="#f59e0b" />
                  <span>Economic Calendar</span>
                </button>
              </div>
            )}
          </div>

          <button
            className={`menu-list-button new-conversation-button ${isDarkMode ? 'menu-list-button-dark' : ''}`}
            onClick={createNewConversation}
          >
            <FeatherIcons.Plus size={18} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
            <span className={`menu-list-button-text ${isDarkMode ? 'menu-list-button-text-dark' : ''}`}>
              New Conversation
            </span>
          </button>
        </div>

        <div className={`menu-divider ${isDarkMode ? 'menu-divider-dark' : ''}`} />

        {/* Search Bar */}
        <div className={`search-container ${isDarkMode ? 'search-container-dark' : ''}`}>
          <FeatherIcons.Search size={18} color="#8E8E93" className="search-icon" />
          <input
            type="text"
            className={`search-input ${isDarkMode ? 'search-input-dark' : ''}`}
            placeholder="Search..."
            value={conversationSearchQuery}
            onChange={(e) => setConversationSearchQuery(e.target.value)}
          />
          {conversationSearchQuery.length > 0 && (
            <button onClick={() => setConversationSearchQuery('')} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
              <FeatherIcons.X size={18} color="#8E8E93" />
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="filter-container">
          {(['all', 'today', 'week', 'month'] as const).map((filter) => (
            <button
              key={filter}
              className={`filter-tab ${conversationFilter === filter ? 'filter-tab-active' : ''} ${isDarkMode ? 'filter-tab-dark' : ''}`}
              onClick={() => setConversationFilter(filter)}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </button>
          ))}
        </div>

        {/* Conversations List */}
        <div className="conversations-list">
          {/* Current active conversation for guest mode */}
          {conversations
            .filter(conv => {
              // Apply search filter
              if (conversationSearchQuery.trim() !== '') {
                const query = conversationSearchQuery.toLowerCase();
                return conv.title.toLowerCase().includes(query) ||
                       conv.lastMessage.toLowerCase().includes(query);
              }
              return true;
            })
            .filter(conv => {
              // Apply time filter
              const now = new Date();
              const convDate = new Date(conv.timestamp);
              const diffMs = now.getTime() - convDate.getTime();
              const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

              if (conversationFilter === 'today') return diffDays === 0;
              if (conversationFilter === 'week') return diffDays < 7;
              if (conversationFilter === 'month') return diffDays < 30;
              return true; // 'all'
            })
            .map(conv => {
              const isActive = conv.id === currentConversationId;
              // Dynamic icon color based on dark mode - white in dark mode for visibility
              const metadataIconColor = isDarkMode ? '#ffffff' : '#8E8E93';
              return (
                <div
                  key={conv.id}
                  className={`conversation-item ${isActive ? 'active' : ''} ${isDarkMode ? 'conversation-item-dark' : ''}`}
                >
                  <button
                    className="conversation-item-content"
                    onClick={() => !isGuestMode && switchConversation(conv.id)}
                    style={{ background: 'none', border: 'none', cursor: isGuestMode ? 'default' : 'pointer', flex: 1, textAlign: 'left' }}
                  >
                    <div className="conversation-header">
                      <span className={`conversation-title ${isDarkMode ? 'conversation-title-dark' : ''}`}>
                        {conv.title}
                      </span>
                      {isActive && <div className="active-indicator" />}
                    </div>
                    {conv.lastMessage && (
                      <span className={`conversation-last-message ${isDarkMode ? 'conversation-last-message-dark' : ''}`}>
                        {conv.lastMessage}
                      </span>
                    )}
                    {/* Symbol badges - display top investment symbols */}
                    {conv.symbols && conv.symbols.length > 0 && (
                      <div className="conversation-symbols conversation-symbols-tags">
                        {conv.symbols.map((symbol, idx) => (
                          <span
                            key={idx}
                            className={`conversation-symbol-badge ${isDarkMode ? 'conversation-symbol-badge-dark' : ''}`}
                          >
                            {symbol}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="conversation-metadata">
                      <div className="conversation-date-container">
                        <FeatherIcons.Calendar size={12} color={metadataIconColor} />
                        <span className={`conversation-timestamp ${isDarkMode ? 'conversation-timestamp-dark' : ''}`}>
                          {formatConversationDate(conv.timestamp)}
                        </span>
                      </div>
                      <div className="conversation-time-container">
                        <FeatherIcons.Clock size={12} color={metadataIconColor} />
                        <span className={`conversation-time ${isDarkMode ? 'conversation-time-dark' : ''}`}>
                          {conv.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  </button>
                  {!isGuestMode && (
                    <button
                      className="delete-conversation-button"
                      onClick={() => deleteConversation(conv.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      <FeatherIcons.Trash2 size={16} color="#FF3B30" />
                    </button>
                  )}
                </div>
              );
            })}

          {/* Mock conversations for guest mode - demonstration only */}
          {isGuestMode && (
            <>
              <div className="guest-mock-conversations-divider">
                <span className={`divider-text ${isDarkMode ? 'divider-text-dark' : ''}`}>Example Conversations</span>
              </div>
              {GUEST_MOCK_CONVERSATIONS.map(conv => {
                const metadataIconColor = isDarkMode ? '#ffffff' : '#8E8E93';
                return (
                  <div
                    key={conv.id}
                    className={`conversation-item guest-mock-conversation ${isDarkMode ? 'conversation-item-dark' : ''}`}
                    style={{ opacity: 0.7, cursor: 'not-allowed' }}
                  >
                    <div
                      className="conversation-item-content"
                      style={{ flex: 1, textAlign: 'left' }}
                    >
                      <div className="conversation-header">
                        <span className={`conversation-title ${isDarkMode ? 'conversation-title-dark' : ''}`}>
                          {conv.title}
                        </span>
                      </div>
                      <span className={`conversation-last-message ${isDarkMode ? 'conversation-last-message-dark' : ''}`}>
                        {conv.lastMessage}
                      </span>
                      {/* Symbol badges - highlighted for tutorial */}
                      <div className="conversation-symbols conversation-symbols-tags">
                        {conv.symbols.map((symbol, idx) => (
                          <span
                            key={idx}
                            className={`conversation-symbol-badge ${isDarkMode ? 'conversation-symbol-badge-dark' : ''}`}
                          >
                            {symbol}
                          </span>
                        ))}
                      </div>
                      <div className="conversation-metadata">
                        <div className="conversation-date-container">
                          <FeatherIcons.Calendar size={12} color={metadataIconColor} />
                          <span className={`conversation-timestamp ${isDarkMode ? 'conversation-timestamp-dark' : ''}`}>
                            {formatConversationDate(conv.timestamp)}
                          </span>
                        </div>
                        <div className="conversation-time-container">
                          <FeatherIcons.Clock size={12} color={metadataIconColor} />
                          <span className={`conversation-time ${isDarkMode ? 'conversation-time-dark' : ''}`}>
                            {conv.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Sign Out Button */}
        <button
          className={`logout-button ${isDarkMode ? 'logout-button-dark' : ''}`}
          onClick={handleSignOut}
        >
          <FeatherIcons.LogOut size={20} color="#FF3B30" />
          <span className="logout-text">Sign Out</span>
        </button>
      </div>
    </div>
  );
}

// Styles are now in App.css

export default App;

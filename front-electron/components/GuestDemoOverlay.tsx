/**
 * GuestDemoOverlay Component
 * Tutorial-style overlay that pauses demo at key steps for user to read and click "Next"
 * Only appears at 4 specific steps: user message, AI response, analysis card, trade recommendations
 */

import React, { useState, useEffect, useCallback } from 'react';
import * as FeatherIcons from 'react-feather';
import { guestDemoService, DemoState } from '../services/guestDemoService';
import './GuestDemoOverlay.css';

// Demo step configuration with target selectors using data-demo-step attributes
interface DemoStepConfig {
  title: string;
  description: string;
  targetSelector: string;
  fallbackSelector: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  stepNumber: number;
}

// Only 4 tutorial steps - these are the states where we pause and show tutorial
// Uses data-demo-step attributes added to elements during demo mode for precise targeting
// Class names: ToolCallComponent = .tool-call-container, TradeCallComponent = .trade-card-container
const DEMO_STEP_CONFIGS: Partial<Record<DemoState, DemoStepConfig>> = {
  typing_user_message: {
    title: 'Your Trading Request',
    description: 'This is you asking the AI for trading advice. You can describe any trading goal in natural language - scalping, swing trading, sector analysis, or risk management.',
    targetSelector: '[data-demo-step="user-message"]',
    fallbackSelector: '.user-message-container:last-of-type',
    position: 'left',
    stepNumber: 1,
  },
  showing_ai_response: {
    title: 'AI Response',
    description: 'The AI acknowledges your request and explains what the research team will analyze: momentum patterns, technical setups, market sentiment, and position sizing.',
    targetSelector: '[data-demo-step="ai-response"] .markdown-content',
    fallbackSelector: '.ai-message-container:last-of-type .markdown-content',
    position: 'left',
    stepNumber: 2,
  },
  showing_analysis_card: {
    title: 'Research Team Activation',
    description: 'This function call activates the AI research team. Multiple specialized agents will work in parallel to analyze the market and find opportunities matching your criteria.',
    targetSelector: '[data-demo-step="analysis-tool"] .tool-call-container',
    fallbackSelector: '.tool-call-container',
    position: 'left',
    stepNumber: 3,
  },
  showing_trade_recommendations: {
    title: 'Trade Recommendations',
    description: 'Based on the research, the AI recommends specific trades with entry prices, stop losses, take profits, and detailed rationale. Each trade shows confidence scores and risk/reward ratios.',
    targetSelector: '[data-demo-step="trade-tool"] .trade-card-container',
    fallbackSelector: '.trade-card-container:first-of-type',
    position: 'left',
    stepNumber: 4,
  },
};

interface GuestDemoOverlayProps {
  isDarkMode?: boolean;
}

const TOTAL_TUTORIAL_STEPS = 4;

export const GuestDemoOverlay: React.FC<GuestDemoOverlayProps> = ({ isDarkMode = true }) => {
  const [state, setState] = useState<DemoState>('idle');
  const [shouldShow, setShouldShow] = useState(false);
  const [highlightRect, setHighlightRect] = useState({ top: 0, left: 0, width: 0, height: 0 });
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const [clipPath, setClipPath] = useState('');

  // Subscribe to demo service state changes
  useEffect(() => {
    const unsubscribe = guestDemoService.subscribe(() => {
      setState(guestDemoService.getState());
      setShouldShow(guestDemoService.shouldShowTutorial());
    });
    setState(guestDemoService.getState());
    setShouldShow(guestDemoService.shouldShowTutorial());
    return unsubscribe;
  }, []);

  // Track retry count to prevent infinite retries
  const retryCountRef = React.useRef(0);
  const MAX_RETRIES = 20;

  // Calculate positions when shouldShow becomes true
  const calculatePositions = useCallback(() => {
    const stepConfig = DEMO_STEP_CONFIGS[state];
    if (!stepConfig) {
      console.log('[DemoOverlay] No step config for state:', state);
      return;
    }

    // Try primary selector first, then fallback
    let targetElement = document.querySelector(stepConfig.targetSelector);
    let usedSelector = stepConfig.targetSelector;

    if (!targetElement && stepConfig.fallbackSelector) {
      targetElement = document.querySelector(stepConfig.fallbackSelector);
      usedSelector = stepConfig.fallbackSelector;
      if (targetElement) {
        console.log('[DemoOverlay] Using fallback selector for step', stepConfig.stepNumber, ':', usedSelector);
      }
    }

    if (!targetElement) {
      retryCountRef.current++;
      if (retryCountRef.current < MAX_RETRIES) {
        console.log('[DemoOverlay] Element not found for step', stepConfig.stepNumber, ', retrying...',
          'Tried:', stepConfig.targetSelector, 'and', stepConfig.fallbackSelector);
        setTimeout(calculatePositions, 150);
      } else {
        console.error('[DemoOverlay] Max retries reached for step', stepConfig.stepNumber,
          'Could not find element with selectors:', stepConfig.targetSelector, 'or', stepConfig.fallbackSelector);
      }
      return;
    }

    // Reset retry count on success
    retryCountRef.current = 0;
    console.log('[DemoOverlay] Found element for step', stepConfig.stepNumber, 'using selector:', usedSelector,
      'Element:', targetElement.tagName, targetElement.className);

    const rect = targetElement.getBoundingClientRect();
    const padding = 12;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Clamp highlight to viewport
    const highlightTop = Math.max(0, rect.top - padding);
    const highlightLeft = Math.max(0, rect.left - padding);
    const highlightRight = Math.min(viewportWidth, rect.right + padding);
    const highlightBottom = Math.min(viewportHeight, rect.bottom + padding);
    const highlightWidth = highlightRight - highlightLeft;
    const highlightHeight = highlightBottom - highlightTop;

    setHighlightRect({
      top: highlightTop,
      left: highlightLeft,
      width: highlightWidth,
      height: highlightHeight,
    });

    // Create clip-path for spotlight
    const clipPathValue = `polygon(
      0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%,
      ${highlightLeft}px ${highlightTop}px, ${highlightLeft}px ${highlightBottom}px, ${highlightRight}px ${highlightBottom}px, ${highlightRight}px ${highlightTop}px, ${highlightLeft}px ${highlightTop}px
    )`;
    setClipPath(clipPathValue);

    // Position tooltip to the left of highlight
    const tooltipWidth = 380;
    const tooltipHeight = 220;
    const offset = 24;
    const margin = 16;

    let top = highlightTop + highlightHeight / 2 - tooltipHeight / 2;
    let left = highlightLeft - tooltipWidth - offset;

    // Clamp to viewport
    if (left < margin) left = margin;
    if (left + tooltipWidth > viewportWidth - margin) left = viewportWidth - tooltipWidth - margin;
    if (top < margin) top = margin;
    if (top + tooltipHeight > viewportHeight - margin) top = viewportHeight - tooltipHeight - margin;

    setTooltipPosition({ top, left });
  }, [state]);

  useEffect(() => {
    // Reset retry count when step changes
    retryCountRef.current = 0;

    if (shouldShow) {
      const timer = setTimeout(calculatePositions, 100);

      // Listen for resize and scroll events to keep highlight in sync
      window.addEventListener('resize', calculatePositions);

      // Listen for scroll on all scrollable containers (including messages container)
      const handleScroll = () => {
        // Use requestAnimationFrame for smooth updates during scroll
        requestAnimationFrame(calculatePositions);
      };

      // Add scroll listener to window and any scrollable container
      window.addEventListener('scroll', handleScroll, true); // capture phase to catch all scrolls
      document.addEventListener('scroll', handleScroll, true);

      return () => {
        clearTimeout(timer);
        window.removeEventListener('resize', calculatePositions);
        window.removeEventListener('scroll', handleScroll, true);
        document.removeEventListener('scroll', handleScroll, true);
      };
    }
  }, [shouldShow, calculatePositions, state]);

  // Handle Next button click
  const handleNext = useCallback(() => {
    guestDemoService.handleNextClick();
  }, []);

  // Handle Skip button click
  const handleSkip = useCallback(() => {
    guestDemoService.stop();
  }, []);

  // Only render when waiting for user to click Next
  if (!shouldShow) return null;

  const stepConfig = DEMO_STEP_CONFIGS[state];
  if (!stepConfig) return null;

  return (
    <div className="guest-demo-overlay">
      {/* Dark backdrop with spotlight cutout */}
      <div className="demo-backdrop" style={{ clipPath }} />

      {/* Highlight border */}
      <div
        className={`demo-highlight ${isDarkMode ? 'demo-highlight-dark' : ''}`}
        style={{
          top: highlightRect.top,
          left: highlightRect.left,
          width: highlightRect.width,
          height: highlightRect.height,
        }}
      />

      {/* Tutorial tooltip with Next button */}
      <div
        className={`demo-tooltip ${isDarkMode ? 'demo-tooltip-dark' : ''}`}
        style={{
          top: tooltipPosition.top,
          left: tooltipPosition.left,
        }}
      >
        <div className="demo-tooltip-header">
          <h3 className="demo-tooltip-title">{stepConfig.title}</h3>
          <button className="demo-skip-button" onClick={handleSkip} title="Skip demo">
            <FeatherIcons.X size={18} />
          </button>
        </div>

        <p className="demo-tooltip-description">{stepConfig.description}</p>

        <div className="demo-tooltip-footer">
          <span className="demo-step-counter">
            Step {stepConfig.stepNumber} of {TOTAL_TUTORIAL_STEPS}
          </span>

          <div className="demo-step-dots">
            {Array.from({ length: TOTAL_TUTORIAL_STEPS }).map((_, index) => (
              <div
                key={index}
                className={`demo-step-dot ${index < stepConfig.stepNumber ? 'active' : ''} ${index === stepConfig.stepNumber - 1 ? 'current' : ''}`}
              />
            ))}
          </div>

          <button className="demo-next-button" onClick={handleNext}>
            {stepConfig.stepNumber === TOTAL_TUTORIAL_STEPS ? 'Finish' : 'Next'}
            <FeatherIcons.ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};


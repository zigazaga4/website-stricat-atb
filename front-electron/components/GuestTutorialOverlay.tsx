/**
 * GuestTutorialOverlay Component
 * Displays a spotlight/highlight tutorial overlay for guest mode users
 * Guides users through the app's features with step-by-step tooltips
 * Uses clip-path polygon to create a true cutout effect
 */

import React, { useState, useEffect, useCallback } from 'react';
import * as FeatherIcons from 'react-feather';
import { guestTutorialService, TutorialStep } from '../services/guestTutorialService';
import './GuestTutorialOverlay.css';

interface GuestTutorialOverlayProps {
  isDarkMode?: boolean;
  onNavigateToMyAccounts?: () => void;
  onNavigateToMyTrades?: () => void;
  onStartDemo?: () => void;
}

export const GuestTutorialOverlay: React.FC<GuestTutorialOverlayProps> = ({
  isDarkMode = false,
  onNavigateToMyAccounts,
  onNavigateToMyTrades,
  onStartDemo
}) => {
  const [currentStep, setCurrentStep] = useState<TutorialStep | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const [highlightRect, setHighlightRect] = useState({ top: 0, left: 0, width: 0, height: 0 });
  const [clipPath, setClipPath] = useState('');

  // Subscribe to tutorial service state changes
  useEffect(() => {
    const unsubscribe = guestTutorialService.subscribe(() => {
      setCurrentStep(guestTutorialService.getCurrentStep());
      setIsActive(guestTutorialService.getIsActive());
    });

    // Initial state
    setCurrentStep(guestTutorialService.getCurrentStep());
    setIsActive(guestTutorialService.getIsActive());

    return unsubscribe;
  }, []);

  // Calculate positions when step changes
  useEffect(() => {
    if (!currentStep) return;

    const calculatePositions = () => {
      const targetElement = document.querySelector(currentStep.targetSelector);
      if (!targetElement) {
        console.warn(`[Tutorial] Element not found: ${currentStep.targetSelector}`);
        return;
      }

      const rect = targetElement.getBoundingClientRect();
      const padding = 8;
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      // Clamp highlight to viewport bounds
      const highlightTop = Math.max(0, rect.top - padding);
      const highlightLeft = Math.max(0, rect.left - padding);
      const highlightRight = Math.min(viewportWidth, rect.right + padding);
      const highlightBottom = Math.min(viewportHeight, rect.bottom + padding);
      const highlightWidth = highlightRight - highlightLeft;
      const highlightHeight = highlightBottom - highlightTop;

      // Set highlight rectangle (clamped to viewport)
      setHighlightRect({
        top: highlightTop,
        left: highlightLeft,
        width: highlightWidth,
        height: highlightHeight,
      });

      // Create clip-path polygon that creates a cutout for the highlighted area
      // The polygon draws the entire viewport, then cuts out the highlight area
      const x1 = highlightLeft;
      const y1 = highlightTop;
      const x2 = highlightRight;
      const y2 = highlightBottom;

      // Clip-path polygon: outer rectangle with inner cutout (clockwise outer, counter-clockwise inner)
      const clipPathValue = `polygon(
        0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%,
        ${x1}px ${y1}px, ${x1}px ${y2}px, ${x2}px ${y2}px, ${x2}px ${y1}px, ${x1}px ${y1}px
      )`;
      setClipPath(clipPathValue);

      // Calculate tooltip position based on step's position preference
      const tooltipWidth = 320;
      const tooltipHeight = 180;
      const offset = 20;
      const margin = 16;

      let top = 0;
      let left = 0;

      // For chat container, center the tooltip within the highlighted area
      if (currentStep.targetSelector === '.chat-container') {
        top = highlightTop + highlightHeight / 2 - tooltipHeight / 2;
        left = highlightLeft + highlightWidth / 2 - tooltipWidth / 2;

        // Clamp to viewport
        if (left < margin) left = margin;
        if (left + tooltipWidth > viewportWidth - margin) left = viewportWidth - tooltipWidth - margin;
        if (top < margin) top = margin;
        if (top + tooltipHeight > viewportHeight - margin) top = viewportHeight - tooltipHeight - margin;
      } else {
        // For other elements, use overlap detection logic

        // Function to calculate position for a given placement
        const calculatePosition = (placement: 'top' | 'bottom' | 'left' | 'right') => {
          let t = 0;
          let l = 0;

          switch (placement) {
            case 'top':
              t = highlightTop - tooltipHeight - offset;
              l = highlightLeft + highlightWidth / 2 - tooltipWidth / 2;
              break;
            case 'bottom':
              t = highlightBottom + offset;
              l = highlightLeft + highlightWidth / 2 - tooltipWidth / 2;
              break;
            case 'left':
              t = highlightTop + highlightHeight / 2 - tooltipHeight / 2;
              l = highlightLeft - tooltipWidth - offset;
              break;
            case 'right':
              t = highlightTop + highlightHeight / 2 - tooltipHeight / 2;
              l = highlightRight + offset;
              break;
          }
          return { top: t, left: l };
        };

        // Function to check if tooltip overlaps with highlight
        const checkOverlap = (t: number, l: number) => {
          const tooltipRight = l + tooltipWidth;
          const tooltipBottom = t + tooltipHeight;

          return !(l >= highlightRight || tooltipRight <= highlightLeft ||
                   t >= highlightBottom || tooltipBottom <= highlightTop);
        };

        // Function to check if position fits in viewport
        const fitsInViewport = (t: number, l: number) => {
          return t >= margin && l >= margin &&
                 t + tooltipHeight <= viewportHeight - margin &&
                 l + tooltipWidth <= viewportWidth - margin;
        };

        // Try positions in order of preference
        const positionPriority: ('top' | 'bottom' | 'left' | 'right')[] = [
          currentStep.position,
          'bottom',
          'top',
          'right',
          'left',
        ];

        let foundPosition = false;

        for (const placement of positionPriority) {
          const pos = calculatePosition(placement);
          if (fitsInViewport(pos.top, pos.left) && !checkOverlap(pos.top, pos.left)) {
            top = pos.top;
            left = pos.left;
            foundPosition = true;
            break;
          }
        }

        // If no perfect position found, use preferred and clamp to viewport
        if (!foundPosition) {
          const pos = calculatePosition(currentStep.position);
          top = pos.top;
          left = pos.left;

          // Clamp to viewport
          if (left < margin) left = margin;
          if (left + tooltipWidth > viewportWidth - margin) left = viewportWidth - tooltipWidth - margin;
          if (top < margin) top = margin;
          if (top + tooltipHeight > viewportHeight - margin) top = viewportHeight - tooltipHeight - margin;

          // If still overlapping, push away from highlight
          if (checkOverlap(top, left)) {
            top = highlightBottom + offset;
            if (top + tooltipHeight > viewportHeight - margin) {
              top = highlightTop - tooltipHeight - offset;
            }
          }
        }
      }

      setTooltipPosition({ top, left });
    };

    // Calculate positions after a short delay to ensure DOM is ready
    const timer = setTimeout(calculatePositions, 100);
    window.addEventListener('resize', calculatePositions);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', calculatePositions);
    };
  }, [currentStep]);

  // Handle next step - flow: chat -> myAccounts -> myTrades
  // After trading-mode step in chat, trigger the demo flow
  // After chat tutorial completes, navigate to My Accounts
  // After myAccounts tutorial completes, navigate to My Trades
  const handleNext = useCallback(() => {
    const stepNumber = guestTutorialService.getCurrentStepNumber();
    const totalSteps = guestTutorialService.getTotalSteps();
    const step = guestTutorialService.getCurrentStep();
    const currentScreen = guestTutorialService.getCurrentScreen();

    // After trading-mode step, trigger the demo flow
    if (step?.id === 'trading-mode' && onStartDemo) {
      guestTutorialService.stop();
      onStartDemo();
      return;
    }

    // Check if this is the last step of the current screen's tutorial
    const isLastStepOfScreen = stepNumber === totalSteps;

    if (isLastStepOfScreen) {
      // Chat tutorial complete -> navigate to My Accounts
      if (currentScreen === 'chat' && onNavigateToMyAccounts) {
        guestTutorialService.stop();
        onNavigateToMyAccounts();
        return;
      }
      // My Accounts tutorial complete -> navigate to My Trades
      if (currentScreen === 'myAccounts' && onNavigateToMyTrades) {
        guestTutorialService.stop();
        onNavigateToMyTrades();
        return;
      }
      // My Trades tutorial complete -> just finish
      guestTutorialService.stop();
    } else {
      guestTutorialService.nextStep();
    }
  }, [onNavigateToMyAccounts, onNavigateToMyTrades, onStartDemo]);

  const handlePrevious = useCallback(() => {
    guestTutorialService.previousStep();
  }, []);

  const handleSkip = useCallback(() => {
    guestTutorialService.stop();
  }, []);

  if (!isActive || !currentStep) return null;

  const stepNumber = guestTutorialService.getCurrentStepNumber();
  const totalSteps = guestTutorialService.getTotalSteps();
  const currentScreen = guestTutorialService.getCurrentScreen();
  const isFirstStep = stepNumber === 1;
  const isLastStep = stepNumber === totalSteps;

  return (
    <div className="guest-tutorial-overlay">
      {/* Dark overlay with clip-path cutout for highlighted element */}
      <div
        className="tutorial-backdrop"
        onClick={handleNext}
        style={{ clipPath }}
      />

      {/* Highlight border around target element */}
      <div
        className={`tutorial-highlight ${isDarkMode ? 'tutorial-highlight-dark' : ''}`}
        style={{
          top: highlightRect.top,
          left: highlightRect.left,
          width: highlightRect.width,
          height: highlightRect.height,
        }}
      />

      {/* Tooltip with step information */}
      <div
        className={`tutorial-tooltip ${isDarkMode ? 'tutorial-tooltip-dark' : ''}`}
        style={{
          top: tooltipPosition.top,
          left: tooltipPosition.left,
        }}
      >
        <div className="tutorial-tooltip-header">
          <h3 className="tutorial-tooltip-title">{currentStep.title}</h3>
          <button className="tutorial-skip-button" onClick={handleSkip} title="Skip tutorial">
            <FeatherIcons.X size={18} />
          </button>
        </div>

        <p className="tutorial-tooltip-description">{currentStep.description}</p>

        <div className="tutorial-tooltip-footer">
          <span className="tutorial-step-counter">
            {stepNumber} / {totalSteps}
          </span>

          <div className="tutorial-nav-buttons">
            {!isFirstStep && (
              <button className="tutorial-nav-button tutorial-prev-button" onClick={handlePrevious}>
                <FeatherIcons.ChevronLeft size={16} />
                Back
              </button>
            )}
            <button className="tutorial-nav-button tutorial-next-button" onClick={handleNext}>
              {isLastStep && currentScreen === 'chat' ? 'Continue to Accounts' :
               isLastStep && currentScreen === 'myAccounts' ? 'Continue to My Trades' :
               isLastStep ? 'Finish' : 'Next'}
              <FeatherIcons.ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


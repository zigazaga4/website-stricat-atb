import React from 'react';
import './AIThinkingIndicator.css';

/**
 * AIThinkingIndicator Component
 * Displays animated dots when the AI is processing a response.
 * Centered in the chat area for visual clarity.
 */

interface AIThinkingIndicatorProps {
  // Whether to use dark mode styling
  isDarkMode?: boolean;
}

/**
 * Animated dot component with staggered animation delay
 * Creates a sequential pulsing effect across three dots
 */
const AnimatedDot: React.FC<{ delay: number }> = ({ delay }) => {
  return (
    <span
      className="thinking-dot"
      style={{ animationDelay: `${delay}ms` }}
    />
  );
};

/**
 * Main AI Thinking Indicator component
 * Displays centered animated dots
 */
export const AIThinkingIndicator: React.FC<AIThinkingIndicatorProps> = ({
  isDarkMode = false,
}) => {
  return (
    <div className={`thinking-indicator-container ${isDarkMode ? 'thinking-indicator-dark' : ''}`}>
      <div className="thinking-dots-container">
        {/* Three dots with staggered animation delays for wave effect */}
        <AnimatedDot delay={0} />
        <AnimatedDot delay={200} />
        <AnimatedDot delay={400} />
      </div>
    </div>
  );
};

export default AIThinkingIndicator;


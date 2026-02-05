import React from 'react';
import './LoadingSkeleton.css';

/**
 * LoadingSkeleton Component
 * Displays animated placeholder UI while conversation messages are loading
 * Creates a pulsing shimmer effect to indicate loading state
 */

interface LoadingSkeletonProps {
  // Number of skeleton message rows to display
  messageCount?: number;
}

/**
 * Single skeleton message bubble with shimmer animation
 * Alternates between user (right) and bot (left) alignment
 */
const SkeletonMessage: React.FC<{ isUser: boolean; widthPercent: number }> = ({ isUser, widthPercent }) => {
  return (
    <div className={`skeleton-message-row ${isUser ? 'skeleton-user-row' : 'skeleton-bot-row'}`}>
      <div
        className={`skeleton-message-bubble ${isUser ? 'skeleton-user-bubble' : 'skeleton-bot-bubble'}`}
        style={{ width: `${widthPercent}%` }}
      />
    </div>
  );
};

/**
 * Multi-line skeleton for bot messages (simulates longer AI responses)
 */
const SkeletonBotMessage: React.FC = () => {
  // Generate varied widths for realistic appearance
  const lineWidths = [70, 60, 65];

  return (
    <div className="skeleton-bot-message-group">
      {lineWidths.map((width, index) => (
        <SkeletonMessage key={`bot-line-${index}`} isUser={false} widthPercent={width} />
      ))}
    </div>
  );
};

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ messageCount = 3 }) => {
  // Generate alternating user/bot message pairs
  const skeletonPairs = Array.from({ length: messageCount }, (_, index) => (
    <div key={`pair-${index}`}>
      {/* User message - shorter, right-aligned */}
      <SkeletonMessage isUser={true} widthPercent={50} />
      {/* Bot response - longer, left-aligned, multi-line */}
      <SkeletonBotMessage />
    </div>
  ));

  return <div className="skeleton-container">{skeletonPairs}</div>;
};

export default LoadingSkeleton;

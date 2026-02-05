import React, { useState, useEffect, useRef } from 'react';
import './ThinkingComponent.css';

interface ThinkingComponentProps {
  content: string;
  isComplete: boolean;
  isStreaming?: boolean;
}

export const ThinkingComponent: React.FC<ThinkingComponentProps> = ({
  content,
  isComplete,
  isStreaming = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  // Get preview text (first ~100 chars or first line)
  const getPreviewText = () => {
    if (!content) return '';
    const firstLine = content.split('\n')[0];
    if (firstLine.length > 100) {
      return firstLine.substring(0, 100) + '...';
    }
    return firstLine + (content.includes('\n') ? '...' : '');
  };

  // Auto-scroll to bottom when content updates in expanded mode
  useEffect(() => {
    if (isExpanded && contentRef.current && isStreaming) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight;
    }
  }, [content, isExpanded, isStreaming]);

  const previewText = getPreviewText();
  const hasMoreContent = content ? (content.length > previewText.length || content.includes('\n')) : false;

  return (
    <div className={`thinking-component ${isComplete ? 'complete' : 'streaming'}`}>
      {/* Header with toggle */}
      <div
        className="thinking-header"
        onClick={() => hasMoreContent && setIsExpanded(!isExpanded)}
        role={hasMoreContent ? 'button' : undefined}
        tabIndex={hasMoreContent ? 0 : undefined}
      >
        <div className="thinking-icon-wrapper">
          {isComplete ? (
            <svg className="thinking-icon complete" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          ) : (
            <div className="thinking-spinner" />
          )}
        </div>

        <span className="thinking-label">
          {isComplete ? 'Thought for a moment' : 'Thinking'}
          {!isComplete && <span className="thinking-dots"><span>.</span><span>.</span><span>.</span></span>}
        </span>

        {/* Preview inline (when collapsed) */}
        {!isExpanded && content && (
          <span className="thinking-preview">
            {previewText}
          </span>
        )}

        {hasMoreContent && (
          <svg
            className={`thinking-chevron ${isExpanded ? 'expanded' : ''}`}
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        )}
      </div>

      {/* Full content (when expanded) */}
      {isExpanded && (
        <div className="thinking-content" ref={contentRef}>
          <pre>{content}</pre>
        </div>
      )}
    </div>
  );
};

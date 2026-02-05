import React, { useEffect, useRef, useCallback } from 'react';
import mermaid from 'mermaid';
import './MermaidDiagram.css';

interface MermaidDiagramProps {
  chart: string;
  isDarkMode?: boolean;
}

// Cleanup orphaned mermaid elements from failed renders
const cleanupMermaidElements = (idPrefix: string) => {
  // Remove any elements created by mermaid that might be orphaned
  const orphanedElements = document.querySelectorAll(`[id^="${idPrefix}"]`);
  orphanedElements.forEach(el => {
    if (el.parentElement === document.body) {
      el.remove();
    }
  });
  // Also clean up any mermaid error containers
  const errorContainers = document.querySelectorAll('#d');
  errorContainers.forEach(el => {
    if (el.parentElement === document.body && el.querySelector('.error-icon')) {
      el.remove();
    }
  });
};

// Global cleanup for all orphaned mermaid elements
const cleanupAllOrphanedMermaid = () => {
  // Remove any direct body children that are mermaid-related
  const bodyChildren = document.body.children;
  for (let i = bodyChildren.length - 1; i >= 0; i--) {
    const child = bodyChildren[i] as HTMLElement;
    const id = child.id || '';
    // Check if it's a mermaid-generated element
    if (id.startsWith('mermaid-') || id.startsWith('d') ||
        child.classList.contains('mermaid') ||
        (child.tagName === 'DIV' && child.querySelector('svg[id^="mermaid"]'))) {
      // Don't remove our actual container elements
      if (!child.classList.contains('mermaid-container')) {
        child.remove();
      }
    }
  }
};

export const MermaidDiagram: React.FC<MermaidDiagramProps> = ({ chart, isDarkMode = true }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgContent, setSvgContent] = React.useState<string>('');
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const renderAttemptRef = useRef<number>(0);
  const renderIdRef = useRef<string>('');

  const sanitizeChart = useCallback((chartCode: string): string => {
    // Remove any potentially problematic content
    let sanitized = chartCode.trim();
    // Ensure the chart has valid mermaid syntax start
    const validStarts = ['graph', 'flowchart', 'sequenceDiagram', 'classDiagram', 'stateDiagram', 'erDiagram', 'journey', 'gantt', 'pie', 'quadrantChart', 'xychart', 'mindmap', 'timeline', 'gitGraph', '%%'];
    const hasValidStart = validStarts.some(start => sanitized.toLowerCase().startsWith(start.toLowerCase()));
    if (!hasValidStart && sanitized.length > 0) {
      // Try to detect and fix common issues
      if (sanitized.includes('-->') || sanitized.includes('---')) {
        sanitized = 'flowchart TD\n' + sanitized;
      }
    }
    return sanitized;
  }, []);

  useEffect(() => {
    const currentAttempt = ++renderAttemptRef.current;
    setIsLoading(true);
    setError(null);

    // Generate unique ID for this render
    const renderId = `mermaid-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
    renderIdRef.current = renderId;

    // Initialize mermaid with theme settings
    mermaid.initialize({
      startOnLoad: false,
      theme: isDarkMode ? 'dark' : 'default',
      themeVariables: {
        darkMode: isDarkMode,
        background: isDarkMode ? '#1a1a1a' : '#ffffff',
        primaryColor: '#667eea',
        primaryTextColor: isDarkMode ? '#ffffff' : '#000000',
        primaryBorderColor: '#667eea',
        lineColor: '#667eea',
        secondaryColor: '#764ba2',
        tertiaryColor: '#f093fb',
        fontSize: '14px',
      },
      flowchart: {
        curve: 'basis',
        padding: 20,
        htmlLabels: true,
        useMaxWidth: true,
      },
      securityLevel: 'strict',
      maxTextSize: 50000,
    });

    // Render the diagram with timeout protection
    const renderDiagram = async () => {
      const timeoutId = setTimeout(() => {
        if (currentAttempt === renderAttemptRef.current) {
          setError('Diagram rendering timed out');
          setIsLoading(false);
          cleanupMermaidElements(renderId);
          cleanupAllOrphanedMermaid();
        }
      }, 10000); // 10 second timeout

      try {
        const sanitizedChart = sanitizeChart(chart);
        if (!sanitizedChart) {
          throw new Error('Empty diagram content');
        }

        const { svg } = await mermaid.render(renderId, sanitizedChart);

        clearTimeout(timeoutId);

        if (currentAttempt === renderAttemptRef.current) {
          // Post-process SVG to ensure it's contained properly
          const processedSvg = svg
            .replace(/width="[^"]*"/, 'width="100%"')
            .replace(/style="[^"]*max-width:[^;]*;?/g, (match) =>
              match.replace(/max-width:[^;]*;?/, 'max-width:100%;')
            );
          setSvgContent(processedSvg);
          setError(null);
          setIsLoading(false);

          // Cleanup any orphaned elements after successful render
          cleanupMermaidElements(renderId);
        }
      } catch (err) {
        clearTimeout(timeoutId);
        console.error('Mermaid rendering error:', err);

        // CRITICAL: Cleanup orphaned mermaid elements on error
        cleanupMermaidElements(renderId);
        cleanupAllOrphanedMermaid();

        if (currentAttempt === renderAttemptRef.current) {
          const errorMessage = err instanceof Error ? err.message : 'Failed to render diagram';
          // Truncate long error messages
          setError(errorMessage.length > 100 ? errorMessage.substring(0, 100) + '...' : errorMessage);
          setSvgContent('');
          setIsLoading(false);
        }
      }
    };

    renderDiagram();

    return () => {
      // Cleanup: increment attempt counter to ignore stale results
      renderAttemptRef.current++;
      // Cleanup any orphaned elements when component unmounts
      cleanupMermaidElements(renderIdRef.current);
      cleanupAllOrphanedMermaid();
    };
  }, [chart, isDarkMode, sanitizeChart]);

  if (error) {
    return (
      <div className={`mermaid-container ${isDarkMode ? 'dark' : ''}`}>
        <div className="mermaid-error">
          <span style={{ display: 'block', marginBottom: '4px', fontWeight: 600 }}>⚠ Diagram Error</span>
          {error}
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={`mermaid-container ${isDarkMode ? 'dark' : ''}`}>
        <div style={{ color: '#808080', fontSize: '13px' }}>Loading diagram...</div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`mermaid-container ${isDarkMode ? 'dark' : ''}`}
    >
      <div
        className="mermaid-svg-wrapper"
        dangerouslySetInnerHTML={{ __html: svgContent }}
      />
    </div>
  );
};

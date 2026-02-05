import React, { useState } from 'react';
import './GroupedToolCallsComponent.css';

// Tool call data structure for grouped display
interface GroupedToolCall {
  id: string;
  name: string;
  arguments?: string;
  result?: any;
  isStreaming?: boolean;
}

interface GroupedToolCallsComponentProps {
  toolCalls: GroupedToolCall[];
  isDarkMode?: boolean;
}

// Helper to format tool name for display (e.g., get_stock_quote -> Stock Quote)
const formatToolName = (name: string): string => {
  return name
    .replace(/^(get_|search_|fetch_)/, '') // Remove common prefixes
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

// Helper to extract key info from tool arguments
const extractKeyInfo = (name: string, args?: string): string => {
  if (!args) return '';
  try {
    const parsed = JSON.parse(args);
    // Extract the most relevant field (symbol, ticker, query, etc.)
    const key = parsed.symbol || parsed.ticker || parsed.query || parsed.tickers || '';
    return key ? `(${key})` : '';
  } catch {
    return '';
  }
};

// Get status indicator for a tool call
const getStatusIndicator = (tool: GroupedToolCall): { icon: string; color: string } => {
  if (tool.isStreaming) return { icon: '...', color: '#f59e0b' }; // Running
  if (tool.result) {
    try {
      const result = typeof tool.result === 'string' ? JSON.parse(tool.result) : tool.result;
      if (result.error) return { icon: 'x', color: '#ef4444' }; // Error
    } catch { /* ignore */ }
    return { icon: 'ok', color: '#10b981' }; // Success
  }
  return { icon: '?', color: '#6b7280' }; // Pending
};

export const GroupedToolCallsComponent: React.FC<GroupedToolCallsComponentProps> = ({ toolCalls, isDarkMode = false }) => {
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedTool, setSelectedTool] = useState<GroupedToolCall | null>(null);

  // Count completed vs running
  const completedCount = toolCalls.filter(t => t.result && !t.isStreaming).length;
  const runningCount = toolCalls.filter(t => t.isStreaming).length;

  const handleToolPress = (tool: GroupedToolCall) => {
    setSelectedTool(tool);
    setShowDetailsModal(true);
  };

  return (
    <div className={`grouped-tools-container ${isDarkMode ? 'dark' : ''}`}>
      {/* Header */}
      <div className="grouped-tools-header">
        <span className={`header-text ${isDarkMode ? 'dark' : ''}`}>
          Data Collection
        </span>
        <span className={`status-text ${isDarkMode ? 'dark' : ''}`}>
          {runningCount > 0 ? `${runningCount} running...` : `${completedCount}/${toolCalls.length} complete`}
        </span>
      </div>

      {/* Compact tool list */}
      <div className="tools-grid">
        {toolCalls.map((tool) => {
          const { icon, color } = getStatusIndicator(tool);
          const displayName = formatToolName(tool.name);
          const keyInfo = extractKeyInfo(tool.name, tool.arguments);

          return (
            <button
              key={tool.id}
              className={`tool-chip ${isDarkMode ? 'dark' : ''}`}
              onClick={() => handleToolPress(tool)}
            >
              <span className="status-icon" style={{ color }}>{icon}</span>
              <span className={`tool-name ${isDarkMode ? 'dark' : ''}`}>
                {displayName} {keyInfo}
              </span>
            </button>
          );
        })}
      </div>

      {/* Details Modal */}
      {showDetailsModal && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className={`modal-content ${isDarkMode ? 'dark' : ''}`} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className={`modal-title ${isDarkMode ? 'dark' : ''}`}>
                {selectedTool ? formatToolName(selectedTool.name) : 'Tool Details'}
              </span>
              <button className="close-button" onClick={() => setShowDetailsModal(false)}>
                Close
              </button>
            </div>
            <div className="modal-body">
              {selectedTool && (
                <>
                  <span className={`section-title ${isDarkMode ? 'dark' : ''}`}>Arguments</span>
                  <pre className={`code-text ${isDarkMode ? 'dark' : ''}`}>
                    {selectedTool.arguments ? JSON.stringify(JSON.parse(selectedTool.arguments), null, 2) : 'None'}
                  </pre>
                  <span className={`section-title ${isDarkMode ? 'dark' : ''}`}>Result</span>
                  <pre className={`code-text ${isDarkMode ? 'dark' : ''}`}>
                    {selectedTool.result
                      ? JSON.stringify(
                          typeof selectedTool.result === 'string'
                            ? JSON.parse(selectedTool.result)
                            : selectedTool.result,
                          null, 2
                        ).slice(0, 2000)
                      : selectedTool.isStreaming ? 'Running...' : 'Pending'}
                  </pre>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

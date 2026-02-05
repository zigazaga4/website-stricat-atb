'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Menu, MoreHorizontal, Activity, BarChart2, Zap, Settings, Shield } from 'lucide-react';

const FULL_RESPONSE = `**Technical Analysis Report: BTC/USD (4H Timeframe)**

**1. Trend Analysis**
The 4H chart indicates a strong **bullish continuation** pattern. Price action has successfully reclaimed the $42,000 support level and is currently consolidating above the 50-period EMA.

**2. Key Indicators**
*   **RSI (14):** 65.4 - Bullish momentum is present but not yet overbought. Room for further upside before exhaustion.
*   **MACD:** Bullish crossover confirmed on the histogram. Signal line is diverging upwards, indicating strengthening momentum.
*   **Bollinger Bands:** Price is riding the upper band ($43,500). A breakout above this level could trigger a volatility expansion.
*   **Volume:** buying volume has increased by 15% over the last 3 sessions, supporting the upward move.

**3. Support & Resistance**
*   **Immediate Resistance:** $43,500 (Upper BB)
*   **Major Resistance:** $44,200 (Weekly Pivot)
*   **Key Support:** $41,800 (50 EMA)

**Conclusion & Signal**
The confluence of indicators suggests a high probability of a breakout. 
**Signal:** BUY on dip to $42,500 | **Target:** $44,200 | **Stop:** $41,500`;

export default function TechnicalIndicatorsAnim() {
  const [inputText, setInputText] = useState('');
  const [showThinking, setShowThinking] = useState(true);
  const [showToolCall, setShowToolCall] = useState(false);
  const [showResponse, setShowResponse] = useState(false);
  const [displayedResponse, setDisplayedResponse] = useState('');
  const [toolStatus, setToolStatus] = useState<'running' | 'complete'>('running');
  
  // Streaming effect
  useEffect(() => {
    if (showResponse) {
      let currentIndex = 0;
      const interval = setInterval(() => {
        // Speed up typing: 5 chars per tick
        if (currentIndex <= FULL_RESPONSE.length) {
          setDisplayedResponse(FULL_RESPONSE.slice(0, currentIndex + 5));
          currentIndex += 5;
        } else {
          clearInterval(interval);
        }
      }, 5); // Faster interval
      return () => clearInterval(interval);
    }
  }, [showResponse]);

  useEffect(() => {
    // Faster Sequence:
    // 1. Thinking (0s)
    // 2. Tool Call (0.6s)
    // 3. Complete (1.2s)
    // 4. Response (1.5s)
    
    const toolTimer = setTimeout(() => {
      setShowThinking(false);
      setShowToolCall(true);
    }, 600);

    const completeTimer = setTimeout(() => {
      setToolStatus('complete');
    }, 1200);

    const responseTimer = setTimeout(() => {
      setShowResponse(true);
    }, 1500);

    return () => {
      clearTimeout(toolTimer);
      clearTimeout(completeTimer);
      clearTimeout(responseTimer);
    };
  }, []);

  // Styles injected directly to match App.css and components
  const styles = `
    .main-layout {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: row;
      background-color: #0f0f12;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #e4e4e7;
      overflow: hidden;
    }

    /* Left Chat Area */
    .chat-container {
      flex: 1;
      display: flex;
      flex-direction: column;
      border-right: 1px solid #27272a;
      position: relative;
    }

    /* Right Control Panel */
    .control-panel {
      width: 280px;
      background-color: #18181b;
      display: flex;
      flex-direction: column;
      border-left: 1px solid #27272a;
    }

    .panel-header {
      padding: 18px 20px;
      border-bottom: 1px solid #27272a;
      font-size: 14px;
      font-weight: 600;
      color: #fafafa;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .panel-content {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .panel-section {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .section-label {
      font-size: 12px;
      font-weight: 600;
      color: #71717a;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .status-card {
      background-color: #27272a;
      border-radius: 8px;
      padding: 12px;
      border: 1px solid #3f3f46;
    }

    .status-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .status-row:last-child {
      margin-bottom: 0;
    }

    .status-label {
      font-size: 13px;
      color: #a1a1aa;
    }

    .status-value {
      font-size: 13px;
      font-weight: 500;
      color: #fafafa;
    }

    .status-value.green { color: #10b981; }
    .status-value.blue { color: #6366f1; }

    .agent-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .agent-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px;
      background-color: #27272a;
      border-radius: 8px;
      border: 1px solid #3f3f46;
    }

    .agent-icon {
      width: 28px;
      height: 28px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: #3f3f46;
    }

    .agent-info {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .agent-name {
      font-size: 13px;
      font-weight: 500;
      color: #fafafa;
    }

    .agent-status {
      font-size: 11px;
      color: #10b981;
    }

    /* Header */
    .header {
      display: flex;
      align-items: center;
      padding: 18px 24px;
      background-color: #18181b;
      border-bottom: 1px solid #27272a;
    }

    .header-text {
      flex: 1;
      font-size: 18px;
      font-weight: 700;
      color: #fafafa;
      letter-spacing: -0.3px;
    }

    .options-button {
      padding: 8px 16px;
      border-radius: 20px;
      background-color: #27272a;
      color: #e4e4e7;
      border: 1px solid #3f3f46;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
    }

    .options-button:hover {
      background-color: #3f3f46;
    }

    /* Chat Area */
    .chat-messages {
      flex: 1;
      padding: 24px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    /* User Message */
    .user-message-container {
      align-self: flex-end;
      max-width: 80%;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 4px;
    }

    .user-message-text {
      background-color: #27272a;
      color: #fafafa;
      padding: 12px 16px;
      border-radius: 12px;
      border-top-right-radius: 4px;
      font-size: 15px;
      line-height: 1.5;
      border-left: 3px solid #6366f1;
    }

    .user-timestamp {
      font-size: 11px;
      color: #71717a;
    }

    /* AI Message */
    .ai-message-container {
      align-self: flex-start;
      max-width: 85%;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    /* Thinking Indicator (Dots) */
    .thinking-indicator-container {
      display: flex;
      flex-direction: row;
      align-items: center;
      padding: 12px 16px;
      background-color: #18181b;
      border-radius: 12px;
      border-top-left-radius: 4px;
      align-self: flex-start;
      width: fit-content;
    }

    .thinking-dots-container {
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 6px;
    }

    .thinking-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background-color: #818cf8;
      animation: thinking-pulse 1.4s ease-in-out infinite;
    }

    @keyframes thinking-pulse {
      0%, 80%, 100% { opacity: 0.3; transform: scale(0.8); }
      40% { opacity: 1; transform: scale(1); }
    }

    /* Grouped Tool Calls Styling - Matches GroupedToolCallsComponent.css */
    .grouped-tools-container {
      background-color: #f8fafc;
      border-radius: 12px;
      padding: 12px;
      margin: 4px 0;
      border: 1px solid #e2e8f0;
      width: 100%;
      max-width: 100%;
    }

    .grouped-tools-header {
      display: flex;
      flex-direction: row;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .header-text {
      font-size: 13px;
      font-weight: 600;
      color: #475569;
    }

    .status-text {
      font-size: 11px;
      color: #64748b;
    }

    .tools-grid {
      display: flex;
      flex-direction: row;
      flex-wrap: wrap;
      gap: 6px;
    }

    .tool-chip {
      display: flex;
      flex-direction: row;
      align-items: center;
      background-color: #fff;
      padding: 4px 8px;
      border-radius: 6px;
      border: 1px solid #e2e8f0;
      cursor: pointer;
      transition: all 0.2s;
    }

    .tool-chip:hover {
      background-color: #f1f5f9;
    }

    /* Dark Mode Override for Tool Chips (simulated inside container) */
    /* Based on user request: "4 small ones behind them on that big white one" - actually usually means dark chips on light bg if following "dark mode" component style inside light container, but user asked for "dark rectangle" behind them. 
       Let's stick to the EXACT CSS from GroupedToolCallsComponent.css for the dark theme variant of the chips if that's what's needed, or just dark style.
       User said: "you did not add any dark rectangle you should have had 4 small ones behind them on that big white one"
       This implies the chips themselves should be dark. */
    
    .tool-chip {
      background-color: #1e293b; /* Dark background for the chip */
      border-color: #334155;
      color: #e2e8f0;
    }

    .tool-chip:hover {
      background-color: #0f172a;
    }

    .tool-name {
      font-size: 11px;
      color: #e2e8f0; /* Light text for dark chip */
      max-width: 200px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .status-icon {
      font-size: 10px;
      font-weight: 700;
      margin-right: 4px;
      width: 16px;
      text-align: center;
    }

    /* Modal Styling */
    .modal-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 20px;
      z-index: 1000;
      backdrop-filter: blur(2px);
    }

    .modal-content {
      background-color: #1e293b; /* dark mode */
      border-radius: 16px;
      max-height: 80%;
      width: 100%;
      max-width: 500px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      border: 1px solid #334155;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);
    }

    .modal-header {
      display: flex;
      flex-direction: row;
      justify-content: space-between;
      align-items: center;
      padding: 16px;
      border-bottom: 1px solid #334155;
    }

    .modal-title {
      font-size: 16px;
      font-weight: 600;
      color: #f1f5f9;
    }

    .close-button {
      color: #3b82f6;
      font-size: 14px;
      font-weight: 500;
      background: none;
      border: none;
      cursor: pointer;
    }

    .modal-body {
      padding: 16px;
      overflow-y: auto;
    }

    .section-title {
      display: block;
      font-size: 12px;
      font-weight: 600;
      color: #94a3b8;
      margin-bottom: 4px;
      margin-top: 12px;
    }
    
    .section-title:first-child {
      margin-top: 0;
    }

    .code-text {
      font-size: 11px;
      font-family: monospace;
      color: #e2e8f0;
      background-color: #0f172a;
      padding: 10px;
      border-radius: 6px;
      white-space: pre-wrap;
      word-break: break-word;
      margin: 0;
      border: 1px solid #334155;
    }

    /* Markdown Content */
    .markdown-content {
      color: #e4e4e7;
      font-size: 15px;
      line-height: 1.6;
      background-color: #18181b;
      padding: 16px;
      border-radius: 12px;
      border-top-left-radius: 4px;
      white-space: pre-wrap;
    }

    .markdown-content p {
      margin-bottom: 12px;
    }
    
    .markdown-content p:last-child {
      margin-bottom: 0;
    }

    .markdown-content ul {
      margin: 12px 0;
      padding-left: 24px;
    }

    .markdown-content li {
      margin-bottom: 6px;
    }

    .markdown-content strong {
      color: #fafafa;
      font-weight: 600;
    }

    .ai-timestamp {
      font-size: 11px;
      color: #71717a;
      margin-left: 4px;
    }

    /* Input Area */
    .input-area {
      padding: 20px;
      background-color: #18181b;
      border-top: 1px solid #27272a;
    }

    .input-container {
      display: flex;
      align-items: center;
      gap: 12px;
      background-color: #27272a;
      border-radius: 12px;
      padding: 8px 16px;
      border: 1px solid #3f3f46;
    }

    .input-field {
      flex: 1;
      background: transparent;
      border: none;
      color: #fafafa;
      font-size: 15px;
      padding: 8px 0;
      outline: none;
    }

    .input-field::placeholder {
      color: #71717a;
    }

    .send-button {
      background-color: #6366f1;
      color: white;
      border: none;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .send-button:hover {
      background-color: #4f46e5;
    }

    .tool-button {
      color: #a1a1aa;
      background: none;
      border: none;
      cursor: pointer;
      padding: 4px;
    }

    .tool-button:hover {
      color: #e4e4e7;
    }
  `;

  return (
    <div className="main-layout">
      <style>{styles}</style>
      
      {/* Left Chat Area */}
      <div className="chat-container">
        {/* Header */}
        <header className="header">
          <span className="header-text">AllTradeBots</span>
          <button className="options-button">
            <MoreHorizontal size={16} />
            Options
          </button>
        </header>

        {/* Messages Area */}
        <div className="chat-messages">
          {/* User Message */}
          <motion.div 
            className="user-message-container"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="user-message-text">
              Analyze technical indicators for BTC/USD on the 4H timeframe.
            </div>
            <span className="user-timestamp">10:42 AM</span>
          </motion.div>

          {/* AI Response Container */}
          <div className="ai-message-container">
            
            {/* Thinking Indicator (Dots) */}
            <AnimatePresence>
              {showThinking && (
                <motion.div 
                  className="thinking-indicator-container"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="thinking-dots-container">
                    <span className="thinking-dot" style={{ animationDelay: '0ms' }} />
                    <span className="thinking-dot" style={{ animationDelay: '200ms' }} />
                    <span className="thinking-dot" style={{ animationDelay: '400ms' }} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Grouped Tool Call Visualization */}
            {showToolCall && (
              <motion.div 
                className="grouped-tools-container"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="grouped-tools-header">
                  <span className="header-text">Data Collection</span>
                  <span className="status-text">
                    {toolStatus === 'running' ? '4 running...' : '4/4 complete'}
                  </span>
                </div>
                <div className="tools-grid">
                  <div className="tool-chip">
                    <span 
                      className="status-icon" 
                      style={{ color: toolStatus === 'running' ? '#f59e0b' : '#10b981' }}
                    >
                      {toolStatus === 'running' ? '...' : 'ok'}
                    </span>
                    <span className="tool-name">Technical Analysis (BTC/USD)</span>
                  </div>
                  <div className="tool-chip">
                    <span 
                      className="status-icon" 
                      style={{ color: toolStatus === 'running' ? '#f59e0b' : '#10b981' }}
                    >
                      {toolStatus === 'running' ? '...' : 'ok'}
                    </span>
                    <span className="tool-name">Order Book Depth</span>
                  </div>
                  <div className="tool-chip">
                    <span 
                      className="status-icon" 
                      style={{ color: toolStatus === 'running' ? '#f59e0b' : '#10b981' }}
                    >
                      {toolStatus === 'running' ? '...' : 'ok'}
                    </span>
                    <span className="tool-name">Sentiment Analysis</span>
                  </div>
                  <div className="tool-chip">
                    <span 
                      className="status-icon" 
                      style={{ color: toolStatus === 'running' ? '#f59e0b' : '#10b981' }}
                    >
                      {toolStatus === 'running' ? '...' : 'ok'}
                    </span>
                    <span className="tool-name">Funding Rates</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* AI Content with Streaming */}
            {showResponse && (
              <motion.div 
                className="markdown-content"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <div style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>
                  {displayedResponse}
                  {displayedResponse.length < FULL_RESPONSE.length && (
                    <span style={{ display: 'inline-block', width: '6px', height: '14px', backgroundColor: '#6366f1', marginLeft: '2px', verticalAlign: 'middle', animation: 'blink 1s infinite' }} />
                  )}
                </div>
              </motion.div>
            )}
            
            {showResponse && (
              <motion.span 
                className="ai-timestamp"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                10:42 AM
              </motion.span>
            )}
          </div>
        </div>

        {/* Input Area */}
        <div className="input-area">
          <div className="input-container">
            <button className="tool-button">
              <Menu size={20} />
            </button>
            <input 
              type="text" 
              className="input-field" 
              placeholder="Ask anything about the markets..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
            <button className="send-button">
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Right Control Panel */}
      <div className="control-panel">
        <div className="panel-header">
          <Activity size={16} className="text-indigo-400" />
          <span>Control Panel</span>
        </div>
        <div className="panel-content">
          <div className="panel-section">
            <span className="section-label">Active Agents</span>
            <div className="agent-list">
              <div className="agent-item">
                <div className="agent-icon">
                  <BarChart2 size={16} className="text-indigo-400" />
                </div>
                <div className="agent-info">
                  <span className="agent-name">Technical Analyst</span>
                  <span className="agent-status">Active • Monitoring</span>
                </div>
              </div>
              <div className="agent-item">
                <div className="agent-icon">
                  <Zap size={16} className="text-yellow-400" />
                </div>
                <div className="agent-info">
                  <span className="agent-name">Risk Manager</span>
                  <span className="agent-status">Active • Standing by</span>
                </div>
              </div>
            </div>
          </div>

          <div className="panel-section">
            <span className="section-label">System Status</span>
            <div className="status-card">
              <div className="status-row">
                <span className="status-label">API Latency</span>
                <span className="status-value green">45ms</span>
              </div>
              <div className="status-row">
                <span className="status-label">Data Feed</span>
                <span className="status-value green">Connected</span>
              </div>
              <div className="status-row">
                <span className="status-label">Active Orders</span>
                <span className="status-value blue">0</span>
              </div>
            </div>
          </div>

          <div className="panel-section">
            <span className="section-label">Session Info</span>
            <div className="status-card">
              <div className="status-row">
                <span className="status-label">Mode</span>
                <span className="status-value">Autonomous</span>
              </div>
              <div className="status-row">
                <span className="status-label">Risk Level</span>
                <span className="status-value">Moderate</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

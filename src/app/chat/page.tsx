'use client';

import React, { useState, useCallback, useEffect } from 'react';
import '@chatscope/chat-ui-kit-styles/dist/default/styles.min.css';
import {
  MainContainer,
  ChatContainer,
  MessageList,
  Message,
  MessageInput,
  TypingIndicator,
  Avatar,
  ConversationHeader,
} from '@chatscope/chat-ui-kit-react';

interface ChatMessage {
  id: string;
  message: string;
  sender: 'user' | 'assistant';
  direction: 'incoming' | 'outgoing';
  position: 'single' | 'first' | 'normal' | 'last';
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      message: "Hello! I'm AllTradeBot AI, your intelligent trading companion. I'm here to help you learn about our platform and answer any questions you might have about our AI-powered trading technology. How can I assist you today?",
      sender: 'assistant',
      direction: 'incoming',
      position: 'single'
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);

  // Initialize session on mount
  useEffect(() => {
    const storedSessionId = sessionStorage.getItem('chatSessionId');
    if (storedSessionId) {
      setSessionId(storedSessionId);
    }
  }, []);

  const handleSend = useCallback(async (messageText: string) => {
    if (!messageText.trim()) return;

    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      message: messageText,
      sender: 'user',
      direction: 'outgoing',
      position: 'single'
    };
    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    // Create placeholder for assistant message
    const assistantMessageId = (Date.now() + 1).toString();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: messageText,
          session_id: sessionId,
          stream: true
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Get session ID from header if available
      const newSessionId = response.headers.get('X-Session-Id');
      if (newSessionId && newSessionId !== sessionId) {
        setSessionId(newSessionId);
        sessionStorage.setItem('chatSessionId', newSessionId);
      }

      // Handle SSE streaming
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let accumulatedMessage = '';

      if (reader) {
        // Add empty assistant message that we'll update
        setMessages(prev => [...prev, {
          id: assistantMessageId,
          message: '',
          sender: 'assistant',
          direction: 'incoming',
          position: 'single'
        }]);
        setIsTyping(false);

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));

                if (data.error) {
                  console.error('Stream error:', data.error);
                  accumulatedMessage = 'Sorry, an error occurred. Please try again.';
                  break;
                }

                if (data.content) {
                  accumulatedMessage += data.content;
                  // Update the message in real-time
                  setMessages(prev => prev.map(msg =>
                    msg.id === assistantMessageId
                      ? { ...msg, message: accumulatedMessage }
                      : msg
                  ));
                }

                if (data.done && data.session_id) {
                  setSessionId(data.session_id);
                  sessionStorage.setItem('chatSessionId', data.session_id);
                }
              } catch {
                // Skip non-JSON lines
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      setIsTyping(false);

      // Add error message
      setMessages(prev => [...prev, {
        id: assistantMessageId,
        message: 'Sorry, I encountered an error connecting to the server. Please check your connection and try again.',
        sender: 'assistant',
        direction: 'incoming',
        position: 'single'
      }]);
    }
  }, [sessionId]);

  const handleNewChat = useCallback(() => {
    setMessages([{
      id: '1',
      message: "Hello! I'm AllTradeBot AI, your intelligent trading companion. I'm here to help you learn about our platform and answer any questions you might have about our AI-powered trading technology. How can I assist you today?",
      sender: 'assistant',
      direction: 'incoming',
      position: 'single'
    }]);
    setSessionId(null);
    sessionStorage.removeItem('chatSessionId');
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-black/80 text-white">
      {/* Chat Container */}
      <main className="flex-1 flex flex-col" style={{ height: '100vh' }}>
        <div className="flex-1 flex flex-col" style={{ height: '100%' }}>
          <MainContainer style={{ border: 'none', backgroundColor: 'transparent' }}>
            <ChatContainer style={{ backgroundColor: 'transparent' }}>
              <ConversationHeader style={{ backgroundColor: '#1e293b', borderBottom: '1px solid #334155' }}>
                <ConversationHeader.Content>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                      </svg>
                    </div>
                    <div>
                      <h1 className="text-lg font-semibold text-white">AllTradeBot AI Assistant</h1>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                        <span className="text-sm text-slate-400">Online - Powered by Grok 4</span>
                      </div>
                    </div>
                  </div>
                </ConversationHeader.Content>
                <ConversationHeader.Actions>
                  <button
                    onClick={handleNewChat}
                    className="text-sm text-slate-400 hover:text-white px-3 py-1 rounded-lg hover:bg-slate-700 transition-colors"
                  >
                    New Chat
                  </button>
                </ConversationHeader.Actions>
              </ConversationHeader>

              <MessageList
                typingIndicator={isTyping ? <TypingIndicator content="AllTradeBot AI is thinking..." /> : null}
                style={{ backgroundColor: '#1e293b' }}
              >
                {messages.map((msg) => (
                  <Message
                    key={msg.id}
                    model={{
                      message: msg.message,
                      sender: msg.sender,
                      direction: msg.direction,
                      position: msg.position
                    }}
                    style={{
                      marginBottom: '1rem'
                    }}
                  >
                    {msg.sender === 'assistant' && (
                      <Avatar>
                        <div className="w-full h-full rounded-full bg-indigo-500 flex items-center justify-center">
                          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                        </div>
                      </Avatar>
                    )}
                  </Message>
                ))}
              </MessageList>

              <MessageInput
                placeholder="Type your question here..."
                onSend={handleSend}
                attachButton={false}
                style={{
                  backgroundColor: '#0f172a',
                  borderTop: '1px solid #334155'
                }}
              />
            </ChatContainer>
          </MainContainer>

          <div className="bg-slate-900 px-4 py-2 text-center">
            <p className="text-xs text-slate-500">
              Press Enter to send. Your conversations are encrypted and secure.
            </p>
          </div>
        </div>
      </main>

      <style jsx global>{`
        /* Override chatscope styles for dark theme */
        .cs-main-container {
          height: 100% !important;
        }

        .cs-chat-container {
          height: 100% !important;
        }

        .cs-message-list {
          background-color: #1e293b !important;
          padding: 1rem !important;
        }

        .cs-message__content {
          background-color: #334155 !important;
          color: #e2e8f0 !important;
          border-radius: 1rem !important;
          padding: 0.75rem 1rem !important;
        }

        .cs-message--outgoing .cs-message__content {
          background-color: #6366f1 !important;
          color: white !important;
        }

        .cs-message-input {
          background-color: #0f172a !important;
          border-top: 1px solid #334155 !important;
        }

        .cs-message-input__content-editor-wrapper {
          background-color: #1e293b !important;
          border-radius: 0.75rem !important;
          border: 1px solid #475569 !important;
        }

        .cs-message-input__content-editor {
          background-color: transparent !important;
          color: white !important;
        }

        .cs-message-input__content-editor-container {
          background-color: transparent !important;
        }

        .cs-button--send {
          background-color: #6366f1 !important;
          color: white !important;
          border-radius: 0.5rem !important;
        }

        .cs-button--send:hover {
          background-color: #6366f1 !important;
        }

        .cs-typing-indicator {
          background-color: #334155 !important;
          color: #94a3b8 !important;
        }

        .cs-typing-indicator__dot {
          background-color: #6366f1 !important;
        }

        .cs-conversation-header {
          background-color: #0f172a !important;
          border-bottom: 1px solid #334155 !important;
          padding: 1rem !important;
        }

        .cs-conversation-header__content {
          color: white !important;
        }

        .cs-avatar {
          width: 32px !important;
          height: 32px !important;
          min-width: 32px !important;
          min-height: 32px !important;
        }

        .cs-message-input__tools {
          background-color: #0f172a !important;
        }

        /* Placeholder text */
        .cs-message-input__content-editor[data-placeholder]::before {
          color: #64748b !important;
        }
      `}</style>
    </div>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import {
  GearIcon,
  ChartIcon,
  EyeIcon,
  CheckIcon,
  CloseIcon,
  CheckCircleIcon,
  CloseCircleIcon,
  DocumentIcon,
  ExpandIcon,
  NarratorIcon
} from './icons/SvgIcons';
import { API_ENDPOINTS, buildUrl } from '../config/api';
import { authService } from '../services/authService';
import { MermaidDiagram } from './MermaidDiagram';
import { useNotification } from './notifications';
import './ToolCallComponent.css';

interface ToolCallComponentProps {
  toolCallId?: string;
  toolName?: string;
  toolArguments?: string;
  toolResult?: any;
  isComplete: boolean;
  requiresApproval?: boolean;
  approvalStatus?: 'pending' | 'approved' | 'rejected';
  narratorMessages?: string[]; // Array of narrator messages
  onApprove?: (toolCallId: string) => void;
  onReject?: (toolCallId: string) => void;
}

export const ToolCallComponent: React.FC<ToolCallComponentProps> = ({
  toolCallId,
  toolName,
  toolArguments,
  toolResult,
  isComplete,
  requiresApproval,
  approvalStatus,
  narratorMessages = [],
  onApprove,
  onReject,
}) => {
  const { alert } = useNotification();
  const [showModal, setShowModal] = useState(false);
  const [showNarrationModal, setShowNarrationModal] = useState(false);
  const [isDownloadingPDF, setIsDownloadingPDF] = useState(false);
  // State for slide animation of narration
  const [isSliding, setIsSliding] = useState(false);
  const prevNarratorCountRef = useRef(narratorMessages.length);

  // Trigger slide animation when new narration arrives
  useEffect(() => {
    if (narratorMessages.length > prevNarratorCountRef.current) {
      setIsSliding(true);
      const timer = setTimeout(() => setIsSliding(false), 500);
      prevNarratorCountRef.current = narratorMessages.length;
      return () => clearTimeout(timer);
    }
    prevNarratorCountRef.current = narratorMessages.length;
  }, [narratorMessages.length]);

  // Get the latest narration message (first in array since they are ordered newest first)
  const latestNarration = narratorMessages.length > 0 ? narratorMessages[0] : null;

  // Parse mermaid diagrams from the latest narration
  const parseNarrationContent = (message: string) => {
    const mermaidRegex = /```mermaid\n([\s\S]*?)```/g;
    const parts: Array<{ type: 'text' | 'mermaid'; content: string }> = [];
    let lastIndex = 0;
    let match;

    while ((match = mermaidRegex.exec(message)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ type: 'text', content: message.substring(lastIndex, match.index) });
      }
      parts.push({ type: 'mermaid', content: match[1] });
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < message.length) {
      parts.push({ type: 'text', content: message.substring(lastIndex) });
    }

    if (parts.length === 0) {
      parts.push({ type: 'text', content: message });
    }

    return parts;
  };

  // Extract request text - handle both complete and streaming states
  let requestText = '';
  try {
    if (toolArguments) {
      // Parse the arguments
      let parsedArgs = typeof toolArguments === 'string' ? JSON.parse(toolArguments) : toolArguments;

      // If the parsed result is a string (double-encoded JSON), parse again
      if (typeof parsedArgs === 'string') {
        parsedArgs = JSON.parse(parsedArgs);
      }

      // Extract the investment_request field
      requestText = parsedArgs.investment_request || '';
    }
  } catch (e) {
    // If parsing fails, it might be incomplete JSON during streaming
    requestText = '';
  }

  const handleApprove = () => {
    if (toolCallId && onApprove) {
      onApprove(toolCallId);
      setShowModal(false);
    }
  };

  const handleReject = () => {
    if (toolCallId && onReject) {
      onReject(toolCallId);
      setShowModal(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!toolCallId) {
      alert('Error: Tool call ID not available');
      return;
    }

    try {
      setIsDownloadingPDF(true);

      // Get auth session
      const { session } = await authService.getSession();
      if (!session) {
        alert('Error: Please sign in to download reports');
        return;
      }

      // Build PDF URL
      const pdfUrl = buildUrl(API_ENDPOINTS.AGENT_EXECUTION_PDF(toolCallId));

      // Download PDF using fetch with authentication
      const response = await fetch(pdfUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      // Get PDF blob and trigger download
      const blob = await response.blob();
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
      const filename = `investment-analysis-${timestamp}.pdf`;

      // Create download link and trigger download
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      alert(`Success: PDF report downloaded as ${filename}`);
    } catch (error: unknown) {
      console.error('PDF download error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to download PDF report';
      alert(`Error: ${errorMessage}`);
    } finally {
      setIsDownloadingPDF(false);
    }
  };

  if (!requiresApproval) {
    return (
      <div className="simple-container">
        <div className="simple-icon">
          <GearIcon size={16} color="#667eea" />
        </div>
        <span className="simple-text">{toolName}</span>
        {!isComplete && <div className="simple-pulse" />}
      </div>
    );
  }

  return (
    <>
      <div className="tool-call-container">
        <div className="gradient-border">
          <div className="inner-container">
            {/* Header Row with Status and Eye Icon */}
            <div className="header-row">
              {/* Status Badge */}
              {approvalStatus === 'pending' && (
                <div className="pending-badge">
                  <div className="badge-dot" />
                  <span className="badge-text">APPROVAL REQUIRED</span>
                </div>
              )}
              {approvalStatus === 'approved' && (
                <div className="approved-badge">
                  <CheckCircleIcon size={14} color="#10b981" />
                  <span className="badge-text-approved">APPROVED</span>
                </div>
              )}
              {approvalStatus === 'rejected' && (
                <div className="rejected-badge">
                  <CloseCircleIcon size={14} color="#ef4444" />
                  <span className="badge-text-rejected">REJECTED</span>
                </div>
              )}

              {/* Action Icons */}
              <div className="action-icons">
                {/* PDF Download Icon */}
                {isComplete && approvalStatus === 'approved' && (
                  <button className="pdf-button" onClick={handleDownloadPDF} disabled={isDownloadingPDF}>
                    <DocumentIcon size={20} color={isDownloadingPDF ? '#9ca3af' : '#667eea'} />
                  </button>
                )}

                {/* Eye Icon */}
                {requestText && (
                  <button className="eye-button" onClick={() => setShowModal(true)}>
                    <EyeIcon size={20} color="#667eea" />
                  </button>
                )}
              </div>
            </div>

            {/* Title */}
            <div className="title-row">
              <div className="icon-circle">
                <ChartIcon size={20} color="#667eea" />
              </div>
              <span className="title">Investment Analysis Request</span>
            </div>

            {/* Request Preview - Show actual text */}
            {requestText && (
              <div className="preview-container">
                <p className="preview">{requestText}</p>
              </div>
            )}

            {/* Latest Narration Display - Inline Slide */}
            {latestNarration && (
              <div className={`narration-slide-container ${isSliding ? 'sliding' : ''}`}>
                <div className="narration-slide-header">
                  <div className="narration-slide-header-left">
                    <span className="narration-slide-label">Team Update</span>
                    <span className="narration-slide-count">{narratorMessages.length} updates</span>
                  </div>
                  <button className="narration-expand-button" onClick={() => setShowNarrationModal(true)}>
                    <ExpandIcon size={14} color="#667eea" />
                    <span className="narration-expand-text">Expand</span>
                  </button>
                </div>
                <div className="narration-slide-content">
                  {parseNarrationContent(latestNarration).map((part, partIndex) =>
                    part.type === 'mermaid' ? (
                      <MermaidDiagram key={partIndex} chart={part.content} isDarkMode={true} />
                    ) : (
                      <ReactMarkdown key={partIndex} remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                        {part.content}
                      </ReactMarkdown>
                    )
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            {approvalStatus === 'pending' && (
              <div className="approval-buttons">
                <button className="reject-button" onClick={handleReject}>
                  <CloseIcon size={16} color="#ef4444" />
                  <span>Reject</span>
                </button>
                <button className="approve-button" onClick={handleApprove}>
                  <CheckIcon size={16} color="#ffffff" />
                  <span>Approve</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal with Markdown */}
      {showModal && (
        <div className="tool-call-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="tool-call-modal-content" onClick={e => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="tool-call-modal-header">
              <div className="tool-call-modal-title-row">
                <div className="tool-call-modal-icon-circle">
                  <ChartIcon size={18} color="#ffffff" />
                </div>
                <span className="tool-call-modal-title">Investment Request Details</span>
              </div>
              <button className="tool-call-close-button" onClick={() => setShowModal(false)}>
                <CloseIcon size={20} color="#808080" />
              </button>
            </div>

            {/* Modal Body with Markdown */}
            <div className="tool-call-modal-body">
              {requestText ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                  {requestText}
                </ReactMarkdown>
              ) : (
                <span className="loading-text">Loading request details...</span>
              )}
            </div>

            {/* Modal Footer - Only show approve/reject buttons if still pending */}
            {approvalStatus === 'pending' && (
              <div className="tool-call-modal-footer">
                <button className="tool-call-reject-button" onClick={handleReject}>
                  <CloseIcon size={18} color="#ef4444" />
                  <span>Reject</span>
                </button>
                <button className="tool-call-approve-button" onClick={handleApprove}>
                  <CheckIcon size={18} color="#ffffff" />
                  <span>Approve & Execute</span>
                </button>
              </div>
            )}

            {/* Modal Footer - Show status message if approved or rejected */}
            {approvalStatus === 'approved' && (
              <div className="tool-call-modal-footer">
                <div className="status-message-container">
                  <CheckCircleIcon size={20} color="#10b981" />
                  <span className="status-message-approved">Request Approved - Analysis in Progress</span>
                </div>
              </div>
            )}

            {approvalStatus === 'rejected' && (
              <div className="tool-call-modal-footer">
                <div className="status-message-container">
                  <CloseCircleIcon size={20} color="#ef4444" />
                  <span className="status-message-rejected">Request Rejected</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Narration Full Modal */}
      {showNarrationModal && narratorMessages.length > 0 && (
        <div className="narration-modal-overlay" onClick={() => setShowNarrationModal(false)}>
          <div className="narration-modal-content" onClick={e => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="narration-modal-header">
              <div className="narration-modal-title-row">
                <div className="narration-modal-icon">
                  <NarratorIcon size={20} color="#ffffff" />
                </div>
                <span className="narration-modal-title">Team Updates</span>
                <span className="narration-modal-subtitle">{narratorMessages.length} updates</span>
              </div>
              <button className="narration-modal-close" onClick={() => setShowNarrationModal(false)}>
                <CloseIcon size={20} color="#808080" />
              </button>
            </div>

            {/* Modal Body - Show all narrations */}
            <div className="narration-modal-body">
              {narratorMessages.map((message, index) => (
                <div key={index} style={{ marginBottom: index < narratorMessages.length - 1 ? '24px' : 0 }}>
                  {index > 0 && (
                    <div style={{
                      height: '1px',
                      background: 'rgba(102, 126, 234, 0.2)',
                      margin: '0 0 24px 0'
                    }} />
                  )}
                  {parseNarrationContent(message).map((part, partIndex) =>
                    part.type === 'mermaid' ? (
                      <MermaidDiagram key={`${index}-${partIndex}`} chart={part.content} isDarkMode={true} />
                    ) : (
                      <ReactMarkdown
                        key={`${index}-${partIndex}`}
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeRaw]}
                      >
                        {part.content}
                      </ReactMarkdown>
                    )
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </>
  );
};

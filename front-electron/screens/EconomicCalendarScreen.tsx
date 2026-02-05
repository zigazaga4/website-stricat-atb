/**
 * EconomicCalendarScreen - Display Economic Calendar Events
 * Shows upcoming macroeconomic events (GDP, employment data, interest rate decisions, etc.)
 * with impact levels, times, and actual/estimate/previous values
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, RefreshCw, Calendar, Clock, Filter, Globe, TrendingUp, TrendingDown, Minus, ExternalLink, Cpu, X, Download, BookOpen, Trash2, AlertCircle, CheckCircle, Loader, ChevronLeft, ChevronRight } from 'react-feather';
import './EconomicCalendarScreen.css';
import { API_ENDPOINTS, buildUrl } from '../config/api';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { jsPDF } from 'jspdf';
import { supabase } from '../services/authService';

// Economic event interface from FMP API
interface EconomicEvent {
  country: string;
  event: string;
  date: string;       // FMP uses 'date' instead of 'time'
  impact: string;     // "Low" | "Medium" | "High"
  actual: number | null;
  estimate: number | null;
  previous: number | null;  // FMP uses 'previous' instead of 'prev'
  change: number | null;
  changePercentage: number | null;
  unit?: string;
}

// Time range filter options
type TimeRangeFilter = 'TODAY' | '1W' | '2W' | '1M';

// Impact filter options
type ImpactFilter = 'ALL' | 'HIGH' | 'MEDIUM' | 'LOW';

// Country filter options
type CountryFilter = 'ALL' | 'US' | 'EU' | 'GB' | 'JP' | 'CN';

// Synthesis history item interface
interface SynthesisHistoryItem {
  id: string;
  created_at: string;
  date_range_from: string;
  date_range_to: string;
  impact_filter: string;
  country_filter: string;
  status: 'processing' | 'completed' | 'failed';
  events_count: number;
  tool_calls_executed: number;
  error_message?: string;
  synthesis_text?: string;
}

interface EconomicCalendarScreenProps {
  onClose: () => void;
  isDarkMode?: boolean;
}

// Country flag emojis
const COUNTRY_FLAGS: Record<string, string> = {
  US: '\ud83c\uddfa\ud83c\uddf8',
  EU: '\ud83c\uddea\ud83c\uddfa',
  GB: '\ud83c\uddec\ud83c\udde7',
  UK: '\ud83c\uddec\ud83c\udde7',
  JP: '\ud83c\uddef\ud83c\uddf5',
  CN: '\ud83c\udde8\ud83c\uddf3',
  DE: '\ud83c\udde9\ud83c\uddea',
  FR: '\ud83c\uddeb\ud83c\uddf7',
  CA: '\ud83c\udde8\ud83c\udde6',
  AU: '\ud83c\udde6\ud83c\uddfa',
  NZ: '\ud83c\uddf3\ud83c\uddff',
  CH: '\ud83c\udde8\ud83c\udded',
};

// Get date range based on filter
const getDateRange = (filter: TimeRangeFilter): { from: string; to: string } => {
  const today = new Date();
  const from = new Date(today);
  const to = new Date(today);

  switch (filter) {
    case 'TODAY':
      // Just today
      break;
    case '1W':
      to.setDate(to.getDate() + 7);
      break;
    case '2W':
      to.setDate(to.getDate() + 14);
      break;
    case '1M':
      to.setMonth(to.getMonth() + 1);
      break;
  }

  return {
    from: from.toISOString().split('T')[0],
    to: to.toISOString().split('T')[0]
  };
};

export const EconomicCalendarScreen: React.FC<EconomicCalendarScreenProps> = ({ onClose, isDarkMode = false }) => {
  const [userId, setUserId] = useState<string | null>(null);
  const [events, setEvents] = useState<EconomicEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeRangeFilter, setTimeRangeFilter] = useState<TimeRangeFilter>('1W');
  const [impactFilter, setImpactFilter] = useState<ImpactFilter>('ALL');
  const [countryFilter, setCountryFilter] = useState<CountryFilter>('ALL');
  const [selectedEvent, setSelectedEvent] = useState<EconomicEvent | null>(null);

  // AI Synthesis state
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [synthesis, setSynthesis] = useState<string | null>(null);
  const [showSynthesisModal, setShowSynthesisModal] = useState(false);
  const [synthesisError, setSynthesisError] = useState<string | null>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [synthesisStatus, setSynthesisStatus] = useState<string | null>(null);
  const [currentTool, setCurrentTool] = useState<string | null>(null);
  const synthesisResultRef = useRef<HTMLDivElement>(null);

  // Synthesis History state
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showHistoryPanel, setShowHistoryPanel] = useState(true); // Side panel visible by default
  const [synthesisHistory, setSynthesisHistory] = useState<SynthesisHistoryItem[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [selectedHistorySynthesis, setSelectedHistorySynthesis] = useState<SynthesisHistoryItem | null>(null);
  const [activeSynthesisId, setActiveSynthesisId] = useState<string | null>(null);
  const [canLeaveMessage, setCanLeaveMessage] = useState(false);
  const [isDeletingSynthesis, setIsDeletingSynthesis] = useState<string | null>(null);

  // Get user ID from session on mount
  useEffect(() => {
    const getUserId = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUserId(session?.user?.id || null);
    };
    getUserId();
  }, []);

  // Load synthesis history when userId becomes available
  useEffect(() => {
    if (userId) {
      const loadHistory = async () => {
        setIsLoadingHistory(true);
        try {
          const url = buildUrl(`${API_ENDPOINTS.ECONOMIC_CALENDAR_SYNTHESIS}?userId=${userId}`);
          const response = await fetch(url);
          if (response.ok) {
            const data = await response.json();
            setSynthesisHistory(data.data || []);
          }
        } catch (err) {
          console.error('[EconomicCalendar] Failed to fetch history:', err);
        } finally {
          setIsLoadingHistory(false);
        }
      };
      loadHistory();
    }
  }, [userId]);

  // Download synthesis as PDF using jsPDF directly (no html2canvas)
  const downloadSynthesisAsPdf = useCallback(async () => {
    if (!synthesis) {
      console.error('[PDF] No synthesis content to download');
      return;
    }

    setIsDownloadingPdf(true);

    try {
      const today = new Date().toISOString().split('T')[0];
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 15;
      const maxWidth = pageWidth - margin * 2;
      let y = margin;

      // Helper to replace emojis and special characters with text equivalents
      const cleanEmojis = (text: string): string => {
        return text
          // Bullet points and special chars first
          .replace(/•/g, '-')
          .replace(/·/g, '-')
          // Arrows and indicators
          .replace(/!'|↗|⬆/g, '^')
          .replace(/!"|↘|⬇/g, 'v')
          .replace(/!•|→|➡/g, '->')
          .replace(/'L/g, '[X]')
          .replace(/'/g, '[OK]')
          // Broken encoding patterns (order matters - longer patterns first)
          .replace(/Ø=ÜÊ/g, '')
          .replace(/Ø=Ý4/g, '[!]')
          .replace(/Ø=ß¯/g, '')
          .replace(/Ø=ßá/g, '')
          .replace(/Ø=Ü¡/g, '')
          .replace(/Ø=ÜÈ/g, '')
          .replace(/Ø=Ü/g, '')
          .replace(/Ø=/g, '')
          // Other special chars
          .replace(/&\s*þ/g, '[!]')
          .replace(/þ/g, '')
          // Common emojis
          .replace(/📊/g, '')
          .replace(/📈/g, '^')
          .replace(/📉/g, 'v')
          .replace(/💡/g, '*')
          .replace(/⚠️/g, '[!]')
          .replace(/✅/g, '[OK]')
          .replace(/❌/g, '[X]')
          .replace(/🔧/g, '')
          .replace(/🎯/g, '')
          .replace(/💰/g, '$')
          .replace(/🏦/g, '')
          .replace(/🌍/g, '')
          .replace(/🌐/g, '')
          // Remove any remaining problematic Unicode characters
          .replace(/[\u{1F300}-\u{1F9FF}]/gu, '')
          .replace(/[\u{2600}-\u{26FF}]/gu, '')
          .replace(/[\u{2700}-\u{27BF}]/gu, '')
          .replace(/[\u0080-\u00BF]/g, '')
          .replace(/[^\x20-\x7E\n\r\t]/g, '');
      };

      // Helper to strip markdown formatting
      const stripMarkdown = (text: string): string => {
        let result = text;
        // Bold with ** (run multiple times to catch nested)
        for (let j = 0; j < 3; j++) {
          result = result.replace(/\*\*(.+?)\*\*/g, '$1');
        }
        // Bold with __
        for (let j = 0; j < 3; j++) {
          result = result.replace(/__(.+?)__/g, '$1');
        }
        // Italic with single * (but not at start of line which is bullet)
        result = result.replace(/(\S)\*([^*\n]+)\*(\S)/g, '$1$2$3');
        result = result.replace(/(\S)\*([^*\n]+)\*$/gm, '$1$2');
        result = result.replace(/^\*([^*\n]+)\*(\S)/gm, '$1$2');
        // Italic with single _
        result = result.replace(/(\S)_([^_\n]+)_(\S)/g, '$1$2$3');
        result = result.replace(/(\S)_([^_\n]+)_$/gm, '$1$2');
        result = result.replace(/^_([^_\n]+)_(\S)/gm, '$1$2');
        // Inline code
        result = result.replace(/`([^`]+)`/g, '$1');
        // Strikethrough
        result = result.replace(/~~(.+?)~~/g, '$1');
        // Clean up any remaining asterisks that look like formatting
        result = result.replace(/^\*\*|\*\*$/g, '');
        return result;
      };

      // Helper to add new page if needed
      const checkPageBreak = (neededHeight: number) => {
        if (y + neededHeight > pageHeight - margin) {
          pdf.addPage();
          y = margin;
        }
      };

      // Helper to render text with word wrap
      const renderText = (text: string, fontSize: number, isBold = false, color = '#000000') => {
        const cleanText = cleanEmojis(stripMarkdown(text));
        pdf.setFontSize(fontSize);
        pdf.setFont('helvetica', isBold ? 'bold' : 'normal');
        pdf.setTextColor(color);

        const lines = pdf.splitTextToSize(cleanText, maxWidth);
        const lineHeight = fontSize * 0.4;

        for (const line of lines) {
          checkPageBreak(lineHeight);
          pdf.text(line, margin, y);
          y += lineHeight;
        }
      };

      // Helper to render a markdown table
      const renderTable = (tableLines: string[]) => {
        if (tableLines.length < 2) return;

        // Find header row (first row that's not a separator)
        let headerIdx = 0;
        while (headerIdx < tableLines.length && /^[\s|:-]+$/.test(tableLines[headerIdx])) {
          headerIdx++;
        }
        if (headerIdx >= tableLines.length) return;

        // Parse header row
        const headerRow = tableLines[headerIdx].split('|').map(cell => cleanEmojis(stripMarkdown(cell.trim()))).filter(c => c);

        // Parse data rows (skip header and any separator rows)
        const dataRows: string[][] = [];
        for (let i = headerIdx + 1; i < tableLines.length; i++) {
          // Skip separator rows (contain only |, -, :, and spaces)
          if (/^[\s|:-]+$/.test(tableLines[i])) continue;

          const row = tableLines[i].split('|').map(cell => cleanEmojis(stripMarkdown(cell.trim()))).filter(c => c);
          if (row.length > 0) {
            dataRows.push(row);
          }
        }

        if (headerRow.length === 0) return;

        // Calculate column widths
        const numCols = headerRow.length;
        const colWidth = maxWidth / numCols;
        const rowHeight = 6;
        const cellPadding = 2;

        // Check if we have enough space for at least header + 2 rows
        checkPageBreak(rowHeight * 3 + 10);

        // Draw header row
        pdf.setFillColor('#f3f4f6');
        pdf.rect(margin, y, maxWidth, rowHeight, 'F');
        pdf.setDrawColor('#cccccc');
        pdf.setLineWidth(0.2);
        pdf.rect(margin, y, maxWidth, rowHeight, 'S');

        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor('#333333');

        for (let col = 0; col < numCols; col++) {
          const cellX = margin + col * colWidth + cellPadding;
          const cellText = headerRow[col] || '';
          const truncated = cellText.length > 20 ? cellText.substring(0, 18) + '..' : cellText;
          pdf.text(truncated, cellX, y + 4);
          // Draw vertical lines
          if (col > 0) {
            pdf.line(margin + col * colWidth, y, margin + col * colWidth, y + rowHeight);
          }
        }
        y += rowHeight;

        // Draw data rows
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor('#000000');

        for (const row of dataRows) {
          checkPageBreak(rowHeight);

          pdf.setDrawColor('#cccccc');
          pdf.rect(margin, y, maxWidth, rowHeight, 'S');

          for (let col = 0; col < numCols; col++) {
            const cellX = margin + col * colWidth + cellPadding;
            const cellText = row[col] || '';
            const truncated = cellText.length > 20 ? cellText.substring(0, 18) + '..' : cellText;
            pdf.text(truncated, cellX, y + 4);
            // Draw vertical lines
            if (col > 0) {
              pdf.line(margin + col * colWidth, y, margin + col * colWidth, y + rowHeight);
            }
          }
          y += rowHeight;
        }
        y += 4;
      };

      // Title
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor('#6366f1');
      pdf.text('Economic Calendar Analysis', pageWidth / 2, y, { align: 'center' });
      y += 10;

      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor('#666666');
      pdf.text(`Generated on ${today}`, pageWidth / 2, y, { align: 'center' });
      y += 8;

      // Draw separator line
      pdf.setDrawColor('#6366f1');
      pdf.setLineWidth(0.5);
      pdf.line(margin, y, pageWidth - margin, y);
      y += 10;

      // Parse and render markdown content
      const lines = synthesis.split('\n');
      let i = 0;

      while (i < lines.length) {
        const line = lines[i];

        // Skip empty lines but add small spacing
        if (!line.trim()) {
          y += 3;
          i++;
          continue;
        }

        // Check if this is a table (starts with |)
        if (line.trim().startsWith('|') && line.includes('|')) {
          const tableLines: string[] = [];
          while (i < lines.length && lines[i].trim().startsWith('|')) {
            tableLines.push(lines[i]);
            i++;
          }
          if (tableLines.length >= 2) {
            renderTable(tableLines);
          }
          continue;
        }

        // Skip code block markers
        if (line.trim().startsWith('```')) {
          i++;
          continue;
        }

        // Headers
        if (line.startsWith('#### ')) {
          checkPageBreak(8);
          y += 4;
          renderText(line.replace('#### ', ''), 11, true, '#333333');
          y += 2;
        } else if (line.startsWith('### ')) {
          checkPageBreak(10);
          y += 5;
          renderText(line.replace('### ', ''), 12, true, '#222222');
          y += 2;
        } else if (line.startsWith('## ')) {
          checkPageBreak(12);
          y += 6;
          renderText(line.replace('## ', ''), 14, true, '#111111');
          y += 3;
        } else if (line.startsWith('# ')) {
          checkPageBreak(14);
          y += 8;
          renderText(line.replace('# ', ''), 16, true, '#000000');
          y += 4;
        }
        // Horizontal rule
        else if (line.trim() === '---') {
          checkPageBreak(8);
          y += 4;
          pdf.setDrawColor('#cccccc');
          pdf.setLineWidth(0.3);
          pdf.line(margin, y, pageWidth - margin, y);
          y += 4;
        }
        // Bullet points
        else if (line.startsWith('- ') || line.startsWith('* ')) {
          checkPageBreak(6);
          const bulletText = line.replace(/^[-*] /, '');
          const cleanText = cleanEmojis(stripMarkdown(bulletText));

          pdf.setFontSize(10);
          pdf.setFont('helvetica', 'normal');
          pdf.setTextColor('#000000');
          pdf.text('-', margin, y);

          const bulletLines = pdf.splitTextToSize(cleanText, maxWidth - 5);
          for (let j = 0; j < bulletLines.length; j++) {
            if (j > 0) checkPageBreak(4);
            pdf.text(bulletLines[j], margin + 5, y);
            y += 4;
          }
        }
        // Numbered lists
        else if (/^\d+\.\s/.test(line)) {
          checkPageBreak(6);
          const match = line.match(/^(\d+)\.\s*(.+)/);
          if (match) {
            const num = match[1];
            const text = cleanEmojis(stripMarkdown(match[2]));

            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor('#000000');
            pdf.text(`${num}.`, margin, y);

            const numLines = pdf.splitTextToSize(text, maxWidth - 8);
            for (let j = 0; j < numLines.length; j++) {
              if (j > 0) checkPageBreak(4);
              pdf.text(numLines[j], margin + 8, y);
              y += 4;
            }
          }
        }
        // Blockquotes
        else if (line.startsWith('> ')) {
          checkPageBreak(8);
          const quoteText = cleanEmojis(stripMarkdown(line.replace('> ', '')));

          pdf.setFillColor('#f3f4f6');
          pdf.setDrawColor('#6366f1');

          const quoteLines = pdf.splitTextToSize(quoteText, maxWidth - 10);
          const quoteHeight = quoteLines.length * 4 + 4;

          pdf.rect(margin, y - 2, maxWidth, quoteHeight, 'F');
          pdf.setLineWidth(1);
          pdf.line(margin, y - 2, margin, y - 2 + quoteHeight);

          pdf.setFontSize(10);
          pdf.setFont('helvetica', 'italic');
          pdf.setTextColor('#333333');

          for (const qLine of quoteLines) {
            pdf.text(qLine, margin + 5, y + 2);
            y += 4;
          }
          y += 2;
        }
        // Regular paragraph
        else {
          renderText(line, 10, false, '#000000');
          y += 1;
        }

        i++;
      }

      // Footer
      checkPageBreak(15);
      y = pageHeight - 10;
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor('#999999');
      pdf.text('Generated by AllTradeBot AI Synthesis', pageWidth / 2, y, { align: 'center' });

      // Save the PDF
      pdf.save(`economic-calendar-analysis-${today}.pdf`);
      console.log('[PDF] PDF saved successfully');

    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setIsDownloadingPdf(false);
    }
  }, [synthesis]);

  // Filter events (moved up for synthesizeEvents dependency)
  const filteredEvents = events.filter(event => {
    // Impact filter
    if (impactFilter !== 'ALL' && event.impact?.toLowerCase() !== impactFilter.toLowerCase()) {
      return false;
    }
    // Country filter
    if (countryFilter !== 'ALL') {
      const eventCountry = event.country?.toUpperCase() || '';
      if (countryFilter === 'EU' && !['EU', 'DE', 'FR', 'IT', 'ES'].includes(eventCountry)) {
        return false;
      }
      if (countryFilter !== 'EU' && eventCountry !== countryFilter) {
        return false;
      }
    }
    return true;
  });

  // Fetch economic calendar data
  const fetchEvents = useCallback(async (options: { showRefresh?: boolean } = {}) => {
    const { showRefresh = false } = options;

    if (showRefresh) setIsRefreshing(true);
    else setIsLoading(true);

    setError(null);

    try {
      const { from, to } = getDateRange(timeRangeFilter);
      const url = buildUrl(API_ENDPOINTS.ECONOMIC_CALENDAR(from, to));

      const response = await fetch(url, {
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch economic calendar: ${response.statusText}`);
      }

      const data = await response.json();
      setEvents(data.data || []);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch economic calendar');
      console.error('[EconomicCalendar] Fetch error:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [timeRangeFilter]);

  // Initial load and re-fetch when time range changes
  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  // AI Synthesis - analyze filtered events (internal function)
  // Defined before handleStartSynthesis since it's a dependency
  const synthesizeEventsInternal = useCallback(async () => {
    if (filteredEvents.length === 0) {
      setSynthesisError('No events to analyze. Adjust your filters first.');
      return;
    }

    setIsSynthesizing(true);
    setSynthesisError(null);
    setSynthesis(null);
    setSynthesisStatus(null);
    setCurrentTool(null);
    setCanLeaveMessage(false);
    setSelectedHistorySynthesis(null);
    setShowSynthesisModal(true);

    // Get date range for the current filter
    const { from: dateRangeFrom, to: dateRangeTo } = getDateRange(timeRangeFilter);

    try {
      let synthesisId: string | null = null;

      // Create synthesis record in database if user is logged in
      if (userId) {
        const createUrl = buildUrl(API_ENDPOINTS.ECONOMIC_CALENDAR_SYNTHESIS);
        const createResponse = await fetch(createUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            events: filteredEvents,
            dateRangeFrom,
            dateRangeTo,
            impactFilter,
            countryFilter,
          }),
        });

        if (createResponse.ok) {
          const createData = await createResponse.json();
          synthesisId = createData.synthesisId;
          setActiveSynthesisId(synthesisId);

          // Add to history immediately with "processing" status for live updates
          const newHistoryItem: SynthesisHistoryItem = {
            id: synthesisId,
            user_id: userId,
            created_at: new Date().toISOString(),
            date_range_from: dateRangeFrom,
            date_range_to: dateRangeTo,
            impact_filter: impactFilter,
            country_filter: countryFilter,
            status: 'processing',
            synthesis_text: null,
            events_count: filteredEvents.length,
            tool_calls_executed: 0,
            error_message: null,
          };
          setSynthesisHistory(prev => [newHistoryItem, ...prev]);
        }
      }

      // Show "you can leave" message after 5 seconds
      const canLeaveTimer = setTimeout(() => {
        setCanLeaveMessage(true);
      }, 5000);

      const url = buildUrl(API_ENDPOINTS.ECONOMIC_CALENDAR_SYNTHESIZE_STREAM);

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          events: filteredEvents,
          synthesisId,
          userId: userId,
          dateRangeFrom,
          dateRangeTo,
          impactFilter,
          countryFilter,
        }),
      });

      if (!response.ok) {
        throw new Error(`Synthesis failed: ${response.statusText}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response body');

      const decoder = new TextDecoder();
      let buffer = '';
      let fullSynthesis = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // Process SSE events from buffer
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line in buffer

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));

              switch (data.type) {
                case 'synthesisId':
                  setActiveSynthesisId(data.id);
                  break;
                case 'status':
                  setSynthesisStatus(data.message);
                  break;
                case 'tool':
                  if (data.status === 'executing') {
                    setCurrentTool(data.name);
                  } else {
                    setCurrentTool(null);
                  }
                  break;
                case 'chunk':
                  fullSynthesis += data.text;
                  setSynthesis(fullSynthesis);
                  break;
                case 'done':
                  setSynthesisStatus(null);
                  setCurrentTool(null);
                  break;
                case 'error':
                  throw new Error(data.message);
              }
            } catch (parseErr) {
              // Ignore JSON parse errors for incomplete data
              if (parseErr instanceof SyntaxError) continue;
              throw parseErr;
            }
          }
        }
      }

      clearTimeout(canLeaveTimer);
    } catch (err) {
      setSynthesisError(err instanceof Error ? err.message : 'Failed to synthesize events');
      console.error('[EconomicCalendar] Synthesis error:', err);
    } finally {
      setIsSynthesizing(false);
      setSynthesisStatus(null);
      setCurrentTool(null);
      setCanLeaveMessage(false);
      setActiveSynthesisId(null);
      // Refresh history after synthesis completes
      if (userId) {
        try {
          const url = buildUrl(`${API_ENDPOINTS.ECONOMIC_CALENDAR_SYNTHESIS}?userId=${userId}`);
          const response = await fetch(url);
          if (response.ok) {
            const data = await response.json();
            setSynthesisHistory(data.data || []);
          }
        } catch (err) {
          console.error('[EconomicCalendar] Failed to refresh history:', err);
        }
      }
    }
  }, [filteredEvents, timeRangeFilter, impactFilter, countryFilter, userId]);

  // Handle confirmation and start synthesis
  const handleStartSynthesis = useCallback(() => {
    setShowConfirmation(false);
    synthesizeEventsInternal();
  }, [synthesizeEventsInternal]);

  // Fetch synthesis history from backend
  const fetchSynthesisHistory = useCallback(async () => {
    if (!userId) return;

    setIsLoadingHistory(true);
    try {
      const url = buildUrl(`${API_ENDPOINTS.ECONOMIC_CALENDAR_SYNTHESIS}?userId=${userId}`);
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch history');
      const data = await response.json();
      setSynthesisHistory(data.data || []);
    } catch (err) {
      console.error('[EconomicCalendar] Failed to fetch history:', err);
    } finally {
      setIsLoadingHistory(false);
    }
  }, [userId]);

  // Delete a synthesis from history
  const deleteSynthesis = useCallback(async (synthesisId: string) => {
    if (!userId) return;

    setIsDeletingSynthesis(synthesisId);
    try {
      const url = buildUrl(`${API_ENDPOINTS.ECONOMIC_CALENDAR_SYNTHESIS_BY_ID(synthesisId)}?userId=${userId}`);
      const response = await fetch(url, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete synthesis');

      // Remove from local state
      setSynthesisHistory(prev => prev.filter(item => item.id !== synthesisId));
    } catch (err) {
      console.error('[EconomicCalendar] Failed to delete synthesis:', err);
    } finally {
      setIsDeletingSynthesis(null);
    }
  }, [userId]);

  // View a synthesis from history
  const viewHistorySynthesis = useCallback(async (item: SynthesisHistoryItem) => {
    if (!userId) return;

    // If already have full data (completed status), show directly
    if (item.status === 'completed' && item.synthesis_text) {
      setSelectedHistorySynthesis(item);
      setSynthesis(item.synthesis_text);
      // Panel stays open, no need to close
      setShowSynthesisModal(true);
      return;
    }

    // Fetch full synthesis data
    try {
      const url = buildUrl(`${API_ENDPOINTS.ECONOMIC_CALENDAR_SYNTHESIS_BY_ID(item.id)}?userId=${userId}`);
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch synthesis');
      const data = await response.json();

      if (data.data.status === 'completed') {
        setSelectedHistorySynthesis(data.data);
        setSynthesis(data.data.synthesis_text);
        // Panel stays open, no need to close
        setShowSynthesisModal(true);
      } else if (data.data.status === 'processing') {
        // Still processing - update local state
        setSynthesisHistory(prev => prev.map(h => h.id === item.id ? data.data : h));
      } else if (data.data.status === 'failed') {
        // Update local state with error
        setSynthesisHistory(prev => prev.map(h => h.id === item.id ? data.data : h));
      }
    } catch (err) {
      console.error('[EconomicCalendar] Failed to fetch synthesis:', err);
    }
  }, [userId]);

  // Show confirmation popup when user clicks AI Synthesis
  const synthesizeEvents = useCallback(() => {
    if (filteredEvents.length === 0) {
      setSynthesisError('No events to analyze. Adjust your filters first.');
      return;
    }
    setShowConfirmation(true);
  }, [filteredEvents.length]);

  // Get impact info (color and label)
  const getImpactInfo = (impact: string) => {
    const normalized = impact?.toLowerCase() || 'low';
    switch (normalized) {
      case 'high': return { color: '#ef4444', bgColor: 'rgba(239, 68, 68, 0.1)', label: 'High' };
      case 'medium': return { color: '#f97316', bgColor: 'rgba(249, 115, 22, 0.1)', label: 'Medium' };
      case 'low': return { color: '#22c55e', bgColor: 'rgba(34, 197, 94, 0.1)', label: 'Low' };
      default: return { color: '#6b7280', bgColor: 'rgba(107, 114, 128, 0.1)', label: impact };
    }
  };

  // Get country flag emoji
  const getCountryFlag = (country: string) => {
    const code = country?.toUpperCase() || '';
    return COUNTRY_FLAGS[code] || '\ud83c\udf10';
  };

  // Format event time
  const formatEventTime = (time: string) => {
    if (!time) return 'TBA';
    try {
      const date = new Date(time);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return time;
    }
  };

  // Format event date
  const formatEventDate = (time: string) => {
    if (!time) return '';
    try {
      const date = new Date(time);
      return date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
    } catch {
      return '';
    }
  };

  // Format value with unit
  const formatValue = (value: number | null, unit: string) => {
    if (value === null || value === undefined) return '-';
    const formatted = typeof value === 'number' ? value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : value;
    return unit ? `${formatted}${unit}` : formatted;
  };

  // Get value comparison icon
  const getComparisonIcon = (actual: number | null, estimate: number | null) => {
    if (actual === null || estimate === null) return null;
    if (actual > estimate) return <TrendingUp size={12} color="#22c55e" />;
    if (actual < estimate) return <TrendingDown size={12} color="#ef4444" />;
    return <Minus size={12} color="#6b7280" />;
  };

  // Group events by date
  const groupedEvents = filteredEvents.reduce((groups, event) => {
    const date = formatEventDate(event.date);
    if (!groups[date]) groups[date] = [];
    groups[date].push(event);
    return groups;
  }, {} as Record<string, EconomicEvent[]>);

  // Open event detail in default browser
  const openEventDetail = (event: EconomicEvent) => {
    // Use Google search to find the specific economic indicator on Investing.com
    const searchQuery = encodeURIComponent(`site:investing.com ${event.event} ${event.country} economic calendar`);
    const url = `https://www.google.com/search?q=${searchQuery}`;

    // Use Electron's shell.openExternal to open in default browser
    if ((window as any).electronAPI?.openExternal) {
      (window as any).electronAPI.openExternal(url);
    } else {
      // Fallback for non-Electron environments
      window.open(url, '_blank');
    }
  };

  return (
    <div className={`economic-calendar-container ${isDarkMode ? 'dark' : ''}`}>
      {/* Header */}
      <header className={`economic-calendar-header ${isDarkMode ? 'dark' : ''}`}>
        <button className={`economic-calendar-back-btn ${isDarkMode ? 'dark' : ''}`} onClick={onClose}>
          <ArrowLeft size={24} color={isDarkMode ? '#e8e8e8' : '#333333'} />
        </button>
        <div className="economic-calendar-header-content">
          <div className="economic-calendar-title-row">
            <h1 className={`economic-calendar-title ${isDarkMode ? 'dark' : ''}`}>Economic Calendar</h1>
          </div>
          <p className={`economic-calendar-subtitle ${isDarkMode ? 'dark' : ''}`}>Macroeconomic events and indicators</p>
        </div>
        <button
          className={`economic-calendar-refresh-btn ${isDarkMode ? 'dark' : ''}`}
          onClick={() => fetchEvents({ showRefresh: true })}
          disabled={isRefreshing}
        >
          <RefreshCw size={20} color={isDarkMode ? '#e8e8e8' : '#333333'} className={isRefreshing ? 'spinning' : ''} />
        </button>
      </header>

      {/* Filter Bar - Time Range */}
      <div className={`economic-calendar-filter-bar ${isDarkMode ? 'dark' : ''}`}>
        <Clock size={16} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
        <span className={`filter-label ${isDarkMode ? 'dark' : ''}`}>Time:</span>
        {(['TODAY', '1W', '2W', '1M'] as TimeRangeFilter[]).map((filter) => (
          <button
            key={filter}
            className={`economic-calendar-filter-btn ${timeRangeFilter === filter ? 'active' : ''} ${isDarkMode ? 'dark' : ''}`}
            onClick={() => setTimeRangeFilter(filter)}
          >
            {filter === 'TODAY' ? 'Today' : filter === '1W' ? '1 Week' : filter === '2W' ? '2 Weeks' : '1 Month'}
          </button>
        ))}
        <div className="filter-separator" />
        <Filter size={16} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
        <span className={`filter-label ${isDarkMode ? 'dark' : ''}`}>Impact:</span>
        {(['ALL', 'HIGH', 'MEDIUM', 'LOW'] as ImpactFilter[]).map((filter) => (
          <button
            key={filter}
            className={`economic-calendar-filter-btn ${impactFilter === filter ? 'active' : ''} ${isDarkMode ? 'dark' : ''}`}
            onClick={() => setImpactFilter(filter)}
          >
            {filter === 'ALL' ? 'All' : filter.charAt(0) + filter.slice(1).toLowerCase()}
          </button>
        ))}
        <div className="filter-separator" />
        <Globe size={16} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
        <span className={`filter-label ${isDarkMode ? 'dark' : ''}`}>Country:</span>
        {(['ALL', 'US', 'EU', 'GB', 'JP', 'CN'] as CountryFilter[]).map((filter) => (
          <button
            key={filter}
            className={`economic-calendar-filter-btn ${countryFilter === filter ? 'active' : ''} ${isDarkMode ? 'dark' : ''}`}
            onClick={() => setCountryFilter(filter)}
          >
            {filter === 'ALL' ? 'All' : `${COUNTRY_FLAGS[filter] || ''} ${filter}`}
          </button>
        ))}
        <div className="filter-separator" />
        <button
          className={`economic-calendar-synthesis-btn ${isDarkMode ? 'dark' : ''} ${isSynthesizing ? 'loading' : ''}`}
          onClick={synthesizeEvents}
          disabled={isSynthesizing || filteredEvents.length === 0}
          title={filteredEvents.length === 0 ? 'No events to analyze' : `Analyze ${filteredEvents.length} events with AI`}
        >
          <Cpu size={16} className={isSynthesizing ? 'spinning' : ''} />
          <span>{isSynthesizing ? 'Analyzing...' : 'AI Synthesis'}</span>
        </button>

      </div>

      {/* Main layout with content and history side panel */}
      <div className="economic-calendar-main-layout">
        {/* Content */}
        <div className={`economic-calendar-content ${userId && showHistoryPanel ? 'with-sidebar' : ''}`}>
        {isLoading ? (
          <div className="economic-calendar-loading">
            <div className="loading-spinner" />
            <p className={isDarkMode ? 'dark' : ''}>Loading economic events...</p>
          </div>
        ) : error ? (
          <div className="economic-calendar-error">
            <Calendar size={48} color="#ef4444" />
            <p>{error}</p>
            <button onClick={() => fetchEvents()}>Retry</button>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="economic-calendar-empty">
            <Calendar size={64} color={isDarkMode ? '#667eea' : '#6366f1'} />
            <h3 className={isDarkMode ? 'dark' : ''}>No Events</h3>
            <p className={isDarkMode ? 'dark' : ''}>No economic events found for the selected filters.</p>
          </div>
        ) : (
          <div className="economic-calendar-events-list">
            {Object.entries(groupedEvents).map(([date, dateEvents]) => (
              <div key={date} className="economic-calendar-date-group">
                <div className={`date-header ${isDarkMode ? 'dark' : ''}`}>
                  <Calendar size={14} />
                  <span>{date}</span>
                </div>
                {dateEvents.map((event, index) => {
                  const impactInfo = getImpactInfo(event.impact);
                  return (
                    <div
                      key={`${event.event}-${event.date}-${index}`}
                      className={`economic-calendar-event-card ${isDarkMode ? 'dark' : ''}`}
                      onClick={() => setSelectedEvent(event)}
                    >
                      <div className="event-header">
                        <div className="event-country">
                          <span className="country-flag">{getCountryFlag(event.country)}</span>
                          <span className={`country-code ${isDarkMode ? 'dark' : ''}`}>{event.country}</span>
                        </div>
                        <div className="event-time">
                          <Clock size={12} />
                          <span>{formatEventTime(event.date)}</span>
                        </div>
                      </div>
                      <div className="event-content">
                        <h4 className={`event-name ${isDarkMode ? 'dark' : ''}`}>{event.event}</h4>
                        <div className={`impact-badge ${isDarkMode ? 'dark' : ''}`} style={{ backgroundColor: impactInfo.bgColor }}>
                          <span style={{ color: impactInfo.color }}>{impactInfo.label} Impact</span>
                        </div>
                      </div>
                      <div className="event-values">
                        <div className={`value-item ${isDarkMode ? 'dark' : ''}`}>
                          <span className="value-label">Actual</span>
                          <span className={`value-number ${event.actual !== null ? 'actual' : ''}`}>
                            {formatValue(event.actual, event.unit)}
                            {getComparisonIcon(event.actual, event.estimate)}
                          </span>
                        </div>
                        <div className={`value-item ${isDarkMode ? 'dark' : ''}`}>
                          <span className="value-label">Estimate</span>
                          <span className="value-number">{formatValue(event.estimate, event.unit)}</span>
                        </div>
                        <div className={`value-item ${isDarkMode ? 'dark' : ''}`}>
                          <span className="value-label">Previous</span>
                          <span className="value-number">{formatValue(event.previous, event.unit)}</span>
                        </div>
                      </div>
                      <button
                        className={`event-link-btn ${isDarkMode ? 'dark' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          openEventDetail(event);
                        }}
                      >
                        <ExternalLink size={14} />
                        <span>More Info</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {/* Floating toggle button on right side when panel is closed */}
        {userId && !showHistoryPanel && (
          <button
            className={`economic-calendar-history-toggle-floating ${isDarkMode ? 'dark' : ''}`}
            onClick={() => setShowHistoryPanel(true)}
          >
            <BookOpen size={16} />
            <span>Past Analyses</span>
            <ChevronLeft size={14} />
          </button>
        )}
        </div>

        {/* History Side Panel - slides in/out */}
        {userId && (
          <div className={`economic-calendar-history-panel ${isDarkMode ? 'dark' : ''} ${showHistoryPanel ? 'visible' : 'hidden'}`}>
            <div className="history-panel-header">
              <BookOpen size={18} />
              <h4 className={isDarkMode ? 'dark' : ''}>Past Analyses</h4>
              <button
                className={`history-panel-close ${isDarkMode ? 'dark' : ''}`}
                onClick={() => setShowHistoryPanel(false)}
                title="Close panel"
              >
                <ChevronRight size={16} />
              </button>
            </div>
            <div className="history-panel-content">
              {isLoadingHistory ? (
                <div className="history-panel-loading">
                  <Loader size={20} className="spinning" />
                  <span className={isDarkMode ? 'dark' : ''}>Loading...</span>
                </div>
              ) : synthesisHistory.length === 0 ? (
                <div className="history-panel-empty">
                  <BookOpen size={32} color={isDarkMode ? '#4b5563' : '#9ca3af'} />
                  <p className={isDarkMode ? 'dark' : ''}>No past analyses</p>
                  <span className={isDarkMode ? 'dark' : ''}>Run AI Synthesis to see history here</span>
                </div>
              ) : (
                <div className="history-panel-list">
                  {synthesisHistory.map((item) => (
                    <div
                      key={item.id}
                      className={`history-panel-item ${isDarkMode ? 'dark' : ''} ${item.status === 'completed' ? 'clickable' : ''} ${item.status}`}
                      onClick={() => item.status === 'completed' && viewHistorySynthesis(item)}
                    >
                      <div className="history-item-top">
                        <span className="history-item-date">
                          {new Date(item.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </span>
                        <span className={`history-item-status ${item.status}`}>
                          {item.status === 'processing' && <Loader size={10} className="spinning" />}
                          {item.status === 'completed' && <CheckCircle size={10} />}
                          {item.status === 'failed' && <AlertCircle size={10} />}
                        </span>
                      </div>
                      <div className="history-item-info">
                        <span className={isDarkMode ? 'dark' : ''}>{item.events_count} events</span>
                        {item.status === 'processing' && (
                          <span className="history-item-processing">Processing...</span>
                        )}
                        {item.status === 'completed' && (
                          <span className="history-item-ready">Click to view</span>
                        )}
                        {item.status === 'failed' && (
                          <span className="history-item-failed">Failed</span>
                        )}
                      </div>
                      {item.status !== 'processing' && (
                        <button
                          className="history-item-delete"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteSynthesis(item.id);
                          }}
                          disabled={isDeletingSynthesis === item.id}
                        >
                          {isDeletingSynthesis === item.id ? <Loader size={12} className="spinning" /> : <Trash2 size={12} />}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div className={`event-modal-overlay ${isDarkMode ? 'dark' : ''}`} onClick={() => setSelectedEvent(null)}>
          <div className={`event-modal ${isDarkMode ? 'dark' : ''}`} onClick={(e) => e.stopPropagation()}>
            <div className="event-modal-header">
              <div className="event-modal-title">
                <span className="country-flag">{getCountryFlag(selectedEvent.country)}</span>
                <h3 className={isDarkMode ? 'dark' : ''}>{selectedEvent.event}</h3>
              </div>
              <button className="event-modal-close" onClick={() => setSelectedEvent(null)}>
                <ArrowLeft size={20} color={isDarkMode ? '#e8e8e8' : '#333333'} />
              </button>
            </div>
            <div className="event-modal-content">
              <div className={`event-modal-info ${isDarkMode ? 'dark' : ''}`}>
                <div className="info-row">
                  <span className="info-label">Country:</span>
                  <span className="info-value">{selectedEvent.country}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Time:</span>
                  <span className="info-value">{formatEventDate(selectedEvent.date)} {formatEventTime(selectedEvent.date)}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Impact:</span>
                  <span className="info-value" style={{ color: getImpactInfo(selectedEvent.impact).color }}>
                    {getImpactInfo(selectedEvent.impact).label}
                  </span>
                </div>
              </div>
              <div className="event-modal-values">
                <div className={`modal-value-card ${isDarkMode ? 'dark' : ''}`}>
                  <span className="modal-value-label">Actual</span>
                  <span className={`modal-value-number ${selectedEvent.actual !== null ? 'actual' : ''}`}>
                    {formatValue(selectedEvent.actual, selectedEvent.unit)}
                  </span>
                </div>
                <div className={`modal-value-card ${isDarkMode ? 'dark' : ''}`}>
                  <span className="modal-value-label">Estimate</span>
                  <span className="modal-value-number">{formatValue(selectedEvent.estimate, selectedEvent.unit)}</span>
                </div>
                <div className={`modal-value-card ${isDarkMode ? 'dark' : ''}`}>
                  <span className="modal-value-label">Previous</span>
                  <span className="modal-value-number">{formatValue(selectedEvent.previous, selectedEvent.unit)}</span>
                </div>
              </div>
              <button className="event-modal-link-btn" onClick={() => openEventDetail(selectedEvent)}>
                <ExternalLink size={16} />
                <span>Search for Details</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Synthesis Modal */}
      {showSynthesisModal && (
        <div className={`synthesis-modal-overlay ${isDarkMode ? 'dark' : ''}`} onClick={() => setShowSynthesisModal(false)}>
          <div className={`synthesis-modal ${isDarkMode ? 'dark' : ''}`} onClick={(e) => e.stopPropagation()}>
            <div className="synthesis-modal-header">
              <div className="synthesis-modal-title">
                <Cpu size={24} color={isDarkMode ? '#667eea' : '#6366f1'} />
                <h3 className={isDarkMode ? 'dark' : ''}>AI Economic Analysis</h3>
              </div>
              <div className="synthesis-modal-actions">
                {synthesis && !isSynthesizing && (
                  <button
                    className={`synthesis-download-btn ${isDarkMode ? 'dark' : ''}`}
                    onClick={downloadSynthesisAsPdf}
                    disabled={isDownloadingPdf}
                    title="Download as PDF"
                  >
                    <Download size={18} className={isDownloadingPdf ? 'spinning' : ''} />
                    <span>{isDownloadingPdf ? 'Generating...' : 'Download PDF'}</span>
                  </button>
                )}
                <button className="synthesis-modal-close" onClick={() => setShowSynthesisModal(false)}>
                  <X size={20} color={isDarkMode ? '#e8e8e8' : '#333333'} />
                </button>
              </div>
            </div>
            <div className="synthesis-modal-content">
              {isSynthesizing && !synthesis ? (
                <div className="synthesis-loading">
                  <div className="loading-spinner large" />
                  <p className={isDarkMode ? 'dark' : ''}>
                    {synthesisStatus || `Analyzing ${filteredEvents.length} economic events...`}
                  </p>
                  {currentTool && (
                    <p className={`synthesis-loading-tool ${isDarkMode ? 'dark' : ''}`}>
                      🔧 Executing: {currentTool.replace(/_/g, ' ')}
                    </p>
                  )}
                  <p className={`synthesis-loading-hint ${isDarkMode ? 'dark' : ''}`}>
                    The AI is fetching market data and synthesizing insights.
                  </p>
                  {canLeaveMessage && userId && (
                    <div className={`synthesis-can-leave ${isDarkMode ? 'dark' : ''}`}>
                      <p>You can close this modal and return later.</p>
                      <p>The analysis will be saved to your history.</p>
                      <button
                        className="synthesis-continue-bg-btn"
                        onClick={() => setShowSynthesisModal(false)}
                      >
                        Close & Continue in Background
                      </button>
                    </div>
                  )}
                </div>
              ) : synthesisError ? (
                <div className="synthesis-error">
                  <Calendar size={48} color="#ef4444" />
                  <p>{synthesisError}</p>
                  <button onClick={synthesizeEvents}>Retry</button>
                </div>
              ) : synthesis ? (
                <div ref={synthesisResultRef} className={`synthesis-result ${isDarkMode ? 'dark' : ''}`}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{synthesis}</ReactMarkdown>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Popup */}
      {showConfirmation && (
        <div className={`synthesis-confirmation-overlay ${isDarkMode ? 'dark' : ''}`} onClick={() => setShowConfirmation(false)}>
          <div className={`synthesis-confirmation-popup ${isDarkMode ? 'dark' : ''}`} onClick={(e) => e.stopPropagation()}>
            <div className="confirmation-icon">
              <AlertCircle size={48} color="#f59e0b" />
            </div>
            <h3 className={isDarkMode ? 'dark' : ''}>Start AI Synthesis?</h3>
            <p className={isDarkMode ? 'dark' : ''}>
              This will analyze {filteredEvents.length} economic events with AI.
              The process typically takes 1-5 minutes to complete.
            </p>
            {userId && (
              <p className={`confirmation-hint ${isDarkMode ? 'dark' : ''}`}>
                You can close the modal and return later - the analysis will be saved to your history.
              </p>
            )}
            <div className="confirmation-buttons">
              <button
                className={`confirmation-cancel-btn ${isDarkMode ? 'dark' : ''}`}
                onClick={() => setShowConfirmation(false)}
              >
                Cancel
              </button>
              <button
                className="confirmation-confirm-btn"
                onClick={handleStartSynthesis}
              >
                Yes, Continue
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

'use client';

import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  RefreshCw, 
  Calendar, 
  Clock, 
  Filter, 
  Globe, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  ExternalLink, 
  Cpu, 
  X, 
  Download, 
  BookOpen, 
  Trash2, 
  AlertCircle, 
  CheckCircle, 
  Loader, 
  ChevronLeft, 
  ChevronRight 
} from 'lucide-react';
import { motion } from 'framer-motion';

// Mock Data
const MOCK_EVENTS = [
  {
    country: 'US',
    event: 'Non Farm Payrolls',
    date: new Date().toISOString(),
    impact: 'High',
    actual: 216000,
    estimate: 170000,
    previous: 173000,
    unit: 'K'
  },
  {
    country: 'EU',
    event: 'ECB Interest Rate Decision',
    date: new Date().toISOString(),
    impact: 'High',
    actual: 4.50,
    estimate: 4.50,
    previous: 4.50,
    unit: '%'
  },
  {
    country: 'GB',
    event: 'GDP Growth Rate YoY',
    date: new Date().toISOString(),
    impact: 'Medium',
    actual: 0.3,
    estimate: 0.5,
    previous: 0.2,
    unit: '%'
  },
  {
    country: 'JP',
    event: 'BoJ Monetary Policy Statement',
    date: new Date().toISOString(),
    impact: 'High',
    actual: null,
    estimate: null,
    previous: -0.1,
    unit: '%'
  }
];

const COUNTRY_FLAGS: Record<string, string> = {
  US: '🇺🇸',
  EU: '🇪🇺',
  GB: '🇬🇧',
  UK: '🇬🇧',
  JP: '🇯🇵',
  CN: '🇨🇳',
  DE: '🇩🇪',
  FR: '🇫🇷',
  CA: '🇨🇦',
  AU: '🇦🇺',
  NZ: '🇳🇿',
  CH: '🇨🇭',
};

export default function EconomicCalendarAnim() {
  const [activeFilter, setActiveFilter] = useState('TODAY');
  const [selectedEvent, setSelectedEvent] = useState<any>(null);

  // Styles injected directly to ensure exact match
  const styles = `
    /* Container */
    .economic-calendar-container { display: flex; flex-direction: column; height: 100%; background-color: #f5f5f5; position: relative; overflow: hidden; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif; }
    .economic-calendar-container.dark { background-color: #0f0f0f; }
    
    /* Header */
    .economic-calendar-header { display: flex; align-items: center; padding: 16px 20px; background-color: #ffffff; border-bottom: 1px solid #e0e0e0; gap: 16px; }
    .economic-calendar-header.dark { background-color: #1a1a1a; border-bottom-color: #333333; }
    
    .economic-calendar-back-btn, .economic-calendar-refresh-btn { display: flex; align-items: center; justify-content: center; background: none; border: none; padding: 8px; cursor: pointer; border-radius: 8px; transition: background-color 0.2s; color: #6b7280; }
    .economic-calendar-back-btn.dark, .economic-calendar-refresh-btn.dark { color: #9ca3af; }
    .economic-calendar-back-btn:hover, .economic-calendar-refresh-btn:hover { background-color: rgba(0, 0, 0, 0.05); }
    .economic-calendar-back-btn.dark:hover, .economic-calendar-refresh-btn.dark:hover { background-color: rgba(255, 255, 255, 0.1); }
    
    .economic-calendar-header-content { flex: 1; }
    .economic-calendar-title-row { display: flex; align-items: center; gap: 12px; }
    .economic-calendar-title { font-size: 20px; font-weight: 700; color: #1f2937; margin: 0; }
    .economic-calendar-title.dark { color: #f3f4f6; }
    .economic-calendar-subtitle { font-size: 12px; color: #6b7280; margin: 2px 0 0 0; }
    .economic-calendar-subtitle.dark { color: #9ca3af; }
    
    /* Filter Bar */
    .economic-calendar-filter-bar { display: flex; align-items: center; gap: 8px; padding: 12px 20px; background-color: #ffffff; border-bottom: 1px solid #e0e0e0; overflow-x: auto; flex-wrap: wrap; }
    .economic-calendar-filter-bar.dark { background-color: #1a1a1a; border-bottom-color: #333333; }
    .economic-calendar-filter-bar::-webkit-scrollbar { display: none; }
    
    .economic-calendar-filter-btn { padding: 6px 14px; border-radius: 16px; border: 1px solid #e0e0e0; background-color: transparent; font-size: 13px; font-weight: 500; color: #6b7280; cursor: pointer; transition: all 0.2s; white-space: nowrap; }
    .economic-calendar-filter-btn.dark { border-color: #444444; color: #9ca3af; }
    .economic-calendar-filter-btn:hover { border-color: #6366f1; color: #6366f1; }
    .economic-calendar-filter-btn.active { background-color: #6366f1; border-color: #6366f1; color: #ffffff; }
    
    .filter-separator { width: 1px; height: 24px; background-color: #e0e0e0; margin: 0 8px; }
    .economic-calendar-filter-bar.dark .filter-separator { background-color: #444444; }
    
    .filter-label { font-size: 11px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.3px; }
    .filter-label.dark { color: #9ca3af; }
    
    /* Content */
    .economic-calendar-content { flex: 1; overflow-y: auto; padding: 20px; position: relative; }
    
    /* Events List */
    .economic-calendar-events-list { display: flex; flex-direction: column; gap: 24px; }
    
    /* Date Group */
    .economic-calendar-date-group { display: flex; flex-direction: column; gap: 12px; }
    
    .date-header { display: flex; align-items: center; gap: 8px; padding: 8px 12px; background-color: #e5e7eb; border-radius: 8px; font-size: 13px; font-weight: 600; color: #4b5563; }
    .date-header.dark { background-color: #2a2a2a; color: #d1d5db; }
    
    /* Event Card */
    .economic-calendar-event-card {
      position: relative;
      background-color: #ffffff;
      border-radius: 12px;
      padding: 16px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      cursor: pointer;
    }
    .economic-calendar-event-card.dark { background-color: #1f1f1f; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3); }
    .economic-calendar-event-card:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15); }
    
    .event-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    
    .event-country { display: flex; align-items: center; gap: 8px; }
    .country-flag { font-size: 20px; }
    .country-code { font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; }
    .country-code.dark { color: #9ca3af; }
    
    .event-time { display: flex; align-items: center; gap: 4px; font-size: 12px; color: #9ca3af; }
    
    .event-content { margin-bottom: 12px; }
    
    .event-name { font-size: 15px; font-weight: 600; color: #1f2937; margin: 0 0 8px 0; line-height: 1.4; }
    .event-name.dark { color: #f3f4f6; }
    
    .impact-badge { display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 12px; font-size: 11px; font-weight: 600; }
    
    /* Event Values */
    .event-values { display: flex; gap: 16px; margin-bottom: 12px; flex-wrap: wrap; }
    
    .value-item { display: flex; flex-direction: column; gap: 2px; min-width: 80px; }
    .value-item.dark .value-label { color: #9ca3af; }
    
    .value-label { font-size: 10px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.3px; }
    
    .value-number { font-size: 14px; font-weight: 600; color: #4b5563; display: flex; align-items: center; gap: 4px; }
    .value-item.dark .value-number { color: #d1d5db; }
    .value-number.actual { color: #1f2937; }
    .value-item.dark .value-number.actual { color: #f3f4f6; }
    
    /* Event Link Button */
    .event-link-btn { display: flex; align-items: center; gap: 6px; padding: 8px 12px; background-color: transparent; border: 1px solid #e0e0e0; border-radius: 8px; font-size: 12px; font-weight: 500; color: #6b7280; cursor: pointer; transition: all 0.2s; }
    .event-link-btn.dark { border-color: #444444; color: #9ca3af; }
    .event-link-btn:hover { border-color: #6366f1; color: #6366f1; background-color: rgba(99, 102, 241, 0.05); }
    
    /* AI Synthesis Button */
    .economic-calendar-synthesis-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      border-radius: 20px;
      border: none;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      font-size: 13px;
      font-weight: 600;
      color: #ffffff;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }
    .economic-calendar-synthesis-btn:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
    }
  `;

  const getImpactInfo = (impact: string) => {
    switch (impact.toLowerCase()) {
      case 'high': return { color: '#ef4444', bgColor: 'rgba(239, 68, 68, 0.1)', label: 'High' };
      case 'medium': return { color: '#f97316', bgColor: 'rgba(249, 115, 22, 0.1)', label: 'Medium' };
      case 'low': return { color: '#22c55e', bgColor: 'rgba(34, 197, 94, 0.1)', label: 'Low' };
      default: return { color: '#6b7280', bgColor: 'rgba(107, 114, 128, 0.1)', label: impact };
    }
  };

  const formatValue = (value: number | null, unit: string) => {
    if (value === null || value === undefined) return '-';
    return `${value}${unit || ''}`;
  };

  return (
    <div className="economic-calendar-container dark" style={{ height: '100%', width: '100%' }}>
      <style>{styles}</style>
      
      {/* Header */}
      <div className="economic-calendar-header dark">
        <button className="economic-calendar-back-btn dark">
          <ArrowLeft size={20} />
        </button>
        <div className="economic-calendar-header-content">
          <div className="economic-calendar-title-row">
            <h2 className="economic-calendar-title dark">Economic Calendar</h2>
            <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px] font-medium">LIVE</div>
          </div>
          <p className="economic-calendar-subtitle dark">Global economic events & indicators</p>
        </div>
        <button className="economic-calendar-synthesis-btn">
          <Cpu size={16} />
          <span>AI Synthesis</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="economic-calendar-filter-bar dark">
        <span className="filter-label dark">Time:</span>
        {['TODAY', '1W', '2W', '1M'].map(filter => (
          <button 
            key={filter}
            className={`economic-calendar-filter-btn dark ${activeFilter === filter ? 'active' : ''}`}
            onClick={() => setActiveFilter(filter)}
          >
            {filter}
          </button>
        ))}
        
        <div className="filter-separator"></div>
        
        <span className="filter-label dark">Impact:</span>
        <button className="economic-calendar-filter-btn dark active">ALL</button>
        <button className="economic-calendar-filter-btn dark">HIGH</button>
        
        <div className="filter-separator"></div>
        
        <span className="filter-label dark">Country:</span>
        <button className="economic-calendar-filter-btn dark active">ALL</button>
        <button className="economic-calendar-filter-btn dark">US</button>
        <button className="economic-calendar-filter-btn dark">EU</button>
      </div>

      {/* Content */}
      <div className="economic-calendar-content">
        <div className="economic-calendar-events-list">
          <div className="economic-calendar-date-group">
            <div className="date-header dark">
              <Calendar size={14} />
              <span>Today, {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</span>
            </div>

            {MOCK_EVENTS.map((event, index) => {
              const impactInfo = getImpactInfo(event.impact);
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="economic-calendar-event-card dark"
                  onClick={() => setSelectedEvent(event)}
                >
                  <div className="event-header">
                    <div className="event-country">
                      <span className="country-flag">{COUNTRY_FLAGS[event.country]}</span>
                      <span className="country-code dark">{event.country}</span>
                    </div>
                    <div className="event-time">
                      <Clock size={12} />
                      <span>{new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                  <div className="event-content">
                    <h4 className="event-name dark">{event.event}</h4>
                    <div className="impact-badge dark" style={{ backgroundColor: impactInfo.bgColor }}>
                      <span style={{ color: impactInfo.color }}>{impactInfo.label} Impact</span>
                    </div>
                  </div>
                  <div className="event-values">
                    <div className="value-item dark">
                      <span className="value-label">Actual</span>
                      <span className="value-number actual">
                        {formatValue(event.actual, event.unit)}
                      </span>
                    </div>
                    <div className="value-item dark">
                      <span className="value-label">Estimate</span>
                      <span className="value-number">{formatValue(event.estimate, event.unit)}</span>
                    </div>
                    <div className="value-item dark">
                      <span className="value-label">Previous</span>
                      <span className="value-number">{formatValue(event.previous, event.unit)}</span>
                    </div>
                  </div>
                  <button className="event-link-btn dark">
                    <ExternalLink size={14} />
                    <span>More Info</span>
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
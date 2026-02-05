'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, MessageCircle, Globe2, Shield, Cpu, LineChart, Database, Zap } from 'lucide-react';

type Node = {
  id: string;
  label: string;
  x: number;
  y: number;
  color: string;
  Icon: React.ComponentType<{ className?: string }>;
};

type Link = {
  from: string;
  to: string;
  color: string;
  duration: number;
  delay: number;
  bend: number;
};

export default function MultiAgentAnim() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry?.contentRect) {
        setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const nodes: Node[] = [
    { id: 'orchestrator', label: 'Orchestrator', x: 50, y: 50, color: 'from-indigo-500 to-purple-500', Icon: Cpu },
    { id: 'fundamentals', label: 'Fundamentals', x: 50, y: 18, color: 'from-cyan-500 to-blue-500', Icon: Database },
    { id: 'technical', label: 'Technical Analysis', x: 22, y: 30, color: 'from-emerald-500 to-teal-500', Icon: Activity },
    { id: 'sentiment', label: 'Sentiment Analysis', x: 78, y: 30, color: 'from-pink-500 to-rose-500', Icon: MessageCircle },
    { id: 'market-data', label: 'Market Data', x: 12, y: 52, color: 'from-lime-500 to-emerald-500', Icon: LineChart },
    { id: 'execution', label: 'Execution Timing', x: 88, y: 52, color: 'from-violet-500 to-fuchsia-500', Icon: Zap },
    { id: 'macro', label: 'Macro-Economic', x: 22, y: 74, color: 'from-sky-500 to-blue-500', Icon: Globe2 },
    { id: 'risk', label: 'Risk Assessment', x: 78, y: 74, color: 'from-amber-500 to-orange-500', Icon: Shield }
  ];

  const links: Link[] = [
    // Inputs & Analysis Flow -> Orchestrator
    { from: 'market-data', to: 'technical', color: '#4ade80', duration: 2.5, delay: 0, bend: 0.15 },
    { from: 'market-data', to: 'orchestrator', color: '#84cc16', duration: 3, delay: 0.2, bend: -0.1 },
    { from: 'technical', to: 'orchestrator', color: '#34d399', duration: 2.8, delay: 0.5, bend: -0.1 },
    { from: 'fundamentals', to: 'orchestrator', color: '#22d3ee', duration: 3, delay: 0.6, bend: 0 },
    { from: 'sentiment', to: 'orchestrator', color: '#fb7185', duration: 3.2, delay: 0.7, bend: 0.1 },
    { from: 'macro', to: 'orchestrator', color: '#60a5fa', duration: 3.1, delay: 0.4, bend: 0.1 },
    
    // Risk & Execution Flow
    { from: 'orchestrator', to: 'risk', color: '#f59e0b', duration: 2.5, delay: 1.5, bend: 0.1 },
    { from: 'macro', to: 'risk', color: '#38bdf8', duration: 4, delay: 1, bend: 0.25 },
    { from: 'risk', to: 'execution', color: '#a855f7', duration: 2, delay: 2.0, bend: 0.15 }
  ];

  const nodeMap = useMemo(() => {
    const map: Record<string, Node> = {};
    nodes.forEach((node) => {
      map[node.id] = node;
    });
    return map;
  }, [nodes]);

  const toPoint = (nodeId: string) => {
    const node = nodeMap[nodeId];
    return {
      x: (node.x / 100) * size.width,
      y: (node.y / 100) * size.height
    };
  };

  const toPath = (startId: string, endId: string, bend: number) => {
    const start = toPoint(startId);
    const end = toPoint(endId);
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const mx = (start.x + end.x) / 2;
    const my = (start.y + end.y) / 2;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const offset = len * bend;
    const cx = mx + nx * offset;
    const cy = my + ny * offset;
    return { d: `M ${start.x} ${start.y} Q ${cx} ${cy} ${end.x} ${end.y}`, start, end };
  };

  return (
    <div className="w-full max-w-6xl mx-auto h-[650px] bg-[#0f172a] rounded-xl border border-slate-700 shadow-2xl overflow-hidden font-sans">
      <div className="h-14 border-b border-slate-700 flex items-center justify-between px-6 bg-[#0b1222]">
        <div className="flex items-center gap-3 text-slate-200 font-semibold">
          <span className="text-lg">Multi-Agent AI Network</span>
        </div>
        <div className="text-xs text-slate-400 uppercase tracking-widest">Live Coordination</div>
      </div>

      <div ref={containerRef} className="relative h-[calc(100%-56px)] bg-gradient-to-br from-slate-950/80 via-slate-900/70 to-slate-950/90">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(99,102,241,0.18),transparent_60%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.06)_1px,transparent_1px)] bg-[size:52px_52px] opacity-40" />
        <svg className="absolute inset-0 w-full h-full">
          <defs>
            <filter id="flow-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {links.map((link) => {
            const { d } = toPath(link.from, link.to, link.bend);
            return (
              <g key={`${link.from}-${link.to}`}>
                <path
                  d={d}
                  stroke={link.color}
                  strokeWidth={1.6}
                  opacity={0.2}
                  fill="none"
                />
                <motion.path
                  d={d}
                  stroke={link.color}
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  strokeDasharray="10 18"
                  fill="none"
                  filter="url(#flow-glow)"
                  opacity={0.8}
                  animate={{ strokeDashoffset: [0, -56] }}
                  transition={{
                    duration: link.duration,
                    repeat: Infinity,
                    ease: 'linear',
                    delay: link.delay
                  }}
                />
              </g>
            );
          })}
        </svg>

        {nodes.map((node) => (
          <motion.div
            key={node.id}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
            animate={{ scale: [1, 1.04, 1], opacity: [0.85, 1, 0.85] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: node.id === 'orchestrator' ? 0 : 0.4 }}
          >
            <div className={`w-40 md:w-44 rounded-2xl border border-slate-700/80 bg-slate-900/80 shadow-[0_0_50px_rgba(15,23,42,0.7)]`}>
              <div className={`h-1.5 w-full rounded-t-2xl bg-gradient-to-r ${node.color}`} />
              <div className="p-4 flex items-center gap-3">
                <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${node.color} flex items-center justify-center text-white`}>
                  <node.Icon className="w-5 h-5" />
                </div>
                <div className="text-sm text-slate-200 font-semibold leading-snug">{node.label}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

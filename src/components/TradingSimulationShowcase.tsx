'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import LogoAtb from '../images/logo-official.png';

/**
 * Trading Simulation Showcase Component
 * 
 * Displays a visual representation of the trading simulation with nodes
 * representing different agents (Market Analysis, Risk Manager, Actionable Insight, Sentiment) and
 * animated data flow between them to show the simulation in action.
 */

interface TradingSimulationShowcaseProps {
  autoReplay?: boolean;
  replayDelay?: number;
}

interface NodeData {
  id: string;
  label: string;
  status: 'idle' | 'active' | 'completed';
  action: string;
  message: string;
  x: number;
  y: number;
}

interface DataPacket {
  id: string;
  fromNode: string;
  toNode: string;
  progress: number;
  color: string;
}

export default function TradingSimulationShowcase({
  autoReplay = true,
  replayDelay = 3000
}: TradingSimulationShowcaseProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [currentPhase, setCurrentPhase] = useState('Getting Ready');
  const [simulationComplete, setSimulationComplete] = useState(false);

  // Node states
  const [nodes, setNodes] = useState<NodeData[]>([
    { id: 'market', label: 'Market Analysis', status: 'idle', action: '', message: '', x: 50, y: 10 },
    { id: 'risk', label: 'Risk Manager', status: 'idle', action: '', message: '', x: 20, y: 60 },
    { id: 'insight', label: 'Actionable Insight', status: 'idle', action: '', message: '', x: 80, y: 60 },
    { id: 'sentiment', label: 'Sentiment', status: 'idle', action: '', message: '', x: 50, y: 85 }
  ]);

  // Data packets flowing between nodes
  const [dataPackets, setDataPackets] = useState<DataPacket[]>([]);

  // Set mounted state to prevent hydration errors
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Auto-start when component mounts
  useEffect(() => {
    if (!isMounted) return;

    const timer = setTimeout(() => {
      setHasStarted(true);
    }, 500);

    return () => clearTimeout(timer);
  }, [isMounted]);

  // Reset showcase
  const resetShowcase = () => {
    setHasStarted(false);
    setCurrentPhase('Getting Ready');
    setSimulationComplete(false);
    setNodes(nodes.map(node => ({ ...node, status: 'idle', action: '', message: '' })));
    setDataPackets([]);
    
    setTimeout(() => {
      setHasStarted(true);
    }, 500);
  };

  // Auto-replay functionality
  useEffect(() => {
    if (!autoReplay || !simulationComplete) return;

    const replayTimer = setTimeout(() => {
      resetShowcase();
    }, replayDelay);

    return () => clearTimeout(replayTimer);
  }, [autoReplay, replayDelay, simulationComplete]);

  // Update node status
  const updateNode = (nodeId: string, updates: Partial<NodeData>) => {
    setNodes(prev => prev.map(node => 
      node.id === nodeId ? { ...node, ...updates } : node
    ));
  };

  // Create data packet between nodes
  const createDataPacket = (fromNode: string, toNode: string, color: string) => {
    const packetId = `${fromNode}-${toNode}-${Date.now()}`;
    setDataPackets(prev => [...prev, { id: packetId, fromNode, toNode, progress: 0, color }]);

    // Animate packet with smoother easing
    const duration = 2500; // Increased from 1500 for smoother animation
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const linearProgress = Math.min(elapsed / duration, 1);

      // Apply easing function for smoother animation (ease-in-out)
      const easeInOutCubic = linearProgress < 0.5
        ? 4 * linearProgress * linearProgress * linearProgress
        : 1 - Math.pow(-2 * linearProgress + 2, 3) / 2;

      setDataPackets(prev => prev.map(packet =>
        packet.id === packetId ? { ...packet, progress: easeInOutCubic } : packet
      ));

      if (linearProgress < 1) {
        requestAnimationFrame(animate);
      } else {
        // Remove packet after animation
        setTimeout(() => {
          setDataPackets(prev => prev.filter(p => p.id !== packetId));
        }, 200);
      }
    };
    
    requestAnimationFrame(animate);
  };

  // Simulation sequence
  useEffect(() => {
    if (!hasStarted) return;

    const sequence = async () => {
      // Phase 1: Market Scanning
      await new Promise(resolve => setTimeout(resolve, 500));
      setCurrentPhase('Market Scanning');
      updateNode('market', { status: 'active', action: 'Scanning', message: 'Analyzing market data' });
      updateNode('risk', { status: 'active', action: 'Monitoring', message: 'Checking exposure' });
      updateNode('insight', { status: 'active', action: 'Standby', message: 'Ready for signals' });
      updateNode('sentiment', { status: 'active', action: 'Listening', message: 'Analyzing news' });

      // Phase 2: Opportunity Detection
      await new Promise(resolve => setTimeout(resolve, 2000));
      setCurrentPhase('Opportunity Detection');
      updateNode('market', { status: 'active', action: 'Detected', message: 'Opportunity found' });
      createDataPacket('market', 'risk', '#3B82F6');
      createDataPacket('market', 'insight', '#3B82F6');
      
      await new Promise(resolve => setTimeout(resolve, 800));
      updateNode('risk', { status: 'active', action: 'Evaluating', message: 'Calculating risk' });
      createDataPacket('risk', 'market', '#10B981');
      createDataPacket('risk', 'sentiment', '#10B981');

      await new Promise(resolve => setTimeout(resolve, 1500));
      updateNode('insight', { status: 'active', action: 'Preparing', message: 'Structuring insight' });
      createDataPacket('insight', 'market', '#8B5CF6');
      createDataPacket('insight', 'sentiment', '#8B5CF6');

      // Phase 3: Risk Analysis
      await new Promise(resolve => setTimeout(resolve, 1500));
      setCurrentPhase('Risk Analysis');
      updateNode('risk', { status: 'active', action: 'Approving', message: 'Risk check passed' });
      createDataPacket('risk', 'market', '#F59E0B');
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      updateNode('market', { status: 'active', action: 'Confirming', message: 'Finalizing signal' });
      createDataPacket('market', 'insight', '#3B82F6');
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      updateNode('insight', { status: 'active', action: 'Verifying', message: 'Validation checks' });
      createDataPacket('insight', 'risk', '#EF4444');
      createDataPacket('insight', 'market', '#8B5CF6');

      // Phase 4: Strategy Formation
      await new Promise(resolve => setTimeout(resolve, 1500));
      setCurrentPhase('Strategy Formation');
      updateNode('sentiment', { status: 'active', action: 'Confirming', message: 'Positive sentiment' });
      createDataPacket('market', 'sentiment', '#3B82F6');
      updateNode('market', { status: 'active', action: 'Processing', message: 'Signal confirmed' });

      // Phase 5: Insight Generation
      await new Promise(resolve => setTimeout(resolve, 2000));
      setCurrentPhase('Insight Generation');
      updateNode('sentiment', { status: 'completed', action: 'Validated', message: 'Sentiment aligned' });
      createDataPacket('sentiment', 'market', '#10B981');
      await new Promise(resolve => setTimeout(resolve, 800));
      
      updateNode('market', { status: 'completed', action: 'Generated', message: 'Signal generated' });
      updateNode('risk', { status: 'completed', action: 'Secured', message: 'Risk parameters set' });
      updateNode('insight', { status: 'completed', action: 'Ready', message: 'Insight Ready' });
      
      createDataPacket('market', 'risk', '#10B981');
      createDataPacket('market', 'insight', '#10B981');

      await new Promise(resolve => setTimeout(resolve, 1000));
      setSimulationComplete(true);
    };

    sequence();
  }, [hasStarted]);

  // Get node position
  const getNodePosition = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    return node ? { x: node.x, y: node.y } : { x: 0, y: 0 };
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-indigo-500';
      case 'completed': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  // Prevent hydration errors by only rendering on client
  if (!isMounted) {
    return (
      <div ref={containerRef} className="relative w-full h-full bg-gradient-to-br from-gray-900 via-purple-900 to-indigo-900 rounded-xl shadow-lg overflow-hidden flex items-center justify-center">
        <div className="text-white text-lg">Loading simulation...</div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative w-full h-full bg-gradient-to-br from-gray-900 via-purple-900 to-indigo-900 rounded-xl shadow-lg overflow-hidden flex flex-col">

      {/* Header */}
      <div className="bg-black text-white px-4 py-3 flex items-center shadow-lg z-10">
        <div className="w-8 h-8 relative mr-3">
          <Image src={LogoAtb} alt="" fill className="object-contain" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-white">Trading Simulation</h3>
          <p className="text-xs text-gray-400">{currentPhase}</p>
        </div>
        {simulationComplete && (
          <div className="text-green-400 text-sm font-medium">✓ Complete</div>
        )}
      </div>

      {/* Simulation Canvas */}
      <div className="flex-1 relative p-8">
        {/* SVG for connections */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
          {/* Static connection lines */}
          {nodes.map(fromNode => 
            nodes.filter(toNode => toNode.id !== fromNode.id).map(toNode => {
              const from = getNodePosition(fromNode.id);
              const to = getNodePosition(toNode.id);
              return (
                <line
                  key={`${fromNode.id}-${toNode.id}`}
                  x1={`${from.x}%`}
                  y1={`${from.y}%`}
                  x2={`${to.x}%`}
                  y2={`${to.y}%`}
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
              );
            })
          )}

          {/* Animated data packets */}
          {dataPackets.map(packet => {
            const from = getNodePosition(packet.fromNode);
            const to = getNodePosition(packet.toNode);
            const x = from.x + (to.x - from.x) * packet.progress;
            const y = from.y + (to.y - from.y) * packet.progress;
            
            return (
              <circle
                key={packet.id}
                cx={`${x}%`}
                cy={`${y}%`}
                r="4"
                fill={packet.color}
                filter="url(#glow)"
              />
            );
          })}
          
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
        </svg>

        {/* Nodes */}
        {nodes.map(node => (
          <div
            key={node.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-500"
            style={{ left: `${node.x}%`, top: `${node.y}%`, zIndex: 2 }}
          >
            <div className={`relative flex flex-col items-center ${node.status === 'active' ? 'scale-110' : ''} transition-transform duration-300`}>
              {/* Node Circle */}
              <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg mb-2 transition-colors duration-500 ${getStatusColor(node.status)}`}>
                <span className="text-white font-bold text-xs">{node.label.charAt(0)}</span>
              </div>
              
              {/* Label */}
              <div className="bg-black/60 backdrop-blur-sm px-2 py-1 rounded text-xs text-white whitespace-nowrap mb-1">
                {node.label}
              </div>
              
              {/* Status Message */}
              {(node.status === 'active' || node.status === 'completed') && (
                <div className="absolute top-16 bg-indigo-900/80 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-indigo-400/30 text-xs text-indigo-50 whitespace-nowrap animate-fade-in shadow-xl z-20">
                  <div className="font-semibold text-[10px] uppercase tracking-wider text-indigo-300 mb-0.5">{node.action}</div>
                  {node.message}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

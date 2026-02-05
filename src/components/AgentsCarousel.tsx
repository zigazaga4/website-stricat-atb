'use client';

import React, { useEffect, useRef, useState } from 'react';

type AgentItem = {
  title: string;
  description?: string;
};

interface AgentsCarouselProps {
  items: AgentItem[];
  radius: number;
  speedDegPerSec: number;
}

export default function AgentsCarousel({ items, radius, speedDegPerSec }: AgentsCarouselProps) {
  const [angleDeg, setAngleDeg] = useState(0);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);
  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const startAngleRef = useRef(0);

  useEffect(() => {
    const step = (ts: number) => {
      if (lastTsRef.current == null) lastTsRef.current = ts;
      const dt = (ts - lastTsRef.current) / 1000;
      lastTsRef.current = ts;
      if (!draggingRef.current) {
        setAngleDeg((prev) => (prev - speedDegPerSec * dt) % 360);
      }
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [speedDegPerSec]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    startXRef.current = e.clientX;
    startAngleRef.current = angleDeg;
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - startXRef.current;
    const factor = 0.25;
    setAngleDeg(startAngleRef.current + dx * factor);
  };
  const onPointerUp = () => {
    draggingRef.current = false;
  };
  const onPointerLeave = () => {
    draggingRef.current = false;
  };

  const width = 1800;
  const height = 360;
  const count = items.length;
  const rad = (angleDeg * Math.PI) / 180;
  const baseCardWidth = 400;
  const edgePad = 28;
  const maxRadius = (width / 2) - (baseCardWidth / 2) - edgePad;
  const effectiveRadius = Math.min(radius, maxRadius);

  return (
    <div className="w-full flex justify-center">
      <div
        className="relative overflow-hidden border border-slate-700/50 rounded-2xl bg-slate-900/40"
        style={{ width, height }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerLeave}
      >
        {items.map((item, idx) => {
          const base = (idx / count) * Math.PI * 2;
          const t = base + rad;
          const x = (width / 2) + effectiveRadius * Math.sin(t);
          const depth = Math.cos(t);
          const scale = 0.90 + 0.10 * ((depth + 1) / 2);
          const opacity = 0.92 + 0.08 * ((depth + 1) / 2);
          const zIndex = Math.round(200 + 100 * depth);
          return (
            <div
              key={idx}
              className="absolute top-1/2 -translate-y-1/2"
              style={{ left: x, transform: `translateX(-50%) scale(${scale})`, zIndex, opacity }}
            >
              <div className="bg-slate-800 rounded-xl shadow-lg overflow-hidden border border-slate-700 hover:shadow-xl hover:border-indigo-500 transition-all w-[400px]">
                <div className="h-44 bg-slate-700/50 w-full flex items-center justify-center text-slate-400">
                  <span className="text-sm">{item.title}</span>
                </div>
                <div className="p-6">
                  <div className="text-lg font-bold mb-2 text-white">{item.title}</div>
                  {item.description && (
                    <p className="text-slate-300 text-sm">{item.description}</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

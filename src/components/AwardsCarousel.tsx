'use client';

import React from 'react';

type AwardItem = {
  title: string;
  subtitle?: string;
  description?: string;
};

const awards: AwardItem[] = [
  {
    title: 'Institutional-Grade AI Infrastructure',
    subtitle: 'Recognized by Quant Trading Leaders',
    description: 'Built for professional desks requiring high-availability, low-latency AI infrastructure.'
  },
  {
    title: 'Advanced Risk Engine',
    subtitle: 'Real-Time Portfolio Protection',
    description: 'Multi-layer risk analysis tuned for volatile markets and complex strategies.'
  },
  {
    title: 'Execution Intelligence',
    subtitle: 'Smart Routing And Liquidity',
    description: 'Order routing logic designed to minimize slippage and improve fill quality.'
  },
  {
    title: 'Research Automation',
    subtitle: 'AI-Driven Market Scanning',
    description: 'Continuously scans markets for patterns, events, and anomalies aligned with your playbook.'
  }
];

export default function AwardsCarousel() {
  return (
    <div className="w-full overflow-hidden">
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {awards.map((award, index) => (
          <div
            key={index}
            className="relative flex flex-col justify-between rounded-2xl border border-indigo-500/30 bg-black/80 px-4 py-5 shadow-[0_0_40px_rgba(214,51,255,0.4)]"
          >
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-500/10 via-black/40 to-[#ff4d00]/10 opacity-70" />
            <div className="relative space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-black/80 px-3 py-1 border border-indigo-500/40 text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-slate-300">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff4d00]" />
                Verified Capability
              </div>
              <h3 className="text-sm md:text-base font-semibold text-white">
                {award.title}
              </h3>
              {award.subtitle && (
                <p className="text-xs text-indigo-500">
                  {award.subtitle}
                </p>
              )}
              {award.description && (
                <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                  {award.description}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

'use client';

import React from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import AutoScroll from 'embla-carousel-auto-scroll';

type AgentItem = {
  title: string;
  description?: string;
};

interface AgentsEmblaCarouselProps {
  items: AgentItem[];
}

export default function AgentsEmblaCarousel({ items }: AgentsEmblaCarouselProps) {
  // Duplicate items to ensure smooth infinite scrolling even on wide screens
  // We need enough items to fill the viewport plus some buffer
  const carouselItems = [...items, ...items, ...items];

  const [emblaRef] = useEmblaCarousel(
    { loop: true, dragFree: true },
    [
      AutoScroll({
        playOnInit: true,
        speed: 0.5, // Slow speed
        stopOnInteraction: false,
        stopOnMouseEnter: true,
      }),
    ]
  );

  return (
    <div className="overflow-hidden" ref={emblaRef}>
      <div className="flex touch-pan-y -ml-4">
        {carouselItems.map((item, idx) => (
          <div className="flex-[0_0_auto] min-w-0 pl-4" key={idx}>
            <div className="bg-slate-800 rounded-xl shadow-lg overflow-hidden border border-slate-700 hover:shadow-xl hover:border-indigo-500 transition-all w-[300px] md:w-[400px] h-full flex flex-col">
              <div className="h-44 md:h-56 bg-slate-700/50 w-full flex items-center justify-center text-slate-400 flex-shrink-0">
                <span className="text-sm md:text-base">{item.title}</span>
              </div>
              <div className="p-4 md:p-6 flex-grow">
                <div className="text-lg md:text-xl font-bold mb-2 text-white">{item.title}</div>
                {item.description && (
                  <p className="text-slate-300 text-sm">{item.description}</p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

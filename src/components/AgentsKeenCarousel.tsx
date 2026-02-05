'use client';

import React, { useState } from 'react';
import { useKeenSlider } from 'keen-slider/react';
import 'keen-slider/keen-slider.min.css';
import Link from 'next/link';

const iconAnimationStyles = `
  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-8px); }
  }
  @keyframes pulse-glow {
    0%, 100% { box-shadow: 0 0 20px rgba(255,255,255,0.2), 0 0 40px rgba(255,255,255,0.1); }
    50% { box-shadow: 0 0 30px rgba(255,255,255,0.4), 0 0 60px rgba(255,255,255,0.2); }
  }
  @keyframes spin-slow {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  @keyframes icon-pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.1); }
  }
  .icon-container {
    animation: float 3s ease-in-out infinite, pulse-glow 2s ease-in-out infinite;
  }
  .icon-container:hover {
    animation: none;
    transform: scale(1.2) rotate(10deg);
    box-shadow: 0 0 50px rgba(255,255,255,0.5), 0 0 80px rgba(255,255,255,0.3);
  }
  .icon-ring {
    animation: spin-slow 8s linear infinite;
  }
  .icon-inner {
    animation: icon-pulse 2s ease-in-out infinite;
  }
  .icon-container:hover .icon-inner {
    animation: none;
    transform: scale(1.15);
  }
  .icon-container:hover .icon-ring {
    animation: spin-slow 2s linear infinite;
  }
`;

type AgentItem = {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  slug?: string;
};

interface AgentsKeenCarouselProps {
  items: AgentItem[];
}

export default function AgentsKeenCarousel({ items }: AgentsKeenCarouselProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const [sliderRef, instanceRef] = useKeenSlider<HTMLDivElement>(
    {
      initial: 0,
      loop: true,
      mode: 'snap',
      defaultAnimation: {
        duration: 500,
      },
      slides: {
        perView: 1,
        spacing: 16,
      },
      breakpoints: {
        '(min-width: 768px)': {
          slides: { perView: 2, spacing: 24 },
        },
        '(min-width: 1024px)': {
          slides: { perView: 3, spacing: 32 },
        },
      },
      slideChanged(slider: any) {
        setCurrentSlide(slider.track.details.rel);
      },
      created() {
        setLoaded(true);
      },
    },
    [
      (slider) => {
        let timeout: ReturnType<typeof setTimeout>;
        let mouseOver = false;
        function clearNextTimeout() {
          clearTimeout(timeout);
        }
        function nextTimeout() {
          clearTimeout(timeout);
          if (mouseOver) return;
          timeout = setTimeout(() => {
            slider.next();
          }, 2000);
        }
        slider.on('created', () => {
          slider.container.addEventListener('mouseover', () => {
            mouseOver = true;
            clearNextTimeout();
          });
          slider.container.addEventListener('mouseout', () => {
            mouseOver = false;
            nextTimeout();
          });
          nextTimeout();
        });
        slider.on('dragStarted', clearNextTimeout);
        slider.on('animationEnded', nextTimeout);
        slider.on('updated', nextTimeout);
      },
    ]
  );

  return (
    <div className="w-full relative px-4 md:px-12 group pointer-events-auto">
      <style>{iconAnimationStyles}</style>
      {/* Left Arrow */}
      {loaded && instanceRef.current && (
        <button
          onClick={() => instanceRef.current?.prev()}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 flex items-center justify-center bg-black/80 hover:bg-white/20 text-white rounded-full transition-all border border-white/20 hover:border-white/50 pointer-events-auto cursor-pointer"
          aria-label="Previous slide"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      )}

      {/* Slider Container */}
      <div ref={sliderRef} className="keen-slider">
        {items.map((item, idx) => (
          <div key={idx} className="keen-slider__slide">
            {item.slug ? (
              <Link href={`/agents/${item.slug}`} className="block h-full">
                <div className="bg-black/90 rounded-xl shadow-lg overflow-hidden border border-indigo-500/30 hover:shadow-xl hover:border-indigo-500 transition-all h-full group">
                  <div className="h-56 bg-[#2a0a4d]/20 w-full flex items-center justify-center text-indigo-500 relative">
                    {item.icon ? (
                      <div className="relative">
                        {/* Rotating ring */}
                        <div className="icon-ring absolute inset-[-8px] rounded-full border border-white/20 border-dashed" />
                        {/* Main icon container */}
                        <div className="icon-container w-20 h-20 flex items-center justify-center rounded-full bg-white/10 border border-white/30 cursor-pointer transition-all duration-300">
                          <div className="icon-inner">
                            {item.icon}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <span className="text-base">{item.title}</span>
                    )}
                  </div>
                  <div className="p-6">
                    <div className="text-xl font-bold mb-2 text-white group-hover:text-indigo-400 transition-colors">{item.title}</div>
                    {item.description && (
                      <p className="text-slate-300 text-sm">{item.description}</p>
                    )}
                    <div className="mt-4 flex items-center text-indigo-400 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                      <span>Learn more</span>
                      <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </div>
                  </div>
                </div>
              </Link>
            ) : (
              <div className="bg-black/90 rounded-xl shadow-lg overflow-hidden border border-indigo-500/30 hover:shadow-xl hover:border-indigo-500 transition-all h-full">
                <div className="h-56 bg-[#2a0a4d]/20 w-full flex items-center justify-center text-indigo-500 relative">
                  {item.icon ? (
                    <div className="relative">
                      {/* Rotating ring */}
                      <div className="icon-ring absolute inset-[-8px] rounded-full border border-white/20 border-dashed" />
                      {/* Main icon container */}
                      <div className="icon-container w-20 h-20 flex items-center justify-center rounded-full bg-white/10 border border-white/30 cursor-pointer transition-all duration-300">
                        <div className="icon-inner">
                          {item.icon}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <span className="text-base">{item.title}</span>
                  )}
                </div>
                <div className="p-6">
                  <div className="text-xl font-bold mb-2 text-white">{item.title}</div>
                  {item.description && (
                    <p className="text-slate-300 text-sm">{item.description}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Right Arrow */}
      {loaded && instanceRef.current && (
        <button
          onClick={() => instanceRef.current?.next()}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 flex items-center justify-center bg-black/80 hover:bg-white/20 text-white rounded-full transition-all border border-white/20 hover:border-white/50 pointer-events-auto cursor-pointer"
          aria-label="Next slide"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      )}

      {/* Dots Navigation */}
      {loaded && instanceRef.current && (
        <div className="flex justify-center mt-6 gap-2 pointer-events-auto">
          {Array.from(Array(instanceRef.current.track.details.slides.length).keys()).map((idx) => {
            return (
              <button
                key={idx}
                onClick={() => {
                  instanceRef.current?.moveToIdx(idx);
                }}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                  currentSlide === idx ? 'bg-indigo-500 w-8' : 'bg-[#2a0a4d]/40 hover:bg-indigo-500/40'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

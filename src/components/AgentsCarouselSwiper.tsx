'use client';

import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectCoverflow, FreeMode } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-coverflow';

type AgentItem = {
  title: string;
  description?: string;
};

interface AgentsCarouselSwiperProps {
  items: AgentItem[];
}

export default function AgentsCarouselSwiper({ items }: AgentsCarouselSwiperProps) {
  return (
    <div className="w-full">
      <Swiper
        modules={[Autoplay, EffectCoverflow, FreeMode]}
        loop
        freeMode
        centeredSlides
        slidesPerView="auto"
        spaceBetween={32}
        effect="coverflow"
        coverflowEffect={{
          rotate: 0,
          stretch: 140,
          depth: 280,
          modifier: 1,
          slideShadows: false,
        }}
        autoplay={{
          delay: 0,
          disableOnInteraction: false,
          pauseOnMouseEnter: false,
        }}
        speed={9000}
        grabCursor
        className="!px-6"
        style={{ 
          // Make autoplay linear
          // @ts-ignore
          '--swiper-wrapper-transition-timing-function': 'linear' 
        } as React.CSSProperties}
      >
        {items.map((item, idx) => (
          <SwiperSlide key={idx} className="!w-[440px]">
            <div className="bg-slate-800 rounded-xl shadow-lg overflow-hidden border border-slate-700 hover:shadow-xl hover:border-indigo-500 transition-all">
              <div className="h-56 bg-slate-700/50 w-full flex items-center justify-center text-slate-400">
                <span className="text-base">{item.title}</span>
              </div>
              <div className="p-6">
                <div className="text-xl font-bold mb-2 text-white">{item.title}</div>
                {item.description && (
                  <p className="text-slate-300 text-sm">{item.description}</p>
                )}
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}

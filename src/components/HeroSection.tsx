'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import LogoAtb from '../images/logo-official.png';
import HeroDownloadButtons from './HeroDownloadButtons';
import {
  FaChartLine,
  FaBrain,
  FaSearch,
  FaFileAlt,
  FaEnvelope,
  FaShieldAlt,
  FaGlobe,
  FaRobot,
  FaBolt,
  FaLock,
  FaChevronLeft,
  FaChevronRight
} from 'react-icons/fa';

export default function HeroSection() {
  const [currentShowcase, setCurrentShowcase] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isShowcasePaused, setIsShowcasePaused] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Set mounted state after initial render to prevent hydration mismatch
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const [floatingEmblems, setFloatingEmblems] = useState<Array<{
    id: number;
    left: number;
    top: number;
    delay: number;
    duration: number;
    rotation: number;
    scale: number;
    size: 'sm' | 'md' | 'lg';
  }>>([]);



  const showcases = [
    {
      title: "Core AI Features",
      items: [
        {
          title: "Trading Simulator",
          description: "Revolutionary AI-powered trading simulation that runs complete market scenarios. Generates multiple trading strategies with detailed statistical analysis and outcome predictions.",
          icon: FaChartLine,
          color: "purple"
        },
        {
          title: "Market Analysis Engine",
          description: "Advanced AI-powered engine that intelligently searches and analyzes global market data. Extracts relevant trends and provides contextual insights from real-time feeds.",
          icon: FaSearch,
          color: "fuchsia"
        },
        {
          title: "Automated Analysis Agents",
          description: "Advanced AI system for ongoing portfolio management and strategy generation. Provides real-time automated assistance for any market condition.",
          icon: FaRobot,
          color: "indigo"
        }
      ]
    },
    {
      title: "Market Intelligence",
      items: [
        {
          title: "Historical Data",
          description: "Search historical market data by asset and extract complete price action. AI analyzes past performance and patterns to provide comprehensive trading insights.",
          icon: FaSearch,
          color: "green"
        },
        {
          title: "Pattern Recognition",
          description: "Simply select an asset and let the AI examine it against historical patterns, identifying setups, risks, and opportunities that might otherwise be missed.",
          icon: FaChartLine,
          color: "cyan"
        },
        {
          title: "Report Generation",
          description: "Automatically generates, reviews, and drafts trading reports with unprecedented accuracy. Creates performance summaries, risk assessments, and strategy briefs.",
          icon: FaFileAlt,
          color: "orange"
        }
      ]
    },
    {
      title: "Integration & Security",
      items: [
        {
          title: "Exchange Connectivity",
          description: "Seamlessly connects with major brokers and exchanges. AI reads and analyzes your portfolio data just by configuring your preferences - get real-time insights without manual tracking.",
          icon: FaEnvelope,
          color: "purple"
        },
        {
          title: "Institutional Security",
          description: "Military-grade encryption with zero-knowledge architecture. Your API keys and data are encrypted on your device - we cannot access your funds.",
          icon: FaShieldAlt,
          color: "red"
        },
        {
          title: "Verified Performance",
          description: "Exclusive access for verified traders. Our system verifies performance track records through official exchange data.",
          icon: FaLock,
          color: "indigo"
        }
      ]
    }
  ];

  // Showcase carousel with pause on hover
  useEffect(() => {
    if (isShowcasePaused) return; // Don't run interval when paused

    const interval = setInterval(() => {
      setCurrentShowcase(currentShowcase => {
        const next = (currentShowcase + 1) % 3; // 3 showcases total

        // Start text transition
        setIsTransitioning(true);

        // Switch content after text fade out
        setTimeout(() => {
          // End text transition
          setTimeout(() => {
            setIsTransitioning(false);
          }, 200);
        }, 500);

        return next;
      });

    }, 7000);

    return () => {
      clearInterval(interval);
    };
  }, [isShowcasePaused]); // Only depend on isShowcasePaused

  // Carousel navigation functions
  const navigateShowcase = (direction: 'prev' | 'next') => {
    setIsTransitioning(true);

    setTimeout(() => {
      setCurrentShowcase(prev => {
        if (direction === 'next') {
          return (prev + 1) % showcases.length;
        } else {
          return (prev - 1 + showcases.length) % showcases.length;
        }
      });

      setTimeout(() => {
        setIsTransitioning(false);
      }, 200);
    }, 300);
  };

  // Generate floating emblems on client side only with better distribution
  useEffect(() => {
    const emblems = Array.from({ length: 37 }, (_, i) => {
      // Create a more even distribution by dividing the screen into a grid
      const gridCols = 7;
      const gridRows = 6;
      const gridX = (i % gridCols) / gridCols;
      const gridY = Math.floor(i / gridCols) / gridRows;

      // Add some randomness to the grid positions
      const randomOffsetX = (Math.random() - 0.5) * 0.15; // ±7.5% offset
      const randomOffsetY = (Math.random() - 0.5) * 0.15; // ±7.5% offset

      return {
        id: i,
        left: Math.max(2, Math.min(95, (gridX + randomOffsetX) * 95)),
        top: Math.max(2, Math.min(90, (gridY + randomOffsetY) * 90)),
        delay: Math.random() * 15,
        duration: 8 + Math.random() * 8,
        rotation: Math.random() * 360,
        scale: 0.4 + Math.random() * 0.7,
        size: Math.random() > 0.7 ? 'lg' : Math.random() > 0.4 ? 'md' : 'sm' as 'sm' | 'md' | 'lg'
      };
    });
    setFloatingEmblems(emblems);
  }, []);

  return (
    <section className="relative min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
      </div>
      
      {/* Floating Emblems Background */}
      <div className="absolute inset-0">
        {floatingEmblems.map((emblem) => (
          <div
            key={`emblem-${emblem.id}`}
            className="absolute opacity-[0.07]"
            style={{
              left: `${emblem.left}%`,
              top: `${emblem.top}%`,
              animation: `float ${emblem.duration}s ease-in-out infinite`,
              animationDelay: `${emblem.delay}s`,
              transform: `rotate(${emblem.rotation}deg) scale(${emblem.scale})`
            }}
          >
            <div className={`relative ${
              emblem.size === 'lg' ? 'w-16 h-16' : 
              emblem.size === 'md' ? 'w-12 h-12' : 
              'w-8 h-8'
            }`}>
              <Image src={LogoAtb} alt="" fill className="object-contain" />
            </div>
          </div>
        ))}
      </div>

      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-600/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32">
        <div className="text-center">


          {/* Main Logo */}
          <div className="mb-6 flex justify-center">
            <div className="relative w-24 h-24">
              <Image src={LogoAtb} alt="AllTradeBot" fill className="object-contain" />
            </div>
          </div>

          {/* Tagline */}
          <p className="text-xl md:text-2xl lg:text-3xl text-indigo-100 mb-12 font-light">
            The Future of Trading Intelligence
          </p>

          {/* Description */}
          <p className="text-xl md:text-2xl text-gray-300 mb-16 max-w-4xl mx-auto leading-relaxed">
            Advanced AI trading platform that revolutionizes market analysis and decision support.
            Powered by advanced AI models and the most comprehensive artificial intelligence market engine ever created.
          </p>

          {/* Download Buttons */}
          <HeroDownloadButtons className="mb-12" />

          {/* Showcases */}
          <div 
            className="mt-16 bg-white/5 backdrop-blur-lg rounded-2xl p-8 border border-white/10 relative overflow-hidden group hover:bg-white/10 transition-colors duration-300"
            onMouseEnter={() => setIsShowcasePaused(true)}
            onMouseLeave={() => setIsShowcasePaused(false)}
          >
            {/* Carousel Navigation */}
            <button 
              onClick={(e) => { e.stopPropagation(); navigateShowcase('prev'); }}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/20 hover:bg-black/40 text-white/50 hover:text-white transition-all z-20"
              aria-label="Previous showcase"
            >
              <FaChevronLeft className="w-6 h-6" />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); navigateShowcase('next'); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/20 hover:bg-black/40 text-white/50 hover:text-white transition-all z-20"
              aria-label="Next showcase"
            >
              <FaChevronRight className="w-6 h-6" />
            </button>

            {/* Showcase Title */}
            <div className="flex justify-center mb-8">
              <h3 className={`text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-300 transition-opacity duration-200 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
                {showcases[currentShowcase].title}
              </h3>
            </div>

            {/* Showcase Items Grid */}
            <div className={`grid md:grid-cols-3 gap-8 transition-opacity duration-200 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
              {showcases[currentShowcase].items.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div key={index} className="text-center group/item hover:-translate-y-1 transition-transform duration-300">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-indigo-500/20 flex items-center justify-center group-hover/item:bg-indigo-500/30 transition-colors">
                      <Icon className="w-8 h-8 text-indigo-400" />
                    </div>
                    <h4 className="text-lg font-semibold text-white mb-2">{item.title}</h4>
                    <p className="text-sm text-gray-400 leading-relaxed">{item.description}</p>
                  </div>
                );
              })}
            </div>

            {/* Progress Indicators */}
            <div className="flex justify-center mt-8 gap-2">
              {showcases.map((_, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setIsTransitioning(true);
                    setTimeout(() => {
                      setCurrentShowcase(index);
                      setTimeout(() => setIsTransitioning(false), 200);
                    }, 300);
                  }}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    currentShowcase === index ? 'w-8 bg-indigo-500' : 'w-2 bg-white/20 hover:bg-white/40'
                  }`}
                  aria-label={`Go to showcase ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

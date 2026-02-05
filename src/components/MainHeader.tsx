'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import NavDropdown from './NavDropdown';
import AllTradeBotLogo from './AllTradeBotLogo';

export default function MainHeader() {
  const [visible, setVisible] = useState(true);
  const lastY = useRef(0);
  const lastHideY = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY || 0;
    const onScroll = () => {
      const y = window.scrollY || 0;
      const goingDown = y > lastY.current;
      const threshold = 80;
      const revealDelta = 40;

      if (y <= threshold) {
        if (!visible) {
          setVisible(true);
        }
        lastHideY.current = y;
      } else if (goingDown && y > threshold) {
        if (visible) {
          setVisible(false);
          lastHideY.current = y;
        }
      } else if (!goingDown) {
        const deltaUp = lastHideY.current - y;
        if (!visible && deltaUp > revealDelta) {
          setVisible(true);
        }
      }

      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [visible]);

  return (
    <header
      className={`sticky top-0 h-[var(--header-height)] z-50 transition-transform duration-300 ${
        visible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      <div className="bg-black/40 backdrop-blur-xl header-glow border-b border-white/5 py-1 px-4">
        <div className="container mx-auto flex items-center h-full">
          <div className="flex-1 flex items-center gap-4">
            <a href="/" className="flex items-center gap-3 group">
              <div className="relative flex items-center justify-center rounded-xl bg-slate-900/80 px-2 py-1 shadow-[0_0_30px_rgba(15,23,42,1)]">
                <AllTradeBotLogo size="md" />
              </div>
              <span className="text-2xl font-bold text-slate-50 tracking-tight group-hover:text-blue-200 transition-colors">
                AllTradeBot
              </span>
            </a>
          </div>

          <nav className="flex-none">
            <div className="flex space-x-6 text-blue-100 text-sm font-medium">
              <NavDropdown
                label="Features"
                items={[
                  { label: 'Market Analysis', href: '/features/market-analysis' },
                  { label: 'Trade Management', href: '/features/trade-management' },
                  { label: 'Risk Monitoring', href: '/features/risk-monitoring' },
                  { label: 'News Sentiment', href: '/features/news-sentiment' },
                  { label: 'Strategy Backtesting', href: '/features/strategy-backtesting' },
                  { label: 'Algo Execution', href: '/features/algo-execution' },
                  { label: 'Portfolio Tracker', href: '/features/portfolio-tracker' },
                  { label: 'Team Dashboard', href: '/features/team-dashboard' },
                  { label: 'Economic Calendar', href: '/features/economic-calendar' },
                  { label: 'Data Feeds', href: '/features/data-feeds' },
                ]}
              />
              <NavDropdown
                label="Solutions"
                columns={[
                  { 
                    title: "By Region", 
                    items: [
                    { label: "USA", href: "/solutions/country/usa" },
                    { label: "UK", href: "/solutions/country/uk" },
                    { label: "Canada", href: "/solutions/country/canada" },
                    { label: "Australia", href: "/solutions/country/australia" },
                    { label: "Europe", href: "/solutions/country/europe" },
                    { label: "Asia", href: "/solutions/country/asia" }
                  ] },
                  { title: "By Asset Class", items: [
                    { label: "Stocks", href: "/solutions/asset/stocks" },
                    { label: "Crypto", href: "/solutions/asset/crypto" },
                    { label: "Forex", href: "/solutions/asset/forex" },
                    { label: "Commodities", href: "/solutions/asset/commodities" },
                    { label: "Options", href: "/solutions/asset/options" },
                    { label: "Futures", href: "/solutions/asset/futures" },
                    { label: "Bonds", href: "/solutions/asset/bonds" },
                    { label: "ETFs", href: "/solutions/asset/etfs" }
                  ] },
                  { title: "Target Audience", items: [
                    { label: "Individual Traders", href: "/solutions/audience/individual-traders" },
                    { label: "Swing Traders", href: "/solutions/audience/swing-traders" },
                    { label: "Prop Firms", href: "/solutions/audience/proprietary-trading-firms" },
                    { label: "Hedge Funds", href: "/solutions/audience/hedge-funds" },
                    { label: "Risk Managers", href: "/solutions/audience/risk-management-departments" },
                    { label: "Regulators", href: "/solutions/audience/regulatory-bodies" }
                  ] },
                  { title: "Specialized", items: [
                    { label: "Banks & Institutions", href: "/solutions/audience/financial-institutions" },
                    { label: "Portfolio Managers", href: "/solutions/audience/portfolio-managers" },
                    { label: "Crypto Traders", href: "/solutions/audience/crypto-traders" },
                    { label: "Quant Devs", href: "/solutions/audience/quant-developers" },
                    { label: "FX Traders", href: "/solutions/audience/forex-traders" },
                    { label: "Commodity Traders", href: "/solutions/audience/commodity-traders" }
                  ] },
                  { title: "Trading Styles", items: [
                    { label: "Day Trading", href: "/solutions/style/day-trading" },
                    { label: "Swing Trading", href: "/solutions/style/swing-trading" },
                    { label: "Scalping", href: "/solutions/style/scalping" },
                    { label: "Position Trading", href: "/solutions/style/position-trading" },
                    { label: "Algo Trading", href: "/solutions/style/algo-trading" },
                    { label: "Social Trading", href: "/solutions/style/social-trading" }
                  ] }
                ]}
              />
              <NavDropdown 
                label="Pricing" 
                pricing={[
                  {
                    price: "$49"
                  },
                  {
                    price: "$99"
                  },
                  {
                    price: "$199"
                  }
                ]}
              />
              <NavDropdown 
                label="Security" 
                items={[
                  { label: 'Zero Knowledge Security', href: '/features/encryption-and-data-security' },
                  { label: 'Encryption', href: '/features/encryption-and-data-security' },
                  { label: 'Data Protection', href: '/features/encryption-and-data-security' },
                  { label: 'Compliance', href: '#' },
                  { label: 'Privacy Policy', href: '/privacy-policy' }
                ]} 
              />
              <Link 
                href="/about-us"
                className="flex items-center gap-1 hover:text-blue-400 py-2 relative"
              >
                About Us
              </Link>
            </div>
          </nav>
          
          <div className="flex-1 flex justify-end items-center gap-4">
            <a 
              href="/login" 
              className="text-xs text-slate-300 hover:text-white transition-colors"
            >
              Log In
            </a>
            <a 
              href="/try-it-free"
              className="btn-space-secondary min-w-[160px] text-xs md:text-sm"
            >
              Start Free Trial
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

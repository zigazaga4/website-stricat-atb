'use client';

import React, { useState, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

export type NavItem = string | { label: string; href?: string; description?: string; badge?: string };
export type ColumnItem = string | { label: string; badge?: string; href?: string };

interface NavDropdownProps {
  label: string;
  items?: NavItem[];
  columns?: { title: string, description?: { highlight: string, text: string }, items: ColumnItem[] }[];
  pricing?: { title?: string, price: string, features?: string[] }[];
}

const getHref = (item: NavItem | ColumnItem) => {
    if (typeof item === 'string') {
        return '#';
    }
    return item.href || '#';
  };

const getLabel = (item: NavItem | ColumnItem) => typeof item === 'string' ? item : item.label;

const getDescription = (item: NavItem) => {
    if (typeof item !== 'string' && item.description) return item.description;
    const label = getLabel(item);
    return `Learn more about ${label.toLowerCase()} features and capabilities.`;
};

const NavDropdown: React.FC<NavDropdownProps> = ({ label, items, columns, pricing }) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (isOpen) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      window.addEventListener('scroll', handleScroll, { passive: true });
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [isOpen]);

  return (
    <div 
      className="static"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button 
        className={`flex items-center gap-1 hover:text-indigo-400 py-2 relative ${isOpen ? 'text-indigo-400' : ''}`}
        aria-expanded={isOpen}
      >
        {label}
        <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        <div className={`absolute bottom-0 left-0 w-full h-0.5 bg-indigo-500 transition-transform origin-left duration-200 ${isOpen ? 'scale-x-100' : 'scale-x-0'}`} />
      </button>
      
      {/* Full-width dropdown overlay covering the rest of the screen */}
      <div 
        className={`fixed left-0 w-screen bg-slate-950/80 border-t border-white/10 shadow-2xl transition-all duration-300 z-50 ${
          isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}
        style={{ 
          top: 'var(--header-height)', 
          height: 'calc(100vh - var(--header-height))',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)'
        }}
      >
        <div className="container mx-auto py-12 px-6 h-full overflow-y-auto overscroll-contain">
          {pricing ? (
            <div className="flex flex-col gap-8 max-w-7xl mx-auto">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-white mb-3">System Pay-As-You-Go</h3>
                <div className="space-y-2 max-w-3xl mx-auto">
                  <p className="text-white font-medium text-lg">
                    Flexible trading technology, priced by usage.
                  </p>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    AllTradeBot operates on a pay-as-you-go model. You pre-purchase usage credits and consume them only when you actively use the platform—no subscriptions, no long-term commitments.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-6">
                {pricing.map((plan, idx) => (
                  <div key={idx} className="bg-white/5 rounded-2xl p-8 border border-white/10 hover:border-indigo-400 hover:shadow-lg transition-all flex flex-col items-center text-center group">
                    <div className="text-4xl font-bold text-white mb-6 group-hover:text-indigo-400 transition-colors">{plan.price}</div>
                    <a href={`/pricing/${plan.price.replace('$', '')}`} className="block w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-center font-semibold rounded-lg transition-colors text-base shadow-md hover:shadow-xl">
                      Buy Credits
                    </a>
                  </div>
                ))}
              </div>
            </div>
          ) : columns ? (
            <div className={`grid gap-8 ${columns.length >= 5 ? 'grid-cols-5' : 'grid-cols-4'}`}>
              {columns.map((col, idx) => (
                <div key={idx} className="col-span-1">
                  <h3 className="text-xl font-bold text-white mb-4 border-b border-white/10 pb-2">{col.title}</h3>
                  {col.description && (
                    <div className="mb-6 text-sm">
                        <p className="font-semibold text-white mb-2">{col.description.highlight}</p>
                        <p className="text-slate-400 text-xs leading-relaxed">{col.description.text}</p>
                    </div>
                  )}
                  <ul className="space-y-2">
                    {col.items.map((item, i) => (
                      <li key={i}>
                        <a href={getHref(item)} className="text-white hover:text-slate-200 transition-colors block text-base hover:translate-x-1 transition-transform duration-200 flex items-center gap-2">
                          {getLabel(item)}
                          {typeof item !== 'string' && item.badge && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 uppercase tracking-wider">
                              {item.badge}
                            </span>
                          )}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-8">
              <div className="col-span-1">
                <h3 className="text-xl font-bold text-white mb-4">{label}</h3>
                <p className="text-slate-400 text-sm">
                  Explore our comprehensive suite of {label.toLowerCase()} designed for professional traders.
                </p>
              </div>
              <div className="col-span-3 grid grid-cols-3 gap-8">
                {items?.map((item, index) => (
                  <a
                    key={index}
                    href={getHref(item)}
                    className="group/item block p-4 rounded-xl hover:bg-white/5 transition-colors"
                  >
                    <div className="font-semibold text-white mb-1 group-hover/item:text-slate-200 transition-colors flex items-center gap-2">
                      {getLabel(item)}
                      {typeof item !== 'string' && item.badge && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 uppercase tracking-wider">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-400 group-hover/item:text-slate-300">
                      {getDescription(item)}
                    </p>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NavDropdown;

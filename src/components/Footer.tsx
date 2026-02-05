"use client";

import Link from 'next/link';
import Image from 'next/image';
import { FaRocket } from 'react-icons/fa';
import LogoAtb from '../images/logo-official.png';

export default function Footer() {
  return (
    <footer className="relative bg-neutral-950 text-neutral-300 overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-neutral-500/20 to-transparent" />
      
      {/* Main Footer Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col lg:flex-row gap-16 lg:gap-24">
          
          {/* Brand & Identity - Left Side */}
          <div className="lg:w-1/3 space-y-8">
            <div className="mb-6">
              <Link href="/" className="inline-flex items-center gap-3 group">
                <div className="relative w-12 h-12 bg-neutral-900 rounded-xl border border-neutral-800 flex items-center justify-center group-hover:border-neutral-700 transition-all duration-300">
                   <Image 
                    src={LogoAtb}
                    alt="AllTradeBot Logo" 
                    fill
                    className="object-contain p-2 grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-white tracking-tight">AllTradeBot</span>
                  <span className="text-xs text-neutral-500 font-medium tracking-wider uppercase">Intelligence Redefined</span>
                </div>
              </Link>
            </div>
            
            <div className="space-y-8">
              <div>
                <h4 className="text-white text-sm font-semibold mb-4 uppercase tracking-wider flex items-center gap-2">
                  <div className="w-1 h-4 bg-neutral-500 rounded-full"></div>
                  Trading Intelligence
                </h4>
                <p className="text-neutral-400 text-sm leading-relaxed max-w-md">
                  AllTradeBot is an advanced AI-powered trading platform designed to support traders with real-time market analysis, automated risk management, and intelligent analysis. Our mission is to democratize institutional-grade trading tools, providing security, speed, and precision across global markets.
                </p>
              </div>
              
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-neutral-900/50 border border-neutral-800 backdrop-blur-sm">
                <div className="flex -space-x-3">
                  <div className="w-8 h-8 bg-neutral-800 rounded-full flex items-center justify-center text-neutral-300 text-[10px] font-bold ring-2 ring-neutral-950">AI</div>
                  <div className="w-8 h-8 bg-neutral-800 rounded-full flex items-center justify-center text-neutral-300 text-[10px] font-bold ring-2 ring-neutral-950">ML</div>
                  <div className="w-8 h-8 bg-neutral-800 rounded-full flex items-center justify-center text-neutral-300 text-[10px] font-bold ring-2 ring-neutral-950">Data</div>
                </div>
                <div className="flex flex-col">
                  <span className="text-white text-sm font-semibold">Powered by 8 Expert Agents</span>
                  <span className="text-xs text-neutral-500">Continuous Market Synthesis</span>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation & Info - Right Side */}
          <div className="lg:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
            
            {/* Company Links */}
            <div className="space-y-8">
              <h3 className="text-lg font-bold text-white flex items-center gap-3">
                <FaRocket className="w-5 h-5 text-neutral-500" />
                Company
              </h3>
              <div className="grid grid-cols-1 gap-4">
                  <Link href="/about-us" className="group flex items-center gap-3 text-neutral-400 hover:text-white transition-colors">
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-800 group-hover:bg-neutral-400 transition-colors"></span>
                    About Us
                  </Link>
                  <Link href="/contact-us" className="group flex items-center gap-3 text-neutral-400 hover:text-white transition-colors">
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-800 group-hover:bg-neutral-400 transition-colors"></span>
                    Contact Us
                  </Link>
                  <Link href="/pricing/20" className="group flex items-center gap-3 text-neutral-400 hover:text-white transition-colors">
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-800 group-hover:bg-neutral-400 transition-colors"></span>
                    Pricing
                  </Link>
              </div>
            </div>

            {/* Legal & Security Links */}
            <div className="space-y-8">
              <h3 className="text-lg font-bold text-white flex items-center gap-3">
                <div className="w-5 h-5 rounded-full border-2 border-neutral-500 flex items-center justify-center">
                  <span className="w-2 h-2 bg-neutral-500 rounded-full"></span>
                </div>
                Legal & Security
              </h3>
              <div className="grid grid-cols-1 gap-4">
                  <Link href="/privacy-policy" className="group flex items-center gap-3 text-neutral-400 hover:text-white transition-colors">
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-800 group-hover:bg-neutral-400 transition-colors"></span>
                    Privacy Policy
                  </Link>
                  <Link href="/terms-and-conditions" className="group flex items-center gap-3 text-neutral-400 hover:text-white transition-colors">
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-800 group-hover:bg-neutral-400 transition-colors"></span>
                    Terms and Conditions
                  </Link>
                  <Link href="/risk-disclosure" className="group flex items-center gap-3 text-neutral-400 hover:text-white transition-colors">
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-800 group-hover:bg-neutral-400 transition-colors"></span>
                    Risk Disclosure
                  </Link>
                  <Link href="/cookie-policy" className="group flex items-center gap-3 text-neutral-400 hover:text-white transition-colors">
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-800 group-hover:bg-neutral-400 transition-colors"></span>
                    Cookie Policy
                  </Link>
                  <Link href="/data-encryption" className="group flex items-center gap-3 text-neutral-400 hover:text-white transition-colors">
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-800 group-hover:bg-neutral-400 transition-colors"></span>
                    Data Encryption
                  </Link>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="relative z-10 border-t border-slate-800/50 bg-black/20 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <p className="text-slate-500 text-sm font-medium">
                © 2025 AllTradeBot. All rights reserved.
              </p>
              <div className="hidden md:flex items-center gap-6 text-sm text-slate-400">
                <Link href="/privacy-policy" className="hover:text-indigo-400 transition-colors">Privacy Policy</Link>
                <span className="text-slate-700">•</span>
                <Link href="/terms-and-conditions" className="hover:text-indigo-400 transition-colors">Terms and Conditions</Link>
              </div>
            </div>


          </div>
        </div>
      </div>
    </footer>
  );
}

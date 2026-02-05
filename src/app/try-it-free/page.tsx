import React from 'react';
import DownloadButton from '@/components/DownloadButton';
import Footer from '@/components/Footer';

export default function TryItFreePage() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-black text-white relative">
      <div className="fixed inset-0 bg-gradient-to-br from-indigo-500/10 via-black to-black z-0" />
      
      <main className="relative z-10 flex-grow flex flex-col items-center justify-center px-6 py-20">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Get Started with AllTradeBot
          </h1>
          <p className="text-lg md:text-xl text-slate-300">
            Download the app for your device and start experiencing the future of trading technology today.
          </p>
        </div>

        <div className="bg-slate-900/40 backdrop-blur-xl p-8 md:p-10 rounded-3xl border border-indigo-500/20 shadow-[0_0_50px_rgba(224,102,255,0.1)] max-w-4xl w-full">
          <h2 className="text-2xl font-bold mb-8 text-center text-white">Select Your Platform</h2>
          
          <div className="grid md:grid-cols-2 gap-8 justify-items-center items-center">
            {/* Desktop Downloads */}
            <div className="space-y-4 w-full max-w-sm flex flex-col items-center">
              <h3 className="text-sm font-bold text-indigo-500 text-center uppercase tracking-widest">Desktop</h3>
              <div className="relative w-full">
                <DownloadButton 
                  variant="primary" 
                  size="lg" 
                  showDropdown={true} 
                  source="direct" 
                  className="w-full justify-center py-4 bg-indigo-500 hover:bg-[#c044ff] border-none shadow-lg shadow-indigo-500/20"
                />
              </div>
            </div>

            {/* Mobile Downloads */}
            <div className="space-y-4 w-full max-w-sm flex flex-col items-center">
              <h3 className="text-sm font-bold text-indigo-500 text-center uppercase tracking-widest">Mobile</h3>
               <div className="flex flex-row gap-4 w-full">
                <a
                  href="#"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-4 bg-black/50 hover:bg-indigo-500/10 rounded-xl border border-white/10 hover:border-indigo-500/50 transition-all duration-300 h-[56px] group"
                >
                  <span className="text-base font-semibold whitespace-nowrap text-slate-200 group-hover:text-white">App Store</span>
                </a>
                <a
                  href="#"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-4 bg-black/50 hover:bg-indigo-500/10 rounded-xl border border-white/10 hover:border-indigo-500/50 transition-all duration-300 h-[56px] group"
                >
                  <span className="text-base font-semibold whitespace-nowrap text-slate-200 group-hover:text-white">Google Play</span>
                </a>
               </div>
            </div>
          </div>
        </div>
      </main>

      <div className="relative z-10 w-full">
        <Footer />
      </div>
    </div>
  );
}

'use client';

import React from 'react';
import Footer from '@/components/Footer';
import Image from 'next/image';
import { 
  Rocket, 
  Eye, 
  Cpu, 
  Globe, 
  ShieldCheck,
  Zap,
  BarChart2,
  BrainCircuit,
  Activity
} from 'lucide-react';
import LogoAtb from '@/images/logo-official.png';
import FAQSection from '@/components/FAQSection';

export default function AboutUsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-black text-white selection:bg-indigo-500/30">
      
      {/* Background Elements */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px] opacity-50" />
        <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-purple-600/10 rounded-full blur-[120px] opacity-30" />
        <div className="absolute top-1/3 left-0 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[100px] opacity-30" />
      </div>

      <main className="relative z-10 flex-grow pt-32 pb-20">
        
        {/* Hero Section */}
        <div className="container mx-auto px-6 mb-32 text-center">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-white to-indigo-400">
                About Us
              </span>
            </h1>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
              Democratizing institutional-grade market intelligence for the modern trader.
            </p>
        </div>

        <div className="container mx-auto px-6 space-y-32">
            
            {/* Company Overview - Split Layout */}
            <section className="grid lg:grid-cols-2 gap-16 items-center">
                <div className="space-y-8">
                    <div className="flex items-center gap-4">
                        <div className="p-4 rounded-2xl bg-indigo-500/10 border-2 border-indigo-500/20">
                            <Activity className="w-10 h-10 text-indigo-400" />
                        </div>
                        <h2 className="text-3xl font-bold text-white">Company Overview</h2>
                    </div>
                    <div className="space-y-6 text-lg text-slate-300 leading-relaxed text-justify">
                        <p>
                            AllTradeBot is an advanced trading intelligence platform built to support informed, disciplined decision-making across global financial markets. Designed to serve traders by experience level, the platform delivers institutional-grade analytical capabilities through an accessible, transparent, and scalable environment.
                        </p>
                        <p>
                            At its core, AllTradeBot blends sophisticated market intelligence with intuitive usability. Through modular tools, dynamic risk-management frameworks, and fully transparent logic, the platform empowers users to navigate market complexity with clarity and control. AllTradeBot is not about blind automation; it is about structured insight, disciplined processes, and confidence in every decision.
                        </p>
                    </div>
                </div>
                {/* Visual Abstract: Data Grid */}
                <div className="relative h-full min-h-[400px] flex items-center justify-center">
                    <div className="absolute -inset-4 bg-indigo-500/20 rounded-full blur-3xl opacity-20" />
                    <div className="relative w-full h-full min-h-[400px]">
                        <Image
                            src={LogoAtb}
                            alt="AllTradeBot Logo"
                            fill
                            className="object-contain"
                            priority
                        />
                    </div>
                </div>
            </section>

            {/* Mission & Vision - Cards */}
            <section className="grid md:grid-cols-2 gap-8">
                {/* Mission */}
                <div className="group bg-gradient-to-br from-slate-900 to-black border border-white/10 p-10 rounded-[2rem] hover:border-blue-500/30 transition-all duration-500 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity">
                        <Rocket className="w-64 h-64 text-white" />
                    </div>
                    <div className="relative z-10 space-y-6">
                        <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                            <Rocket className="w-7 h-7 text-blue-400" />
                        </div>
                        <h2 className="text-3xl font-bold text-white">Our Mission</h2>
                        <div className="space-y-4 text-slate-300 leading-relaxed">
                            <p>
                                Our mission is to democratize access to professional-grade market intelligence and redefine how traders analyze and interact with financial markets. We bridge the gap between institutional methodologies and individual traders by delivering tools that prioritize clarity, risk awareness, and disciplined, data-driven decision-making.
                            </p>
                            <p>
                                AllTradeBot exists to help users make better decisions, not more decisions. By combining advanced analytics, transparent logic, and human oversight, we support traders in moving beyond reactive behavior and fragmented information. Our platform is designed to foster structure, consistency, and strategic thinking, enabling long-term resilience in an increasingly complex and fast-moving market environment.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Vision */}
                <div className="group bg-gradient-to-br from-slate-900 to-black border border-white/10 p-10 rounded-[2rem] hover:border-purple-500/30 transition-all duration-500 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity">
                        <Eye className="w-64 h-64 text-white" />
                    </div>
                    <div className="relative z-10 space-y-6">
                        <div className="w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
                            <Eye className="w-7 h-7 text-purple-400" />
                        </div>
                        <h2 className="text-3xl font-bold text-white">Our Vision</h2>
                        <div className="space-y-4 text-slate-300 leading-relaxed">
                            <p>
                                Our vision is to become a global standard for trading decision intelligence, a reference point for how market participants approach analysis and risk management across experience levels and geographies. We envision a future where traders no longer rely on disconnected tools, opaque signals, or emotionally driven decisions, but instead operate within a unified ecosystem built on transparency, adaptability, and strategic clarity.
                            </p>
                            <p>
                                As markets continue to evolve, AllTradeBot is committed to continuous innovation and deeper analytical integration. We believe artificial intelligence should enhance, not replace, human judgment, providing structure and context while preserving accountability and control. Our long-term objective is to redefine what it means to trade intelligently in the modern financial landscape through technology that is responsible, scalable, and globally relevant.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Technology - Split Layout (Reversed) */}
            <section className="grid lg:grid-cols-2 gap-16 items-center">
                {/* Visual Abstract: Agent Network */}
                <div className="order-2 lg:order-1 relative">
                    <div className="absolute -inset-4 bg-indigo-500/20 rounded-full blur-3xl opacity-20" />
                    <div className="relative grid grid-cols-2 gap-4 min-h-[400px]">
                        {/* Reserved space */}
                    </div>
                </div>
                
                <div className="order-1 lg:order-2 space-y-8">
                    <div className="flex items-center gap-4">
                        <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                            <Cpu className="w-6 h-6 text-indigo-400" />
                        </div>
                        <h2 className="text-3xl font-bold text-white">Technology</h2>
                    </div>
                    <div className="space-y-6 text-lg text-slate-300 leading-relaxed text-justify">
                        <p>
                            AllTradeBot is powered by a coordinated architecture of AI-driven agents designed to operate continuously, process vast volumes of market data, and generate structured, actionable insights in real time. The platform is built around a multi-agent intelligence system in which eight specialized AI agents collaborate to analyze markets from complementary perspectives, ensuring depth, redundancy, and consistency in decision support.
                        </p>
                        <p>
                            These agents leverage more than seventy advanced financial tools, models, and analytical frameworks, spanning technical analysis, market structure, volatility dynamics, sentiment evaluation, macroeconomic context, and alternative data sources. By synthesizing these inputs into a single coherent analytical framework, AllTradeBot transforms complex and fragmented information into clear, decision-ready intelligence.
                        </p>
                        <p>
                            The system is designed with modularity and scalability at its core, allowing users to adapt workflows to their experience level, strategy, and objectives. With support for dozens of trading platforms, including read-only integrations, AllTradeBot enables comprehensive market analysis even when direct execution is not required. Transparency, robustness, and disciplined risk control are embedded at every layer of the technology stack.
                        </p>
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <FAQSection />

            {/* Global Presence - Full Width Banner */}
            <section className="relative rounded-[3rem] overflow-hidden border border-white/10 bg-black">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-transparent to-transparent" />
                
                <div className="relative z-10 p-12 md:p-24 text-center max-w-4xl mx-auto">
                    <div className="w-16 h-16 mx-auto bg-orange-500/10 rounded-2xl flex items-center justify-center mb-8 border border-orange-500/20">
                        <Globe className="w-8 h-8 text-orange-400" />
                    </div>

                    <h2 className="text-4xl md:text-5xl font-bold text-white mb-8">Global Presence</h2>

                    <div className="space-y-6 text-xl text-slate-300 leading-relaxed">
                        <p>
                            AllTradeBot serves a growing international user base across multiple regions and jurisdictions. The platform is designed to operate globally, supporting universal market analysis.
                        </p>
                        <p>
                            By combining broad market coverage with flexible platform connectivity, AllTradeBot provides traders worldwide with a future-proof solution that adapts to different regulatory environments, trading styles, and levels of sophistication, without compromising reliability, security, or analytical depth.
                        </p>
                    </div>
                </div>
            </section>

        </div>
      </main>

      <Footer />
    </div>
  );
}

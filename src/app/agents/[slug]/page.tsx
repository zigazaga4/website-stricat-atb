import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, Cpu, Layers, Zap } from 'lucide-react';
import { agentsData } from '@/data/agents';

export function generateStaticParams() {
  return agentsData.map((agent) => ({
    slug: agent.slug,
  }));
}

export const dynamicParams = false;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function AgentPage({ params }: PageProps) {
  const { slug } = await params;
  const agent = agentsData.find((a) => a.slug === slug);

  if (!agent) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-black text-white selection:bg-indigo-500/30">
      {/* Background Effects */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-black to-black pointer-events-none" />
      <div className="fixed inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] opacity-20 pointer-events-none" />

      <main className="relative pt-32 pb-20 px-6">
        <div className="container mx-auto max-w-5xl">
          {/* Back Link */}
          <Link 
            href="/"
            className="inline-flex items-center text-slate-400 hover:text-white transition-colors mb-12 group"
          >
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>

          {/* Hero Section */}
          <div className="mb-20">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium mb-6">
              <Cpu className="w-4 h-4" />
              <span>Intelligent Agent</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400 mb-6">
              {agent.title}
            </h1>
            
            <p className="text-xl text-slate-300 max-w-3xl leading-relaxed">
              {agent.shortDescription}
            </p>
          </div>

          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-3 gap-12 lg:gap-20">
            
            {/* Left Column - Description & Tech Details */}
            <div className="lg:col-span-2 space-y-16">
              {/* Full Description */}
              <section>
                <h2 className="text-2xl font-semibold text-white mb-6 flex items-center gap-3">
                  <Zap className="w-6 h-6 text-indigo-400" />
                  Core Functionality
                </h2>
                <div className="prose prose-invert prose-lg max-w-none text-slate-300">
                  {agent.fullDescription.split('\n\n').map((paragraph, idx) => (
                    <p key={idx} className="mb-4 leading-relaxed">
                      {paragraph.trim()}
                    </p>
                  ))}
                </div>
              </section>

              {/* Technical Details */}
              <section className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-3">
                  <Layers className="w-5 h-5 text-indigo-400" />
                  Technical Architecture
                </h2>
                <p className="text-slate-300 leading-relaxed">
                  {agent.technicalDetails}
                </p>
              </section>
            </div>

            {/* Right Column - Features & Stats */}
            <div className="lg:col-span-1 space-y-12">
              
              {/* Features List */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-white uppercase tracking-wider text-sm">
                  Key Features
                </h3>
                <ul className="space-y-4">
                  {agent.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-slate-300">
                      <CheckCircle className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Capabilities */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-white uppercase tracking-wider text-sm">
                  Capabilities
                </h3>
                <ul className="space-y-4">
                  {agent.capabilities.map((cap, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-slate-300">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Use Cases */}
              <div className="bg-gradient-to-br from-indigo-900/20 to-purple-900/20 border border-indigo-500/20 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">
                  Ideal For
                </h3>
                <div className="flex flex-wrap gap-2">
                  {agent.useCases.map((useCase, idx) => (
                    <span 
                      key={idx}
                      className="px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-sm"
                    >
                      {useCase}
                    </span>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

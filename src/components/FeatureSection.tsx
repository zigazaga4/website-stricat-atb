"use client";

import { featureDetails } from '@/data/features';
import Link from 'next/link';
import ChatMockup from './ThreeJSStub';

interface FeatureSectionProps {
  title: string;
  description: string;
  isReversed: boolean;
  sectionIndex?: number;
}

export default function FeatureSection({ title, description, isReversed, sectionIndex }: FeatureSectionProps) {
  // Helper to find the matching feature slug
  const getFeatureSlug = (title: string): string | null => {
    // 1. Try exact match on title
    let entry = Object.values(featureDetails).find(f => f.title === title);
    if (entry) return entry.slug;

    // 2. Try simple slugification of the passed title and check against keys
    // "Legal Document AI" -> "legal-document-ai"
    const simpleSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (featureDetails[simpleSlug]) return simpleSlug;

    // 3. Try partial match: if the stored title starts with the passed title (e.g. "Legal Document AI" matches "Legal Document AI - ...")
    // or if the passed title starts with the stored title (less likely but possible)
    entry = Object.values(featureDetails).find(f => f.title.toLowerCase().includes(title.toLowerCase()) || title.toLowerCase().includes(f.title.toLowerCase()));
    if (entry) return entry.slug;
    
    return null;
  };

  const slug = getFeatureSlug(title);

  return (
    <section className="py-20 bg-white even:bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`grid lg:grid-cols-2 gap-12 items-center ${isReversed ? 'lg:grid-flow-col-dense' : ''}`}>

          {/* Content - Always first on mobile, alternates on desktop */}
          <div className={`order-1 ${isReversed ? 'lg:col-start-2 lg:order-2' : 'lg:order-1'}`}>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-6">
              {title}
            </h2>
            <p className="text-lg text-gray-600 leading-relaxed mb-8">
              {description}
            </p>
            {slug ? (
              <Link 
                  href={`/features/${slug}`}
                  className="group inline-flex items-center space-x-3 px-6 py-3 bg-transparent border border-indigo-600/30 hover:border-indigo-600 text-indigo-600 hover:text-indigo-700 font-medium rounded-xl backdrop-blur-sm hover:bg-indigo-600/10 transition-all duration-300"
                >
                <div className="w-8 h-0.5 bg-indigo-600 rounded-full group-hover:w-10 transition-all duration-300"></div>
                <span className="text-sm">Learn More</span>
                <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            ) : (
              <button disabled className="opacity-50 cursor-not-allowed group inline-flex items-center space-x-3 px-6 py-3 bg-transparent border border-gray-300 text-gray-400 font-medium rounded-xl">
                 <span className="text-sm">Details Coming Soon</span>
              </button>
            )}
          </div>

          {/* 3D Object - Always second on mobile, alternates on desktop */}
          <div className={`order-2 ${isReversed ? 'lg:col-start-1 lg:order-1' : 'lg:order-2'}`}>
            <ChatMockup sectionId={`Feature: ${title}`} sectionIndex={sectionIndex} />
          </div>
        </div>
      </div>
    </section>
  );
}

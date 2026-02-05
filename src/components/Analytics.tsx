/**
 * Analytics and Tracking Components
 * 
 * Comprehensive analytics setup for SEO and user behavior tracking
 */

'use client';

import { useEffect } from 'react';
import Script from 'next/script';

// Type definitions for Web Vitals
interface LayoutShift extends PerformanceEntry {
  value: number;
  hadRecentInput: boolean;
}

// Google Analytics 4 Component
export function GoogleAnalytics({ measurementId }: { measurementId: string }) {
  // Don't render if measurementId is invalid
  if (!measurementId || measurementId === 'G-XXXXXXXXXX' || measurementId.length < 10) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${measurementId}', {
            page_title: document.title,
            page_location: window.location.href,
            custom_map: {
              'custom_parameter_1': 'legal_tech_platform',
              'custom_parameter_2': 'ai_legal_assistant'
            }
          });
        `}
      </Script>
    </>
  );
}

// Microsoft Clarity Component
export function MicrosoftClarity({ projectId }: { projectId: string }) {
  // Don't render if projectId is invalid
  if (!projectId || projectId === 'XXXXXXXXXX' || projectId.length < 5) {
    return null;
  }

  return (
    <Script id="microsoft-clarity" strategy="afterInteractive">
      {`
        (function(c,l,a,r,i,t,y){
          c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
          t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
          y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
        })(window, document, "clarity", "script", "${projectId}");
      `}
    </Script>
  );
}

// Hotjar Component
export function Hotjar({ hjid, hjsv }: { hjid: string; hjsv: string }) {
  // Don't render if hjid is invalid
  if (!hjid || hjid === 'XXXXXXX' || hjid.length < 5) {
    return null;
  }

  return (
    <Script id="hotjar" strategy="afterInteractive">
      {`
        (function(h,o,t,j,a,r){
          h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
          h._hjSettings={hjid:${hjid},hjsv:${hjsv}};
          a=o.getElementsByTagName('head')[0];
          r=o.createElement('script');r.async=1;
          r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
          a.appendChild(r);
        })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');
      `}
    </Script>
  );
}

// Custom Event Tracking Hook
export function useAnalytics() {
  const trackEvent = (eventName: string, parameters?: Record<string, unknown>) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', eventName, {
        event_category: 'legal_tech_interaction',
        event_label: 'justhemis_platform',
        ...parameters,
      });
    }
  };

  const trackPageView = (pagePath: string, pageTitle?: string) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('config', process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID, {
        page_path: pagePath,
        page_title: pageTitle || document.title,
      });
    }
  };

  const trackWaitlistSignup = (email: string) => {
    trackEvent('waitlist_signup', {
      event_category: 'conversion',
      event_label: 'waitlist',
      value: 1,
    });
  };

  const trackEnterpriseInquiry = (companyName: string) => {
    trackEvent('enterprise_inquiry', {
      event_category: 'conversion',
      event_label: 'enterprise',
      value: 5,
    });
  };

  const trackSimulatorUsage = (action: string) => {
    trackEvent('simulator_interaction', {
      event_category: 'engagement',
      event_label: action,
      value: 1,
    });
  };

  return {
    trackEvent,
    trackPageView,
    trackWaitlistSignup,
    trackEnterpriseInquiry,
    trackSimulatorUsage,
  };
}

// Performance Monitoring Component
export function PerformanceMonitoring() {
  useEffect(() => {
    // Core Web Vitals tracking
    if (typeof window !== 'undefined') {
      // Track Largest Contentful Paint (LCP)
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'largest-contentful-paint') {
            window.gtag?.('event', 'web_vitals', {
              event_category: 'performance',
              event_label: 'LCP',
              value: Math.round(entry.startTime),
            });
          }
        }
      });

      try {
        observer.observe({ entryTypes: ['largest-contentful-paint'] });
      } catch (e) {
        // Browser doesn't support this API
      }

      // Track Cumulative Layout Shift (CLS)
      let clsValue = 0;
      const clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const layoutShiftEntry = entry as LayoutShift;
          if (!layoutShiftEntry.hadRecentInput) {
            clsValue += layoutShiftEntry.value;
          }
        }
      });

      try {
        clsObserver.observe({ entryTypes: ['layout-shift'] });
      } catch (e) {
        // Browser doesn't support this API
      }

      // Send CLS on page unload
      const sendCLS = () => {
        window.gtag?.('event', 'web_vitals', {
          event_category: 'performance',
          event_label: 'CLS',
          value: Math.round(clsValue * 1000),
        });
      };

      window.addEventListener('beforeunload', sendCLS);

      return () => {
        observer.disconnect();
        clsObserver.disconnect();
        window.removeEventListener('beforeunload', sendCLS);
      };
    }
  }, []);

  return null;
}

// SEO Performance Tracking
export function SEOTracking() {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Track search engine referrals
      const referrer = document.referrer;
      if (referrer) {
        const searchEngines = ['google', 'bing', 'yahoo', 'duckduckgo'];
        const isFromSearchEngine = searchEngines.some(engine => 
          referrer.toLowerCase().includes(engine)
        );

        if (isFromSearchEngine) {
          window.gtag?.('event', 'organic_search_visit', {
            event_category: 'seo',
            event_label: 'search_engine_referral',
            value: 1,
          });
        }
      }

      // Track page load time
      window.addEventListener('load', () => {
        const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
        window.gtag?.('event', 'page_load_time', {
          event_category: 'performance',
          event_label: 'load_time',
          value: Math.round(loadTime),
        });
      });
    }
  }, []);

  return null;
}

// Main Analytics Component
export default function Analytics() {
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;
  const hotjarId = process.env.NEXT_PUBLIC_HOTJAR_ID;
  const hotjarVersion = process.env.NEXT_PUBLIC_HOTJAR_VERSION || '6';

  return (
    <>
      {gaId && <GoogleAnalytics measurementId={gaId} />}
      {clarityId && <MicrosoftClarity projectId={clarityId} />}
      {hotjarId && <Hotjar hjid={hotjarId} hjsv={hotjarVersion} />}
      <PerformanceMonitoring />
      <SEOTracking />
    </>
  );
}

// Type declarations for gtag
declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
  }
}
